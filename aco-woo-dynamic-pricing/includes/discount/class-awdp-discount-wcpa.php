<?php

if (!defined('ABSPATH')) {
    exit;
}

require_once __DIR__ . '/class-awdp-discount-module.php';

class AWDP_Discount_Wcpa extends AWDP_Discount_Module
{

    public function wdpWCPAVariationPrice ( )
    {

        // global $product;
        // $product->get_id();

        // Reset Query
        wp_reset_query(); 
        
        $post_id        = get_the_ID();
        $product        = wc_get_product( $post_id ); 

        if ( !$product ) return '';

        /*
        * ver @ 4.3.3
        * Tax Settings
        */
        $tax_display_mode   = get_option( 'woocommerce_tax_display_shop' );
        $cartPrice          = $product->get_price(); // Same basis as the cart: the active price (a scheduled or expired sale price is ignored)
        $priceIncTax        = ( 'incl' === $tax_display_mode ) ? wc_get_price_including_tax( $product, array ( 'price' => $cartPrice ) ) : wc_get_price_excluding_tax( $product, array ( 'price' => $cartPrice ) );

        $price              = $priceIncTax ? $priceIncTax : $cartPrice;

        if ( is_admin() ) 
            return $price;

        // Load discount rules
        $this->owner->rules->load_rules();
        
        // Check if discount is active
        if ( $this->owner->discount_rules == null )
            return $price; // Exit if no rules 

        // Load Product List
        $this->owner->rules->set_product_list();

        $updatedPrice   = '';
        $product_slug   = $product->get_slug( 'edit' );

        $rules          = $this->owner->discount_rules;
        $prodLists      = $this->owner->product_lists;
        $variations     = $this->owner->variations;
        $cartRules      = $this->owner->awdp_cart_rules;
        $item_price     = $price;

        // if( $this->owner->converted_rate == '' && $item->get_ID() != '' ) {
        //     $this->owner->converted_rate = $this->owner->utilities->get_con_unit($item, $price, true);
        // }
        $priceGroup = call_user_func_array ( 
            array ( new AWDP_productGroup(), 'product_group' ), 
            array ( $rules, $price, $post_id, $product, $prodLists, $cartRules, $item_price ) 
        ); 

        if ( is_array ( $priceGroup ) ) {

            return new WP_REST_Response($priceGroup, 200);
            
        }

        return $price;

    }

    // Adding WCPA Filed Value For Quantity Discount

