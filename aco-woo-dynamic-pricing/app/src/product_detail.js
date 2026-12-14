import React, {Component} from 'react';
import {Link, Navigate} from 'react-router-dom'
import Input from './components/Input';
import Button from './components/Button'
import fetchWP from './utils/fetchWP';
import isRecordId from './utils/routeId';
import Select from 'react-select';
// import moment from 'moment';
import AsyncSelect from 'react-select/async';
import Modal from 'react-modal';
import Toggle from 'react-toggle';

//Custom Components 
import TaxonomyGroup from './components/TaxonomyGroup'
import withRouteParams from './utils/withRouteParams'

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

// const products = window.awdp_object.products;
// const options = [];
// if (products) {
//     for (var i = 0; i < products.length; i++) {
//         options.push({ value: products[i]['ID'], label: products[i]['post_title'], photo: products[i]['post_thumbnail'] })
//     }
// }
// let productList = [];
// let productListDefault = [];
const productCategory = window.awdp_object.cats;
const categories = [];
if (productCategory) {
    for (var id in productCategory) {
        categories.push({label: productCategory[id], value: id})
    }
}
// const filterProduct = (inputValue) => {
//     return productList.filter(i =>
//         i.label.toLowerCase().includes(inputValue.toLowerCase())
//     );
// };
// const productOptions = inputValue =>
//     new Promise(resolve => {
//         resolve(filterProduct(inputValue));
// });
const ProductListType = [
    {value: 'products_selection', label: wp.i18n.__('Products Selection', 'aco-woo-dynamic-pricing')},
    {value: 'dynamic_request', label: wp.i18n.__('Dynamic Request', 'aco-woo-dynamic-pricing')}
];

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

// Products Search
let searchWP = new fetchWP({
    restURL: window.awdp_object.root,
    restNonce: window.awdp_object.api_nonce,
});
const loadProdOptions = (inputValue, callback) => {
    searchWP.get('productsearch/', false, { search: inputValue, sku_search: 0 }).then(
        (json) => { 
            callback(json);
        }
    )
};
const loadProdOptionsSKU = (inputValue, callback) => {
    searchWP.get('productsearch/', false, { search: inputValue, sku_search: 1 }).then(
        (json) => { 
            callback(json);
        }
    )
};
// End

class ProductDetail extends Component {
    constructor(props) {
        super(props);
        this.state = {
            action: this.props.match.params.id == 'add' ? 'add' : 'update',
            redirect: false,
            backToLists: false,
            modalIsOpen: false,
            isHidden: true,
            awdpLoader: true,
            dynamicrequest: false,
            productList: [],
            showToast: false,
            toastMessage: '',
            rule: {
                id: false,
                name: '',
                list_type: 'products_selection',
                selectedProducts: [],
                excludedProducts: [],
                rules: [],
                sku_search: false
            }
        }
        this.fetchWP = new fetchWP({
            restURL: window.awdp_object.root,
            restNonce: window.awdp_object.api_nonce,
        });

        // this.handleTextArea = this.handleTextArea.bind(this);
        this.handleFormSubmit = this.handleFormSubmit.bind(this);
        this.handleInput = this.handleInput.bind(this);
        this.handleTypeChange = this.handleTypeChange.bind(this);
        this.handleExcludeChange = this.handleExcludeChange.bind(this);
        this.handleTaxRelation = this.handleTaxRelation.bind(this);
        this.handleFormDeletion = this.handleFormDeletion.bind(this);
        this.handleAuthorChange = this.handleAuthorChange.bind(this);
        this.handleProductChange = this.handleProductChange.bind(this);
        this.handleExcludeChange = this.handleExcludeChange.bind(this);
        this.handleStatusChange = this.handleStatusChange.bind(this);

        //Model
        this.openModal = this.openModal.bind(this);
        this.afterOpenModal = this.afterOpenModal.bind(this);
        this.closeModal = this.closeModal.bind(this);

        updateDisabled: false;
        deleteDisabled: false;
        noDisabled: false;
        yesDisabled: false;

    }

    handleStatusChange(e) {
        let name = e.target.name;
        let value = e.target.checked;
        this.setState(prevState => ({
            rule: {
                ...prevState.rule, [name]: value
            }
        }))
    }

