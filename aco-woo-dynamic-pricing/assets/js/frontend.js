jQuery(document).ready(function ($) {

    /**
     * WordPress hooks API (WCPA add-on integration). Safe when wp-hooks is not loaded.
     */
    function awdpHasWpHooks() {
        return typeof wp !== 'undefined' && wp.hooks && typeof wp.hooks.addFilter === 'function';
    }

    /**
     * WCPA values for the current product-page quantity, from the last answered quantity request:
     * the discounted product price and the quantity discount rule for the add-on options. null =
     * no AWDP value, so WCPA keeps its own (its product price, and the discount rule it got with the
     * page). Each value only applies to the product/variation it was asked for.
     *
     * The filters are registered once and read these values (adding one per response piled them up).
     */
    var awdpWcpaPrice = null;
    var awdpWcpaRule = null;
    var awdpWcpaContext = '';
    var awdpWcpaFilters = false;
    var awdpWcpaRequest = 0;

    function awdpWcpaContextKey(productId, variationId) {
        return String(parseInt(productId, 10) || 0) + ':' + String(parseInt(variationId, 10) || 0);
    }

    function awdpRegisterWcpaFilters() {
        if ( awdpWcpaFilters || ! awdpHasWpHooks() ) {
            return;
        }
        awdpWcpaFilters = true;
        wp.hooks.addFilter('wcpa_product_price', 'wcpa', function (value, productId, variationId) {
            return ( awdpWcpaPrice !== null && awdpWcpaContextKey(productId, variationId) === awdpWcpaContext ) ? awdpWcpaPrice : value;
        }, 10);
        wp.hooks.addFilter('wcpa_discount_rule', 'wcpa', function (value, productId, variationId) {
            return ( awdpWcpaRule !== null && awdpWcpaContextKey(productId, variationId) === awdpWcpaContext ) ? awdpWcpaRule : value;
        }, 10);
    }

    /**
     * Store the values of one quantity answer and let WCPA recalculate when they changed. WCPA
     * recalculates on the quantity input before the answer arrives (with the previous values), so
     * without this it kept showing the previous quantity's discount until its next recalculation.
     */
    function awdpApplyWcpaValues(context, price, rule) {
        var before = JSON.stringify([awdpWcpaContext, awdpWcpaPrice, awdpWcpaRule]);
        awdpWcpaContext = context;
        awdpWcpaPrice = price;
        awdpWcpaRule = rule;
        if ( JSON.stringify([awdpWcpaContext, awdpWcpaPrice, awdpWcpaRule]) !== before ) {
            document.dispatchEvent(new Event('wcpaTrigger', { bubbles: true }));
        }
    }

    /**
     * A quantity rule that discounts nothing: WCPA keeps the rule it got with the page (product
     * price rules), which a zero rule used to override.
     */
    function awdpIsZeroWcpaRule(rule) {
        return ! rule || typeof rule !== 'object' || ( ! Number(rule.fixed) && ! Number(rule.percentage) );
    }

    /**
     * Run fn once typing in a quantity field pauses (300 ms), per element: one request per
     * pause instead of one per keystroke.
     */
    var AWDP_QTY_DELAY = 300;
    function awdpAfterPause(el, key, fn) {
        var $el = $(el);
        clearTimeout($el.data(key));
        $el.data(key, setTimeout(fn, AWDP_QTY_DELAY));
    }

    /**
     * Only override WCPA price when AWDP actually applied a discount.
     * Empty/catalog echoes would zero formula/lookup prices.
     */
    function awdpShouldApplyWcpaPriceOverride(data) {
        if ( data == null ) {
            return false;
        }
        if ( typeof data === 'string' ) {
            try {
                data = JSON.parse(data);
            } catch (e) {
                return false;
            }
        }
        if ( typeof data !== 'object' ) {
            return false;
        }
        if ( data.hasDiscount === false ) {
            return false;
        }
        if ( data.price === '' || data.price === null || typeof data.price === 'undefined' ) {
            return false;
        }
        if ( Object.prototype.hasOwnProperty.call(data, 'originalPrice')
            && Number(data.price) === Number(data.originalPrice) ) {
            return false;
        }
        return data.hasDiscount === true
            || ( Object.prototype.hasOwnProperty.call(data, 'originalPrice')
                && Number(data.price) !== Number(data.originalPrice) );
    }

    var $wdpTable           = $('.wdp_table');
    var $dynamicPricing     = typeof awdajaxobject !== 'undefined' ? awdajaxobject.dynamicPricing : false;

    // Function to check if a string is Base64-encoded
    function isBase64(str) {
        try {
        return btoa(atob(str)) == str;
        } catch (e) {
        return false;
        }
    }

    // Only with WCPA active: wp.hooks is on many pages without it, and both requests feed WCPA filters only.
    if ( awdpHasWpHooks() && typeof awdajaxobject !== 'undefined' && parseInt(awdajaxobject.wcpaActive, 10) === 1 ) {
    //     wp.hooks.addFilter('wcpa_product_price', 'wcpa', (productPrice, product_id, variation_id) => {
    //         $.ajax({ url: awdajaxobject.url, data: {action: 'wdpDiscountedPrice', prodID: product_id, varID: variation_id} }).done(function(data) {
    //             productPrice = data ? data : productPrice;
    //             return productPrice;
    //         }).fail(function(data){
    //             return productPrice;
    //         });
    //     }, 10);
    //     document.dispatchEvent(new Event("wcpaTrigger", {bubbles: true}));
    //     $( '.variations_form' ).on( 'woocommerce_variation_select_change', function() {
    //         wp.hooks.addFilter('wcpa_product_price', 'wcpa', (productPrice, product_id, variation_id) => {
    //             $.ajax({ url: awdajaxobject.url, data: {action: 'wdpDiscountedPrice', prodID: product_id, varID: variation_id} }).done(function(data) {
    //                 productPrice = data ? data : productPrice;
    //                 return productPrice;
    //             }).fail(function(data){
    //                 return productPrice;
    //             });
    //         }, 10);
    //         document.dispatchEvent(new Event("wcpaTrigger", {bubbles: true}));
    //     });
    //     $('form.cart').find('[name=quantity]').on('change input', function(){ 
    //         let qn = $(this).parents('form.cart').find('input[name="quantity"]').val();
    //         wp.hooks.addFilter('wcpa_product_price', 'wcpa', (productPrice, product_id, variation_id) => {
    //             $.ajax({ url: awdajaxobject.url, data: {action: 'wdpDiscountedPrice', prodID: product_id, varID: variation_id} }).done(function(data) {
    //                 productPrice = data ? qn * data : qn * productPrice;
    //                 return productPrice;
    //             }).fail(function(data){
    //                 return qn * productPrice;
    //             });
    //         }, 10);
    //         document.dispatchEvent(new Event("wcpaTrigger", {bubbles: true}));
    //     });

        awdpRegisterWcpaFilters();

        // One request for both WCPA values: {rule: quantity discount rule, price: discounted price}.
        function awdpRequestWcpaValues($form) {
            var qnty = $form.find('input[name="quantity"]').val();
            // Simple products submit through button[name=add-to-cart], variable ones through a hidden input.
            var product_id = $form.find('[name="add-to-cart"]').first().val() || $form.find('input[name="product_id"]').val();
            var variation_id = $form.find('input[name="variation_id"]').val();
            var context = awdpWcpaContextKey(product_id, variation_id);
            var requestId = ++awdpWcpaRequest;
            $.ajax({
                dataType : "json",
                url : awdajaxobject.url,
                data : {
                    action: 'awdp_free_wcpa_quantity',
                    nonce: awdajaxobject.nonce,
                    prodID: product_id,
                    varID: variation_id,
                    proCount: qnty
                },
                success: function(response) {
                    // A newer request (quantity or variation changed meanwhile) decides.
                    if ( requestId !== awdpWcpaRequest || response == null || typeof response !== 'object' ) {
                        return;
                    }
                    awdpApplyWcpaValues(
                        context,
                        awdpShouldApplyWcpaPriceOverride(response.price) ? response.price : null,
                        awdpIsZeroWcpaRule(response.rule) ? null : response.rule
                    );
                }
            });
        }

        $('form.cart').find('[name=quantity]').on('change input', function() {
            var input = this;
            awdpAfterPause(input, 'awdpWcpaTimer', function () {
                awdpRequestWcpaValues($(input).closest('form.cart'));
            });
        });

        // The values belong to one variation: ask again for the newly selected one (or the parent).
        // Nothing stored and quantity 1 (page load) is the state before any quantity change: no request.
        $(document.body).on('found_variation reset_data', 'form.variations_form', function () {
            var $form = $(this);
            var qty = parseFloat($form.find('input[name="quantity"]').val());
            if ( awdpWcpaPrice === null && awdpWcpaRule === null && ! ( qty > 1 ) ) {
                return;
            }
            awdpAfterPause(this, 'awdpWcpaVariationTimer', function () {
                awdpRequestWcpaValues($form);
            });
        });
    }

    if ( $wdpTable.length > 0 ) {

        /**
         * Per-table rule payload. Prefer the table's own data-table so later
         * variation updates are not stuck on the first table captured at load.
         */
        function awdpGetTableDisData($table) {
            var encoded = $table.attr('data-table') || '';
            if ( encoded && isBase64(encoded) ) {
                try {
                    return atob(encoded);
                } catch (e) {
                    return encoded;
                }
            }
            return encoded;
        }

        function awdpSettingEnabled(value) {
            return value === true || value === 1 || value === '1';
        }

        var awdpDynamicPricing = awdpSettingEnabled($dynamicPricing);
        var awdpTableRequest = 0;
        var awdpPriceRequest = 0;

        function awdpGetLiveTables() {
            var $tables = $('.wdp_table');
            return $tables.length ? $tables : $wdpTable;
        }

        function awdpEnsureTableOriginals($table) {
            if ( $table.data('awdpOriginalPrice') === undefined ) {
                $table.data('awdpOriginalPrice', $table.attr('data-price') || '');
            }
            if ( $table.data('awdpOriginalBody') === undefined ) {
                $table.data('awdpOriginalBody', $table.find('tbody').html());
            }
        }

        awdpGetLiveTables().each(function () {
            awdpEnsureTableOriginals($(this));
        });

        /**
         * Resolve a numeric variation display price from WooCommerce's variation object.
         * Prefer display_price (wc_get_price_to_display); fall back to parsing price_html.
         */
        function awdpResolveVariationPrice(variation) {
            if ( variation && variation.display_price !== undefined && variation.display_price !== null && variation.display_price !== '' ) {
                var direct = Number(variation.display_price);
                if ( ! isNaN(direct) && direct > 0 ) {
                    return direct;
                }
            }

            if ( ! variation || ! variation.price_html ) {
                return 0;
            }

            var $tmp = $('<div class="wdpHiddenPriceParse" />').html(variation.price_html);
            var raw = $tmp.find('del').length
                ? $tmp.find('ins .amount').first().text()
                : $tmp.find('.amount').first().text();

            if ( ! raw ) {
                return 0;
            }

            if ( typeof awdajaxobject !== 'undefined' && awdajaxobject.thousandSeparator == "," && awdajaxobject.decimalSeparator == "." ) {
                raw = raw.replace(/[^\d\.]/g, '');
            } else {
                raw = raw.replace(/^[^\d]*/, '').replace(/\./g, '').replace(',', '.');
            }

            var parsed = parseFloat(raw);
            return ( ! isNaN(parsed) && parsed > 0 ) ? parsed : 0;
        }

        function awdpFindVariationFromForm($form, variationId) {
            variationId = parseInt(variationId, 10);
            if ( ! variationId ) {
                return null;
            }
            var variations = $form.data('product_variations');
            if ( ! $.isArray(variations) ) {
                return null;
            }
            var found = null;
            $.each(variations, function (i, variation) {
                if ( parseInt(variation.variation_id, 10) === variationId ) {
                    found = variation;
                    return false;
                }
            });
            return found;
        }

        function awdpFindTablesForForm($form) {
            var productId = $form.data('product_id') || $form.find('input[name="product_id"]').val() || '';
            var $tables = $();

            awdpGetLiveTables().each(function () {
                var $table = $(this);
                awdpEnsureTableOriginals($table);
                var tableProduct = $table.attr('data-product') || '';
                if ( ! productId || ! tableProduct || String(tableProduct) === String(productId) ) {
                    $tables = $tables.add($table);
                }
            });

            return $tables.length ? $tables : awdpGetLiveTables();
        }

        function awdpGetDynamicBox($table) {
            var $outter = $table.closest('.wdp_table_outter');
            var $dynamic = $();
            if ( $outter.length ) {
                $dynamic = $outter.nextAll('.wdpDynamicValue').first();
                if ( ! $dynamic.length ) {
                    $dynamic = $outter.siblings('.wdpDynamicValue').first();
                }
                if ( ! $dynamic.length ) {
                    $dynamic = $outter.parent().find('.wdpDynamicValue').first();
                }
            }
            if ( ! $dynamic.length ) {
                $dynamic = $('.wdpDynamicValue').first();
            }
            return $dynamic;
        }

        function awdpGetProductForm($table) {
            var productId = $table.attr('data-product') || '';
            var $form = $('form.variations_form, form.cart').filter(function () {
                var id = $(this).data('product_id') || $(this).find('input[name="product_id"], button[name="add-to-cart"], input[name="add-to-cart"]').first().val();
                return ! productId || ! id || String(id) === String(productId);
            }).first();
            return $form.length ? $form : $('form.cart').first();
        }

        function awdpGetCurrentQty($table) {
            var qty = parseFloat(awdpGetProductForm($table).find('input[name="quantity"]').val());
            return ( ! isNaN(qty) && qty > 0 ) ? qty : 1;
        }

        function awdpGetSelectedVariationId($table) {
            var variationId = parseInt(awdpGetProductForm($table).find('input[name="variation_id"], input.variation_id').val(), 10);
            return ( variationId > 0 ) ? variationId : 0;
        }

        function awdpAbortTableRequest($table) {
            var xhr = $table.data('awdpTableXhr');
            if ( xhr && xhr.readyState !== 4 ) {
                xhr.abort();
            }
        }

        function awdpAbortPriceRequest($table) {
            var xhr = $table.data('awdpPriceXhr');
            if ( xhr && xhr.readyState !== 4 ) {
                xhr.abort();
            }
        }

        function awdpFormatFallbackPrice(amount) {
            var decimals = ( typeof awdajaxobject !== 'undefined' && awdajaxobject.priceDecimals !== undefined )
                ? parseInt(awdajaxobject.priceDecimals, 10)
                : 2;
            if ( isNaN(decimals) || decimals < 0 ) {
                decimals = 2;
            }
            var n = Number(amount);
            if ( isNaN(n) ) {
                n = 0;
            }
            var formatted = n.toFixed(decimals);
            var decimalSep = ( typeof awdajaxobject !== 'undefined' && awdajaxobject.decimalSeparator )
                ? awdajaxobject.decimalSeparator
                : '.';
            if ( decimalSep !== '.' ) {
                formatted = formatted.replace('.', decimalSep);
            }
            var symbol = ( typeof awdajaxobject !== 'undefined' && awdajaxobject.currencySymbol )
                ? awdajaxobject.currencySymbol
                : '';
            return symbol + formatted;
        }

        function awdpPaintDynamicPrice($dynamic, unit, qty) {
            qty = parseFloat(qty);
            if ( isNaN(qty) || qty < 0 ) {
                qty = 0;
            }
            unit = parseFloat(unit);
            if ( isNaN(unit) ) {
                unit = 0;
            }
            $dynamic.find('.wdpPrice').html(awdpFormatFallbackPrice(unit));
            $dynamic.find('.wdpTotal').html(awdpFormatFallbackPrice(unit * qty));
            $dynamic.show();
        }

        function awdpRefreshDynamicPrice($table, qty) {
            if ( ! awdpDynamicPricing ) {
                return;
            }
            if ( $table.attr('data-product') === '' ) {
                return;
            }

            var loader = '<div class="wdpLoader"><span></span><span></span><span></span></div>';
            var requestId = ++awdpPriceRequest;
            var $dynamic = awdpGetDynamicBox($table);
            var variationId = awdpGetSelectedVariationId($table);

            if ( typeof qty === 'undefined' || qty === null || qty === '' ) {
                qty = awdpGetCurrentQty($table);
            } else {
                qty = parseFloat(qty);
                if ( isNaN(qty) || qty <= 0 ) {
                    qty = awdpGetCurrentQty($table);
                }
            }

            $dynamic.show();
            $dynamic.find('.wdpPrice').html(loader);
            $dynamic.find('.wdpTotal').html(loader);

            awdpAbortPriceRequest($table);
            var xhr = $.post(awdajaxobject.url, {
                action: 'wdpAjax',
                nonce: awdajaxobject.nonce,
                type: 'update',
                ProdID: $table.attr('data-product'),
                DisData: awdpGetTableDisData($table),
                ProdPrice: $table.attr('data-price'),
                ProdVarPrice: $table.attr('data-var-price'),
                ProdQty: qty,
                variation_id: variationId,
                PriceSource: awdpIsWcpaPricedTable($table) ? 'wcpa' : ''
            }, function (response) {
                if ( requestId !== awdpPriceRequest ) {
                    return;
                }
                if ( ! response ) {
                    awdpPaintDynamicPrice($dynamic, $table.attr('data-price'), qty);
                    return;
                }
                if ( typeof response === 'string' ) {
                    try {
                        response = JSON.parse(response);
                    } catch (e) {
                        awdpPaintDynamicPrice($dynamic, $table.attr('data-price'), qty);
                        return;
                    }
                }

                if ( response.price_html && response.total_html ) {
                    $dynamic.find('.wdpPrice').html(response.price_html);
                    $dynamic.find('.wdpTotal').html(response.total_html);
                } else {
                    $dynamic.find('.wdpPrice').html(awdpFormatFallbackPrice(response.price));
                    $dynamic.find('.wdpTotal').html(awdpFormatFallbackPrice(response.total));
                }
                $dynamic.show();
            }).fail(function (jqXHR, textStatus) {
                if ( textStatus === 'abort' || requestId !== awdpPriceRequest ) {
                    return;
                }
                awdpPaintDynamicPrice($dynamic, $table.attr('data-price'), qty);
            });
            $table.data('awdpPriceXhr', xhr);
        }

        function awdpResetQuantityTable($table) {
            var variationId = awdpGetSelectedVariationId($table);

            // A variation is still selected (add-to-cart / fragment refresh). Keep its prices.
            if ( variationId > 0 ) {
                var $form = awdpGetProductForm($table);
                var variation = awdpFindVariationFromForm($form, variationId);
                if ( variation && parseInt($table.data('awdpAppliedVariation'), 10) !== variationId ) {
                    awdpApplyVariationToTable($table, variation, $form);
                    return;
                }
                awdpRefreshDynamicPrice($table, awdpGetCurrentQty($table));
                return;
            }

            awdpTableRequest++;
            awdpPriceRequest++;
            awdpAbortTableRequest($table);
            awdpAbortPriceRequest($table);
            $table.removeData('awdpTableXhr');
            $table.removeData('awdpPriceXhr');
            $table.removeData('awdpAppliedVariation');
            $table.attr('data-price', $table.data('awdpOriginalPrice') || '');
            var originalBody = $table.data('awdpOriginalBody');
            if ( originalBody ) {
                $table.find('tbody').html(originalBody);
            }
            awdpRefreshDynamicPrice($table, awdpGetCurrentQty($table));
        }

        function awdpApplyVariationToTable($table, variation, $form) {
            if ( ! variation ) {
                return;
            }

            var variationId = parseInt(variation.variation_id, 10) || 0;
            var varPrice = awdpResolveVariationPrice(variation);
            var qty = parseFloat($form.find('input[name="quantity"]').val());
            var requestId;

            if ( isNaN(qty) || qty <= 0 ) {
                qty = 1;
            }

            $table.data('awdpAppliedVariation', variationId);

            if ( varPrice > 0 ) {
                $table.attr('data-price', varPrice);
            }

            if ( $('.wdpHiddenPrice').length ) {
                $('.wdpHiddenPrice').html(variation.price_html || '');
            }

            requestId = ++awdpTableRequest;
            $table.find('tbody td').html('<div class="wdpLoader"><span></span><span></span><span></span></div>');

            awdpAbortTableRequest($table);
            var xhr = $.post(awdajaxobject.url, {
                action: 'wdpAjax',
                nonce: awdajaxobject.nonce,
                type: 'change',
                attributes: variation.attributes,
                price: varPrice,
                variation_id: variation.variation_id,
                DisData: awdpGetTableDisData($table),
                Rule: $table.attr('data-rule')
            }, function (response) {
                if ( requestId !== awdpTableRequest ) {
                    return;
                }
                if ( response ) {
                    if ( varPrice > 0 ) {
                        $table.attr('data-price', varPrice);
                    }
                    $table.find('tbody').html(response);
                }
                awdpRefreshDynamicPrice($table, qty);
            }).fail(function (jqXHR, textStatus) {
                if ( textStatus === 'abort' ) {
                    return;
                }
                if ( requestId !== awdpTableRequest ) {
                    return;
                }
                var originalBody = $table.data('awdpOriginalBody');
                if ( originalBody ) {
                    $table.find('tbody').html(originalBody);
                }
                awdpRefreshDynamicPrice($table, qty);
            });
            $table.data('awdpTableXhr', xhr);
        }

        /**
         * WooCommerce Product Add-ons (WCPA): tables of products with an add-on form (wrapped in
         * .awdp-wcpa-pricing by the server) are priced from the form's unit price, product plus
         * options, each time WCPA recalculates (wcpa_fields_updated). Once that happened, WCPA's
         * update also covers variation changes, so the catalog-price variation handling skips them.
         */
        function awdpIsWcpaPricedTable($table) {
            return $table.attr('data-awdp-wcpa') === '1';
        }

        function awdpRoundUnit(value) {
            return Math.round(value * 1000000) / 1000000;
        }

        /**
         * Undiscounted unit price for the table: the product's own active price (catalog or
         * selected variation, shop tax display, as the server rendered it) plus WCPA's option price
         * per unit before any discount. WCPA's own pre-discount total uses the regular price, so
         * it is only taken as is when the options replace the product price (price override
         * modes, or a product priced at 0), i.e. when it equals the options alone.
         */
        function awdpWcpaTableUnit($table, price) {
            var qty = Number(price.quantity) > 0 ? Number(price.quantity) : 1;
            var fee = Number(price._fee) || 0;
            var total = Number(price._total);
            var options = Number(price._option);
            if ( ! isFinite(total) || ! isFinite(options) ) {
                return null;
            }
            var totalUnit = ( total - fee ) / qty;
            var optionUnit = ( options - fee ) / qty;

            if ( Math.abs(totalUnit - optionUnit) < 0.000001 ) {
                return totalUnit > 0 ? awdpRoundUnit(totalUnit) : null;
            }

            var catalog = NaN;
            var variationId = awdpGetSelectedVariationId($table);
            if ( variationId > 0 ) {
                catalog = awdpResolveVariationPrice(awdpFindVariationFromForm(awdpGetProductForm($table), variationId));
            }
            if ( ! ( catalog > 0 ) ) {
                catalog = parseFloat($table.data('awdpOriginalPrice'));
            }
            var unit = ( catalog >= 0 ? catalog : 0 ) + Math.max(0, optionUnit);
            return unit > 0 ? awdpRoundUnit(unit) : null;
        }

        function awdpApplyWcpaPriceToTable($table, unit) {
            var $wrap = $table.closest('.awdp-wcpa-pricing');
            $wrap.removeAttr('data-awdp-wcpa-pending').prop('hidden', false);

            var wasPriced = awdpIsWcpaPricedTable($table);
            $table.attr('data-awdp-wcpa', '1');
            if ( wasPriced && Math.abs(parseFloat($table.attr('data-price')) - unit) < 0.000001 ) {
                return; // Same unit price: rows and "Your Price" are current.
            }
            $table.attr('data-price', unit);

            // Rows from the same server code as a variation change; the current rows stay until
            // the answer arrives (WCPA recalculates on every option change, no loader flicker).
            var requestId = ++awdpTableRequest;
            awdpAbortTableRequest($table);
            var xhr = $.post(awdajaxobject.url, {
                action: 'wdpAjax',
                nonce: awdajaxobject.nonce,
                type: 'change',
                price: unit,
                PriceSource: 'wcpa',
                variation_id: awdpGetSelectedVariationId($table),
                DisData: awdpGetTableDisData($table),
                Rule: $table.attr('data-rule')
            }, function (response) {
                if ( requestId === awdpTableRequest && response ) {
                    $table.find('tbody').html(response);
                }
            });
            $table.data('awdpTableXhr', xhr);
            awdpRefreshDynamicPrice($table, awdpGetCurrentQty($table));
        }

        if ( awdpHasWpHooks() && typeof wp.hooks.addAction === 'function' && $('.awdp-wcpa-pricing .wdp_table').length ) {
            wp.hooks.addAction('wcpa_fields_updated', 'awdp', function (price) {
                if ( ! price || typeof price !== 'object' ) {
                    return;
                }
                $('.awdp-wcpa-pricing .wdp_table').each(function () {
                    var $table = $(this);
                    awdpEnsureTableOriginals($table);
                    var unit = awdpWcpaTableUnit($table, price);
                    if ( unit !== null ) {
                        awdpApplyWcpaPriceToTable($table, unit);
                    }
                });
            });
            // WCPA's first calculation can run before this handler exists: ask for another one.
            document.dispatchEvent(new Event('wcpaTrigger', { bubbles: true }));
        }

        function awdpSyncSelectedVariation($form) {
            var variationId = parseInt($form.find('input[name="variation_id"], input.variation_id').val(), 10);
            if ( ! ( variationId > 0 ) ) {
                return;
            }
            var variation = awdpFindVariationFromForm($form, variationId);
            awdpFindTablesForForm($form).each(function () {
                var $table = $(this);
                if ( awdpIsWcpaPricedTable($table) || parseInt($table.data('awdpAppliedVariation'), 10) === variationId ) {
                    return;
                }
                if ( variation ) {
                    awdpApplyVariationToTable($table, variation, $form);
                } else {
                    awdpRefreshDynamicPrice($table, awdpGetCurrentQty($table));
                }
            });
        }

        // WooCommerce fires found_variation on form.variations_form (not the wrap).
        $(document.body).on('found_variation', 'form.variations_form', function (event, variation) {
            if ( ! variation ) {
                return;
            }
            var $form = $(this);
            awdpFindTablesForForm($form).each(function () {
                if ( ! awdpIsWcpaPricedTable($(this)) ) {
                    awdpApplyVariationToTable($(this), variation, $form);
                }
            });
        });

        // Woo inits the variation form after a 100ms timeout. If found_variation
        // already applied this variation, skip; otherwise catch a missed init.
        $(document.body).on('wc_variation_form', 'form.variations_form', function () {
            awdpSyncSelectedVariation($(this));
        });

        // Restore the range table when attributes are cleared. Keep Your Price
        // visible using the current qty and catalog/min price (or the still-
        // selected variation after add-to-cart).
        $(document.body).on('reset_data', 'form.variations_form', function () {
            awdpFindTablesForForm($(this)).each(function () {
                if ( ! awdpIsWcpaPricedTable($(this)) ) {
                    awdpResetQuantityTable($(this));
                }
            });
        });

        $(document.body).on('added_to_cart', function () {
            awdpGetLiveTables().each(function () {
                var $table = $(this);
                awdpEnsureTableOriginals($table);
                awdpRefreshDynamicPrice($table, awdpGetCurrentQty($table));
            });
        });

        if ( awdpDynamicPricing ) {
            $(document.body).on('change input', 'form.cart [name="quantity"]', function (e) {
                var input = this;
                var $form = $(this).closest('form.cart');
                // WooCommerce programmatically triggers quantity `change` while matching
                // a variation, before our found_variation handler can set data-price.
                if ( e.type === 'change' && ! e.originalEvent && $form.find('input[name="variation_id"], input.variation_id').val() ) {
                    return;
                }
                awdpAfterPause(input, 'awdpTableTimer', function () {
                    var $table = awdpFindTablesForForm($form).first();
                    if ( ! $table.length ) {
                        $table = awdpGetLiveTables().first();
                    }
                    awdpRefreshDynamicPrice($table, $(input).val());
                });
            });

            awdpGetLiveTables().each(function () {
                awdpRefreshDynamicPrice($(this), awdpGetCurrentQty($(this)));
            });

            $('form.variations_form').each(function () {
                awdpSyncSelectedVariation($(this));
            });
        }
    }
});