    public function wcpaQunantity_Discount() {

        // Verify nonce to prevent CSRF on unauthenticated AJAX endpoint.
        check_ajax_referer( 'awdpnonce', 'nonce' );

        $itemCount          = isset( $_GET['proCount'] ) ? absint( $_GET['proCount'] ) : 1;
        $this->owner->rules->load_rules();
        $rules              = $this->owner->discount_rules;
        $result = ['fixed' => 0, 'percentage' => 0];

        // WCPA applies this rule to the add-on options only; with "disable discount on add-ons"
        // the cart leaves them at full price (awdp_get_wcpa_excluded_unit_amount()).
        if ( ! is_array( $rules ) || $this->addon_discount_disabled() ) {
            return json_encode( $result );
        }

        // Product being viewed: only rules the cart would apply to it (product list, sale
        // exclusion, user role; the cart skips other conditions for quantity rules too).
        // Requests without a product (pages cached with an older script) keep the old behaviour.
        $product      = false;
        $disc_prod_ID = 0;
        $product_id   = isset( $_GET['prodID'] ) ? absint( $_GET['prodID'] ) : 0;
        if ( $product_id ) {
            $product = wc_get_product( $product_id );
            if ( ! $product ) {
                return json_encode( $result ); // No such product: nothing to discount.
            }
            $this->owner->rules->set_product_list();
            $disc_prod_ID = $product_id;
            $variation_id = isset( $_GET['varID'] ) ? absint( $_GET['varID'] ) : 0;
            $variation    = $variation_id ? wc_get_product( $variation_id ) : false;
            if ( $variation && (int) $variation->get_parent_id() === (int) $product_id ) {
                $disc_prod_ID = $variation_id;
            }
        }

        foreach ( $rules as $rule ) {
            if ( $rule['type'] == 'cart_quantity' && ! empty( $rule['quantity_rules'] ) && is_array( $rule['quantity_rules'] ) ) {
                if ( $product && ( ! $this->owner->rules->get_items_to_apply_discount( $product, $rule, $disc_prod_ID ) || ! awdp_user_qualifies_for_discount_rule( $rule ) ) ) {
                    continue;
                }
                foreach ($rule['quantity_rules'] as $quantity_rule) {
                   // An empty "to" is an open-ended last tier (e.g. 10+), as in the cart and pricing table.
                   $end_range = isset( $quantity_rule['end_range'] ) ? trim( (string) $quantity_rule['end_range'] ) : '';
                   if($itemCount >= $quantity_rule['start_range'] && ( '' === $end_range || $itemCount <= (float) $end_range )) {
                        if($quantity_rule['dis_type'] == 'percentage') {
                            $value     = $quantity_rule['dis_value'] ? $quantity_rule['dis_value'] / 100 : 0;
                            $result['fixed']      = 0;
                            $result['percentage'] = round($value, 2);
                        }  elseif ( $quantity_rule['dis_type'] == 'fixed' ) {
                            $value    = $quantity_rule['dis_value'] ? $quantity_rule['dis_value'] : 0;
                            $result['percentage'] = 0;
                            $result['fixed']      = round($value, 2);
                        }
                   }
                    
                }
            }
        }
        if ( is_array ( $result ) ) {
            return json_encode($result);
        }
        return  $result;
    }

    /**
     * Both WCPA quantity answers in one request (storefront quantity change):
     * {"rule": <wcpaQunantity_Discount>, "price": <wdpDynamicDiscount>}. Same values as the two
     * separate actions, which stay registered for pages cached with the older script.
     *
     * @return string JSON
     */
    public function wcpa_quantity_update()
    {
        check_ajax_referer( 'awdpnonce', 'nonce' );

        $this->owner->rules->load_rules();
        $rule  = is_array( $this->owner->discount_rules ) ? $this->wcpaQunantity_Discount() : wp_json_encode( array( 'fixed' => 0, 'percentage' => 0 ) );
        $price = $this->wdpDynamicDiscount();

        return '{"rule":' . $rule . ',"price":' . $price . '}';
    }

    // WCPA Discount Price For Frontend

