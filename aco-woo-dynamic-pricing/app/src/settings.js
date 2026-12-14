import React, { Component } from 'react';
import Input from './components/Input';
import TextArea from './components/TextArea';
import Button from './components/Button'
import fetchWP from './utils/fetchWP';
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs';
import Toggle from 'react-toggle';
import Select from 'react-select';
import { TwitterPicker } from 'react-color';

//Language
const { __, _x, _n, _nx } = wp.i18n;

const caretIcon = (
    <svg className="caret-icon" x="0px" y="0px" width="11.848px" height="6.338px"
        viewBox="351.584 2118.292 11.848 6.338">
        <g>
            <path
                d="M363.311,2118.414c-0.164-0.163-0.429-0.163-0.592,0l-5.205,5.216l-5.215-5.216c-0.163-0.163-0.429-0.163-0.592,0s-0.163,0.429,0,0.592l5.501,5.501c0.082,0.082,0.184,0.123,0.296,0.123c0.103,0,0.215-0.041,0.296-0.123l5.501-5.501C363.474,2118.843,363.474,2118.577,363.311,2118.414L363.311,2118.414z" />
        </g>
    </svg>
);

const activerules = [{ label: wp.i18n.__('All products', 'aco-woo-dynamic-pricing'), value: '' }, { label: wp.i18n.__('All products (Active Rules)', 'aco-woo-dynamic-pricing'), value: 'all_active' }, ...Object.keys(window.awdp_object.activerules).map((key) => {
    return { value: window.awdp_object.activerules[key]['id'], label: window.awdp_object.activerules[key]['name'] };
})];

export default class Settings extends Component {

    constructor(props) {
        super(props);
        this.state = {
            pricing_title: '',
            pricing_price_label: '',
            pricing_quantity_label: '',
            pricing_new_label: '',
            default_fee_label: '',
            discount_message: '',
            discount_description: '',
            discount_item_description: '',
            isHidden: true,
            discount_message_status: false,
            discount_message_once: true,
            tablevaluetextdisable: false,
            dynamicpricing: false,
            variablepricing: false,
            tableposition: 'before_button',
            tablesort: 'ascending_order',
            tablevalue: 'discounted_price',
            tablevaluetext: '',
            tablefontsize: 0,
            awdpLoader: true,
            table_border_color: '',
            hide_coupon_box: false,
            disable_discount: false,
            coupon_interaction: 'both',
            apply_coupon_discount: false,
            enable_dismessage: false,
            dismessage: '',
            dismessage_rule: '',
            dismessage_position: 'before_button',
            dismessage_fontsize: 12,
            dismessage_paddding_lm: 10,
            dismessage_paddding_tp: 10,
            dismessage_radius: 0,
            dismessage_background: '',
            dismessage_color: '',
            wordpress_timezone: false,
            use_regular: false,
            custom_message: '',
            custom_message_status: false,
            showToast: false
        }

        this.handleFormSubmit = this.handleFormSubmit.bind(this);
        this.handleInput = this.handleInput.bind(this);
        this.handleStatusChange = this.handleStatusChange.bind(this);
        this.handleValueText = this.handleValueText.bind(this);
        this.handleDiscMessage = this.handleDiscMessage.bind(this);
        this.handleTimeZone = this.handleTimeZone.bind(this);
        this.handleRegularPrice = this.handleRegularPrice.bind(this);
        this.handleModeChange = this.handleModeChange.bind(this);
        this.handleBorderColor = this.handleBorderColor.bind(this);
        this.handleDisDescBGColor = this.handleDisDescBGColor.bind(this);
        this.handleDisDescColor = this.handleDisDescColor.bind(this);

        this.fetchWP = new fetchWP({
            restURL: window.awdp_object.root,
            restNonce: window.awdp_object.api_nonce,
        });
    }

    handleInput(e) {
        let value = e.target.value;
        let name = e.target.name;
        this.setState({
            [name]: value
        })
    }

    getPickerWrapperClass(color) {
        if (!color) return '';
        return `selected-${color.replace('#', '').toLowerCase()}`;
    }

    handleStatusChange(e) {
        let value = e.target.checked;
        let name = e.target.name;
        this.setState({
            [name]: value
        })
    }

    handleCouponInteractionChange(selected) {
        const mode = selected ? selected.value : 'both';
        this.setState({
            coupon_interaction: mode,
            hide_coupon_box: mode === 'dynamic_pricing_only',
            disable_discount: mode === 'coupons_only'
        });
    }

    handleValueText(e) {
        let value = e.target.checked;
        this.setState({
            tablevaluetextdisable: value
        })
    }

    handleDiscMessage(e) {
        let value = e.target.checked;
        this.setState({
            enable_dismessage: value
        })
    }

    handleTimeZone(e) {
        let value = e.target.checked;
        this.setState({
            wordpress_timezone: value
        })
    }

    handleRegularPrice(e) {
        let value = e.target.checked;
        this.setState({
            use_regular: value
        })
    }

    handleModeChange(e, name) {
        let value = e.value;
        this.setState({
            [name]: value
        })
    }

    handleBorderColor = (color) => {
        this.setState({ table_border_color: color.hex });
    }

    handleDisDescBGColor = (color) => {
        this.setState({ dismessage_background: color.hex });
    }

    handleDisDescColor = (color) => {
        this.setState({ dismessage_color: color.hex });
    }

    handleOfferBorderColor = (color) => {
        this.setState({ offer_border_color: color.hex });
    }

    handleSaveColor = (color, name) => {
        this.setState({ [name]: color.hex });
    }

