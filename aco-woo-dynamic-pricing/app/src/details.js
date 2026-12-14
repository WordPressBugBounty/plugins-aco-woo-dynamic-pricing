import React, { Component } from 'react';
import { Navigate, Link } from 'react-router-dom'
import { Tab, Tabs, TabList, TabPanel } from 'react-tabs';
import Input from './components/Input';
import Button from './components/Button'
import withRouteParams from './utils/withRouteParams';
import fetchWP from './utils/fetchWP';
import isRecordId from './utils/routeId';
import Toggle from 'react-toggle';
import Modal from 'react-modal';
// import ReactResponsiveSelect from 'react-responsive-select';
import AsyncSelect from 'react-select/async';
import Select from 'react-select';
import moment from 'moment';

//Language
const { __, _x, _n, _nx } = wp.i18n;

//Custom Components
import FormGroup from './components/FormGroup'
import CustomProductList from './components/CustomProductList'
//End Custom Components

// import DatePicker from "react-datepicker";
// import "react-datepicker/dist/react-datepicker.css";
//Custom Components
import Scheduler from './components/Scheduler'
import QuantityRange from './components/QuantityRange'

// const caretIcon = (
//     <svg className="caret-icon" x="0px" y="0px" width="11.848px" height="6.338px"
//         viewBox="351.584 2118.292 11.848 6.338">
//         <g>
//             <path
//                 d="M363.311,2118.414c-0.164-0.163-0.429-0.163-0.592,0l-5.205,5.216l-5.215-5.216c-0.163-0.163-0.429-0.163-0.592,0s-0.163,0.429,0,0.592l5.501,5.501c0.082,0.082,0.184,0.123,0.296,0.123c0.103,0,0.215-0.041,0.296-0.123l5.501-5.501C363.474,2118.843,363.474,2118.577,363.311,2118.414L363.311,2118.414z" />
//         </g>
//     </svg>
// );

const customStyles = {
    content: {
        top: '50%',
        left: '50%',
        right: 'auto',
        bottom: 'auto',
        marginRight: '-50%',
        transform: 'translate(-50%, -50%)'
    }
};

// const  discountTypes=[
//     { text: wp.i18n.__('Select discount type', 'aco-woo-dynamic-pricing'),value:'' },
//     { text: wp.i18n.__('Product Rules', 'aco-woo-dynamic-pricing'), optHeader: true },
//     { text: wp.i18n.__('Fixed Discount for Product price', 'aco-woo-dynamic-pricing'), value: 'fixed_product_price' },
//     { text: wp.i18n.__('Percentage of product price', 'aco-woo-dynamic-pricing'), value: 'percent_product_price' },
//     { text: wp.i18n.__('Cart Rules', 'aco-woo-dynamic-pricing'), optHeader: true },
//     { text: wp.i18n.__('Fixed Discount for cart total amount', 'aco-woo-dynamic-pricing'), value: 'fixed_cart_amount' },
//     { text: wp.i18n.__('Percentage of cart total amount', 'aco-woo-dynamic-pricing'), value: 'percent_total_amount' },
//     { text: wp.i18n.__('Quantity Rules', 'aco-woo-dynamic-pricing'), optHeader: true },
//     { text: wp.i18n.__('Quantity based discount', 'aco-woo-dynamic-pricing'), value: 'cart_quantity' }
// ];

const user_roles = [{ label: wp.i18n.__('All', 'aco-woo-dynamic-pricing'), value: '' }, ...Object.keys(window.awdp_object.user_roles).map((key) => {
    return { value: key, label: window.awdp_object.user_roles[key] };
})];

const productList = window.awdp_object.productlist;
const productLists = [{ label: wp.i18n.__('All Products', 'aco-woo-dynamic-pricing'), value: null }];
if (productList.length > 0) {
    for (var i = 0; i < productList.length; i++) {
        productLists.push({ label: productList[i]['name'] ? productList[i]['name'] : wp.i18n.__('Product List', 'aco-woo-dynamic-pricing'), value: productList[i]['id'] })
    }
} else {
    productLists.push({ label: wp.i18n.__('No product lists found, create one.', 'aco-woo-dynamic-pricing'), value: '', isDisabled: true })
}

function isEligible(value) {
    if (value !== false || value !== null || value !== 0 || value !== "") {
        return value;
    }
}

// let newDate = new Date();

const emptyRule = {
    id: false,
    name: '',
    label: window.awdp_object.defaultlabel,
    active: true,
    dynamic_value: false,
    sequentially: true,
    apply_rule_once: false,
    priority: 1,
    discount_type: '',
    discount: '',
    coupon: '',
    rules: [],
    schedules: [{ "start_date": moment(new Date(), "MMMM DD, YYYY HH:mm"), "end_date": '' }],
    quantityranges: [{ start_range: '', end_range: '', dis_type: '', dis_value: '' }],
    product_list: '',
    startTime: '',
    endTime: '',
    quantity_variation_check: false,
    select_productlist: [],
    serverDateTime: '',
    disable_on_rules: false,
    disable_on_sale: false,
    pricing_table: true,
    restrictionkey: false,
    custom_pl: false,
    customPL: [],
    depositInstalled: false,
    depositCheck: false
};


const percRule = {
    id: false,
    name: wp.i18n.__('Percentage Discount', 'aco-woo-dynamic-pricing'),
    label: wp.i18n.__('Percentage Discount', 'aco-woo-dynamic-pricing'),
    active: false,
    inc_tax: false,
    sequentially: true,
    apply_rule_once: false,
    mulitple_gifts: false,
    disable_on_sale: false,
    priority: 1,
    payment_type: '',
    discount_type: 'percent_product_price',
    discount: '10',
    coupon: '',
    usage_limit: '',
    per_user_limit: '',
    // user_roles: '',
    // start_date: moment(),
    // end_date: false,
    rules: [],
    schedules: [{ "start_date": moment(new Date(), "MMMM DD, YYYY HH:mm"), "end_date": '' }],
    userlimits: [{ "user_role": '', "limit": '' }],
    quantityranges: [{ start_range: '', end_range: '', dis_type: '', dis_value: '' }],
    product_list: '',
    startTime: '',
    endTime: '',
    serverTime: '',
    bogo_rule_type: '',
    bogo_buy: '',
    bogo_x_prods: '',
    bogo_x_repeat: false,
    bogo_x_all: false,
    offer_single_count: '',
    bogo_y_all: false,
    bogo_y_individual: false,
    bogo_n_prods: '',
    bogo_n_count: '',
    bogo_n_repeat: '',
    bogo_n_loop: '',
    bogo_payn_prods: '',
    bogopayranges: [{ min_qnty: '', item_cnt: '', payn_type: '', payn_value: '' }],
    bogo_cheapest_prods: '',
    bogo_cheapest_buy: '',
    bogo_cheapest_get: '',
    bogo_cheapest_type: '',
    bogo_cheapest_value: '',
    bogo_get: '',
    bogo_type: '',
    bogo_value: '',
    gift_type: '',
    gift_key: 0,
    gifts_selected: [],
    gifts_cat_selected: [],
    gifts_number: 1,
    gift_cart_min: '',
    offer_message: '',
    bogo_message: '',
    // eligible_message: '',
    gift_products: ['null'],
    add_gift_cart: false,
    gift_variation: false,
    disable_gift: false,
    mulitple_gifts: false,
    bogo_combinations: [{ from_list: [], to_list: [] }],
    bogo_productlist: [],
    gift: [],
    gift_cart_item: [{ condition: '', no_products: '', products: [] }],
    discount_schedule_weekday: '',
    discount_user_restriction: '',
    discount_user_role_restriction: '',
    discount_schedule_days: ['null'],
    discount_used_count: 0,
    discount_daily_limit: false,
    daily_usage_limit: '',
    daily_user_limit: '',
    daily_discount_used_count: 0,
    short_picture: '',
    short_desc: '',
    short_title: '',
    usagestats: [],
    quantity_variation_check: false,
    restrictUsers: [],
    restrictProds: [],
    serverDateTime: '',
    restrictionkey: false,
    dynamic_value: false,
    bogo_sort: 'random',
    bogo_count: 3,
    bogo_consider_individual: false,
    custom_pl: false,
    customPL: [],
    status: true
};