    public function wdpDynamicDiscount ()
    {
        
        // Verify nonce to prevent CSRF on unauthenticated AJAX endpoint.
        check_ajax_referer( 'awdpnonce', 'nonce' );

        $post_id            = isset( $_GET['prodID'] ) ? absint( $_GET['prodID'] ) : get_the_ID();
        $variation_id       = isset( $_GET['varID'] ) ? absint( $_GET['varID'] ) : 0;
        $itemCount          = isset( $_GET['proCount'] ) ? absint( $_GET['proCount'] ) : 1;
        $product            = $variation_id ? wc_get_product ( $variation_id ) : wc_get_product ( $post_id ); 
        if ( ! $product ) {
            return wp_json_encode( array( 'hasDiscount' => false ) );
        }

         /*
        * ver @ 5.0.5
        * Tax Settings
        */        
        $tax_display_mode   = get_option( 'woocommerce_tax_display_shop' );
        $pirce_include_tax  = get_option( 'woocommerce_prices_include_tax' ); 
        $cartPrice          = $product->get_price(); // Same basis as the cart: the active price (a scheduled or expired sale price is ignored)

        /*
        * ver @ 5.0.9 
        * If more than 2 decimal points, round to 2 decimal points
        */
        $decimal_points     = get_option( 'woocommerce_price_num_decimals' ) ? get_option( 'woocommerce_price_num_decimals' ) : 2;
        $priceIncTax        = ( ( strlen ( strrchr ( wc_get_price_including_tax ( $product, array ( 'price' => $cartPrice ) ), '.' ) ) -1 ) > 2 ) ? round ( wc_get_price_including_tax ( $product, array ( 'price' => $cartPrice ) ), 2 ) : wc_get_price_including_tax ( $product, array ( 'price' => $cartPrice ) );
        $priceExcTax        = ( ( strlen ( strrchr ( wc_get_price_excluding_tax ( $product, array ( 'price' => $cartPrice ) ), '.' ) ) -1 ) > 2 ) ? round ( wc_get_price_excluding_tax ( $product, array ( 'price' => $cartPrice ) ), 2 ) : wc_get_price_excluding_tax ( $product, array ( 'price' => $cartPrice ) );

        // $priceAfterTax      = ( 'incl' === $tax_display_mode ) ? wc_get_price_including_tax ( $product, array ( 'price' => $cartPrice ) ) : wc_get_price_excluding_tax ( $product, array ( 'price' => $cartPrice ) );
        $priceAfterTax      = ( 'incl' === $tax_display_mode ) ? $priceIncTax : ( ( 'yes' === $pirce_include_tax && 'excl' === $tax_display_mode ) ? $priceExcTax : '' ); 

        $price              = $priceAfterTax ? $priceAfterTax : $cartPrice;

        // Load discount rules
        $this->owner->rules->load_rules();

        // No rules / no applied discount → do not feed catalog price into WCPA (formula/lookup products often have catalog 0).
        if ( $this->owner->discount_rules == null ) {
            return wp_json_encode( array( 'hasDiscount' => false ) );
        }

            
        // Load Product List
        $this->owner->rules->set_product_list();

        $updatedPrice       = '';
        $product_slug       = $product->get_slug( 'edit' );
        $rules              = $this->owner->discount_rules;
        $prodLists          = $this->owner->product_lists;
        $variations         = $this->owner->variations;
        $cartRules          = $this->owner->awdp_cart_rules;
        $item_price         = $price;

        $priceGroup = call_user_func_array ( 
            array ( new AWDP_productGroup(), 'product_price' ), 
            array ( $rules, $price, $post_id, $product, $prodLists, $cartRules, $item_price,$itemCount) 
        ); 

        if ( is_array( $priceGroup ) && ! empty( $priceGroup['hasDiscount'] ) ) {
            return wp_json_encode( $priceGroup );
        }

        return wp_json_encode( array( 'hasDiscount' => false ) );

    }


    public function wcpaDiscount($response, $product) 
    {

        $result = [];

        if ( !$product ) return $response;

        // WCPA applies this rule to the add-on options; "disable discount on add-ons" keeps them full price.
        if ( $this->addon_discount_disabled() ) return $response;

        // Load discount rules
        $this->owner->rules->load_rules();
        
        // Check if discount is active
        if ( $this->owner->discount_rules == null ) return $response; 

        // Load Product List
        $this->owner->rules->set_product_list();

        $rules              = $this->owner->discount_rules;
        $prodLists          = $this->owner->product_lists;
        $variations         = $this->owner->variations;
        $cartRules          = $this->owner->awdp_cart_rules;
        // $item_price         = $price;

        $wcpaDisc = call_user_func_array ( 
            array ( new AWDP_productGroup(), 'wcpa_discount' ), 
            array ( $rules, $product ) 
        ); 

        if ( !empty ($wcpaDisc) ) {
            // Considering only single discount value as multiple values / group currently not supported with WCPA
            foreach ( $wcpaDisc as $disc ) {
                if ( $disc['type']  == 'percentage' ) {
                    $value                  = $disc['value'] ? $disc['value'] / 100 : 0;
                    $result['fixed']        = 0;
                    $result['percentage']   = $value;
                } elseif ( $disc['type'] == 'fixed' ) {
                    $value                  = $disc['value'] ? $disc['value'] : 0;
                    $result['percentage']   = 0;
                    $result['fixed']        = $value;
                }
            }
        }

        return !empty($result) ? $result : $response;

    }