    handleFormSubmit(e) {
        e.preventDefault();
        let data = this.state;
        this.setState({
            isHidden: false
        });
        this.fetchWP.post('awdp_settings', data)
            .then(
                (json) => {
                    this.setState({
                        pricing_title: (json.pricing_title) ? json.pricing_title : '',
                        pricing_price_label: (json.pricing_price_label) ? json.pricing_price_label : '',
                        pricing_quantity_label: (json.pricing_quantity_label) ? json.pricing_quantity_label : '',
                        pricing_new_label: (json.pricing_new_label) ? json.pricing_new_label : '',
                        default_fee_label: (json.default_fee_label) ? json.default_fee_label : '',
                        discount_message_status: (json.discount_message_status == 1) ? true : false,
                        discount_message_once: (json.discount_message_once == 1) ? true : false,
                        tablevaluetextdisable: (json.tablevaluetextdisable == 1) ? true : false,
                        dynamicpricing: (json.dynamicpricing == 1) ? true : false,
                        variablepricing: (json.variablepricing == 1) ? true : false,
                        discount_message: (json.discount_message) ? json.discount_message : '',
                        discount_description: (json.discount_description) ? json.discount_description : '',
                        discount_item_description: (json.discount_item_description) ? json.discount_item_description : '',
                        tableposition: (json.tableposition) ? json.tableposition : '',
                        tablesort: (json.tablesort) ? json.tablesort : 'ascending_order',
                        tablevalue: (json.tablevalue) ? json.tablevalue : '',
                        tablevaluetext: (json.tablevaluetext) ? json.tablevaluetext : '',
                        tablefontsize: (json.tablefontsize) ? json.tablefontsize : 0,
                        table_border_color: (json.tableborder) ? json.tableborder : '',
                        coupon_interaction: (() => {
                            if (json.coupon_interaction) return json.coupon_interaction;
                            if (json.hide_coupon_box == 1) return 'dynamic_pricing_only';
                            if (json.disable_discount == 1) return 'coupons_only';
                            return 'both';
                        })(),
                        hide_coupon_box: (() => {
                            const mode = json.coupon_interaction
                                ? json.coupon_interaction
                                : (json.hide_coupon_box == 1 ? 'dynamic_pricing_only' : (json.disable_discount == 1 ? 'coupons_only' : 'both'));
                            return mode === 'dynamic_pricing_only';
                        })(),
                        disable_discount: (() => {
                            const mode = json.coupon_interaction
                                ? json.coupon_interaction
                                : (json.hide_coupon_box == 1 ? 'dynamic_pricing_only' : (json.disable_discount == 1 ? 'coupons_only' : 'both'));
                            return mode === 'coupons_only';
                        })(),
                        // apply_coupon_discount: (json.apply_coupon_discount == 1) ? true : false,
                        enable_dismessage: (json.enable_dismessage == 1) ? true : false,
                        dismessage: (json.dismessage) ? json.dismessage : '',
                        dismessage_rule: (json.dismessage_rule) ? json.dismessage_rule : '',
                        dismessage_position: (json.dismessage_position) ? json.dismessage_position : 'before_button',
                        dismessage_fontsize: (json.dismessage_fontsize) ? json.dismessage_fontsize : '',
                        dismessage_paddding_lm: (json.dismessage_paddding_lm) ? json.dismessage_paddding_lm : '',
                        dismessage_paddding_tp: (json.dismessage_paddding_tp) ? json.dismessage_paddding_tp : '',
                        dismessage_radius: (json.dismessage_radius) ? json.dismessage_radius : '',
                        dismessage_background: (json.dismessage_background) ? json.dismessage_background : '',
                        dismessage_color: (json.dismessage_color) ? json.dismessage_color : '',
                        offer_border_color: (json.offer_border_color) ? json.offer_border_color : '',
                        border_top_width: (json.border_top_width) ? json.border_top_width : '',
                        border_right_width: (json.border_right_width) ? json.border_right_width : '',
                        border_bottom_width: (json.border_bottom_width) ? json.border_bottom_width : '',
                        border_left_width: (json.border_left_width) ? json.border_left_width : '',
                        wordpress_timezone: (json.wordpress_timezone == 1) ? true : false,
                        use_regular: (json.use_regular == 1) ? true : false,
                        isHidden: true,
                        custom_message_status: (json.custom_message_status == 1) ? true : false,
                        custom_message: (json.custom_message) ? json.custom_message : '',
                        custom_message_color: (json.custom_message_color) ? json.custom_message_color : '',
                        custom_message_background: (json.custom_message_background) ? json.custom_message_background : '',
                        custom_message_border_color: (json.custom_message_border_color) ? json.custom_message_border_color : '',
                        custom_message_border_left_width: (json.custom_message_border_left_width) ? json.custom_message_border_left_width : '',
                        custom_message_border_bottom_width: (json.custom_message_border_bottom_width) ? json.custom_message_border_bottom_width : '',
                        custom_message_border_right_width: (json.custom_message_border_right_width) ? json.custom_message_border_right_width : '',
                        custom_message_border_top_width: (json.custom_message_border_top_width) ? json.custom_message_border_top_width : '',
                        custom_message_border_radius: (json.custom_message_border_radius) ? json.custom_message_border_radius : '',
                        custom_message_paddding_tp: (json.custom_message_paddding_tp) ? json.custom_message_paddding_tp : '',
                        custom_message_paddding_lm: (json.custom_message_paddding_lm) ? json.custom_message_paddding_lm : '',
                        custom_message_position: (json.custom_message_position) ? json.custom_message_position : '',
                        custom_message_linheight: (json.custom_message_linheight) ? json.custom_message_linheight : '',
                        custom_message_fontsize: (json.custom_message_fontsize) ? json.custom_message_fontsize : '',
                        showToast: true
                    });
                    if (this.toastTimeout) {
                        clearTimeout(this.toastTimeout);
                    }
                    this.toastTimeout = setTimeout(() => {
                        this.setState({ showToast: false });
                    }, 3000);
                }
            );
    }

    componentWillUnmount() {
        if (this.toastTimeout) {
            clearTimeout(this.toastTimeout);
        }
    }

    componentDidMount() {
        this.fetchWP.get('awdp_settings/1')
            .then(
                (json) => {
                    this.setState({
                        awdpLoader: false,
                        pricing_title: (json.pricing_title) ? json.pricing_title : '',
                        pricing_price_label: (json.pricing_price_label) ? json.pricing_price_label : '',
                        pricing_quantity_label: (json.pricing_quantity_label) ? json.pricing_quantity_label : '',
                        pricing_new_label: (json.pricing_new_label) ? json.pricing_new_label : '',
                        default_fee_label: (json.default_fee_label) ? json.default_fee_label : '',
                        discount_message_status: (json.discount_message_status == 1) ? true : false,
                        discount_message_once: (json.discount_message_once == 1) ? true : false,
                        tablevaluetextdisable: (json.tablevaluetextdisable == 1) ? true : false,
                        dynamicpricing: (json.dynamicpricing == 1) ? true : false,
                        variablepricing: (json.variablepricing == 1) ? true : false,
                        discount_message: (json.discount_message) ? json.discount_message : '',
                        discount_description: (json.discount_description) ? json.discount_description : '',
                        discount_item_description: (json.discount_item_description) ? json.discount_item_description : '',
                        tableposition: (json.tableposition) ? json.tableposition : '',
                        tablesort: (json.tablesort) ? json.tablesort : 'ascending_order',
                        tablevalue: (json.tablevalue) ? json.tablevalue : '',
                        tablevaluetext: (json.tablevaluetext) ? json.tablevaluetext : '',
                        tablefontsize: (json.tablefontsize) ? json.tablefontsize : 0,
                        table_border_color: (json.tableborder) ? json.tableborder : '',
                        coupon_interaction: (() => {
                            if (json.coupon_interaction) return json.coupon_interaction;
                            if (json.hide_coupon_box == 1) return 'dynamic_pricing_only';
                            if (json.disable_discount == 1) return 'coupons_only';
                            return 'both';
                        })(),
                        hide_coupon_box: (() => {
                            const mode = json.coupon_interaction
                                ? json.coupon_interaction
                                : (json.hide_coupon_box == 1 ? 'dynamic_pricing_only' : (json.disable_discount == 1 ? 'coupons_only' : 'both'));
                            return mode === 'dynamic_pricing_only';
                        })(),
                        disable_discount: (() => {
                            const mode = json.coupon_interaction
                                ? json.coupon_interaction
                                : (json.hide_coupon_box == 1 ? 'dynamic_pricing_only' : (json.disable_discount == 1 ? 'coupons_only' : 'both'));
                            return mode === 'coupons_only';
                        })(),
                        // apply_coupon_discount: (json.apply_coupon_discount == 1) ? true : false,
                        enable_dismessage: (json.enable_dismessage == 1) ? true : false,
                        dismessage: (json.dismessage) ? json.dismessage : '',
                        dismessage_rule: (json.dismessage_rule) ? json.dismessage_rule : '',
                        dismessage_position: (json.dismessage_position) ? json.dismessage_position : 'before_button',
                        dismessage_fontsize: (json.dismessage_fontsize) ? json.dismessage_fontsize : '',
                        dismessage_paddding_lm: (json.dismessage_paddding_lm) ? json.dismessage_paddding_lm : '',
                        dismessage_paddding_tp: (json.dismessage_paddding_tp) ? json.dismessage_paddding_tp : '',
                        dismessage_radius: (json.dismessage_radius) ? json.dismessage_radius : '',
                        dismessage_background: (json.dismessage_background) ? json.dismessage_background : '',
                        dismessage_color: (json.dismessage_color) ? json.dismessage_color : '',
                        offer_border_color: (json.offer_border_color) ? json.offer_border_color : '',
                        border_top_width: (json.border_top_width) ? json.border_top_width : '',
                        border_right_width: (json.border_right_width) ? json.border_right_width : '',
                        border_bottom_width: (json.border_bottom_width) ? json.border_bottom_width : '',
                        border_left_width: (json.border_left_width) ? json.border_left_width : '',
                        wordpress_timezone: (json.wordpress_timezone == 1) ? true : false,
                        use_regular: (json.use_regular == 1) ? true : false,
                        custom_message_status: (json.custom_message_status == 1) ? true : false,
                        custom_message: (json.custom_message) ? json.custom_message : '',
                        custom_message_color: (json.custom_message_color) ? json.custom_message_color : '',
                        custom_message_background: (json.custom_message_background) ? json.custom_message_background : '',
                        custom_message_border_color: (json.custom_message_border_color) ? json.custom_message_border_color : '',
                        custom_message_border_left_width: (json.custom_message_border_left_width) ? json.custom_message_border_left_width : '',
                        custom_message_border_bottom_width: (json.custom_message_border_bottom_width) ? json.custom_message_border_bottom_width : '',
                        custom_message_border_right_width: (json.custom_message_border_right_width) ? json.custom_message_border_right_width : '',
                        custom_message_border_top_width: (json.custom_message_border_top_width) ? json.custom_message_border_top_width : '',
                        custom_message_border_radius: (json.custom_message_border_radius) ? json.custom_message_border_radius : '',
                        custom_message_paddding_tp: (json.custom_message_paddding_tp) ? json.custom_message_paddding_tp : '',
                        custom_message_paddding_lm: (json.custom_message_paddding_lm) ? json.custom_message_paddding_lm : '',
                        custom_message_position: (json.custom_message_position) ? json.custom_message_position : '',
                        custom_message_linheight: (json.custom_message_linheight) ? json.custom_message_linheight : '',
                        custom_message_fontsize: (json.custom_message_fontsize) ? json.custom_message_fontsize : '',
                    });
                }
            );
    };