const cartRule = {
    id: false,
    name: wp.i18n.__('Cart Discount', 'aco-woo-dynamic-pricing'),
    label: wp.i18n.__('Cart Discount', 'aco-woo-dynamic-pricing'),
    active: false,
    inc_tax: false,
    sequentially: true,
    apply_rule_once: false,
    mulitple_gifts: false,
    disable_on_sale: false,
    priority: 1,
    payment_type: '',
    discount_type: 'percent_total_amount',
    discount: '10',
    coupon: '',
    usage_limit: '',
    per_user_limit: '',
    // user_roles: '',
    // start_date: moment(),
    // end_date: false,
    rules: [],
    schedules: [{ "start_date": moment(new Date(), "MMMM DD, YYYY HH:mm"), "end_date": '' }],
    userlimits: [{ "user_role": '', "limit": '' }],
    quantityranges: [{ start_range: '', end_range: '', dis_type: '', dis_value: '' }],
    product_list: '',
    startTime: '',
    endTime: '',
    serverTime: '',
    bogo_rule_type: '',
    bogo_buy: '',
    bogo_x_prods: '',
    bogo_x_repeat: false,
    bogo_x_all: false,
    offer_single_count: '',
    bogo_y_all: false,
    bogo_y_individual: false,
    bogo_n_prods: '',
    bogo_n_count: '',
    bogo_n_repeat: '',
    bogo_n_loop: '',
    bogo_payn_prods: '',
    bogopayranges: [{ min_qnty: '', item_cnt: '', payn_type: '', payn_value: '' }],
    bogo_cheapest_prods: '',
    bogo_cheapest_buy: '',
    bogo_cheapest_get: '',
    bogo_cheapest_type: '',
    bogo_cheapest_value: '',
    bogo_get: '',
    bogo_type: '',
    bogo_value: '',
    gift_type: '',
    gift_key: 0,
    gifts_selected: [],
    gifts_cat_selected: [],
    gifts_number: 1,
    gift_cart_min: '',
    offer_message: '',
    bogo_message: '',
    // eligible_message: '',
    gift_products: ['null'],
    add_gift_cart: false,
    gift_variation: false,
    disable_gift: false,
    mulitple_gifts: false,
    bogo_combinations: [{ from_list: [], to_list: [] }],
    bogo_productlist: [],
    gift: [],
    gift_cart_item: [{ condition: '', no_products: '', products: [] }],
    discount_schedule_weekday: '',
    discount_user_restriction: '',
    discount_user_role_restriction: '',
    discount_schedule_days: ['null'],
    discount_used_count: 0,
    discount_daily_limit: false,
    daily_usage_limit: '',
    daily_user_limit: '',
    daily_discount_used_count: 0,
    short_picture: '',
    short_desc: '',
    short_title: '',
    usagestats: [],
    quantity_variation_check: false,
    restrictUsers: [],
    restrictProds: [],
    serverDateTime: '',
    restrictionkey: false,
    dynamic_value: false,
    bogo_sort: 'random',
    bogo_count: 3,
    bogo_consider_individual: false,
    custom_pl: false,
    customPL: [],
    status: true
};

const multiRule = {
    id: false,
    name: wp.i18n.__('Multiple Value Discount', 'aco-woo-dynamic-pricing'),
    label: wp.i18n.__('Multiple Value Discount', 'aco-woo-dynamic-pricing'),
    active: false,
    inc_tax: false,
    sequentially: true,
    apply_rule_once: false,
    mulitple_gifts: false,
    disable_on_sale: false,
    priority: 1,
    payment_type: '',
    discount_type: 'percent_product_price',
    discount: '',
    coupon: '',
    usage_limit: '',
    per_user_limit: '',
    // user_roles: '',
    // start_date: moment(),
    // end_date: false,
    schedules: [{ "start_date": moment(new Date(), "MMMM DD, YYYY HH:mm"), "end_date": '' }],
    userlimits: [{ "user_role": '', "limit": '' }],
    quantityranges: [{ start_range: '', end_range: '', dis_type: '', dis_value: '' }],
    product_list: '',
    startTime: '',
    endTime: '',
    serverTime: '',
    bogo_rule_type: '',
    bogo_buy: '',
    bogo_x_prods: '',
    bogo_x_repeat: false,
    bogo_x_all: false,
    offer_single_count: '',
    bogo_y_all: false,
    bogo_y_individual: false,
    bogo_n_prods: '',
    bogo_n_count: '',
    bogo_n_repeat: '',
    bogo_n_loop: '',
    bogo_payn_prods: '',
    bogopayranges: [{ min_qnty: '', item_cnt: '', payn_type: '', payn_value: '' }],
    bogo_cheapest_prods: '',
    bogo_cheapest_buy: '',
    bogo_cheapest_get: '',
    bogo_cheapest_type: '',
    bogo_cheapest_value: '',
    bogo_get: '',
    bogo_type: '',
    bogo_value: '',
    gift_type: '',
    gift_key: 0,
    gifts_selected: [],
    gifts_cat_selected: [],
    gifts_number: 1,
    gift_cart_min: '',
    offer_message: '',
    bogo_message: '',
    // eligible_message: '',
    gift_products: ['null'],
    add_gift_cart: false,
    gift_variation: false,
    disable_gift: false,
    mulitple_gifts: false,
    bogo_combinations: [{ from_list: [], to_list: [] }],
    bogo_productlist: [],
    gift: [],
    gift_cart_item: [{ condition: '', no_products: '', products: [] }],
    discount_schedule_weekday: '',
    discount_user_restriction: '',
    discount_user_role_restriction: '',
    discount_schedule_days: ['null'],
    discount_used_count: 0,
    discount_daily_limit: false,
    daily_usage_limit: '',
    daily_user_limit: '',
    daily_discount_used_count: 0,
    short_picture: '',
    short_desc: '',
    short_title: '',
    usagestats: [],
    quantity_variation_check: false,
    restrictUsers: [],
    restrictProds: [],
    serverDateTime: '',
    restrictionkey: false,
    dynamic_value: true,
    bogo_sort: 'random',
    bogo_count: 3,
    bogo_consider_individual: false,
    custom_pl: false,
    customPL: [],
    status: true,
    rules: [
        {
            "operator": "OR",
            "rules": [
                {
                    "operator": "AND",
                    "rule": {
                        "item": "product_price",
                        "condition": "greater_than_eq",
                        "value": "100",
                        "selectValue": ""
                    }
                },
                {
                    "operator": "AND",
                    "rule": {
                        "item": "product_price",
                        "condition": "less_than",
                        "value": "200",
                        "selectValue": ""
                    }
                }
            ],
            "discount": "10"
        },
        {
            "operator": "OR",
            "rules": [
                {
                    "operator": "AND",
                    "rule": {
                        "item": "product_price",
                        "condition": "greater_than_eq",
                        "value": "200",
                        "selectValue": ""
                    }
                },
                {
                    "operator": "AND",
                    "rule": {
                        "item": "product_price",
                        "condition": "less_than",
                        "value": "400",
                        "selectValue": ""
                    }
                }
            ],
            "discount": "20"
        },
        {
            "operator": "OR",
            "rules": [
                {
                    "operator": "AND",
                    "rule": {
                        "item": "product_price",
                        "condition": "greater_than_eq",
                        "value": "400",
                        "selectValue": ""
                    }
                }
            ],
            "discount": "25"
        }
    ]
};

const quantityRule = {
    id: false,
    name: wp.i18n.__('Bulk Discount', 'aco-woo-dynamic-pricing'),
    label: wp.i18n.__('Bulk Discount', 'aco-woo-dynamic-pricing'),
    active: false,
    inc_tax: false,
    sequentially: true,
    apply_rule_once: false,
    mulitple_gifts: false,
    disable_on_sale: false,
    priority: 1,
    payment_type: '',
    discount_type: 'cart_quantity',
    discount: '',
    coupon: '',
    usage_limit: '',
    per_user_limit: '',
    // user_roles: '',
    // start_date: moment(),
    // end_date: false,
    rules: [],
    schedules: [{ "start_date": moment(new Date(), "MMMM DD, YYYY HH:mm"), "end_date": '' }],
    userlimits: [{ "user_role": '', "limit": '' }],
    quantityranges: [
        {
            "start_range": "5",
            "end_range": "10",
            "dis_type": "percentage",
            "dis_value": "10"
        },
        {
            "start_range": "11",
            "end_range": "15",
            "dis_type": "percentage",
            "dis_value": "15"
        },
        {
            "start_range": "16",
            "end_range": "20",
            "dis_type": "percentage",
            "dis_value": "20"
        },
        {
            "start_range": "21",
            "end_range": "",
            "dis_type": "percentage",
            "dis_value": "25"
        }
    ],
    quantity_type: 'type_product',
    pricing_table: true,
    table_layout: 'vertical',
    product_list: '',
    startTime: '',
    endTime: '',
    serverTime: '',
    bogo_rule_type: '',
    bogo_buy: '',
    bogo_x_prods: '',
    bogo_x_repeat: false,
    bogo_x_all: false,
    offer_single_count: '',
    bogo_y_all: false,
    bogo_y_individual: false,
    bogo_n_prods: '',
    bogo_n_count: '',
    bogo_n_repeat: '',
    bogo_n_loop: '',
    bogo_payn_prods: '',
    bogopayranges: [{ min_qnty: '', item_cnt: '', payn_type: '', payn_value: '' }],
    bogo_cheapest_prods: '',
    bogo_cheapest_buy: '',
    bogo_cheapest_get: '',
    bogo_cheapest_type: '',
    bogo_cheapest_value: '',
    bogo_get: '',
    bogo_type: '',
    bogo_value: '',
    gift_type: '',
    gift_key: 0,
    gifts_selected: [],
    gifts_cat_selected: [],
    gifts_number: 1,
    gift_cart_min: '',
    offer_message: '',
    bogo_message: '',
    // eligible_message: '',
    gift_products: ['null'],
    add_gift_cart: false,
    gift_variation: false,
    disable_gift: false,
    mulitple_gifts: false,
    bogo_combinations: [{ from_list: [], to_list: [] }],
    bogo_productlist: [],
    gift: [],
    gift_cart_item: [{ condition: '', no_products: '', products: [] }],
    discount_schedule_weekday: '',
    discount_user_restriction: '',
    discount_user_role_restriction: '',
    discount_schedule_days: ['null'],
    discount_used_count: 0,
    discount_daily_limit: false,
    daily_usage_limit: '',
    daily_user_limit: '',
    daily_discount_used_count: 0,
    short_picture: '',
    short_desc: '',
    short_title: '',
    usagestats: [],
    quantity_variation_check: false,
    restrictUsers: [],
    restrictProds: [],
    serverDateTime: '',
    restrictionkey: false,
    dynamic_value: false,
    bogo_sort: 'random',
    bogo_count: 3,
    bogo_consider_individual: false,
    custom_pl: false,
    customPL: [],
    status: true
};

