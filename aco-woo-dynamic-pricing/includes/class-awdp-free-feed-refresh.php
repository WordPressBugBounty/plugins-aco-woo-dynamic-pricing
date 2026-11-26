<?php

/*
 * Background refresh of the feed sale price (AWDP_Feed_Attribute, 'acowdp_sale_price').
 *
 * The price is still stored when a logged-out visitor with an empty cart views a product (only when
 * it changed). This refresh stores it without waiting for a visit:
 * - after any change that can move a price (products, rules, lists, product terms: every
 *   AWDP_Free_List_Cache bump), once, 60 seconds after the last change;
 * - at each upcoming start/end of an active rule's schedule.
 *
 * It runs on WP-Cron, which has no visitor cookies, so prices are worked out for a logged-out
 * visitor with no cart: the public price that the feed should carry. Products are rendered in
 * batches of 50 (filter awdp_free_feed_refresh_batch), each batch in its own cron event.
 * Free only (Pro has its own feed handling); filter awdp_free_feed_refresh_enabled turns it off.
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class AWDP_Free_Feed_Refresh
{

    const HOOK           = 'awdp_free_feed_refresh';
    const DELAY          = 60;
    const MAX_BOUNDARIES = 20;

    private static $registered = false;
    private static $cleared    = false;

    public static function register()
    {
        if ( self::$registered ) {
            return;
        }
        self::$registered = true;

        add_action( self::HOOK, array( __CLASS__, 'run' ), 10, 2 );
        add_action( 'awdp_free_list_cache_bumped', array( __CLASS__, 'on_change' ) );
    }

    public static function enabled()
    {
        return defined( 'AWDP_Feed_Attribute' ) && (bool) apply_filters( 'awdp_free_feed_refresh_enabled', true );
    }

    /**
     * Something that can change prices was saved: refresh everything once things settle, and
     * re-plan the refreshes at rule schedule boundaries.
     */
    public static function on_change()
    {
        if ( self::$cleared || ! self::enabled() ) {
            return;
        }

        // One pending full refresh at a time, moved back to 60 s after the latest change.
        $next = wp_next_scheduled( self::HOOK, array( 0 ) );
        if ( $next ) {
            wp_unschedule_event( $next, self::HOOK, array( 0 ) );
        }
        wp_schedule_single_event( time() + self::DELAY, self::HOOK, array( 0 ) );

        self::schedule_boundaries();
    }

    /**
     * A full refresh just after each upcoming schedule start/end of an enabled rule
     * (args array( 0, <timestamp> ) so each boundary has its own event).
     */
    public static function schedule_boundaries()
    {
        $crons = _get_cron_array();
        if ( is_array( $crons ) ) {
            foreach ( $crons as $timestamp => $hooks ) {
                if ( empty( $hooks[ self::HOOK ] ) ) {
                    continue;
                }
                foreach ( $hooks[ self::HOOK ] as $event ) {
                    if ( isset( $event['args'][1] ) ) {
                        wp_unschedule_event( $timestamp, self::HOOK, $event['args'] );
                    }
                }
            }
        }

        $rules = get_posts( array(
            'post_type'      => AWDP_POST_TYPE,
            'post_status'    => 'publish',
            'posts_per_page' => -1,
            'fields'         => 'ids',
            'meta_query'     => array( array( 'key' => 'discount_status', 'value' => array( '', '0' ), 'compare' => 'NOT IN' ) ),
        ) );

        $zone  = awdp_free_schedule_uses_wp_timezone() ? wp_timezone() : new DateTimeZone( 'UTC' );
        $now   = time();
        $times = array();
        foreach ( $rules as $rule_id ) {
            $raw       = get_post_meta( $rule_id, 'discount_schedules', true );
            $schedules = is_string( $raw ) && '' !== $raw ? unserialize( $raw, array( 'allowed_classes' => false ) ) : array();
            if ( ! is_array( $schedules ) ) {
                continue;
            }
            foreach ( $schedules as $schedule ) {
                foreach ( array( 'start_date', 'end_date' ) as $field ) {
                    if ( empty( $schedule[ $field ] ) || ! is_string( $schedule[ $field ] ) ) {
                        continue;
                    }
                    $date = date_create( $schedule[ $field ], $zone );
                    if ( $date && $date->getTimestamp() > $now ) {
                        // A minute after a start (the rule applies from that second) or an end.
                        $times[] = $date->getTimestamp() + 60;
                    }
                }
            }
        }

        $times = array_values( array_unique( $times ) );
        sort( $times );
        foreach ( array_slice( $times, 0, self::MAX_BOUNDARIES ) as $time ) {
            wp_schedule_single_event( $time, self::HOOK, array( 0, $time ) );
        }
    }

    /**
     * Store the public price of the next batch of products, then schedule the batch after it.
     *
     * @param int $offset Products already done in this pass.
     * @param int $boundary Schedule boundary this pass belongs to (0 for a change refresh).
     */
    public static function run( $offset = 0, $boundary = 0 )
    {
        if ( ! self::enabled() ) {
            return;
        }

        // Only the public price belongs in the feed: never as a signed-in user or with a cart.
        if ( ! wp_doing_cron() || is_user_logged_in() || ( function_exists( 'WC' ) && WC() && WC()->cart && ! WC()->cart->is_empty() ) ) {
            return;
        }

        $batch = max( 1, (int) apply_filters( 'awdp_free_feed_refresh_batch', 50 ) );
        $ids   = get_posts( array(
            'post_type'              => AWDP_WC_PRODUCTS,
            'post_status'            => 'publish',
            'posts_per_page'         => $batch,
            'offset'                 => max( 0, (int) $offset ),
            'orderby'                => 'ID',
            'order'                  => 'ASC',
            'fields'                 => 'ids',
            'update_post_term_cache' => false,
        ) );

        foreach ( $ids as $id ) {
            $product = wc_get_product( $id );
            if ( ! $product ) {
                continue;
            }
            // The price filter stores the feed price (awdp_update_feed_sale_price), as on a visit.
            $product->get_price_html();
            if ( $product->is_type( 'variable' ) ) {
                foreach ( $product->get_children() as $child_id ) {
                    $child = wc_get_product( $child_id );
                    if ( $child ) {
                        $child->get_price_html();
                    }
                }
            }
        }

        if ( count( $ids ) === $batch ) {
            $args = array( (int) $offset + $batch );
            if ( ! wp_next_scheduled( self::HOOK, $args ) ) {
                wp_schedule_single_event( time(), self::HOOK, $args );
            }
        }
    }

    /**
     * Remove every pending refresh (plugin deactivation).
     */
    public static function clear()
    {
        self::$cleared = true; // Nothing more is scheduled in this request (cache bumps at shutdown).
        wp_unschedule_hook( self::HOOK );
    }
}
