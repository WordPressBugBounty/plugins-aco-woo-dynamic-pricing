<?php

/*
* @@ Product list cache (Free only)
* Caches the product IDs of every product list used by a published rule, per language, and clears
* the cache when products, rules, lists or product terms change, in any context (admin, REST API,
* imports, WP-CLI, cron). Clearing bumps a generation number that is part of the cache key, so a
* multilingual site keeps one cache per language and a single write invalidates all of them; old
* entries expire on their own (7 days).
*/

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

class AWDP_Free_List_Cache
{

    const GEN_OPTION = 'awdp_free_list_cache_gen';
    const TTL        = 604800; // 7 days

    private static $registered = false;
    private static $flushed    = false;
    private static $dirty      = false;

    /** @var array Lists read in this request, per cache key (shared by every AWDP_Discount instance). */
    private static $lists = array();

    /** @var array Flipped ID sets (id => true) for fast membership checks, per list / custom filter. */
    private static $sets = array();

    /**
     * Hook the invalidation. Called from awdp_init (every context).
     */
    public static function register()
    {
        if ( self::$registered ) {
            return;
        }
        self::$registered = true;

        add_action( 'save_post', array( __CLASS__, 'on_save_post' ), 1, 2 );
        add_action( 'transition_post_status', array( __CLASS__, 'on_status_change' ), 10, 3 );
        add_action( 'deleted_post', array( __CLASS__, 'on_deleted_post' ), 10, 2 );
        add_action( 'set_object_terms', array( __CLASS__, 'on_set_object_terms' ), 10, 6 );
        add_action( 'deleted_term_relationships', array( __CLASS__, 'on_terms_removed' ), 10, 3 ); // wp_remove_object_terms()
        add_action( 'edited_term', array( __CLASS__, 'on_term_change' ), 10, 3 );
        add_action( 'delete_term', array( __CLASS__, 'on_term_change' ), 10, 3 );
        add_action( 'shutdown', array( __CLASS__, 'on_shutdown' ) );
    }

    /**
     * Cached lists for a language, or false when they must be built.
     *
     * @param string $lang Language code ('default' without WPML).
     * @return array|false
     */
    public static function get( $lang )
    {
        $key = self::key( $lang );
        if ( ! array_key_exists( $key, self::$lists ) ) {
            $cached = get_transient( $key );
            self::$lists[ $key ] = is_array( $cached ) ? $cached : false;
        }
        return self::$lists[ $key ];
    }

    /**
     * Store the lists for a language. IDs are stored as unique integers.
     *
     * @param string $lang  Language code.
     * @param array  $lists list ID => product IDs.
     * @return array The stored lists.
     */
    public static function set( $lang, $lists )
    {
        $clean = array();
        foreach ( (array) $lists as $list_id => $ids ) {
            $clean[ $list_id ] = array_values( array_unique( array_map( 'intval', (array) $ids ) ) );
        }
        $key = self::key( $lang );
        set_transient( $key, $clean, self::TTL );
        self::$lists[ $key ] = $clean;
        return $clean;
    }

    /**
     * Whether a product ID is in an ID list. Same result as loose in_array() for numeric IDs,
     * without scanning the list on every check.
     *
     * @param string $set_key Unique name of the list (memoised for the request).
     * @param array  $ids     Product IDs.
     * @param mixed  $id      Product ID to look for.
     * @return bool
     */
    public static function has_id( $set_key, $ids, $id )
    {
        if ( ! isset( self::$sets[ $set_key ] ) ) {
            $set = array();
            foreach ( (array) $ids as $value ) {
                if ( is_numeric( $value ) ) {
                    $set[ (int) $value ] = true;
                }
            }
            self::$sets[ $set_key ] = $set;
        }
        return is_numeric( $id ) && isset( self::$sets[ $set_key ][ (int) $id ] );
    }