const fixedRule = {
    id: false,
    name: wp.i18n.__('Fixed Discount', 'aco-woo-dynamic-pricing'),
    label: wp.i18n.__('Fixed Discount', 'aco-woo-dynamic-pricing'),
    active: false,
    inc_tax: false,
    sequentially: true,
    apply_rule_once: false,
    mulitple_gifts: false,
    disable_on_sale: false,
    priority: 1,
    payment_type: '',
    discount_type: 'fixed_product_price',
    discount: '10',
    coupon: '',
    usage_limit: '',
    per_user_limit: '',
    // user_roles: '',
    // start_date: moment(),
    // end_date: false,
    rules: [],
    schedules: [{ "start_date": moment(new Date(), "MMMM DD, YYYY HH:mm"), "end_date": '' }],
    userlimits: [{ "user_role": '', "limit": '' }],
    quantityranges: [{ start_range: '', end_range: '', dis_type: '', dis_value: '' }],
    product_list: '',
    startTime: '',
    endTime: '',
    serverTime: '',
    bogo_rule_type: '',
    bogo_buy: '',
    bogo_x_prods: '',
    bogo_x_repeat: false,
    bogo_x_all: false,
    offer_single_count: '',
    bogo_y_all: false,
    bogo_y_individual: false,
    bogo_n_prods: '',
    bogo_n_count: '',
    bogo_n_repeat: '',
    bogo_n_loop: '',
    bogo_payn_prods: '',
    bogopayranges: [{ min_qnty: '', item_cnt: '', payn_type: '', payn_value: '' }],
    bogo_cheapest_prods: '',
    bogo_cheapest_buy: '',
    bogo_cheapest_get: '',
    bogo_cheapest_type: '',
    bogo_cheapest_value: '',
    bogo_get: '',
    bogo_type: '',
    bogo_value: '',
    gift_type: '',
    gift_key: 0,
    gifts_selected: [],
    gifts_cat_selected: [],
    gifts_number: 1,
    gift_cart_min: '',
    offer_message: '',
    bogo_message: '',
    // eligible_message: '',
    gift_products: ['null'],
    add_gift_cart: false,
    gift_variation: false,
    disable_gift: false,
    mulitple_gifts: false,
    bogo_combinations: [{ from_list: [], to_list: [] }],
    bogo_productlist: [],
    gift: [],
    gift_cart_item: [{ condition: '', no_products: '', products: [] }],
    discount_schedule_weekday: '',
    discount_user_restriction: '',
    discount_user_role_restriction: '',
    discount_schedule_days: ['null'],
    discount_used_count: 0,
    discount_daily_limit: false,
    daily_usage_limit: '',
    daily_user_limit: '',
    daily_discount_used_count: 0,
    short_picture: '',
    short_desc: '',
    short_title: '',
    usagestats: [],
    quantity_variation_check: false,
    restrictUsers: [],
    restrictProds: [],
    serverDateTime: '',
    restrictionkey: false,
    dynamic_value: false,
    bogo_sort: 'random',
    bogo_count: 3,
    bogo_consider_individual: false,
    custom_pl: false,
    customPL: [],
    status: true
};

// Async Product Search
// let searchWP = new fetchWP({
//     restURL: window.awdp_object.root,
//     restNonce: window.awdp_object.api_nonce,
// });
// const loadProdListOptions = (inputValue, callback) => {
//     searchWP.get('productlistsearch/?search=' + inputValue ).then(
//         (json) => {
//             callback(json);
//         }
//     )
// };
// const defaultSelectOptions = [{ label: wp.i18n.__('Any Product', 'aco-woo-dynamic-pricing'), value: ''}];
// End

class Details extends Component {
    onChange = (model) => {
        this.setState({
            model
        });
    }

    /* This lifecycle hook gets executed when the component mounts */
    handleChangenew = (e) => {
        this.setState((prevState) => ({
            rule: { ...prevState.rule, enddate: e }
        }))
    }

    handleNameChange = (evt) => {
        this.setState({ name: evt.target.value });
    }

    handleShareholderNameChange = (idx) => (evt) => {
        const newShareholders = this.state.shareholders.map((shareholder, sidx) => {
            if (idx !== sidx) return shareholder;
            return { ...shareholder, name: evt.target.value };
        });

        this.setState({ shareholders: newShareholders });
    }

    handleAddShareholder = () => {
        this.setState({ shareholders: this.state.shareholders.concat([{ name: '' }]) });
    }

    handleRemoveShareholder = (idx) => () => {
        this.setState({ shareholders: this.state.shareholders.filter((s, sidx) => idx !== sidx) });
    }

    constructor(props) {
        super(props);
        this.state = {
            action: (this.props.match.params.id == 'add' || this.props.match.params.id == 'percentage' || this.props.match.params.id == 'cart' || this.props.match.params.id == 'multiDisc' || this.props.match.params.id == 'quantity' || this.props.match.params.id == 'fixed') ? this.props.match.params.id : 'update',
            redirect: false,
            modalIsOpen: false,
            isHidden: true,
            errorClass: false,
            discountoptions: '',
            bogocategories: false,
            name: '',
            awdpLoader: true,
            shareholders: [{ name: '' }],
            rule: this.props.match.params.id == 'add' ? emptyRule : (this.props.match.params.id == 'percentage' ? percRule : (this.props.match.params.id == 'cart' ? cartRule : (this.props.match.params.id == 'multiDisc' ? multiRule : (this.props.match.params.id == 'quantity' ? quantityRule : (this.props.match.params.id == 'fixed' ? fixedRule : emptyRule))))),
            listUrl: '',
            defaultTax: [],
            defaultProducts: [],
            existingRules: [],
            priorityError: '',
            showToast: false,
            suggestedPriority: 1
        }

        this.fetchWP = new fetchWP({
            restURL: window.awdp_object.root,
            restNonce: window.awdp_object.api_nonce,
        });

        this.handleFormSubmit = this.handleFormSubmit.bind(this);
        this.handleInput = this.handleInput.bind(this);
        this.handleSelect = this.handleSelect.bind(this);
        this.handleModeChange = this.handleModeChange.bind(this);
        this.handleBogoChange = this.handleBogoChange.bind(this);
        this.handleStatusChange = this.handleStatusChange.bind(this);
        this.handleFormDeletion = this.handleFormDeletion.bind(this);

        //Model
        this.openModal = this.openModal.bind(this);
        this.afterOpenModal = this.afterOpenModal.bind(this);
        this.closeModal = this.closeModal.bind(this);

        this.handleStartTimeChange = this.handleStartTimeChange.bind(this);
        this.handleEndTimeChange = this.handleEndTimeChange.bind(this);
        this.handleScheduleChange = this.handleScheduleChange.bind(this);
        this.handleCPLChange = this.handleCPLChange.bind(this);

        this.handleUSRChange = this.handleUSRChange.bind(this);

        updateDisabled: false;
        deleteDisabled: false;
        actionDisabled: false;
    }

    openModal() {
        this.setState({ modalIsOpen: true });
    }

    afterOpenModal() {
        this.subtitle.style.color = '#f00';
    }

    closeModal() {
        this.setState({ modalIsOpen: false });
    }

    handleRuleChange(data) {
        this.setState((prevState) => ({
            rule: { ...prevState.rule, rules: data }
        }))
    }

    handleCPLChange(data) {
        this.setState((prevState) => ({
            rule: { ...prevState.rule, customPL: data }
        }))
    }

    handleScheduleChange(data) {
        this.setState((prevState) => ({
            rule: { ...prevState.rule, schedules: data }
        }))
    }

    handleQRangeChange(data) {
        this.setState((prevState) => ({
            rule: { ...prevState.rule, quantityranges: data }
        }))
    }

    handleEndTimeChange(time) {
        (time > this.state.rule.startTime) ?
            this.setState((prevState) => ({
                rule: { ...prevState.rule, endTime: time }, errorClass: false
            }))
            : this.setState({ errorClass: true });
    }

    handleStartTimeChange(time) {
        this.setState((prevState) => ({
            rule: { ...prevState.rule, startTime: time }, errorClass: false
        }))
    }

    handleProductChange(data) {
        let options = data.options.map(e => {
            return e.value;
        });
        // this.setState((prevState) => ({
        //     data: update(this.state.products, {  products: { rule: { value: { $set: options } } } })
        // }), () => {
        //     this.props.onChange(this.state.products)
        // })
    }

    handleSelectChange(value, name) {
        let val = value.value;
        this.setState(prevState => ({
            rule: {
                ...prevState.rule, [name]: val
            }
        }))
    }

    handleProductListSearch(value, name) {

        let prodList = this.state.rule.select_productlist;
        let prodLength = prodList.length;
        let val = value.value;
        var ids = [];
        var update_data = [];

        for (var a = 0; a < prodLength; a++) {
            ids.push(prodList[a].value);
        }

        if (ids.indexOf(val) === -1) { update_data.push(value); }

        this.setState(prevState => ({
            rule: {
                ...prevState.rule, [name]: val, select_productlist: [...this.state.rule.select_productlist, ...update_data]
            }
        }))

    }

    handleUSRChange(newValue) {
        let numrows = newValue.length;
        let rows = [];
        for (var i = 0; i < numrows; i++) {
            if (newValue[i].value === "" && numrows > 1 && newValue[0].value != "") { // All Days
                rows = [''];
                break;
            } else if (newValue[i].value != "") { // Removing All Days
                rows.push(newValue[i].value);
            }
        }
        this.setState(prevState => ({
            rule: {
                ...prevState.rule, reg_user_roles: rows
            }
        }));
    }