    render() {
        let posOptions = [
            // { label: wp.i18n.__('Before product', 'aco-woo-dynamic-pricing'), value: 'before_product' },
            // { label: wp.i18n.__('Before product summary', 'aco-woo-dynamic-pricing'), value: 'before_product_summary' },
            { label: wp.i18n.__('In product summary', 'aco-woo-dynamic-pricing'), value: 'in_product_summary' },
            { label: wp.i18n.__('Before add to cart form', 'aco-woo-dynamic-pricing'), value: 'before_form' },
            { label: wp.i18n.__('Before variations from', 'aco-woo-dynamic-pricing'), value: 'before_variations_form' },
            { label: wp.i18n.__('Before add to cart button', 'aco-woo-dynamic-pricing'), value: 'before_button' },
            { label: wp.i18n.__('After add to cart button', 'aco-woo-dynamic-pricing'), value: 'after_button' },
            { label: wp.i18n.__('After variations from', 'aco-woo-dynamic-pricing'), value: 'after_variations_form' },
            { label: wp.i18n.__('After add to cart form', 'aco-woo-dynamic-pricing'), value: 'after_form' },
            { label: wp.i18n.__('Product meta start', 'aco-woo-dynamic-pricing'), value: 'meta_start' },
            { label: wp.i18n.__('Product meta end', 'aco-woo-dynamic-pricing'), value: 'meta_end' },
            { label: wp.i18n.__('After product summary', 'aco-woo-dynamic-pricing'), value: 'after_product_summary' },
            // { label: wp.i18n.__('After product', 'aco-woo-dynamic-pricing'), value: 'after_product' }
        ];
        let viewOptions = [
            { label: wp.i18n.__('Discounted Price', 'aco-woo-dynamic-pricing'), value: 'discounted_price' },
            { label: wp.i18n.__('Discount Value', 'aco-woo-dynamic-pricing'), value: 'discount_value' },
            { label: wp.i18n.__('Both Discount Value and Price', 'aco-woo-dynamic-pricing'), value: 'discount_both' }
        ];
        let sortOptions = [
            { label: wp.i18n.__('Ascending', 'aco-woo-dynamic-pricing'), value: 'ascending_order' },
            { label: wp.i18n.__('Descending', 'aco-woo-dynamic-pricing'), value: 'descending_order' }
        ];
        let fontOptions = [
            { label: wp.i18n.__('Use default size', 'aco-woo-dynamic-pricing'), value: '0' },
            { label: wp.i18n.__('12px', 'aco-woo-dynamic-pricing'), value: '12' },
            { label: wp.i18n.__('14px', 'aco-woo-dynamic-pricing'), value: '14' },
            { label: wp.i18n.__('16px', 'aco-woo-dynamic-pricing'), value: '16' },
            { label: wp.i18n.__('18px', 'aco-woo-dynamic-pricing'), value: '18' },
            { label: wp.i18n.__('20px', 'aco-woo-dynamic-pricing'), value: '20' },
            { label: wp.i18n.__('22px', 'aco-woo-dynamic-pricing'), value: '22' },
            { label: wp.i18n.__('24px', 'aco-woo-dynamic-pricing'), value: '24' }
        ];
        let msgOptions = [
            // { label: wp.i18n.__('Before product', 'aco-woo-dynamic-pricing'), value: 'before_product' },
            // { label: wp.i18n.__('Before product summary', 'aco-woo-dynamic-pricing'), value: 'before_product_summary' },
            { label: wp.i18n.__('In product summary', 'aco-woo-dynamic-pricing'), value: 'in_product_summary' },
            { label: wp.i18n.__('Before add to cart form', 'aco-woo-dynamic-pricing'), value: 'before_form' },
            // { label: wp.i18n.__('Before variations from', 'aco-woo-dynamic-pricing'), value: 'before_variations_form' },
            { label: wp.i18n.__('Before add to cart button', 'aco-woo-dynamic-pricing'), value: 'before_button' },
            { label: wp.i18n.__('After add to cart button', 'aco-woo-dynamic-pricing'), value: 'after_button' },
            // { label: wp.i18n.__('After variations from', 'aco-woo-dynamic-pricing'), value: 'after_variations_form' },
            { label: wp.i18n.__('After add to cart form', 'aco-woo-dynamic-pricing'), value: 'after_form' },
            { label: wp.i18n.__('Product meta start', 'aco-woo-dynamic-pricing'), value: 'meta_start' },
            { label: wp.i18n.__('Product meta end', 'aco-woo-dynamic-pricing'), value: 'meta_end' },
            { label: wp.i18n.__('After product summary', 'aco-woo-dynamic-pricing'), value: 'after_product_summary' },
            // { label: wp.i18n.__('After product', 'aco-woo-dynamic-pricing'), value: 'after_product' }
        ];
        let alignOptions = [
            { label: wp.i18n.__('Left', 'aco-woo-dynamic-pricing'), value: 'left' },
            { label: wp.i18n.__('Center', 'aco-woo-dynamic-pricing'), value: 'center' },
            { label: wp.i18n.__('Right', 'aco-woo-dynamic-pricing'), value: 'right' },
        ];
        if (this.state.awdpLoader) {
            return (
                <div className="awdp_settings clearfix" style={{ minHeight: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div className="awdp_contentLoader" style={{ position: 'static', minHeight: 'auto' }}><span className="awdp-loader-ring" /></div>
                </div>
            );
        }

        return (
            <div className="awdp_settings clearfix">
                <Tabs>

                    <TabList>
                        <Tab>{wp.i18n.__('General Settings', 'aco-woo-dynamic-pricing')}</Tab>
                        <Tab>{wp.i18n.__('Pricing Table', 'aco-woo-dynamic-pricing')}</Tab>
                        <Tab>{wp.i18n.__('Offer Description', 'aco-woo-dynamic-pricing')}</Tab>
                        <Tab>{wp.i18n.__('You\'ve Saved Text', 'aco-woo-dynamic-pricing')}</Tab>
                        <Tab>{wp.i18n.__('Timezone Settings', 'aco-woo-dynamic-pricing')}</Tab>
                        {/* <Tab>{wp.i18n.__('Advanced Settings', 'aco-woo-dynamic-pricing')}<span className="wdp-new">{wp.i18n.__('NEW', 'aco-woo-dynamic-pricing')}</span></Tab> */}
                    </TabList>

                    <TabPanel>
                        <div className="awdp_field_group">
                            <div className="awdp_group_label">
                                <h4 className="form-label">{wp.i18n.__('General Settings', 'aco-woo-dynamic-pricing')}</h4>
                            </div>
                            <div className="awdp_group_content">
                                <div className="form-group">
                                    <Input inputType={'text'}
                                        name={'default_fee_label'}
                                        title={wp.i18n.__('Discount Label', 'aco-woo-dynamic-pricing')}
                                        value={this.state.default_fee_label}
                                        placeholder={'Discount Label'}
                                        handleChange={this.handleInput} />
                                    <p className="defaultText marginTop"><span>{wp.i18n.__('Default Text:', 'aco-woo-dynamic-pricing')}</span> {wp.i18n.__('Discount', 'aco-woo-dynamic-pricing')}</p>
                                </div>
                                <div className="form-group display_message">
                                    <label className="form-label">{wp.i18n.__('Coupon Interaction', 'aco-woo-dynamic-pricing')}</label>
                                    <Select
                                        name={'coupon_interaction'}
                                        classNamePrefix="awdp_discount"
                                        className="awdp_selectList awdp_simpleSelect"
                                        isSearchable={false}
                                        value={[{
                                            value: 'both',
                                            label: wp.i18n.__('Apply both Dynamic Pricing discounts and WooCommerce coupons', 'aco-woo-dynamic-pricing')
                                        }, {
                                            value: 'dynamic_pricing_only',
                                            label: wp.i18n.__('Apply Dynamic Pricing discounts only (ignore WooCommerce coupons)', 'aco-woo-dynamic-pricing')
                                        }, {
                                            value: 'coupons_only',
                                            label: wp.i18n.__('Apply WooCommerce coupons only (ignore Dynamic Pricing when a coupon is applied)', 'aco-woo-dynamic-pricing')
                                        }].find((option) => option.value === this.state.coupon_interaction) || {
                                            value: 'both',
                                            label: wp.i18n.__('Apply both Dynamic Pricing discounts and WooCommerce coupons', 'aco-woo-dynamic-pricing')
                                        }}
                                        onChange={(selected) => this.handleCouponInteractionChange(selected)}
                                        options={[
                                            {
                                                value: 'both',
                                                label: wp.i18n.__('Apply both Dynamic Pricing discounts and WooCommerce coupons', 'aco-woo-dynamic-pricing')
                                            },
                                            {
                                                value: 'dynamic_pricing_only',
                                                label: wp.i18n.__('Apply Dynamic Pricing discounts only (ignore WooCommerce coupons)', 'aco-woo-dynamic-pricing')
                                            },
                                            {
                                                value: 'coupons_only',
                                                label: wp.i18n.__('Apply WooCommerce coupons only (ignore Dynamic Pricing when a coupon is applied)', 'aco-woo-dynamic-pricing')
                                            }
                                        ]}
                                    />
                                    <p className="defaultText">
                                        <span>
                                            {this.state.coupon_interaction === 'dynamic_pricing_only'
                                                ? wp.i18n.__('Hides the coupon field and blocks store coupons so only Dynamic Pricing discounts apply on cart, checkout, and order totals.', 'aco-woo-dynamic-pricing')
                                                : this.state.coupon_interaction === 'coupons_only'
                                                    ? wp.i18n.__('When a normal WooCommerce coupon is applied, Dynamic Pricing rules are skipped for cart, checkout, and order totals.', 'aco-woo-dynamic-pricing')
                                                    : wp.i18n.__('Default: Dynamic Pricing discounts and WooCommerce coupons can stack together on cart, checkout, and order totals.', 'aco-woo-dynamic-pricing')}
                                        </span>
                                    </p>
                                </div>
                                <div className="form-group display_message">
                                    <label className="form-label">{wp.i18n.__('Use regular price as the original/struck-through price', 'aco-woo-dynamic-pricing')}</label>
                                    <Toggle
                                        name={'use_regular'}
                                        icons={false}
                                        value={this.state.use_regular}
                                        checked={this.state.use_regular}
                                        onChange={this.handleRegularPrice} />
                                    <p className="helpTextSettings">{wp.i18n.__('When a plugin discount is applied to a sale item, the sale price is struck through by default. Enable this to strike through the regular price instead. Discount calculations are not changed. Products without a plugin discount keep WooCommerce\'s native price display.', 'aco-woo-dynamic-pricing')}</p>
                                </div>
                                <div className="form-group display_message">
                                    <label className="form-label">{wp.i18n.__('Show discount applied message on cart page', 'aco-woo-dynamic-pricing')}</label>
                                    <Toggle
                                        name={'discount_message_status'}
                                        icons={false}
                                        value={this.state.discount_message_status}
                                        checked={this.state.discount_message_status}
                                        onChange={this.handleStatusChange} />
                                    <p className="defaultText"><span>{wp.i18n.__('Default Text:', 'aco-woo-dynamic-pricing')}</span> {(this.state.default_fee_label == 'Discount' || this.state.default_fee_label == '') ? wp.i18n.__('Discount has been applied!', 'aco-woo-dynamic-pricing') : wp.i18n.__('Discount "' + (this.state.default_fee_label ? this.state.default_fee_label : 'Discount') + '" has been applied!', 'aco-woo-dynamic-pricing')}</p>
                                </div>
                                {this.state.discount_message_status && (
                                    <div className="form-group display_message">
                                        <label className="form-label">{wp.i18n.__('Show notice once per checkout session', 'aco-woo-dynamic-pricing')}</label>
                                        <Toggle
                                            name={'discount_message_once'}
                                            icons={false}
                                            value={this.state.discount_message_once}
                                            checked={this.state.discount_message_once}
                                            onChange={this.handleStatusChange} />
                                        <p className="defaultText"><span>{wp.i18n.__('If disabled, notice will display on cart page refresh while discount is active.', 'aco-woo-dynamic-pricing')}</span></p>
                                    </div>
                                )}
                                <div className="form-group message_field">
                                    <label className="form-label">{wp.i18n.__('Message', 'aco-woo-dynamic-pricing')}</label>
                                    <TextArea
                                        name={'discount_message'}
                                        value={this.state.discount_message}
                                        placeholder={'Message'}
                                        disabled={!this.state.discount_message_status ? 'disabled' : ''}
                                        maxlength={1500}
                                        handleChange={this.handleInput} />
                                    <p className="helpTextSettings"><span>{wp.i18n.__('Use', 'aco-woo-dynamic-pricing')}</span> [label] <span>{wp.i18n.__('for label name', 'aco-woo-dynamic-pricing')}</span></p>
                                    {(this.state.discount_message) ?
                                        <p className="helpTextSettings"><span>{wp.i18n.__('Message:', 'aco-woo-dynamic-pricing')} </span>{this.state.discount_message.replace('[label]', this.state.default_fee_label ? this.state.default_fee_label : 'Discount')}</p>
                                        : ''}
                                </div>
                            </div>
                            <div className="awdp_save_changes">
                                <Button action={
                                    this.handleFormSubmit}
                                    type={'primary'}
                                    title={wp.i18n.__('Save Changes', 'aco-woo-dynamic-pricing')}
                                    loading={!this.state.isHidden}
                                    disabled={!this.state.isHidden}
                                />
                            </div>
                        </div>
                    </TabPanel>

                    <TabPanel>
                        <div className="awdp_field_group">
                            <div className="awdp_group_label">
                                <h4 className="form-label">{wp.i18n.__('Pricing Table Settings', 'aco-woo-dynamic-pricing')}</h4>
                            </div>
                            <div className="awdp_group_content">
                                <div className="form-group">
                                    <label className="form-label">{wp.i18n.__('Pricing Table Position', 'aco-woo-dynamic-pricing')}</label>
                                    <Select
                                        value={posOptions.filter(e => e.value == this.state.tableposition)}
                                        name={'tableposition'}
                                        className="awdp_selectList"
                                        classNamePrefix="awdp_discount"
                                        isSearchable={false}
                                        placeholder={wp.i18n.__('Select Position', 'aco-woo-dynamic-pricing')}
                                        onChange={(value) => {
                                            this.handleModeChange(value, 'tableposition')
                                        }}
                                        options={posOptions}
                                    />
                                    <p className="defaultText"><span>{wp.i18n.__('Default:', 'aco-woo-dynamic-pricing')}</span> {wp.i18n.__('Before add to cart button', 'aco-woo-dynamic-pricing')}</p>
                                    {(this.state.tableposition == 'before_variations_form' || this.state.tableposition == 'after_variations_form') ?
                                        <p className="helpTextSettings"><span>{wp.i18n.__('*Pricing table will be shown only on products page with variations.', 'aco-woo-dynamic-pricing')}</span></p>
                                        : ''}
                                </div>
                                <div className="form-group">
                                    <label className="form-label">{wp.i18n.__('Pricing Table Value Sorting (Sort Based on Product Quantity Range)', 'aco-woo-dynamic-pricing')}</label>
                                    <Select
                                        value={sortOptions.filter(e => e.value == this.state.tablesort)}
                                        name={'tablesort'}
                                        className="awdp_selectList"
                                        classNamePrefix="awdp_discount"
                                        isSearchable={false}
                                        placeholder={wp.i18n.__('Select Order', 'aco-woo-dynamic-pricing')}
                                        onChange={(value) => {
                                            this.handleModeChange(value, 'tablesort')
                                        }}
                                        options={sortOptions}
                                    />
                                    <p className="defaultText"><span>{wp.i18n.__('Default:', 'aco-woo-dynamic-pricing')}</span> {wp.i18n.__('Ascending', 'aco-woo-dynamic-pricing')}</p>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">{wp.i18n.__('Pricing Table Value Display', 'aco-woo-dynamic-pricing')}</label>
                                    <Select
                                        value={viewOptions.filter(e => e.value == this.state.tablevalue)}
                                        name={'tablevalue'}
                                        className="awdp_selectList"
                                        classNamePrefix="awdp_discount"
                                        isSearchable={false}
                                        placeholder={wp.i18n.__('Select View', 'aco-woo-dynamic-pricing')}
                                        onChange={(value) => {
                                            this.handleModeChange(value, 'tablevalue')
                                        }}
                                        options={viewOptions}
                                    />
                                    <p className="defaultText"><span>{wp.i18n.__('Default:', 'aco-woo-dynamic-pricing')}</span> {wp.i18n.__('Discounted Price', 'aco-woo-dynamic-pricing')}</p>
                                </div>
                                <div className="form-group display_message">
                                    <label className="form-label">{wp.i18n.__('Hide Pricing Table Value Text', 'aco-woo-dynamic-pricing')}</label>
                                    <Toggle
                                        name={'status'}
                                        icons={false}
                                        value={this.state.tablevaluetextdisable}
                                        checked={this.state.tablevaluetextdisable}
                                        onChange={this.handleValueText} />
                                    <p className="defaultText">{wp.i18n.__('If enabled no texts will be shown after the value', 'aco-woo-dynamic-pricing')}</p>
                                </div>
                                <div className="form-group display_message">
                                    <label className="form-label">{wp.i18n.__('Update Pricing Table Values on Variation Change', 'aco-woo-dynamic-pricing')}</label>
                                    <Toggle
                                        name={'variablepricing'}
                                        icons={false}
                                        value={this.state.variablepricing}
                                        checked={this.state.variablepricing}
                                        onChange={this.handleStatusChange} />
                                    <p className="defaultText">{wp.i18n.__('Will update pricing table values based on selected variation', 'aco-woo-dynamic-pricing')}</p>
                                </div>
                                <div className="form-group display_message">
                                    <label className="form-label">{wp.i18n.__('Enable Realtime Pricing', 'aco-woo-dynamic-pricing')}</label>
                                    <Toggle
                                        name={'dynamicpricing'}
                                        icons={false}
                                        value={this.state.dynamicpricing}
                                        checked={this.state.dynamicpricing}
                                        onChange={this.handleStatusChange} />
                                    <p className="defaultText">{wp.i18n.__('Change the price of the product when the user changes the quantity', 'aco-woo-dynamic-pricing')}</p>
                                </div>

                                {this.state.tablevalue != 'discounted_price' && !this.state.tablevaluetextdisable ?
                                    <div className="form-group">
                                        {/* <label className="form-label">{wp.i18n.__('Pricing Table Value Text* (Suffix Text)', 'aco-woo-dynamic-pricing')}</label> */}
                                        <Input inputType={'text'}
                                            name={'tablevaluetext'}
                                            title={wp.i18n.__('Pricing Table Value Text* (Suffix Text)', 'aco-woo-dynamic-pricing')}
                                            value={this.state.tablevaluetext}
                                            placeholder={'Value Text'}
                                            handleChange={this.handleInput} />
                                        <p className="defaultText marginTop"><span>{wp.i18n.__('Default Text:', 'aco-woo-dynamic-pricing')}</span> {wp.i18n.__('Depends on Discount Type', 'aco-woo-dynamic-pricing')}</p>
                                    </div>
                                    :
                                    ''
                                }

                                <div className="form-group">
                                    {/* <label className="form-label">{wp.i18n.__('Pricing Table Title', 'aco-woo-dynamic-pricing')}</label> */}
                                    <Input inputType={'text'}
                                        name={'pricing_title'}
                                        title={wp.i18n.__('Pricing Table Title', 'aco-woo-dynamic-pricing')}
                                        value={this.state.pricing_title}
                                        placeholder={'Table Title'}
                                        handleChange={this.handleInput} />
                                    <p className="defaultText marginTop"><span>{wp.i18n.__('Default Text:', 'aco-woo-dynamic-pricing')}</span> {wp.i18n.__('Quantity Discounts', 'aco-woo-dynamic-pricing')}</p>
                                </div>
                                <div className="form-group">
                                    {/* <label className="form-label">{wp.i18n.__('Price Label', 'aco-woo-dynamic-pricing')}</label> */}
                                    <Input inputType={'text'}
                                        name={'pricing_price_label'}
                                        title={wp.i18n.__('Price Label', 'aco-woo-dynamic-pricing')}
                                        value={this.state.pricing_price_label}
                                        placeholder={'Price Label'}
                                        handleChange={this.handleInput} />
                                    <p className="defaultText marginTop"><span>{wp.i18n.__('Default Text:', 'aco-woo-dynamic-pricing')}</span> {wp.i18n.__('Price', 'aco-woo-dynamic-pricing')}</p>
                                </div>
                                <div className="form-group">
                                    {/* <label className="form-label">{wp.i18n.__('Quantity Label', 'aco-woo-dynamic-pricing')}</label> */}
                                    <Input inputType={'text'}
                                        name={'pricing_quantity_label'}
                                        title={wp.i18n.__('Quantity Label', 'aco-woo-dynamic-pricing')}
                                        value={this.state.pricing_quantity_label}
                                        placeholder={'Quantity Label'}
                                        handleChange={this.handleInput} />
                                    <p className="defaultText marginTop"><span>{wp.i18n.__('Default Text:', 'aco-woo-dynamic-pricing')}</span> {wp.i18n.__('Quantity', 'aco-woo-dynamic-pricing')}</p>
                                </div>
                                {this.state.tablevalue == 'discount_both' ?
                                    <div className="form-group">
                                        {/* <label className="form-label">{wp.i18n.__('Price Label (Third Column Title)', 'aco-woo-dynamic-pricing')}</label> */}
                                        <Input inputType={'text'}
                                            name={'pricing_new_label'}
                                            title={wp.i18n.__('Price Label (Third Column Title)', 'aco-woo-dynamic-pricing')}
                                            value={this.state.pricing_new_label}
                                            placeholder={'Price Label'}
                                            handleChange={this.handleInput} />
                                        <p className="defaultText marginTop"><span>{wp.i18n.__('Default Text:', 'aco-woo-dynamic-pricing')}</span> {wp.i18n.__('Price', 'aco-woo-dynamic-pricing')}</p>
                                    </div>
                                    :
                                    ''
                                }
                                <div className="form-group">
                                    <label className="form-label">{wp.i18n.__('Font size', 'aco-woo-dynamic-pricing')}</label>
                                    <Select
                                        value={fontOptions.filter(e => e.value == this.state.tablefontsize)}
                                        name={'tablefontsize'}
                                        className="awdp_selectList"
                                        classNamePrefix="awdp_discount"
                                        isSearchable={false}
                                        placeholder={wp.i18n.__('Select View', 'aco-woo-dynamic-pricing')}
                                        onChange={(value) => {
                                            this.handleModeChange(value, 'tablefontsize')
                                        }}
                                        options={fontOptions}
                                    />
                                    <p className="defaultText">{wp.i18n.__('If not selected, default font size will be used.', 'aco-woo-dynamic-pricing')}</p>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">{wp.i18n.__('Border Color', 'aco-woo-dynamic-pricing')}</label>
                                    <div className={`awdp-twitter-picker-wrapper ${this.getPickerWrapperClass(this.state.table_border_color)}`} style={{ '--selected-color': this.state.table_border_color }}>
                                        <TwitterPicker
                                            name={'table_border_color'}
                                            color={this.state.table_border_color}
                                            triangle={'hide'}
                                            colors={['#000000', '#404040', '#999999', '#cccccc', '#eaeaea', '#ff0707', '#009CE0', '#0062b1']}
                                            onChangeComplete={this.handleBorderColor}
                                        />
                                    </div>
                                </div>
                                <div className="form-group settings-message">
                                    {/* <label className="form-label">{wp.i18n.__('Quantity Type: Cart Items Count - table Description (shown below pricing table)', 'aco-woo-dynamic-pricing')}</label> */}
                                    <Input inputType={'text'}
                                        name={'discount_description'}
                                        title={wp.i18n.__('Quantity Type: Cart Items Count - table Description (shown below pricing table)', 'aco-woo-dynamic-pricing')}
                                        value={this.state.discount_description}
                                        placeholder={'Message'}
                                        handleChange={this.handleInput} />
                                    <p className="defaultText marginTop"><span>{wp.i18n.__('Default Text:', 'aco-woo-dynamic-pricing')}</span> {this.state.pricing_quantity_label ? this.state.pricing_quantity_label : 'Quantity'} {wp.i18n.__(' refers to discounted items (products with discount) individual count on cart.', 'aco-woo-dynamic-pricing')}</p>
                                </div>
                                <div className="form-group settings-message">
                                    {/* <label className="form-label">{wp.i18n.__('Quantity Type: Cart Quantity - table Description (shown below pricing table)', 'aco-woo-dynamic-pricing')}</label> */}
                                    <Input inputType={'text'}
                                        name={'discount_item_description'}
                                        title={wp.i18n.__('Quantity Type: Cart Quantity - table Description (shown below pricing table)', 'aco-woo-dynamic-pricing')}
                                        value={this.state.discount_item_description}
                                        placeholder={'Message'}
                                        handleChange={this.handleInput} />
                                    <p className="defaultText marginTop"><span>{wp.i18n.__('Default Text:', 'aco-woo-dynamic-pricing')}</span> {this.state.pricing_quantity_label ? this.state.pricing_quantity_label : 'Quantity'} {wp.i18n.__(' refers to discounted items (products with discount) total quantity on cart.', 'aco-woo-dynamic-pricing')}</p>
                                </div>
                            </div>
                            <div className="awdp_save_changes">
                                <Button action={
                                    this.handleFormSubmit}
                                    type={'primary'}
                                    title={wp.i18n.__('Save Changes', 'aco-woo-dynamic-pricing')}
                                    loading={!this.state.isHidden}
                                    disabled={!this.state.isHidden}
                                />
                            </div>
                        </div>
                    </TabPanel>

                    <TabPanel>
                        <div className="awdp_field_group">
                            <div className="awdp_group_label">
                                <h4 className="form-label">{wp.i18n.__('Offer Description Display Settings (Single Page)', 'aco-woo-dynamic-pricing')}</h4>
                            </div>
                            <div className="awdp_group_content">
                                <p className="off-desc">{wp.i18n.__('Highlight your discount offers with custom offer messages on your product detail page. Add captions, texts, keywords etc that can catch customers attention.', 'aco-woo-dynamic-pricing')}</p>
                                <div className="form-group display_message">
                                    <label className="form-label">{wp.i18n.__('Show offer description on detail page', 'aco-woo-dynamic-pricing')}</label>
                                    <Toggle
                                        name={'status'}
                                        icons={false}
                                        value={this.state.enable_dismessage}
                                        checked={this.state.enable_dismessage}
                                        onChange={this.handleDiscMessage} />
                                </div>
                                <div className="form-group message_field">
                                    <label className="form-label">{wp.i18n.__('Text', 'aco-woo-dynamic-pricing')}</label>
                                    <TextArea
                                        name={'dismessage'}
                                        value={this.state.dismessage}
                                        placeholder={'Message'}
                                        maxlength={1500}
                                        disabled={!this.state.enable_dismessage ? 'disabled' : ''}
                                        handleChange={this.handleInput} />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">{wp.i18n.__('Pricing Rule', 'aco-woo-dynamic-pricing')}</label>
                                    <Select
                                        value={activerules.filter(e => e.value == this.state.dismessage_rule)}
                                        name={'dismessage_rule'}
                                        className="awdp_selectList"
                                        classNamePrefix="awdp_discount"
                                        isSearchable={false}
                                        placeholder={wp.i18n.__('Select Position', 'aco-woo-dynamic-pricing')}
                                        onChange={(value) => {
                                            this.handleModeChange(value, 'dismessage_rule')
                                        }}
                                        options={activerules}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="form-label">{wp.i18n.__('Position', 'aco-woo-dynamic-pricing')}</label>
                                    <Select
                                        value={msgOptions.filter(e => e.value == this.state.dismessage_position)}
                                        name={'dismessage_position'}
                                        className="awdp_selectList"
                                        classNamePrefix="awdp_discount"
                                        isSearchable={false}
                                        placeholder={wp.i18n.__('Select Position', 'aco-woo-dynamic-pricing')}
                                        onChange={(value) => {
                                            this.handleModeChange(value, 'dismessage_position')
                                        }}
                                        options={msgOptions}
                                    />
                                    <p className="defaultText"><span>{wp.i18n.__('Default:', 'aco-woo-dynamic-pricing')}</span> {wp.i18n.__('Before add to cart form', 'aco-woo-dynamic-pricing')}</p>
                                </div>
                                <div className="form-group three-column">
                                    {/* <div className="form-group"> */}
                                    {/* <label className="form-label">{wp.i18n.__('Font Size', 'aco-woo-dynamic-pricing')}</label> */}
                                    <Input inputType={'number'}
                                        name={'dismessage_fontsize'}
                                        title={wp.i18n.__('Font Size', 'aco-woo-dynamic-pricing')}
                                        value={this.state.dismessage_fontsize}
                                        placeholder={wp.i18n.__('Font Size', 'aco-woo-dynamic-pricing')}
                                        handleChange={this.handleInput}
                                        maxlength='8' />
                                    {/* </div>
                                    <div className="form-group"> */}
                                    {/* <label className="form-label">{wp.i18n.__('Padding (Left/Right)', 'aco-woo-dynamic-pricing')}</label> */}
                                    <Input inputType={'number'}
                                        name={'dismessage_paddding_lm'}
                                        title={wp.i18n.__('Padding (Left/Right)', 'aco-woo-dynamic-pricing')}
                                        value={this.state.dismessage_paddding_lm}
                                        placeholder={wp.i18n.__('Padding', 'aco-woo-dynamic-pricing')}
                                        handleChange={this.handleInput}
                                        maxlength='8' />
                                    {/* </div>
                                    <div className="form-group"> */}
                                    {/* <label className="form-label">{wp.i18n.__('Padding (Top/Bottom)', 'aco-woo-dynamic-pricing')}</label> */}
                                    <Input inputType={'number'}
                                        name={'dismessage_paddding_tp'}
                                        title={wp.i18n.__('Padding (Top/Bottom)', 'aco-woo-dynamic-pricing')}
                                        value={this.state.dismessage_paddding_tp}
                                        placeholder={wp.i18n.__('Padding', 'aco-woo-dynamic-pricing')}
                                        handleChange={this.handleInput}
                                        maxlength='8' />
                                    {/* </div> */}
                                </div>
                                <div className="form-group three-column">
                                    {/* <div className="form-group"> */}
                                    {/* <label className="form-label">{wp.i18n.__('Border Radius', 'aco-woo-dynamic-pricing')}</label> */}
                                    <Input inputType={'number'}
                                        name={'dismessage_radius'}
                                        title={wp.i18n.__('Border Radius', 'aco-woo-dynamic-pricing')}
                                        value={this.state.dismessage_radius}
                                        placeholder={wp.i18n.__('Border Radius', 'aco-woo-dynamic-pricing')}
                                        handleChange={this.handleInput}
                                        maxlength='8' />
                                    {/* </div> */}
                                </div>
                                <div className="form-group four-column">
                                    <div className="form-group">
                                        <label className="form-label">{wp.i18n.__('Border Top Width', 'aco-woo-dynamic-pricing')}</label>
                                        <Input inputType={'number'}
                                            name={'border_top_width'}
                                            value={this.state.border_top_width}
                                            placeholder={wp.i18n.__('Border Top', 'aco-woo-dynamic-pricing')}
                                            handleChange={this.handleInput}
                                            maxlength='8' />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">{wp.i18n.__('Border Right Width', 'aco-woo-dynamic-pricing')}</label>
                                        <Input inputType={'number'}
                                            name={'border_right_width'}
                                            value={this.state.border_right_width}
                                            placeholder={wp.i18n.__('Border Right Width', 'aco-woo-dynamic-pricing')}
                                            handleChange={this.handleInput}
                                            maxlength='8' />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">{wp.i18n.__('Border Bottom', 'aco-woo-dynamic-pricing')}</label>
                                        <Input inputType={'number'}
                                            name={'border_bottom_width'}
                                            value={this.state.border_bottom_width}
                                            placeholder={wp.i18n.__('Border Bottom Width', 'aco-woo-dynamic-pricing')}
                                            handleChange={this.handleInput}
                                            maxlength='8' />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">{wp.i18n.__('Border Left', 'aco-woo-dynamic-pricing')}</label>
                                        <Input inputType={'number'}
                                            name={'border_left_width'}
                                            value={this.state.border_left_width}
                                            placeholder={wp.i18n.__('Border Left Width', 'aco-woo-dynamic-pricing')}
                                            handleChange={this.handleInput}
                                            maxlength='8' />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">{wp.i18n.__('Border Color', 'aco-woo-dynamic-pricing')}</label>
                                    <div className={`awdp-twitter-picker-wrapper ${this.getPickerWrapperClass(this.state.offer_border_color)}`} style={{ '--selected-color': this.state.offer_border_color }}>
                                        <TwitterPicker
                                            name={'offer_border_color'}
                                            color={this.state.offer_border_color}
                                            triangle={'hide'}
                                            colors={['#000000', '#999999', '#ffffff', '#ff0707', '#fcdc00', '#A4DD00', '#194d33', '#68CCCA', '#009CE0', '#0062b1', '#AEA1FF', '#fda1ff']}
                                            onChangeComplete={this.handleOfferBorderColor}
                                        />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">{wp.i18n.__('Background Color', 'aco-woo-dynamic-pricing')}</label>
                                    <div className={`awdp-twitter-picker-wrapper ${this.getPickerWrapperClass(this.state.dismessage_background)}`} style={{ '--selected-color': this.state.dismessage_background }}>
                                        <TwitterPicker
                                            name={'dismessage_background'}
                                            color={this.state.dismessage_background}
                                            triangle={'hide'}
                                            colors={['#000000', '#999999', '#ffffff', '#ff0707', '#fcdc00', '#A4DD00', '#194d33', '#68CCCA', '#009CE0', '#0062b1', '#AEA1FF', '#fda1ff']}
                                            onChangeComplete={this.handleDisDescBGColor}
                                        />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">{wp.i18n.__('Font Color', 'aco-woo-dynamic-pricing')}</label>
                                    <div className={`awdp-twitter-picker-wrapper ${this.getPickerWrapperClass(this.state.dismessage_color)}`} style={{ '--selected-color': this.state.dismessage_color }}>
                                        <TwitterPicker
                                            name={'dismessage_color'}
                                            triangle={'hide'}
                                            color={this.state.dismessage_color}
                                            colors={['#000000', '#999999', '#ffffff', '#ff0707', '#fcdc00', '#A4DD00', '#194d33', '#68CCCA', '#009CE0', '#0062b1', '#AEA1FF', '#fda1ff']}
                                            onChangeComplete={this.handleDisDescColor}
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="awdp_save_changes">
                                <Button action={this.handleFormSubmit}
                                    type={'primary'}
                                    title={wp.i18n.__('Save Changes', 'aco-woo-dynamic-pricing')}
                                    loading={!this.state.isHidden}
                                    disabled={!this.state.isHidden}
                                />
                            </div>
                        </div>
                    </TabPanel>

                    <TabPanel>
                        <div className="awdp_field_group">
                            <div className="awdp_group_label">
                                <h4 className="form-label">{wp.i18n.__('You\'ve Saved Text', 'aco-woo-dynamic-pricing')}</h4>
                            </div>
                            <div className="awdp_group_content">
                                <p className="off-desc">{wp.i18n.__('Show custom message below the cart table on cart page', 'aco-woo-dynamic-pricing')}</p>
                                <div className="form-group display_message">
                                    <label className="form-label">{wp.i18n.__('Enable', 'aco-woo-dynamic-pricing')}</label>
                                    <Toggle
                                        name={'custom_message_status'}
                                        icons={false}
                                        value={this.state.custom_message_status}
                                        checked={this.state.custom_message_status}
                                        onChange={this.handleStatusChange} />
                                </div>
                                <div className="form-group message_field">
                                    <label className="form-label">{wp.i18n.__('Message', 'aco-woo-dynamic-pricing')}</label>
                                    <TextArea
                                        name={'custom_message'}
                                        value={this.state.custom_message}
                                        placeholder={wp.i18n.__('You\'ve saved [discount] on this order', 'aco-woo-dynamic-pricing')}
                                        // disabled={!this.state.custom_message_status ? 'disabled': ''}
                                        maxlength='500'
                                        handleChange={this.handleInput} />
                                    <p className="helpTextSettings"><span>{wp.i18n.__('Use', 'aco-woo-dynamic-pricing')}</span> [discount] <span>{wp.i18n.__('for discounted amount', 'aco-woo-dynamic-pricing')}</span></p>
                                </div>
                                <div className='bgGroup'>
                                    <div className="form-group three-column">
                                        <div className="form-group">
                                            <label className="form-label">{wp.i18n.__('Font Size', 'aco-woo-dynamic-pricing')}</label>
                                            <Input inputType={'number'}
                                                name={'custom_message_fontsize'}
                                                value={this.state.custom_message_fontsize}
                                                placeholder={wp.i18n.__('Font Size', 'aco-woo-dynamic-pricing')}
                                                handleChange={this.handleInput}
                                                maxlength='8' />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">{wp.i18n.__('Line Height', 'aco-woo-dynamic-pricing')}</label>
                                            <Input inputType={'number'}
                                                name={'custom_message_linheight'}
                                                value={this.state.custom_message_linheight}
                                                placeholder={wp.i18n.__('Line Height', 'aco-woo-dynamic-pricing')}
                                                handleChange={this.handleInput}
                                                maxlength='8' />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">{wp.i18n.__('Text Align', 'aco-woo-dynamic-pricing')}</label>
                                            <Select
                                                value={alignOptions.filter(e => e.value == this.state.custom_message_position)}
                                                name={'custom_message_position'}
                                                className={"awdp_selectList awdp_fullwidth"}
                                                classNamePrefix="awdp_discount"
                                                isSearchable={false}
                                                placeholder={wp.i18n.__('Select Position', 'aco-woo-dynamic-pricing')}
                                                onChange={(value) => {
                                                    this.handleModeChange(value, 'custom_message_position')
                                                }}
                                                options={alignOptions}
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group three-column">
                                        <div className="form-group">
                                            <label className="form-label">{wp.i18n.__('Padding (Left/Right)', 'aco-woo-dynamic-pricing')}</label>
                                            <Input inputType={'number'}
                                                name={'custom_message_paddding_lm'}
                                                value={this.state.custom_message_paddding_lm}
                                                placeholder={wp.i18n.__('Padding', 'aco-woo-dynamic-pricing')}
                                                handleChange={this.handleInput}
                                                maxlength='8' />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">{wp.i18n.__('Padding (Top/Bottom)', 'aco-woo-dynamic-pricing')}</label>
                                            <Input inputType={'number'}
                                                name={'custom_message_paddding_tp'}
                                                value={this.state.custom_message_paddding_tp}
                                                placeholder={wp.i18n.__('Padding', 'aco-woo-dynamic-pricing')}
                                                handleChange={this.handleInput}
                                                maxlength='8' />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">{wp.i18n.__('Border Radius', 'aco-woo-dynamic-pricing')}</label>
                                            <Input inputType={'number'}
                                                name={'custom_message_border_radius'}
                                                value={this.state.custom_message_border_radius}
                                                placeholder={wp.i18n.__('Border Radius', 'aco-woo-dynamic-pricing')}
                                                handleChange={this.handleInput}
                                                maxlength='8' />
                                        </div>
                                    </div>
                                    <div className="form-group four-column">
                                        <div className="form-group">
                                            <label className="form-label">{wp.i18n.__('Border Top Width', 'aco-woo-dynamic-pricing')}</label>
                                            <Input inputType={'number'}
                                                name={'custom_message_border_top_width'}
                                                value={this.state.custom_message_border_top_width}
                                                placeholder={wp.i18n.__('Border Top', 'aco-woo-dynamic-pricing')}
                                                handleChange={this.handleInput}
                                                maxlength='8' />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">{wp.i18n.__('Border Right Width', 'aco-woo-dynamic-pricing')}</label>
                                            <Input inputType={'number'}
                                                name={'custom_message_border_right_width'}
                                                value={this.state.custom_message_border_right_width}
                                                placeholder={wp.i18n.__('Border Right Width', 'aco-woo-dynamic-pricing')}
                                                handleChange={this.handleInput}
                                                maxlength='8' />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">{wp.i18n.__('Border Bottom Width', 'aco-woo-dynamic-pricing')}</label>
                                            <Input inputType={'number'}
                                                name={'custom_message_border_bottom_width'}
                                                value={this.state.custom_message_border_bottom_width}
                                                placeholder={wp.i18n.__('Border Bottom Width', 'aco-woo-dynamic-pricing')}
                                                handleChange={this.handleInput}
                                                maxlength='8' />
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">{wp.i18n.__('Border Left Width', 'aco-woo-dynamic-pricing')}</label>
                                            <Input inputType={'number'}
                                                name={'custom_message_border_left_width'}
                                                value={this.state.custom_message_border_left_width}
                                                placeholder={wp.i18n.__('Border Left Width', 'aco-woo-dynamic-pricing')}
                                                handleChange={this.handleInput}
                                                maxlength='8' />
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">{wp.i18n.__('Border Color', 'aco-woo-dynamic-pricing')}</label>
                                        <div className={`awdp-twitter-picker-wrapper ${this.getPickerWrapperClass(this.state.custom_message_border_color)}`} style={{ '--selected-color': this.state.custom_message_border_color }}>
                                            <TwitterPicker
                                                name={'custom_message_border_color'}
                                                color={this.state.custom_message_border_color}
                                                triangle={'hide'}
                                                colors={['#000000', '#999999', '#ffffff', '#ff0707', '#fcdc00', '#A4DD00', '#194d33', '#68CCCA', '#009CE0', '#0062b1', '#AEA1FF', '#fda1ff']}
                                                // onChangeComplete={this.handleSaveColor}
                                                onChangeComplete={(value) => {
                                                    this.handleSaveColor(value, 'custom_message_border_color')
                                                }}
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">{wp.i18n.__('Background Color', 'aco-woo-dynamic-pricing')}</label>
                                        <div className={`awdp-twitter-picker-wrapper ${this.getPickerWrapperClass(this.state.custom_message_background)}`} style={{ '--selected-color': this.state.custom_message_background }}>
                                            <TwitterPicker
                                                name={'custom_message_background'}
                                                color={this.state.custom_message_background}
                                                triangle={'hide'}
                                                colors={['#000000', '#999999', '#ffffff', '#ff0707', '#fcdc00', '#A4DD00', '#194d33', '#68CCCA', '#009CE0', '#0062b1', '#AEA1FF', '#fda1ff']}
                                                // onChangeComplete={this.handleSaveColor}
                                                onChangeComplete={(value) => {
                                                    this.handleSaveColor(value, 'custom_message_background')
                                                }}
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">{wp.i18n.__('Font Color', 'aco-woo-dynamic-pricing')}</label>
                                        <div className={`awdp-twitter-picker-wrapper ${this.getPickerWrapperClass(this.state.custom_message_color)}`} style={{ '--selected-color': this.state.custom_message_color }}>
                                            <TwitterPicker
                                                name={'custom_message_color'}
                                                triangle={'hide'}
                                                color={this.state.custom_message_color}
                                                colors={['#000000', '#999999', '#ffffff', '#ff0707', '#fcdc00', '#A4DD00', '#194d33', '#68CCCA', '#009CE0', '#0062b1', '#AEA1FF', '#fda1ff']}
                                                // onChangeComplete={this.handleSaveColor}
                                                onChangeComplete={(value) => {
                                                    this.handleSaveColor(value, 'custom_message_color')
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="awdp_save_changes">
                                <Button action={this.handleFormSubmit}
                                    type={'primary'}
                                    title={wp.i18n.__('Save Changes', 'aco-woo-dynamic-pricing')}
                                    loading={!this.state.isHidden}
                                    disabled={!this.state.isHidden}
                                />
                            </div>
                        </div>
                    </TabPanel>

                    <TabPanel>
                        <div className="awdp_field_group">
                            <div className="awdp_group_label">
                                <h4 className="form-label">{wp.i18n.__('Timezone Settings', 'aco-woo-dynamic-pricing')}</h4>
                            </div>
                            <div className="awdp_group_content">
                                <p className="off-desc">{wp.i18n.__('By default our plugin uses server timezone for schedules / timers, to use the default Wordpress Timezone, please enable this option', 'aco-woo-dynamic-pricing')}</p>
                                <div className="form-group display_message">
                                    <label className="form-label">{wp.i18n.__('Use Wordpress Timezone', 'aco-woo-dynamic-pricing')}</label>
                                    <Toggle
                                        name={'status'}
                                        icons={false}
                                        value={this.state.wordpress_timezone}
                                        checked={this.state.wordpress_timezone}
                                        onChange={this.handleTimeZone} />
                                </div>
                            </div>
                            <div className="awdp_save_changes">
                                <Button action={this.handleFormSubmit}
                                    type={'primary'}
                                    title={wp.i18n.__('Save Changes', 'aco-woo-dynamic-pricing')}
                                    loading={!this.state.isHidden}
                                    disabled={!this.state.isHidden}
                                />
                            </div>
                        </div>
                    </TabPanel>

                    {/* <TabPanel>
                        <div className="awdp_field_group">
                            <div className="form-group display_message"> 
                                <h3>{wp.i18n.__('Advanced Settings', 'aco-woo-dynamic-pricing')}</h3>
                                <label className="form-label">{wp.i18n.__('Use regular price as strikeout price for sale items on product detail page (Product Based Rules)', 'aco-woo-dynamic-pricing')}</label>    
                                <Toggle
                                    name={'use_regular'}
                                    icons={false}
                                    value={this.state.use_regular}
                                    checked={this.state.use_regular}
                                    onChange={this.handleRegularPrice} />
                                <p className="helpTextSettings">{wp.i18n.__('Note: This feature is still in a testing phase. Discount will be applied on the sale price, if enabled the plugin will use the regular price as strike out price instead of sale price.', 'aco-woo-dynamic-pricing')}</p> 
                            </div>
                        </div>
                        <div className="awdp_save_changes">
                            <Button action={this.handleFormSubmit}
                                type={'primary'}
                                title={wp.i18n.__('Save Changes', 'aco-woo-dynamic-pricing')} 
                                loading={!this.state.isHidden}
                                disabled={!this.state.isHidden}
                                />
                        </div>
                    </TabPanel> */}

                </Tabs>
                {this.state.showToast && (
                    <div className="awdp-toast">
                        <span className="awdp-toast__icon">✓</span>
                        <span className="awdp-toast__message">{wp.i18n.__('Settings saved successfully!', 'aco-woo-dynamic-pricing')}</span>
                    </div>
                )}
            </div>
        )
    }
}