    // WCPA Price

    public function wdpWCPAPrice($default, $product) {

        // Load discount rules
        $this->owner->rules->load_rules();
        
        // Check if discount is active
        if ( $this->owner->discount_rules == null )
            return $default; // Exit if no rules 

        // Load Product List
        $this->owner->rules->set_product_list();

        if ( !$product ) return $default;

        $updatedPrice       = '';
        $result             = [];
        $product_slug       = $product->get_slug( 'edit' );
        $post_id            = $product->get_id();

        /*
        * ver @ 4.3.3
        * Tax Settings
        */
        $tax_display_mode   = get_option( 'woocommerce_tax_display_shop' );
        $cartPrice          = $product->get_price(); // Same basis as the cart: the active price (a scheduled or expired sale price is ignored)
        $priceIncTax        = ( 'incl' === $tax_display_mode ) ? wc_get_price_including_tax( $product, array ( 'price' => $cartPrice ) ) : wc_get_price_excluding_tax( $product, array ( 'price' => $cartPrice ) );

        $rules              = $this->owner->discount_rules;
        $price              = $priceIncTax ? $priceIncTax : $cartPrice;
        $prodLists          = $this->owner->product_lists;
        $variations         = $this->owner->variations;
        $cartRules          = $this->owner->awdp_cart_rules;
        $item_price         = $price;

        // Display regular price instead of sale price @ ver 4.3.3
        $displayPrcIncTax   = ( 'incl' === $tax_display_mode ) ? wc_get_price_including_tax( $product, array('price' => $product->get_regular_price() ) ) : wc_get_price_excluding_tax( $product, array('price' => $product->get_regular_price() ) );
        $addition_settings  = get_option('awdp_addition_settings') ? get_option('awdp_addition_settings') : [];
        // $use_regular        = array_key_exists ( 'use_regular', $addition_settings ) ? $addition_settings['use_regular'] : false;
        // $display_price      = $use_regular ? ( $displayPrcIncTax ? $displayPrcIncTax : $product->get_regular_price() ) : '';
        // $display_price      = $displayPrcIncTax ? $displayPrcIncTax : $product->get_regular_price();
        $display_price      = '';

        $viewPrice = call_user_func_array ( 
            array ( new AWDP_viewProductPrice(), 'product_price' ), 
            array ( $rules, $price, $post_id, $product, $prodLists, $cartRules, $item_price, $display_price ) 
        ); 

        if ( is_array ( $viewPrice ) ) {

            $discounted = array_key_exists( 'discountedPrice', $viewPrice ) ? $viewPrice['discountedPrice'] : '';

            // No applicable AWDP discount — never clobber WCPA formula/lookup unit price with ''/catalog.
            if ( ! awdp_has_applied_discount_price( $discounted ) ) {
                return $default;
            }

            // Safety: catalog/base is empty but WCPA already has a real price — do not replace with 0.
            if ( ( $discounted === 0 || $discounted === '0' )
                && is_array( $default )
                && ! empty( $default['price'] )
                && (float) $default['price'] > 0
                && (float) $price <= 0
            ) {
                return $default;
            }

            $result['price']         = $discounted;
            $result['originalPrice'] = ( is_array( $default ) && isset( $default['price'] ) )
                ? $default['price']
                : $price;
            return $result;
            
        }

        return $default;

    }

    /**
     * Whether the "disable discount on add-ons" setting is on. The cart then discounts the
     * product portion only (awdp_get_wcpa_excluded_unit_amount()), so the discount rule handed
     * to WCPA for its add-on options must be empty too.
     *
     * @return bool
     */
    protected function addon_discount_disabled()
    {
        $addition_settings = get_option( 'awdp_addition_settings' ) ? get_option( 'awdp_addition_settings' ) : array();

        return is_array( $addition_settings ) && ! empty( $addition_settings['disable_addon'] );
    }

}