    componentDidUpdate(prevProps) {
        if (this.props.match.params.id != prevProps.match.params.id) {
            const isCreateAction = (this.props.match.params.id == 'add' || this.props.match.params.id == 'percentage' || this.props.match.params.id == 'cart' || this.props.match.params.id == 'multiDisc' || this.props.match.params.id == 'quantity' || this.props.match.params.id == 'fixed');
            const newAction = isCreateAction ? this.props.match.params.id : 'update';
            if (isCreateAction) {
                this.setState(prevState => ({
                    rule: { ...prevState.rule, ...emptyRule },
                    action: newAction,
                    loadError: null,
                    redirect: false
                }));
            } else {
                this.setState({ 
                    action: newAction,
                    redirect: false 
                });
                this.fetchRule();
            }
        }
    }

    fetchRule() {
        const ruleId = this.props.match.params.id;
        if ( !isRecordId(ruleId) ) {
            this.setState({
                loadError: wp.i18n.__('Failed to load the rule. It may not exist or is invalid.', 'aco-woo-dynamic-pricing'),
                awdpLoader: false
            });
            return;
        }
        this.setState({
            awdpLoader: true,
            loadError: null
        });
        this.fetchWP.get('rules/' + ruleId)
            .then(
                (json) => {
                    if ( !json || !json.id || !json.name || !json.discount_type ) {
                        this.setState({
                            loadError: wp.i18n.__('The requested rule is empty or invalid (missing rule name or discount type).', 'aco-woo-dynamic-pricing'),
                            awdpLoader: false
                        });
                        return;
                    }
                    this.setState(prevState => (
                        {
                            rule: {
                                ...prevState.rule,
                                name: json.name || '',
                                label: json.label || '',
                                id: json.id,
                                priority: json.priority,
                                discount: json.discount || '',
                                discount_type: json.discount_type || '',
                                // usage_limit: json.usage_limit,
                                product_list: json.product_list,
                                select_productlist: json.select_productlist,
                                schedules: Array.isArray(json.schedules) ? json.schedules : (json.schedules ? [json.schedules] : [{ "start_date": moment(new Date(), "MMMM DD, YYYY HH:mm"), "end_date": '' }]),
                                customPL: Array.isArray(json.customPL) ? json.customPL : [],
                                serverDateTime: json.server_date_time || '',
                                quantityranges: Array.isArray(json.quantityranges) ? json.quantityranges : [],
                                quantity_type: json.quantity_type || (json.discount_type === 'cart_quantity' ? 'type_product' : ''),
                                table_layout: json.table_layout || (json.discount_type === 'cart_quantity' ? 'vertical' : ''),
                                disc_calc_type: json.disc_calc_type || '',
                                // start_date: start_date,
                                // end_date: end_date,
                                sequentially: json.sequentially == 1 ? true : false,
                                // apply_once:  json.sequentially == 1 ? true : false,
                                dynamic_value: json.dynamic_value == 1 ? true : false,
                                show_in_loop: json.show_in_loop == 1 ? true : false,
                                disable_on_sale: json.disable_on_sale == 1 ? true : false,
                                disable_on_rules: json.disable_on_rules == 1 ? true : false,
                                apply_rule_once: json.apply_rule_once == 1 ? true : false,
                                status: json.status == 1 ? true : false,
                                reg_customers: json.reg_customers == 1 ? true : false,
                                custom_pl: json.custom_pl == 1 ? true : false,
                                pricing_table: json.pricing_table == 1 ? true : false,
                                quantity_variation_check: json.quantity_variation_check == 1 ? true : false,
                                rules: json.rules != '' && Array.isArray(json.rules) ? json.rules : [],
                                startTime: json.start_time ? moment(json.start_time + 'Z') : moment(),
                                endTime: json.end_time ? moment(json.end_time + 'Z') : moment(),
                                // discount_schedule_weekday: json.schedule_weekday,
                                // discount_schedule_days: json.discount_schedule_days != '' ? json.discount_schedule_days : ['null'],
                                depositInstalled: json.depositInstalled ? true : false,
                                depositCheck: json.depositCheck == 1 ? true : false,
                                reg_user_roles: Array.isArray(json.reg_user_roles) ? json.reg_user_roles : []
                            },
                            awdpLoader: false,
                            listUrl: json.listUrl || '',
                            defaultTax: json.defaultTax || [],
                            defaultProducts: json.defaultProducts || [],
                        }
                    ));
                }
            )
            .catch(
                (error) => {
                    this.setState({
                        loadError: (error && error.message) ? error.message : wp.i18n.__('Failed to load the rule. It may not exist or is invalid.', 'aco-woo-dynamic-pricing'),
                        awdpLoader: false
                    });
                }
            );
    }

    componentDidMount() {
        this.setState({ awdpLoader: true });
        this.fetchWP.get('rules')
            .then((rulesJson) => {
                let existingRules = rulesJson || [];
                let maxPriority = 0;
                existingRules.forEach(r => {
                    let p = parseInt(r.discount_priority, 10);
                    if (!isNaN(p) && p > maxPriority) {
                        maxPriority = p;
                    }
                });
                let nextPriority = maxPriority + 1;

                this.setState({
                    existingRules: existingRules,
                    suggestedPriority: nextPriority
                });

                if (this.props.match.params.id == 'add' || this.props.match.params.id == 'percentage' || this.props.match.params.id == 'cart' || this.props.match.params.id == 'multiDisc' || this.props.match.params.id == 'quantity' || this.props.match.params.id == 'fixed') {
                    this.setState(prevState => ({
                        rule: {
                            ...prevState.rule,
                            priority: nextPriority
                        },
                        awdpLoader: false
                    }));
                } else {
                    this.fetchRule();
                }
            })
            .catch(() => {
                if (this.props.match.params.id == 'add' || this.props.match.params.id == 'percentage' || this.props.match.params.id == 'cart' || this.props.match.params.id == 'multiDisc' || this.props.match.params.id == 'quantity' || this.props.match.params.id == 'fixed') {
                    this.setState({ awdpLoader: false });
                } else {
                    this.fetchRule();
                }
            });
        document.body.classList.add('wdpa-details');
    }

    componentWillUnmount() {
        if (this.toastTimeout) {
            clearTimeout(this.toastTimeout);
        }
        document.body.classList.remove('wdpa-details');
    }

    handleInput(e) {
        let value = e.target.value;
        let name = e.target.name;
        if (name == 'discount' && (value < 0 && value != '')) return false;

        this.setState(prevState => {
            let updatedRule = { ...prevState.rule, [name]: value };
            let priorityError = prevState.priorityError;

            if (name === 'priority') {
                let priorityVal = parseInt(value, 10);
                let currentId = parseInt(updatedRule.id, 10);
                let existingRules = prevState.existingRules || [];

                let isDuplicate = existingRules.some(r => {
                    let rId = parseInt(r.discount_id, 10);
                    let rPriority = parseInt(r.discount_priority, 10);

                    if (!isNaN(currentId) && rId === currentId) {
                        return false;
                    }
                    return rPriority === priorityVal;
                });

                let suggested = prevState.suggestedPriority || 1;
                priorityError = isDuplicate ? `${wp.i18n.__('Priority already exists for another rule. Please choose a unique priority.', 'aco-woo-dynamic-pricing')} (${wp.i18n.__('Suggested next priority:', 'aco-woo-dynamic-pricing')} ${suggested})` : '';
            }

            return {
                rule: updatedRule,
                priorityError: priorityError
            };
        });
    }

    handleSelect(e) {
        let value = e.value;
        let name = e.name;
        this.setState(prevState => ({
            rule: {
                ...prevState.rule, [name]: value
            }
        }))
    }

    handleModeChange(e) {
        let value = e.value;
        let name = e.name;

        if (value == 'discount_options' || value == 'percentage_price' || value == 'percentage_total_amount' || value == 'fixed_price' || value == 'fixed_total_amount') {
            this.setState({
                discountoptions: 'discount'
            });
        } else if (value == 'bogo') {
            this.setState({
                discountoptions: 'bogo'
            });
        } else if (value == 'bogo_x') {
            this.setState({
                discountoptions: 'bogo_x'
            });
        } else if (value == 'gift' || value == 'bulk') {
            this.setState({
                discountoptions: 'gift'
            });
        }

        this.setState(prevState => ({
            rule: {
                ...prevState.rule, [name]: value
            }
        }))
    }

    handleBogoChange(e) {
        let value = e.value;
        let name = e.name;

        if (value == 'category') {
            this.setState({
                bogocategories: true
            });
        } else {
            this.setState({
                bogocategories: false
            });
        }

        this.setState(prevState => ({
            rule: {
                ...prevState.rule, [name]: value
            }
        }))
    }

    handleStatusChange(e) {
        let value = e.target.checked;
        let name = e.target.name;
        let key = (name == 'dynamic_value') ? !this.state.rule.restrictionkey : this.state.rule.restrictionkey;
        this.setState(prevState => ({
            rule: {
                ...prevState.rule, [name]: value, active: value, restrictionkey: key
            }
        }))
    }

    hasDuplicatePriority() {
        let priorityVal = parseInt(this.state.rule.priority, 10);
        let currentId = parseInt(this.state.rule.id, 10);
        let existingRules = this.state.existingRules || [];

        return existingRules.some(r => {
            let rId = parseInt(r.discount_id, 10);
            let rPriority = parseInt(r.discount_priority, 10);

            if (!isNaN(currentId) && rId === currentId) {
                return false;
            }
            return rPriority === priorityVal;
        });
    }

