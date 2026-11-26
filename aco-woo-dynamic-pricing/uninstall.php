<?php
/**
 * Uninstall (plugin deleted from the Plugins screen).
 *
 * Removes only this plugin's own bookkeeping: the product-list cache (transients and generation
 * option) and pending background feed refreshes. Rules, product lists, settings and the feed sale
 * price (acowdp_sale_price) are shared with Dynamic Pricing Pro and are kept, so switching to Pro
 * or reinstalling loses nothing.
 */

if ( ! defined( 'WP_UNINSTALL_PLUGIN' ) ) {
	exit;
}

if ( ! function_exists( 'awdp_free_uninstall_site' ) ) {
	function awdp_free_uninstall_site() {
		global $wpdb;

		delete_option( 'awdp_free_list_cache_gen' );

		$wpdb->query(
			"DELETE FROM {$wpdb->options}
			WHERE option_name LIKE '\\_transient\\_awdp\\_free\\_%'
				OR option_name LIKE '\\_transient\\_timeout\\_awdp\\_free\\_%'"
		);

		wp_unschedule_hook( 'awdp_free_feed_refresh' );
	}
}

if ( is_multisite() ) {
	foreach ( get_sites( array( 'fields' => 'ids', 'number' => 0 ) ) as $awdp_free_site_id ) {
		switch_to_blog( $awdp_free_site_id );
		awdp_free_uninstall_site();
		restore_current_blog();
	}
} else {
	awdp_free_uninstall_site();
}