    /* This lifecycle hook gets executed when the component mounts */
    openModal() {
        this.setState({modalIsOpen: true});
    }

    afterOpenModal() {
        this.subtitle.style.color = '#f00';
    }

    closeModal() {
        this.setState({modalIsOpen: false});
    }

    componentDidUpdate(prevProps) {
        if (this.props.match.params.id != prevProps.match.params.id) {
            const newAction = this.props.match.params.id == 'add' ? 'add' : 'update';
            if (this.props.match.params.id == 'add') {
                this.setState({
                    action: newAction,
                    redirect: false,
                    awdpLoader: false,
                    rule: {
                        name: '',
                        id: false,
                        list_type: 'products_selection',
                        selectedProducts: [],
                        productAuthor: '',
                        excludedProducts: [],
                        taxRelation: null,
                        rules: [],
                        sku_search: false
                    }
                });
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
        const listId = this.props.match.params.id;
        if ( !isRecordId(listId) ) {
            // Not a list id: send the admin back to the lists instead of requesting it.
            this.setState({ backToLists: true });
            return;
        }
        this.setState({
            awdpLoader: true,
        });
        this.fetchWP.get('productlist/' + listId)
            .then(
                (json) => { 
                    this.setState(prevState => (
                        {
                            rule: {
                                ...prevState.rule,
                                name: json.list_name,
                                id: json.list_id,
                                list_type: json.list_type,
                                selectedProducts: json.selectedProducts,
                                productAuthor: json.productAuthor,
                                excludedProducts: json.excludedProducts,
                                taxRelation: json.taxRelation,
                                rules: json.rules != '' ? json.rules : [],
                                sku_search: json.sku_search ? true : false
                            },
                            productList: json.defaultProducts,
                            defaultTax: json.defaultTax,
                            awdpLoader: false,
                            dynamicrequest: json.list_type != null ? json.list_type == 'dynamic_request' ? true : false : ''
                        }
                    ), () => {
                        // console.log(json.selectedProducts)
                    })
                }
            )
            .catch(() => {
                // The list could not be loaded (deleted, or a failed request): go back to
                // the lists instead of leaving the spinner running.
                this.setState({ backToLists: true });
            });
    }


    componentDidMount() {
        let title = wp.i18n.__('Edit rule', 'aco-woo-dynamic-pricing');

        if (this.props.match.params.id == 'add') {
            title = wp.i18n.__('Add New', 'aco-woo-dynamic-pricing');
            this.setState({
                awdpLoader: false,
                defaultTax: [],
                rule: {
                    name: '',
                    id: false,
                    list_type: 'products_selection',
                    selectedProducts: [],
                    productAuthor: '',
                    excludedProducts: [],
                    taxRelation: null,
                    rules: [],
                    sku_search: false
                }
            });
        } else {
            this.fetchRule();
        }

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
        this.setState(prevState => ({
            rule: {
                ...prevState.rule, [name]: value
            }
        }))
    }

    handleTypeChange(data) {
        let value = data.value;
        if (value == 'dynamic_request') {
            this.setState({
                dynamicrequest: true
            });
        } else {
            this.setState({
                dynamicrequest: false
            });
        }
        this.setState(prevState => ({
            rule: {
                ...prevState.rule, list_type: value
            }
        }))
    }

    handleAuthorChange(data) {
        this.setState(prevState => ({
            rule: {
                ...prevState.rule, productAuthor: data
            }
        }));
    }

    handleExcludeChange(data) {
        let values = data.map(e => e.value);
        this.setState(prevState => ({
            rule: {
                ...prevState.rule, excludedProducts: values
            }
        }));
    }

    handleTaxRelation(data) {
        this.setState(prevState => ({
            rule: {
                ...prevState.rule, taxRelation: data.value
            }
        }));
    }

    handleProductChange(data) {
        let values = data.map(e => e.value);
        this.setState(prevState => ({
            rule: {
                ...prevState.rule, selectedProducts: values
            }
        }));
    }

    handleRuleChange(data) {
        this.setState((prevState) => ({
            rule: {...prevState.rule, rules: data}
        }))
    }

    handleFormSubmit(e) {
        e.preventDefault();
        if (this.state.action == 'add') {
            this.createRule();
        } else {
            this.updateRule();
        }
    }

    handleFormDeletion(e) {
        e.preventDefault();
        let ruleData = {'id': this.state.rule.id};
        this.setState({
            noDisabled: true
        });
        this.setState({
            yesDisabled: true
        });
        this.fetchWP.post('delete', ruleData)
            .then(
                (json) => {
                    window.location = json;
                    this.setState({
                        noDisabled: false,
                        yesDisabled: false
                    });
                }
            );
    }

    handleProductSearch(value, name) {

        let prodList = this.state.productList; 
        let prodLength = prodList.length;
        let numrows = value.length;
        var data = [];
        var ids = [];
        var update_data = [];

        for ( var a = 0; a < prodLength; a++ ) {
            ids.push( prodList[a].value );
        }

        value.filter ( ( item ) => 
            ( ids.indexOf ( item.value ) === -1 ) ? 
                update_data.push( item )
            :
                ''
        );
        
        for ( var b = 0; b < numrows; b++ ) {
            data.push( value[b].value );
        }

        this.setState(prevState => ({
            rule: {
                ...prevState.rule, [name]: data
            },
            productList: [...this.state.productList, ...update_data ]
        }))

    }

    createRule() {
        let ruleData = this.state.rule;
        ruleData.model = this.state.model;
        this.setState({
            isHidden: false,
            updateDisabled: true,
            deleteDisabled: true
        });
        this.fetchWP.post('product_rule', ruleData)
            .then(
                (json) => { 
                    this.setState(prevState => ({
                        isHidden: true,
                        updateDisabled: false,
                        deleteDisabled: false,
                        showToast: true,
                        toastMessage: wp.i18n.__('Product List published successfully.', 'aco-woo-dynamic-pricing'),
                        rule: {...prevState.rule, id: json}
                    }), () => {
                        this.props.history.push('/list/' + json);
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

        this.setState({
            isHidden: false,
            updateDisabled: true,
            deleteDisabled: true
        });

        this.fetchWP.post('product_rule', ruleData)
            .then(
                (json) => {
                    this.setState({
                        isHidden: true,
                        updateDisabled: false,
                        deleteDisabled: false,
                        showToast: true,
                        toastMessage: wp.i18n.__('Product List updated successfully.', 'aco-woo-dynamic-pricing')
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
        const AWRPStatus = () => (
            <div class="awdp_update_text">{wp.i18n.__('Saving', 'aco-woo-dynamic-pricing')}<span>.</span><span>.</span><span>.</span></div>
        );
        // const AWRPLoader = () => (
        //     <div className="awdp_loader"></div>
        // ); 
        const {selectedProducts} = this.state;
        let selectedProds = this.state.rule.selectedProducts;
        let excludedProds = this.state.rule.excludedProducts;
        let productList = this.state.productList;
        let taxRelationOptions = [
            {value: 'and', label: wp.i18n.__('AND', 'aco-woo-dynamic-pricing')},
            {value: 'or', label: wp.i18n.__('OR', 'aco-woo-dynamic-pricing')}
        ];


        if (this.state.backToLists) {
            return <Navigate to="/" replace />;
        }

        if (this.state.awdpLoader) {
            return (
                <div className="awdp_detail awdp_pl_detail" style={{ minHeight: '300px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div className="awdp_loader awdp_details_page" style={{ position: 'static', minHeight: 'auto' }}><span className="awdp-loader-ring" /></div>
                </div>
            );
        }

        return (
            <div className="awdp_detail awdp_pl_detail" ref={input => this.inputElement = input}>
                <div className="awdp_content_main">
                    <div className="awdp_produc_detail product_detail_bg_listing awdp_left_wrap">
                        <div className="awdp_field_group">
                            { this.state.awdpLoader != false ? <div className="awdp_loader awdp_details_page"><span className="awdp-loader-ring" /></div> : '' } 
                            <div className='awdp_group_label'>
                                <h4 className="form-label">{wp.i18n.__('General Settings', 'aco-woo-dynamic-pricing')}</h4>
                            </div>
                            <div className='awdp_group_content'>
                                <Input inputType={'text'}
                                    title={wp.i18n.__('List Name', 'aco-woo-dynamic-pricing')}
                                    name={'name'}
                                    // class={'width800'}
                                    value={this.state.rule.name}
                                    placeholder={wp.i18n.__('Enter Rule Name', 'aco-woo-dynamic-pricing')}
                                    handleChange={this.handleInput}/>
                                <div className="form-group">
                                    <label className="form-label">{wp.i18n.__('Type', 'aco-woo-dynamic-pricing')}</label>
                                    <Select
                                        value={ProductListType.filter(e => e.value == this.state.rule.list_type)}
                                        name={'list_type'}
                                        // className="awdp_selectList width800"
                                        className="awdp_selectList"
                                        classNamePrefix="awdp_discount"
                                        isSearchable={false}
                                        placeholder={wp.i18n.__('Select List Type', 'aco-woo-dynamic-pricing')}
                                        onChange={this.handleTypeChange}
                                        options={ProductListType}/>
                                </div>
                            </div>
                        </div>
                        <div className="awdp_field_group">
                            { this.state.awdpLoader != false ? <div className="awdp_loader awdp_details_page"><span className="awdp-loader-ring" /></div> : '' } 
                            <div className='awdp_group_label'>
                                <h4 className="form-label">{this.state.dynamicrequest == true ? wp.i18n.__('Dynamic Request', 'aco-woo-dynamic-pricing') : wp.i18n.__('Product Selection', 'aco-woo-dynamic-pricing')}</h4>
                            </div>
                            <div className='awdp_group_content'>
                                {this.state.dynamicrequest == true ? // if dynamic request
                                    <div className="awdp_dynamicRequest">
                                        <div className="form-group">
                                            <label className="form-label">{wp.i18n.__('Taxonomy Relation', 'aco-woo-dynamic-pricing')}</label>
                                            <Select
                                                value={taxRelationOptions.filter(e => e.value == this.state.rule.taxRelation)}
                                                name={'taxRelation'}
                                                isSearchable={false}
                                                // className="awdp_selectList width800"
                                                className="awdp_selectList"
                                                classNamePrefix="awdp_discount"
                                                onChange={this.handleTaxRelation}
                                                placeholder={wp.i18n.__('Select Combination Relation', 'aco-woo-dynamic-pricing')}
                                                options={taxRelationOptions}/>
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">{wp.i18n.__('Taxonomy Combinations', 'aco-woo-dynamic-pricing')}</label>
                                            <TaxonomyGroup rules={this.state.rule.rules} defaultTax={this.state.defaultTax}
                                                onChange={(data) => {
                                                    this.handleRuleChange(data);
                                                }}/>
                                        </div>
                                        <div className="form-group">
                                            <label className="form-label">{wp.i18n.__('Search products by SKU number', 'aco-woo-dynamic-pricing')}</label>
                                            <Toggle
                                                name={'sku_search'}
                                                icons={false}
                                                value={this.state.rule.sku_search}
                                                checked={this.state.rule.sku_search}
                                                onChange={this.handleStatusChange} />
                                        </div> 
                                        <div className="form-group">
                                            <label className="form-label">{wp.i18n.__('Exclude Products', 'aco-woo-dynamic-pricing')}</label>
                                            <div className="awdp_repeat_item">
                                                <AsyncSelect
                                                    value={productList.filter(e => Array.isArray(excludedProds) ? excludedProds.indexOf(e.value) >= 0 : false)}
                                                    name={'excludedProducts'}
                                                    isMulti={true}
                                                    classNamePrefix="awdp_discount"
                                                    // className={'awdp_selectList width800'}
                                                    className={'awdp_selectList'}
                                                    isSearchable={true}
                                                    placeholder={wp.i18n.__('Type to Select Products', 'aco-woo-dynamic-pricing')}
                                                    noOptionsMessage={() => wp.i18n.__('No products found', 'aco-woo-dynamic-pricing')}
                                                    onChange={(value) => {
                                                        this.handleProductSearch(value, 'excludedProducts')
                                                    }}
                                                    loadOptions={this.state.rule.sku_search ? loadProdOptionsSKU : loadProdOptions} />
                                            </div>
                                        </div>
                                        <p className="helpText pHelp">{wp.i18n.__('*Start typing to select the product from the list.', 'aco-woo-dynamic-pricing')}</p>
                                    </div>
                                : // else case
                                    <div className="awdp_productSelection">
                                        <div className="form-group">
                                            <label className="form-label">{wp.i18n.__('Search products by SKU number', 'aco-woo-dynamic-pricing')}</label>
                                            <Toggle
                                                name={'sku_search'}
                                                icons={false}
                                                value={this.state.rule.sku_search}
                                                checked={this.state.rule.sku_search}
                                                onChange={this.handleStatusChange} />
                                        </div> 
                                        <div className="form-group">
                                            <label className="form-label">{wp.i18n.__('Products', 'aco-woo-dynamic-pricing')}</label>
                                            <div className="awdp_repeat_item">
                                                <AsyncSelect
                                                    value={productList.filter(e => Array.isArray(selectedProds) ? selectedProds.indexOf(e.value) >= 0 : false)}
                                                    name={'selectedProducts'}
                                                    isMulti={true}
                                                    classNamePrefix="awdp_discount"
                                                    // className={'awdp_selectList width800'}
                                                    className={'awdp_selectList'}
                                                    isSearchable={true}
                                                    placeholder={wp.i18n.__('Type to Select Products', 'aco-woo-dynamic-pricing')}
                                                    noOptionsMessage={() => wp.i18n.__('No products found', 'aco-woo-dynamic-pricing')}
                                                    onChange={(value) => {
                                                        this.handleProductSearch(value, 'selectedProducts')
                                                    }}
                                                    loadOptions={this.state.rule.sku_search ? loadProdOptionsSKU : loadProdOptions} />
                                            </div>
                                        </div>
                                        <p className="helpText pHelp">{wp.i18n.__('*Start typing to select the product from the list.', 'aco-woo-dynamic-pricing')}</p>
                                    </div>
                                }
                            </div>
                        </div>
                    </div>
                    <div className="awdp_right_wrap">
                        { !this.state.isHidden && <AWRPStatus /> }
                        <div className="awdp_save_rule">
                            <Button action={
                                this.openModal}
                                    type={'secondary'}
                                    title={wp.i18n.__('', 'aco-woo-dynamic-pricing')}
                                    style={this.props.match.params.id == 'add' ? hideButton : buttonStyle}
                                    disabled={this.state.deleteDisabled}/>
                            <Button action={
                                this.handleFormSubmit}
                                    type={'primary'}
                                    title={this.props.match.params.id == 'add' ? wp.i18n.__('Publish', 'aco-woo-dynamic-pricing') : wp.i18n.__('Update', 'aco-woo-dynamic-pricing')}
                                    style={buttonStyle}
                                    loading={!this.state.isHidden}
                                    disabled={this.state.updateDisabled}/>
                            <Modal
                                isOpen={this.state.modalIsOpen}
                                onAfterOpen={this.afterOpenModal}
                                onRequestClose={this.closeModal}
                                style={customStyles}
                                contentLabel="Delete">
                                <h2 ref={subtitle => this.subtitle = subtitle}>{wp.i18n.__('All related datas will be removed.', 'aco-woo-dynamic-pricing')}</h2>
                                <h4 ref={subtitle => this.subtitle = subtitle}>{wp.i18n.__('Are you sure to proceed?', 'aco-woo-dynamic-pricing')}</h4>
                                <Button action={
                                    this.closeModal}
                                        type={'primary'}
                                        title={wp.i18n.__('No', 'aco-woo-dynamic-pricing')}
                                        style={buttonStyle}
                                        disabled={this.state.noDisabled}/>
                                <Button action={
                                    this.handleFormDeletion}
                                        type={'secondary'}
                                        title={wp.i18n.__('Yes', 'aco-woo-dynamic-pricing')}
                                        style={buttonStyle}
                                        disabled={this.state.yesDisabled}/>
                            </Modal>
                        </div>
                    </div>
                    {this.state.showToast && (
                        <div className="awdp-toast">
                            <span className="awdp-toast__icon">✓</span>
                            <span className="awdp-toast__message">{this.state.toastMessage}</span>
                        </div>
                    )}
                </div>
            </div>
        )
    }
}

export default withRouteParams(ProductDetail);