    hasInvalidQuantityRange() {
        if (this.state.rule.discount_type !== 'cart_quantity') {
            return false;
        }

        const ranges = this.state.rule.quantityranges || [];
        return ranges.some(range => {
            const fromVal = parseFloat(range.start_range);
            const toVal = parseFloat(range.end_range);

            if (!isNaN(fromVal) && !isNaN(toVal)) {
                return fromVal > toVal;
            }
            return false;
        });
    }

    handleFormSubmit(e) {
        e.preventDefault();

        const ruleName = this.state.rule.name ? this.state.rule.name.trim() : '';
        const discountType = this.state.rule.discount_type ? this.state.rule.discount_type.trim() : '';

        if ( !ruleName || !discountType ) {
            let missingFields = [];
            if (!ruleName) missingFields.push(wp.i18n.__('Rule Name', 'aco-woo-dynamic-pricing'));
            if (!discountType) missingFields.push(wp.i18n.__('Discount Type', 'aco-woo-dynamic-pricing'));
            
            alert(`${wp.i18n.__('Please complete the required fields to save the rule:', 'aco-woo-dynamic-pricing')}\n- ${missingFields.join('\n- ')}`);
            return;
        }

        if (this.hasDuplicatePriority()) {
            let suggested = this.state.suggestedPriority || 1;
            alert(`${wp.i18n.__('Priority already exists for another rule. Please choose a unique priority.', 'aco-woo-dynamic-pricing')} (${wp.i18n.__('Suggested next priority:', 'aco-woo-dynamic-pricing')} ${suggested})`);
            return;
        }

        if (this.hasInvalidQuantityRange()) {
            alert(wp.i18n.__('Invalid quantity range: "From" value cannot be greater than "To" value.', 'aco-woo-dynamic-pricing'));
            return;
        }

        if (discountType === 'cart_quantity') {
            const needsLayout = !this.state.rule.table_layout || this.state.rule.table_layout === '';
            const needsType = !this.state.rule.quantity_type || this.state.rule.quantity_type === '';

            if (needsLayout || needsType) {
                this.setState(prevState => {
                    let updatedRule = { ...prevState.rule };
                    if (needsLayout) updatedRule.table_layout = 'vertical';
                    if (needsType) updatedRule.quantity_type = 'type_product';
                    return { rule: updatedRule };
                }, () => {
                    this.saveRuleAfterLayoutAssignment();
                });
            } else {
                this.saveRuleAfterLayoutAssignment();
            }
        } else {
            this.saveRuleAfterLayoutAssignment();
        }
    }

    saveRuleAfterLayoutAssignment() {
        if (this.state.action == 'add' || this.state.action == 'percentage' || this.state.action == 'cart' || this.state.action == 'multiDisc' || this.state.action == 'quantity' || this.state.action == 'fixed') {
            this.createRule();
        } else {
            this.updateRule();
        }
    }

    handleFormDeletion(e) {
        e.preventDefault();
        let ruleData = { 'id': this.state.rule.id };
        this.setState({
            actionDisabled: true
        });
        this.fetchWP.post('delete', ruleData)
            .then(
                (json) => {
                    window.location = json;
                    // this.setState({
                    //     // actionDisabled: false
                    // });
                }
            );
    }