    /**
     * Product IDs of a rule's custom product filter, built once per request.
     *
     * @param string   $memo_key Unique name of the filter.
     * @param callable $build    Returns the product IDs.
     * @return array
     */
    public static function custom_ids( $memo_key, $build )
    {
        $memo_key = 'custom:' . $memo_key;
        if ( ! isset( self::$lists[ $memo_key ] ) ) {
            self::$lists[ $memo_key ] = (array) call_user_func( $build );
        }
        return self::$lists[ $memo_key ];
    }

    /**
     * Invalidate every cached list (all languages). The first call in a request bumps the
     * generation at once; later calls in the same request bump it once more at shutdown, so a
     * bulk edit or import writes the option at most twice.
     */
    public static function flush()
    {
        self::$lists = array();
        self::$sets  = array();

        if ( self::$flushed ) {
            self::$dirty = true;
            return;
        }
        self::$flushed = true;
        self::bump();
    }

    public static function on_shutdown()
    {
        if ( self::$dirty ) {
            self::$dirty = false;
            self::bump();
        }
    }

    public static function on_save_post( $post_id, $post = null )
    {
        if ( wp_is_post_revision( $post_id ) || wp_is_post_autosave( $post_id ) ) {
            return;
        }
        if ( self::is_relevant_type( $post ? $post->post_type : get_post_type( $post_id ) ) ) {
            self::flush();
        }
    }

    public static function on_status_change( $new_status, $old_status, $post )
    {
        if ( $new_status !== $old_status && $post && self::is_relevant_type( $post->post_type ) ) {
            self::flush();
        }
    }

    public static function on_deleted_post( $post_id, $post = null )
    {
        if ( self::is_relevant_type( $post ? $post->post_type : get_post_type( $post_id ) ) ) {
            self::flush();
        }
    }

    public static function on_set_object_terms( $object_id, $terms, $tt_ids, $taxonomy, $append, $old_tt_ids )
    {
        if ( AWDP_WC_PRODUCTS !== get_post_type( $object_id ) ) {
            return;
        }
        $new = array_map( 'intval', (array) $tt_ids );
        $old = array_map( 'intval', (array) $old_tt_ids );
        sort( $new );
        sort( $old );
        if ( $new !== $old ) {
            self::flush();
        }
    }

    public static function on_terms_removed( $object_id, $tt_ids, $taxonomy )
    {
        if ( ! empty( $tt_ids ) && AWDP_WC_PRODUCTS === get_post_type( $object_id ) ) {
            self::flush();
        }
    }

    /**
     * A product term was edited (e.g. its parent, which changes what "in category" matches) or deleted.
     */
    public static function on_term_change( $term_id, $tt_id, $taxonomy )
    {
        if ( is_object_in_taxonomy( AWDP_WC_PRODUCTS, $taxonomy ) ) {
            self::flush();
        }
    }

    private static function is_relevant_type( $type )
    {
        return in_array( $type, array( AWDP_WC_PRODUCTS, AWDP_POST_TYPE, AWDP_PRODUCT_LIST ), true );
    }

    private static function generation()
    {
        return (int) get_option( self::GEN_OPTION, 0 );
    }

    private static function bump()
    {
        update_option( self::GEN_OPTION, self::generation() + 1, true );

        // Drop the old entries too (one indexed query). Without this, every flush left a row until
        // it expired, and if the generation option were ever rolled back (partial DB restore,
        // settings import) an old entry under a reused number would be served as current.
        // With a persistent object cache, transients are not in this table; the new key suffices.
        global $wpdb;
        $wpdb->query(
            "DELETE FROM {$wpdb->options}
             WHERE option_name LIKE '\\_transient\\_awdp\\_free\\_pl\\_%'
                OR option_name LIKE '\\_transient\\_timeout\\_awdp\\_free\\_pl\\_%'"
        );

        /**
         * Products, rules, lists or product terms changed (prices may have moved).
         * Used by AWDP_Free_Feed_Refresh.
         */
        do_action( 'awdp_free_list_cache_bumped' );
    }

    private static function key( $lang )
    {
        // Free-only key: Pro reads AWDP_PRODUCTS_TRANSIENT_KEY with its own format.
        return 'awdp_free_pl_' . substr( md5( (string) $lang ), 0, 8 ) . '_' . self::generation();
    }

}
