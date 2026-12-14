import React, { Component } from 'react';
import LiteYouTubeEmbed from 'react-lite-youtube-embed';
import 'react-lite-youtube-embed/dist/LiteYouTubeEmbed.css';
import Card from './components/Card';

//Language
const { __ } = wp.i18n;
const acoBaseurl = window.awdp_object.awdpBaseurl;

export default class Help extends Component {

    // Static page: no data to load (the old awdp_help request was POST-only on the server and 404ed).
    render() {
        return (
            <div className="awdp-help-page">
                <Card
                    title={__('Dynamic Pricing & Discount Rules', 'aco-woo-dynamic-pricing')}
                    description={__('Get started with WooCommerce Dynamic Pricing and learn how to configure rules, create product lists, and manage advanced settings.', 'aco-woo-dynamic-pricing')}
                >
                    <div className="awdp-help-hero">
                        <div className="awdp-help-hero__content">
                            <h3>{__('Dynamic Pricing With Discount Rules for WooCommerce', 'aco-woo-dynamic-pricing')}</h3>
                            <p>{__('This plugin helps you to quickly set up dynamic pricing, bulk discounts, cart totals discounts, and tiered pricing structures to boost your store conversion.', 'aco-woo-dynamic-pricing')}</p>
                            
                            <div className="awdp-help-hero__review">
                                <h4>{__('We Appreciate Your Feedback!', 'aco-woo-dynamic-pricing')}</h4>
                                <p>{__('If our plugin helps your store grow, please leave us a 5-star review on WordPress.org. It helps us keep improving!', 'aco-woo-dynamic-pricing')}</p>
                                <a 
                                    href="https://wordpress.org/support/plugin/aco-woo-dynamic-pricing/reviews/#new-post" 
                                    target="_blank" 
                                    rel="noopener noreferrer" 
                                    className="awdp-app__btn-primary"
                                >
                                    <span className="dashicons dashicons-star-filled" style={{ marginRight: '6px', fontSize: '16px', display: 'inline-flex', alignItems: 'center' }} />
                                    {__('Leave a Review Now', 'aco-woo-dynamic-pricing')}
                                </a>
                            </div>
                        </div>
                        <div className="awdp-help-hero__video">
                            <div className="awdp-help-video-wrapper">
                                <LiteYouTubeEmbed 
                                    id="qMz0p74PLiE"
                                    title="Woocommerce Dynamic Pricing - Wordpress Plugin"
                                    thumbnail={acoBaseurl + "assets/images/youtube_thumb.png"}
                                    params="?rel=0"
                                />
                            </div>
                            <p className="awdp-help-video-caption">{__('Watch our video demo to see the plugin in action.', 'aco-woo-dynamic-pricing')}</p>
                        </div>
                    </div>
                </Card>

                <div className="awdp-help-grid">
                    <Card 
                        title={__('Documentation & Guidelines', 'aco-woo-dynamic-pricing')}
                        className="awdp-help-resource-card"
                    >
                        <div className="awdp-help-resource">
                            <div className="awdp-help-resource__icon">
                                <span className="dashicons dashicons-book-alt" aria-hidden="true" />
                            </div>
                            <p>{__('Gain a complete understanding of the plugin functionality, starting from the fundamentals to advanced setups.', 'aco-woo-dynamic-pricing')}</p>
                            <a 
                                href="https://acowebs.com/guideline/plugin-docs-faqs/wdpd/" 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="awdp-app__btn-secondary"
                            >
                                {__('Read Guidelines', 'aco-woo-dynamic-pricing')}
                            </a>
                        </div>
                    </Card>

                    <Card 
                        title={__('Frequently Asked Questions', 'aco-woo-dynamic-pricing')}
                        className="awdp-help-resource-card"
                    >
                        <div className="awdp-help-resource">
                            <div className="awdp-help-resource__icon">
                                <span className="dashicons dashicons-editor-help" aria-hidden="true" />
                            </div>
                            <p>{__('Refer to the Frequently Asked Questions to quickly resolve any common queries or uncertainties.', 'aco-woo-dynamic-pricing')}</p>
                            <a 
                                href="https://wordpress.org/plugins/aco-woo-dynamic-pricing/#faq" 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="awdp-app__btn-secondary"
                            >
                                {__('Browse FAQs', 'aco-woo-dynamic-pricing')}
                            </a>
                        </div>
                    </Card>

                    <Card 
                        title={__('Video Tutorials', 'aco-woo-dynamic-pricing')}
                        className="awdp-help-resource-card"
                    >
                        <div className="awdp-help-resource">
                            <div className="awdp-help-resource__icon">
                                <span className="dashicons dashicons-video-alt3" aria-hidden="true" />
                            </div>
                            <p>{__('Watch our comprehensive step-by-step video tutorials for practical examples and configurations.', 'aco-woo-dynamic-pricing')}</p>
                            <a 
                                href="https://www.youtube.com/@acowebs/videos" 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="awdp-app__btn-secondary"
                            >
                                {__('Watch Tutorials', 'aco-woo-dynamic-pricing')}
                            </a>
                        </div>
                    </Card>
                </div>

                <Card
                    title={__('Coupon Interaction', 'aco-woo-dynamic-pricing')}
                    description={__('Control how Dynamic Pricing discounts work together with WooCommerce coupons on product, cart, checkout, and order totals.', 'aco-woo-dynamic-pricing')}
                >
                    <div className="awdp-help-resource" style={{ textAlign: 'left' }}>
                        <p>{__('Configure this under Settings → General Settings → Coupon Interaction. Dynamic Pricing uses a virtual coupon label for cart-level discounts; that virtual coupon is never treated as a store coupon in these modes.', 'aco-woo-dynamic-pricing')}</p>
                        <ul style={{ margin: '12px 0 0 18px', lineHeight: '1.7' }}>
                            <li>
                                <strong>{__('Apply both Dynamic Pricing discounts and WooCommerce coupons', 'aco-woo-dynamic-pricing')}</strong>
                                {' — '}
                                {__('Default. Discounts stack. Supported Dynamic Pricing types (percentage/fixed product, cart total, quantity-based) can apply alongside fixed cart, fixed product, percentage, and free shipping coupons.', 'aco-woo-dynamic-pricing')}
                            </li>
                            <li>
                                <strong>{__('Apply Dynamic Pricing discounts only', 'aco-woo-dynamic-pricing')}</strong>
                                {' — '}
                                {__('Hides the coupon field and blocks or removes WooCommerce coupons so only Dynamic Pricing discounts affect totals.', 'aco-woo-dynamic-pricing')}
                            </li>
                            <li>
                                <strong>{__('Apply WooCommerce coupons only', 'aco-woo-dynamic-pricing')}</strong>
                                {' — '}
                                {__('When any normal store coupon is applied, Dynamic Pricing rules are skipped for cart, checkout, and order calculations until that coupon is removed.', 'aco-woo-dynamic-pricing')}
                            </li>
                        </ul>
                    </div>
                </Card>

                <Card className="awdp-help-support-card">
                    <div className="awdp-help-support-cta">
                        <div className="awdp-help-support-cta__content">
                            <h3>{__('Still need assistance?', 'aco-woo-dynamic-pricing')}</h3>
                            <p>{__('Our dedicated support team is here to help you resolve any issues or answer technical questions.', 'aco-woo-dynamic-pricing')}</p>
                        </div>
                        <div className="awdp-help-support-cta__action">
                            <a 
                                href="https://support.acowebs.com/portal/en/newticket" 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="awdp-app__btn-primary awdp-help-support-btn"
                            >
                                <span className="dashicons dashicons-welcome-write-blog" style={{ marginRight: '8px', fontSize: '16px', display: 'inline-flex', alignItems: 'center' }} aria-hidden="true" />
                                {__('Create a Support Ticket', 'aco-woo-dynamic-pricing')}
                            </a>
                        </div>
                    </div>
                </Card>
            </div>
        );
    }
}