    createRule() {
        let ruleData = this.state.rule;
        ruleData.model = this.state.model;
        this.setState({
            isHidden: false,
            updateDisabled: true,
            deleteDisabled: true
        });
        this.fetchWP.post('rules', ruleData)
            .then(
                (json) => {
                    this.setState(prevState => ({
                        isHidden: true,
                        updateDisabled: false,
                        deleteDisabled: false,
                        showToast: true,
                        rule: { ...prevState.rule, id: json }
                    }), () => {
                        this.props.history.push('/rule/' + json);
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

    updateRule() {
        let ruleData = this.state.rule;
        let sparseArray = ruleData.rules.filter(isEligible);
        if (sparseArray.length != 0) {
            for (var i = 0; i < sparseArray.length; i++) {
                sparseArray[i].rules = sparseArray[i].rules.filter(isEligible);
            }
        }
        ruleData.rules = sparseArray.filter(isEligible);
        this.setState({
            isHidden: false,
            updateDisabled: true,
            deleteDisabled: true
        });
        this.fetchWP.post('rules', ruleData)
            .then(
                (json) => {
                    this.setState({
                        isHidden: true,
                        updateDisabled: false,
                        deleteDisabled: false,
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

    render() {
        const buttonStyle = {
            margin: '10px 10px 10px 10px'
        }
        const hideButton = {
            display: 'none'
        }
        // const AWRPLoader = () => (
        //     <div className="awdp_loader"></div>
        // );
        const AWRPStatus = () => (
            <div class="awdp_update_text">{wp.i18n.__('Saving', 'aco-woo-dynamic-pricing')}<span>.</span><span>.</span><span>.</span></div>
        );
        let DisTypeList = [
            {
                label: wp.i18n.__('Product Rules', 'aco-woo-dynamic-pricing'), options: [
                    { label: wp.i18n.__('Fixed price of the product price', 'aco-woo-dynamic-pricing'), value: 'fixed_product_price' },
                    { label: wp.i18n.__('Percentage of the product price', 'aco-woo-dynamic-pricing'), value: 'percent_product_price' }
                ]
            },
            {
                label: wp.i18n.__('Cart Rules', 'aco-woo-dynamic-pricing'), options: [
                    { label: wp.i18n.__('Fixed price of cart total amount', 'aco-woo-dynamic-pricing'), value: 'fixed_cart_amount' },
                    { label: wp.i18n.__('Percentage of cart total amount', 'aco-woo-dynamic-pricing'), value: 'percent_total_amount' }
                ]
            },
            {
                label: wp.i18n.__('Quantity Rules', 'aco-woo-dynamic-pricing'), options: [
                    { label: wp.i18n.__('Quantity based discount', 'aco-woo-dynamic-pricing'), value: 'cart_quantity' }
                ]
            }
        ];
        let DisTypeOptions = [
            { label: wp.i18n.__('Fixed price of the product price', 'aco-woo-dynamic-pricing'), value: 'fixed_product_price' },
            { label: wp.i18n.__('Percentage of the product price', 'aco-woo-dynamic-pricing'), value: 'percent_product_price' },
            { label: wp.i18n.__('Fixed price of cart total amount', 'aco-woo-dynamic-pricing'), value: 'fixed_cart_amount' },
            { label: wp.i18n.__('Percentage of cart total amount', 'aco-woo-dynamic-pricing'), value: 'percent_total_amount' },
            { label: wp.i18n.__('Quantity based discount', 'aco-woo-dynamic-pricing'), value: 'cart_quantity' },
            { label: wp.i18n.__('Buy X Get X', 'aco-woo-dynamic-pricing'), value: 'bogo' },
            { label: wp.i18n.__('Gift Product', 'aco-woo-dynamic-pricing'), value: 'gift' }
        ];
        let DisQntyOptions = [
            { label: wp.i18n.__('Discount on individual product quantity', 'aco-woo-dynamic-pricing'), value: 'type_product' },
            { label: wp.i18n.__('Discount on cart items count (different products count)', 'aco-woo-dynamic-pricing'), value: 'type_cart' },
            { label: wp.i18n.__('Discount on cart quantity', 'aco-woo-dynamic-pricing'), value: 'type_item' }
        ];
        let DisQntyTblOptions = [
            { label: wp.i18n.__('Vertical', 'aco-woo-dynamic-pricing'), value: 'vertical' },
            { label: wp.i18n.__('Horizontal', 'aco-woo-dynamic-pricing'), value: 'horizontal' }
        ];
        let PL = productLists;
        let PLValue = (this.state.rule.product_list === '' || this.state.rule.product_list === 0) ? [{ label: wp.i18n.__('All Products', 'aco-woo-dynamic-pricing'), value: null }] : (PL.filter(e => (e.value == this.state.rule.product_list) ? e.label : false));

        let dynmValue = ((this.state.rule.discount_type == 'percent_product_price' || this.state.rule.discount_type == 'fixed_product_price') && this.state.rule.dynamic_value) ? true : false;

        let discTitle = this.state.rule.discount_type == 'percent_product_price' ? wp.i18n.__('Percentage of the product price', 'aco-woo-dynamic-pricing') : (this.state.rule.discount_type == 'fixed_product_price' ? wp.i18n.__('Fixed price of the product price', 'aco-woo-dynamic-pricing') : (this.state.rule.discount_type == 'fixed_cart_amount' ? wp.i18n.__('Fixed price of cart total amount', 'aco-woo-dynamic-pricing') : wp.i18n.__('Percentage of cart total amount', 'aco-woo-dynamic-pricing')));
        let discDoc = '';

        let docLink = this.state.rule.discount_type == 'cart_quantity' ? 'https://acowebs.com/guideline/plugin-docs-faqs/wdpd/discount-types/#1_Discount_on_Individual_Product_Quantity' : (this.state.rule.discount_type == 'bogo' ? 'https://acowebs.com/guideline/plugin-docs-faqs/wdpd/bogo-rules/' : this.state.rule.discount_type == 'gift' ? 'https://acowebs.com/guideline/plugin-docs-faqs/wdpd/how-can-we-set-up-gifts/' : '');



        if (this.state.awdpLoader) {
            return (
                <div className="awdp_detail clearfix" style={{ minHeight: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div className="awdp_loader awdp_details_page" style={{ position: 'static', minHeight: 'auto' }}><span className="awdp-loader-ring" /></div>
                </div>
            );
        }

        if (this.state.loadError) {
            return (
                <div className="awdp_detail clearfix" style={{ padding: '40px 20px' }}>
                    <div className="awdp_error_container" style={{
                        background: '#fff',
                        border: '1px solid #e5e5e5',
                        borderLeft: '4px solid #d94f4f',
                        padding: '24px',
                        borderRadius: '4px',
                        maxWidth: '600px',
                        margin: '40px auto',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
                        fontFamily: 'sans-serif'
                    }}>
                        <h3 style={{ color: '#d94f4f', marginTop: 0, fontSize: '18px', fontWeight: '600' }}>
                            {wp.i18n.__('Invalid or Empty Rule', 'aco-woo-dynamic-pricing')}
                        </h3>
                        <p style={{ color: '#666', fontSize: '14px', lineHeight: '1.5', margin: '12px 0 20px 0' }}>
                            {this.state.loadError}
                        </p>
                        <Link className="btn btn-primary" to="/" style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            height: '38px',
                            padding: '0 24px',
                            background: '#0071a1',
                            borderColor: '#0071a1',
                            color: '#fff',
                            fontSize: '13px',
                            fontWeight: '500',
                            borderRadius: '3px',
                            textDecoration: 'none',
                            cursor: 'pointer'
                        }}>
                            {wp.i18n.__('Back to Rules List', 'aco-woo-dynamic-pricing')}
                        </Link>
                    </div>
                </div>
            );
        }

        return (
            <div className="awdp_detail clearfix">
                {/* <div className="awdp_detail_top">
                    <h4>{wp.i18n.__('Allo Good day !!', 'aco-woo-dynamic-pricing')}</h4>
                    <p>{wp.i18n.__('Setting the discount rate is easy. Just play with the below settings and watch the changes', 'aco-woo-dynamic-pricing')}</p>
                </div> */}

                <div className='awdp_content_main'>
                    <div className='awdp_left_wrap'>
                        <Tabs>
                            <TabList>
                                <Tab>{wp.i18n.__('Discount Settings', 'aco-woo-dynamic-pricing')}</Tab>
                                <Tab>{wp.i18n.__('Schedule', 'aco-woo-dynamic-pricing')}</Tab>
                                {/* <Tab>{wp.i18n.__('Rules and Restrictions', 'aco-woo-dynamic-pricing')}</Tab> */}
                            </TabList>
                            <TabPanel>
                                <div className="awdp_field_group">
                                    {this.state.awdpLoader != false ? <div className="awdp_loader awdp_details_page"><span className="awdp-loader-ring" /></div> : ''}
                                    <div className='awdp_group_label'>
                                        <h4 className="form-label">{wp.i18n.__('General Settings', 'aco-woo-dynamic-pricing')}</h4>
                                    </div>
                                    <div className='awdp_group_content'>
                                        <div className='wid34_col'>
                                            <Input inputType={'text'}
                                                title={wp.i18n.__('Rule Name', 'aco-woo-dynamic-pricing')}
                                                name={'name'}
                                                value={this.state.rule.name}
                                                placeholder={wp.i18n.__('Enter rule name', 'aco-woo-dynamic-pricing')}
                                                handleChange={this.handleInput} />
                                            <div>
                                                <Input inputType={'number'}
                                                    title={wp.i18n.__('Priority', 'aco-woo-dynamic-pricing')}
                                                    name={'priority'}
                                                    min={'1'}
                                                    class={this.state.priorityError ? 'errorField' : ''}
                                                    value={this.state.rule.priority}
                                                    placeholder={wp.i18n.__('Enter discount priority', 'aco-woo-dynamic-pricing')}
                                                    handleChange={this.handleInput} />
                                                {this.state.priorityError ? <p className="awdp-error-msg">{this.state.priorityError}</p> : ''}
                                            </div>
                                        </div>

                                        {/* <p className="helpText">{wp.i18n.__('*Cart based rules will have the least priority and will be applied once the product is added to the cart.', 'aco-woo-dynamic-pricing')}</p> */}

                                        <div className='wid34_col'>
                                            <div className="form-group">
                                                <label className="form-label">{wp.i18n.__('Discount Type', 'aco-woo-dynamic-pricing')}</label>
                                                <Select
                                                    value={DisTypeOptions.filter(e => (e.value == this.state.rule.discount_type) ? e.label : false)}
                                                    name={'discount_type'}
                                                    isMulti={false}
                                                    classNamePrefix="awdp_discount"
                                                    className={'awdp_selectList'}
                                                    isSearchable={false}
                                                    // noOptionsMessage={() => "No rules found"}
                                                    onChange={(value) => {
                                                        this.handleSelectChange(value, 'discount_type')
                                                    }}
                                                    options={DisTypeList}
                                                />
                                            </div>
                                            <div className="form-group toggle-group">
                                                <label className="form-label">{wp.i18n.__('Discount Status', 'aco-woo-dynamic-pricing')}</label>
                                                <Toggle
                                                    name={'status'}
                                                    icons={false}
                                                    value={this.state.rule.status}
                                                    checked={this.state.rule.status}
                                                    onChange={this.handleStatusChange} />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {this.state.rule.discount_type ?
                                    <div>
                                        <div className="awdp_field_group">
                                            {this.state.awdpLoader != false ? <div className="awdp_loader awdp_details_page"><span className="awdp-loader-ring" /></div> : ''}
                                            <div className='awdp_group_label'>
                                                <h4 className="form-label">{wp.i18n.__('Product Filter', 'aco-woo-dynamic-pricing')}</h4>
                                            </div>
                                            <div className='awdp_group_content'>
                                                <div className='awdp_productsFilter'>
                                                    <div className='wid43_col'>
                                                        <div className="form-group toggle-group">
                                                            <label className="form-label">{wp.i18n.__('Use custom product filter', 'aco-woo-dynamic-pricing')}</label>
                                                            <Toggle
                                                                name={'custom_pl'}
                                                                icons={false}
                                                                value={this.state.rule.custom_pl}
                                                                checked={this.state.rule.custom_pl}
                                                                onChange={this.handleStatusChange} />
                                                        </div>
                                                        <div className="form-group">
                                                            <label className="form-label">{wp.i18n.__('Product Lists', 'aco-woo-dynamic-pricing')}</label>
                                                            {/* <ReactResponsiveSelect
                                                                name={'product_list'}
                                                                options={productLists}
                                                                caretIcon={caretIcon} 
                                                                // noSelectionLabel={wp.i18n.__('Select Product List', 'aco-woo-dynamic-pricing')}
                                                                onChange={this.handleSelect}
                                                                selectedValue={this.state.rule.product_list} /> */}
                                                            <AsyncSelect
                                                                value={PLValue}
                                                                name={'product_list'}
                                                                isMulti={false}
                                                                classNamePrefix="awdp_discount"
                                                                className={'awdp_selectList'}
                                                                isSearchable={false}
                                                                placeholder={'Select One'}
                                                                isDisabled={this.state.rule.custom_pl}
                                                                // noOptionsMessage={() => "No lists found"}
                                                                onChange={(value) => {
                                                                    this.handleProductListSearch(value, 'product_list')
                                                                }}
                                                                // loadOptions={loadProdListOptions}
                                                                defaultOptions={productLists}
                                                            />
                                                        </div>
                                                    </div>
                                                    {this.state.listUrl && !this.state.rule.custom_pl ?
                                                        <p className="helpText">{wp.i18n.__('*Use ', 'aco-woo-dynamic-pricing')}<a href={this.state.listUrl} target="_blank">{wp.i18n.__('Product List', 'aco-woo-dynamic-pricing')}</a>{wp.i18n.__(' for applying discount to selected products or categories.', 'aco-woo-dynamic-pricing')}</p>
                                                        : !this.state.rule.custom_pl ?
                                                            <p className="helpText">{wp.i18n.__('*Use Product List for applying discount to selected products or categories.', 'aco-woo-dynamic-pricing')}</p>
                                                            : <p className="helpText"></p>
                                                    }

                                                    {this.state.rule.custom_pl ?
                                                        <div className="cuspl_outter">
                                                            <div className="form-group">
                                                                <h3>{wp.i18n.__('Product Filter', 'aco-woo-dynamic-pricing')}</h3>
                                                                <CustomProductList
                                                                    rules={this.state.rule.customPL}
                                                                    defaultProducts={this.state.defaultProducts}
                                                                    defaultTax={this.state.defaultTax}
                                                                    onChange={(data) => {
                                                                        this.handleCPLChange(data);
                                                                    }} />
                                                            </div>
                                                        </div>
                                                        : ""}
                                                </div>
                                                <div className="awdp_borderTop">
                                                    <div className="form-group toggle-group toogle-full">
                                                        <label className="form-label">{wp.i18n.__('Disable discount if product is on sale', 'aco-woo-dynamic-pricing')}</label>
                                                        <Toggle
                                                            name={'disable_on_sale'}
                                                            icons={false}
                                                            value={this.state.rule.disable_on_sale}
                                                            checked={this.state.rule.disable_on_sale}
                                                            onChange={this.handleStatusChange} />
                                                    </div>
                                                    {this.state.rule.depositInstalled ?
                                                        <div className="form-group toggle-group toogle-full margint20">
                                                            <label className="form-label">{wp.i18n.__('Disable discount on deposit products', 'aco-woo-dynamic-pricing')}</label>
                                                            <Toggle
                                                                name={'depositCheck'}
                                                                icons={false}
                                                                value={this.state.rule.depositCheck}
                                                                checked={this.state.rule.depositCheck}
                                                                onChange={this.handleStatusChange} />
                                                            <p className="helpText">{wp.i18n.__('If enabled, discount will only be applied on products with Full Payment', 'aco-woo-dynamic-pricing')}</p>
                                                        </div>
                                                        : ""}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="awdp_field_group">
                                            {this.state.awdpLoader != false ? <div className="awdp_loader awdp_details_page"><span className="awdp-loader-ring" /></div> : ''}
                                            <div className='awdp_group_label'>
                                                <h4 className="form-label">{wp.i18n.__('Discount Options', 'aco-woo-dynamic-pricing')}</h4>
                                                {docLink ?
                                                    <p className="helpText"><a href={docLink} target="_blank">{wp.i18n.__('Read Documentation', 'aco-woo-dynamic-pricing')}</a></p>
                                                    : ''}
                                                {/* <p className="helpText">{wp.i18n.__('Discounts will be applied as Coupon', 'aco-woo-dynamic-pricing')}</p> */}
                                                {this.state.rule.discount_type == 'cart_quantity' ?
                                                    <div>
                                                        {/* <p className="helpText">{wp.i18n.__('Set Quantity Based Discounts on Cart items / Products', 'aco-woo-dynamic-pricing')}</p> */}
                                                        <p className="helpText">{wp.i18n.__('Pricing Table customization available on our settings page', 'aco-woo-dynamic-pricing')}</p>
                                                    </div>
                                                    : ''}
                                            </div>
                                            <div className='awdp_group_content'>
                                                {/* { this.state.rule.discount_type == 'fixed_cart_amount' || this.state.rule.discount_type == 'percent_total_amount' || this.state.rule.discount_type == 'cart_quantity' ? */}

                                                {/* :
                                                    ''
                                                } */}

                                                {/* <p className="helpText">{wp.i18n.__('*Type the first letter of the product list to select.', 'aco-woo-dynamic-pricing')}</p>  */}

                                                {/* <Input inputType={'text'}
                                                    title={wp.i18n.__('Discount Label (Shown as Fee)', 'aco-woo-dynamic-pricing')}
                                                    name={'label'}
                                                    value={this.state.rule.label}
                                                    placeholder={wp.i18n.__('Enter Discount Label', 'aco-woo-dynamic-pricing')}
                                                    handleChange={this.handleInput} /> */}

                                                <div>
                                                    {this.state.rule.discount_type == 'cart_quantity' ?
                                                        <div className="quantity_outter">
                                                            <div className="form-group quantity_details">
                                                                <div className="quantity_wrap">
                                                                    <div class="awdp_discount_desc qn_desc">
                                                                        <h3>{wp.i18n.__('Quantity Based Discount', 'aco-woo-dynamic-pricing')}</h3>
                                                                    </div>
                                                                    <div className='quantity-discount-fields'>
                                                                        <div className="sub-group">
                                                                            <label className="form-label">{wp.i18n.__('Type', 'aco-woo-dynamic-pricing')}</label>
                                                                            <Select
                                                                                value={DisQntyOptions.filter(e => e.value == (this.state.rule.quantity_type || 'type_product'))}
                                                                                name={'quantity_type'}
                                                                                isMulti={false}
                                                                                classNamePrefix="awdp_discount"
                                                                                className={'awdp_selectList'}
                                                                                isSearchable={false}
                                                                                placeholder={wp.i18n.__('Select one', 'aco-woo-dynamic-pricing')}
                                                                                // noOptionsMessage={() => "No rules found"}
                                                                                onChange={(value) => {
                                                                                    this.handleSelectChange(value, 'quantity_type')
                                                                                }}
                                                                                options={DisQntyOptions}
                                                                            />
                                                                        </div>
                                                                        <div className="sub-group toggle-group">
                                                                            <label className="form-label">{wp.i18n.__('Show pricing table', 'aco-woo-dynamic-pricing')}</label>
                                                                            <Toggle
                                                                                name={'pricing_table'}
                                                                                icons={false}
                                                                                value={this.state.rule.pricing_table}
                                                                                checked={this.state.rule.pricing_table}
                                                                                onChange={this.handleStatusChange} />
                                                                        </div>
                                                                        <div className="sub-group">
                                                                            <label className="form-label">{wp.i18n.__('Table layout', 'aco-woo-dynamic-pricing')}</label>
                                                                            <Select
                                                                                value={DisQntyTblOptions.filter(e => e.value == (this.state.rule.table_layout || 'vertical'))}
                                                                                name={'table_layout'}
                                                                                isMulti={false}
                                                                                classNamePrefix="awdp_discount"
                                                                                className={'awdp_selectList'}
                                                                                isSearchable={false}
                                                                                placeholder={wp.i18n.__('Select one', 'aco-woo-dynamic-pricing')}
                                                                                // noOptionsMessage={() => "No rules found"}
                                                                                onChange={(value) => {
                                                                                    this.handleSelectChange(value, 'table_layout')
                                                                                }}
                                                                                options={DisQntyTblOptions}
                                                                            />
                                                                        </div>
                                                                    </div>

                                                                </div>
                                                            </div>
                                                            {/* { this.state.rule.quantity_type == 'type_item' ?
                                                                <div className="form-group calc_type">
                                                                    <div className="quantity_wrap">
                                                                        <label className="form-label">{wp.i18n.__('Discount Calculation', 'aco-woo-dynamic-pricing')}</label>
                                                                        <ReactResponsiveSelect
                                                                            name={'disc_calc_type'}
                                                                            options={[
                                                                                { text: __('Apply discount on cart total', 'aco-woo-dynamic-pricing'), value: 'type_cart' },
                                                                                { text: __('Apply discount on individual product', 'aco-woo-dynamic-pricing'), value: 'type_product' }
                                                                            ]}
                                                                            onChange={this.handleModeChange}
                                                                            caretIcon={caretIcon}
                                                                            selectedValue={this.state.rule.disc_calc_type} />
                                                                        { this.state.rule.disc_calc_type == 'type_cart' ?
                                                                            <p className="helpText">{wp.i18n.__('*Discount value will be deducted from the total cart amount.', 'aco-woo-dynamic-pricing')}</p>
                                                                        : 
                                                                            <p className="helpText">{wp.i18n.__('*Discount value will be deducted from individual products. Applicable for fixed price discount, discount value will be deducted from each product separately.', 'aco-woo-dynamic-pricing')}</p>
                                                                        }
                                                                    </div>
                                                                </div>
                                                            : 
                                                                ''
                                                            } */}
                                                            <div className="form-group margint20">
                                                                <QuantityRange quantityranges={this.state.rule.quantityranges}
                                                                    onChange={(data) => {
                                                                        this.handleQRangeChange(data);
                                                                    }} />
                                                            </div>
                                                            {this.state.rule.quantity_type == 'type_product' ?
                                                                <div className="form-group help-group toggle-group toogle-full marginb20 single_variation_wrap">
                                                                    <label className="form-label">{wp.i18n.__('Consider variations as single product', 'aco-woo-dynamic-pricing')}</label>
                                                                    <div className="toggle_section">
                                                                        <Toggle
                                                                            name={'quantity_variation_check'}
                                                                            icons={false}
                                                                            value={this.state.rule.quantity_variation_check}
                                                                            checked={this.state.rule.quantity_variation_check}
                                                                            onChange={this.handleStatusChange} />
                                                                        <p className="helpText">{wp.i18n.__('*If checked, quantity of all variations (of a product) in the cart will be considered as a single product quantity', 'aco-woo-dynamic-pricing')}</p>
                                                                    </div>

                                                                </div>
                                                                :
                                                                ''
                                                            }
                                                        </div>

                                                        :

                                                        <div className='quantity_outter'>
                                                            <div class="awdp_discount_desc">
                                                                <h3>{discTitle}</h3>
                                                            </div>
                                                            <Input inputType={'number'}
                                                                title={wp.i18n.__('Discount Value', 'aco-woo-dynamic-pricing')}
                                                                name={'discount'}
                                                                min={'0'}
                                                                value={this.state.rule.discount}
                                                                disabled={dynmValue}
                                                                placeholder={wp.i18n.__('Discount percentage / amount', 'aco-woo-dynamic-pricing')}
                                                                handleChange={this.handleInput} />
                                                            {(this.state.rule.discount_type == 'percent_product_price' || this.state.rule.discount_type == 'fixed_product_price') ?
                                                                <div className="form-group toggle-group toogle-full margint20">
                                                                    <label className="form-label">{wp.i18n.__('Set Multiple Discount Values', 'aco-woo-dynamic-pricing')}</label>
                                                                    <Toggle
                                                                        name={'dynamic_value'}
                                                                        icons={false}
                                                                        value={this.state.rule.dynamic_value}
                                                                        checked={this.state.rule.dynamic_value}
                                                                        onChange={this.handleStatusChange} />

                                                                </div>
                                                                :
                                                                ''
                                                            }
                                                            {dynmValue ?
                                                                <p className="helpText">{wp.i18n.__('*To Set Multiple Discount Values', 'aco-woo-dynamic-pricing')}<br />
                                                                    <ul>
                                                                        <li>{wp.i18n.__('Go to Rules and Restrictions section, click on Add Group, set your desired rule with discount values', 'aco-woo-dynamic-pricing')}</li>
                                                                        <li>{wp.i18n.__('Each group will be considered as different, and make sure to set the group relation to ', 'aco-woo-dynamic-pricing')}<b>{wp.i18n.__('OR', 'aco-woo-dynamic-pricing')}</b></li>
                                                                    </ul>
                                                                    {wp.i18n.__('*Discount field might not be visible on existing restrictions, please remove the existing restrictions and add new restrictions to set discount values.', 'aco-woo-dynamic-pricing')}
                                                                </p>
                                                                : ''}
                                                        </div>

                                                    }

                                                    {/* @@@ Version 3.4.3 @@@
                                                    { ( this.state.rule.discount_type == 'percent_total_amount' || this.state.rule.discount_type == 'percent_product_price' ) ?
                                                        <div className="form-group">
                                                            <label className="form-label">{wp.i18n.__('Apply sequentially (When applying multiple discounts, apply the first discount to the full price and the second discount to the discounted price and so on.)', 'aco-woo-dynamic-pricing')}</label>
                                                            <Toggle
                                                                name={'sequentially'}
                                                                icons={false}
                                                                value={this.state.rule.sequentially}
                                                                checked={this.state.rule.sequentially}
                                                                onChange={this.handleStatusChange} />
                                                        </div>
                                                    :
                                                        ''
                                                    } */}

                                                </div>
                                            </div>
                                        </div>

                                        <div className="awdp_field_group">
                                            {this.state.awdpLoader != false ? <div className="awdp_loader awdp_details_page"><span className="awdp-loader-ring" /></div> : ''}
                                            <div className='awdp_group_label'>
                                                <h4 className="form-label">{wp.i18n.__('Rules and Restrictions', 'aco-woo-dynamic-pricing')}</h4>
                                                <p className='helpText'><a href="https://acowebs.com/guideline/plugin-docs-faqs/wdpd/rules-and-restrictions/" target="_blank">{wp.i18n.__('Read Documentation', 'aco-woo-dynamic-pricing')}</a></p>
                                            </div>
                                            <div className='awdp_group_content'>
                                                <div className="form-group toggle-group toogle-full">
                                                    <label className="form-label">{wp.i18n.__('Apply discount for specific user roles (registered customers)', 'aco-woo-dynamic-pricing')}</label>
                                                    <Toggle
                                                        name={'reg_customers'}
                                                        icons={false}
                                                        value={this.state.rule.reg_customers}
                                                        checked={this.state.rule.reg_customers}
                                                        onChange={this.handleStatusChange} />
                                                </div>
                                                <div className="form-group wdp-cols12">
                                                    <label className="form-label">{wp.i18n.__('Supported User Roles', 'aco-woo-dynamic-pricing')}</label>
                                                    <AsyncSelect
                                                        value={user_roles.filter(e => Array.isArray(this.state.rule.reg_user_roles) ? this.state.rule.reg_user_roles.indexOf(e.value) >= 0 : false)}
                                                        name={'reg_user_roles'}
                                                        isMulti={true}
                                                        classNamePrefix="awdp_discount"
                                                        className={'awdp_selectList awdp_simpleSelect'}
                                                        isSearchable={false}
                                                        placeholder={wp.i18n.__('Select user roles', 'aco-woo-dynamic-pricing')}
                                                        isDisabled={this.state.rule.reg_customers ? false : true}
                                                        // noOptionsMessage={() => "No rules found"}
                                                        onChange={(value) => {
                                                            this.handleUSRChange(value)
                                                        }}
                                                        defaultOptions={user_roles}
                                                    />
                                                </div>
                                                <div className="awdp_borderTop">
                                                    {/* <div className="awdp_discount_desc">
                                                        
                                                        {/* <p className="helpText">{wp.i18n.__('*All cart based rules will be applied as Virtual Coupons with Discount Label ( Settings -> Discount Label )', 'aco-woo-dynamic-pricing')}</p> 
                                                    </div> */}
                                                    <h3>{wp.i18n.__('Rules and Restrictions', 'aco-woo-dynamic-pricing')}</h3>
                                                    <div className="form-group margint20">
                                                        <FormGroup rules={this.state.rule.rules} type={this.state.rule.discount_type} dynamic={dynmValue} key={this.state.rule.restrictionkey}
                                                            onChange={(data) => {
                                                                this.handleRuleChange(data);
                                                            }} />
                                                        {(Array.isArray(this.state.rule.rules) && this.state.rule.rules.reduce((n, g) => n + ((g && Array.isArray(g.rules)) ? g.rules.length : 0), 0) > 1) ?
                                                            <p className="helpText awdp_condition_hint">{wp.i18n.__('AND is checked before OR: "A AND B OR C" means (A and B) or C. Conditions inside each group are worked out first, then the groups are combined the same way.', 'aco-woo-dynamic-pricing')}</p>
                                                        : ''}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    :
                                    ''
                                }

                                {/* <div className="form-group">
                                    <label className="form-label">{wp.i18n.__('Skip this rule if any other pricing rule is applied on product', 'aco-woo-dynamic-pricing')}</label>
                                    <Toggle
                                        name={'apply_rule_once'}
                                        icons={false}
                                        value={this.state.rule.apply_rule_once}
                                        checked={this.state.rule.apply_rule_once}
                                        onChange={this.handleStatusChange} />
                                </div> */}

                                {/* <div className="form-group">
                                    <label className="form-label">{wp.i18n.__('Disable discount if any other pricing rules are applied on the product', 'aco-woo-dynamic-pricing')}</label>
                                    <Toggle
                                        name={'disable_on_rules'}
                                        icons={false}
                                        value={this.state.rule.disable_on_rules}
                                        checked={this.state.rule.disable_on_rules}
                                        onChange={this.handleStatusChange} />
                                </div> */}

                            </TabPanel>

                            <TabPanel>

                                <div className="awdp_field_group">
                                    {this.state.awdpLoader != false ? <div className="awdp_loader awdp_details_page"><span className="awdp-loader-ring" /></div> : ''}
                                    <div className='awdp_group_label'>
                                        <h4 className="form-label">{wp.i18n.__('Schedule Options', 'aco-woo-dynamic-pricing')}</h4>
                                        <p className='helpText'>{wp.i18n.__('Schedule discounts for upcoming dates', 'aco-woo-dynamic-pricing')}</p>
                                    </div>
                                    <div className='awdp_group_content'>
                                        {/* <div className="awdp_discount_desc">
                                            <h3>{wp.i18n.__('Schedule Discount Sale', 'aco-woo-dynamic-pricing')} (<a href="https://acowebs.com/guideline/plugin-docs-faqs/wdpd/scheduling-discounts-for-a-particular-date-period/" target="_blank">{wp.i18n.__('Documentation', 'aco-woo-dynamic-pricing')}</a>)</h3>
                                            
                                        </div> */}
                                        <div className="form-group">
                                            <Scheduler schedules={this.state.rule.schedules}
                                                onChange={(data) => {
                                                    this.handleScheduleChange(data);
                                                }} />
                                            <p class="infoTime"><span>{wp.i18n.__('*Please set date / time based on your server / wordpress time settings. Current Date / Time: ', 'aco-woo-dynamic-pricing')}</span>{this.state.rule.serverDateTime}</p>
                                            <p class="infoTime"><span>{wp.i18n.__('*To set schedules based on default wordpress timezone, please enable the option from our settings.', 'aco-woo-dynamic-pricing')}</span></p>
                                        </div>
                                    </div>
                                </div>

                            </TabPanel>

                        </Tabs>
                    </div>

                    <div className='awdp_right_wrap'>
                        {!this.state.isHidden && <AWRPStatus />}
                        <div className="awdp_save_rule">
                            <Button action={
                                this.openModal}
                                type={'secondary'}
                                title={wp.i18n.__('', 'aco-woo-dynamic-pricing')}
                                style={(this.props.match.params.id == 'add' || this.props.match.params.id == 'percentage' || this.props.match.params.id == 'cart' || this.props.match.params.id == 'multiDisc' || this.props.match.params.id == 'quantity' || this.props.match.params.id == 'fixed') ? hideButton : buttonStyle}
                                disabled={this.state.deleteDisabled} />
                            <Button action={
                                this.handleFormSubmit}
                                type={'primary'}
                                title={(this.props.match.params.id == 'add' || this.props.match.params.id == 'percentage' || this.props.match.params.id == 'cart' || this.props.match.params.id == 'multiDisc' || this.props.match.params.id == 'quantity' || this.props.match.params.id == 'fixed') ? wp.i18n.__('Publish', 'aco-woo-dynamic-pricing') : wp.i18n.__('Update', 'aco-woo-dynamic-pricing')}
                                style={buttonStyle}
                                loading={!this.state.isHidden}
                                disabled={this.state.updateDisabled} />
                            <Modal
                                isOpen={this.state.modalIsOpen}
                                onAfterOpen={this.afterOpenModal}
                                onRequestClose={this.closeModal}
                                style={customStyles}
                                contentLabel="Delete">
                                <h2 ref={subtitle => this.subtitle = subtitle}>{wp.i18n.__('All discount related datas will be removed.', 'aco-woo-dynamic-pricing')}</h2>
                                <h4 ref={subtitle => this.subtitle = subtitle}>{wp.i18n.__('Are you sure to proceed?', 'aco-woo-dynamic-pricing')}</h4>
                                <Button action={
                                    this.closeModal}
                                    type={'primary'}
                                    title={wp.i18n.__('No', 'aco-woo-dynamic-pricing')}
                                    style={buttonStyle}
                                    disabled={this.state.actionDisabled} />
                                <Button action={
                                    this.handleFormDeletion}
                                    type={'secondary'}
                                    title={wp.i18n.__('Yes', 'aco-woo-dynamic-pricing')}
                                    style={buttonStyle}
                                    disabled={this.state.actionDisabled} />
                                {this.state.actionDisabled ? <div className="warning_msg">{wp.i18n.__('Deleting.. Please Wait..', 'aco-woo-dynamic-pricing')}</div> : ''}
                            </Modal>
                        </div>
                    </div>

                    {this.state.showToast && (
                        <div className="awdp-toast">
                            <span className="awdp-toast__icon">✓</span>
                            <span className="awdp-toast__message">{wp.i18n.__('Rule saved successfully!', 'aco-woo-dynamic-pricing')}</span>
                        </div>
                    )}
                </div>
            </div>
        )
    }
}

export default withRouteParams(Details);