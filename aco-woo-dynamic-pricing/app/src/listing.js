import React, { Component } from 'react';
import { Link } from 'react-router-dom'
import fetchWP from './utils/fetchWP';
import Loader from './utils/loader';
import Modal from 'react-modal';
import Button from './components/Button';
import Toggle from 'react-toggle';
import Input from './components/Input';
import Select from 'react-select';
import SortableRulesBody from './components/SortableRulesBody';
import ListingPagination from './components/ListingPagination';
import {
    readListingState,
    writeListingState,
    getRuleItems,
    getFilteredItems,
    filterItemsByType,
    clampPage,
    pageFromItemOffset,
} from './utils/ruleListing';

//Language
const { __, _x, _n, _nx } = wp.i18n;

export default class Listing extends Component {
    render() {
        return (
            <div className="awdp_listing">
                <div>
                    <Rows />
                </div>
            </div>
        );
    }
}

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

const buttonStyle = {
    margin: '10px 10px 10px 10px'
}

class Rows extends Component {

    constructor(props) {
        super(props);
        const listingState = readListingState();
        this.state = {
            loading: true,
            items: [],
            modalIsOpen: false,
            actionDisabled: false,
            deleteID: '',
            deleteTitle: '',
            status: false,
            newloading: false,
            bulkaction: '',
            filter: '',
            quicksetup: false,
            QSIsOpen: false,
            page: listingState.page,
            perPage: listingState.perPage,
            search: listingState.search,
            sortValue: listingState.sortValue,
            sortType: listingState.sortType,
        }
        this.fetchWP = new fetchWP({
            restURL: window.awdp_object.root,
            restNonce: window.awdp_object.api_nonce,
        });

        // Model
        this.openModal = this.openModal.bind(this);
        this.afterOpenModal = this.afterOpenModal.bind(this);
        this.closeModal = this.closeModal.bind(this);

        // Quick Setup
        this.openQS = this.openQS.bind(this);
        this.afterQS = this.afterQS.bind(this);
        this.closeQS = this.closeQS.bind(this);

        // Duplicate
        this.duplicate = this.duplicate.bind(this);
        // Deletion
        this.handleFormDeletion = this.handleFormDeletion.bind(this);
        // Status Change
        this.handleStatusChange = this.handleStatusChange.bind(this);
        this.handleInputChange = this.handleInputChange.bind(this);
        // Sort
        this.onSortEnd = this.onSortEnd.bind(this);
        this.handleSort = this.handleSort.bind(this);
        this.handleSortToggle = this.handleSortToggle.bind(this);

        this.handleSelectChange = this.handleSelectChange.bind(this);
        this.handleApplyBtnClick = this.handleApplyBtnClick.bind(this);
        this.handleSelectAll = this.handleSelectAll.bind(this);
        this.handleSearchChange = this.handleSearchChange.bind(this);
        this.handlePageChange = this.handlePageChange.bind(this);
        this.handlePageSizeChange = this.handlePageSizeChange.bind(this);
        this.selectAllInputRef = React.createRef();
    }
    componentDidMount() {
       document.body.classList.remove('wdpa-details');
       const appEl = document.getElementById('wpwrap') || document.body;
       Modal.setAppElement(appEl);
       this.getRules();
    }
    componentDidUpdate() {
        const view = this.getListingView();
        if (view.page !== this.state.page) {
            this.setState({ page: view.page });
            this.persistListingState(view);
        }

        const input = this.selectAllInputRef && this.selectAllInputRef.current;
        if (input) {
            input.indeterminate = this.getSelectionState(view).someSelected;
        }
    }
    openModal(id, title) {
        this.setState({ modalIsOpen: true, deleteID: id, deleteTitle: title });
    }
    afterOpenModal() {
        this.subtitle.style.color = '#f00';
    }
    closeModal() {
        this.setState({ modalIsOpen: false });
    }
    openQS() {
        this.setState({ QSIsOpen: true });
    }
    afterQS() {
        this.subtitle.style.color = '#f00';
    }
    closeQS() {
        this.setState({ QSIsOpen: false });
    }
    persistListingState(nextState) {
        writeListingState({
            page: nextState.page,
            perPage: nextState.perPage,
            search: nextState.search,
            sortValue: nextState.sortValue !== undefined ? nextState.sortValue : this.state.sortValue,
            sortType: nextState.sortType !== undefined ? nextState.sortType : this.state.sortType,
        });
    }
    getListingView(nextState) {
        const state = nextState ? { ...this.state, ...nextState } : this.state;
        const items = getRuleItems(state.items);
        const search = state.search || '';
        const perPage = state.perPage;
        const filtered = getFilteredItems(items, search);
        const page = clampPage(state.page, filtered.length, perPage);
        const start = filtered.length ? (page - 1) * perPage : 0;
        const paged = filtered.slice(start, start + perPage);
        const searchActive = search.trim() !== '';
        const filterActive = !!state.filter;
        const disableDrag = searchActive || filterActive;

        return {
            items,
            filtered,
            paged: paged.map((item) => ({
                ...item,
                disableDrag,
            })),
            page,
            perPage,
            search,
            searchActive,
            total: filtered.length,
            totalPages: Math.max(1, Math.ceil(filtered.length / Math.max(1, perPage))),
        };
    }
    applyItems(items, extra = {}) {
        const nextState = {
            items: getRuleItems(items),
            search: extra.search !== undefined ? extra.search : this.state.search,
            perPage: extra.perPage !== undefined ? extra.perPage : this.state.perPage,
            page: extra.page !== undefined ? extra.page : this.state.page,
        };
        const view = this.getListingView(nextState);
        const merged = {
            ...extra,
            items: nextState.items,
            page: view.page,
            perPage: view.perPage,
            search: view.search,
        };

        this.setState(merged);
        this.persistListingState({
            ...view,
            sortValue: extra.sortValue !== undefined ? extra.sortValue : this.state.sortValue,
            sortType: extra.sortType !== undefined ? extra.sortType : this.state.sortType,
        });
    }
    handleSearchChange(e) {
        const search = e.target.value;
        const view = this.getListingView({ search, page: 1 });
        this.setState({ search, page: view.page });
        this.persistListingState(view);
    }
    handlePageChange(page) {
        const view = this.getListingView({ page });
        this.setState({ page: view.page });
        this.persistListingState(view);
    }
    handlePageSizeChange(value) {
        const perPage = Number(value.value);
        const filtered = getFilteredItems(this.state.items, this.state.search);
        const page = pageFromItemOffset(this.state.page, this.state.perPage, perPage, filtered.length);
        const view = this.getListingView({ perPage, page });
        this.setState({ perPage, page: view.page });
        this.persistListingState(view);
    }
    duplicate(id, title){
        // e.preventDefault();
        let ruleData = { 'id': id, 'title': title };
        this.setState({
            actionDisabled: true
        });
        this.fetchWP.post('duplicateRule', ruleData)
            .then(
                () => {
                    this.refreshRules({
                        actionDisabled: false,
                    });
                }
            );
    }
    handleFormDeletion(e) {
        e.preventDefault();
        let ruleData = { 'id': this.state.deleteID };
        this.setState({
            actionDisabled: true
        });
        this.fetchWP.post('delete', ruleData)
            .then(
                (json) => {
                    window.location = json;
                    this.setState({
                        // actionDisabled: false,
                        deleteID: '',
                        discount_title: ''
                    });
                }
            );
    }
    handleSelectChange(value, name){
        let val = value.value;
        this.setState({
            [name]: val,
            newloading: true
        }, () => {
            if ( name === 'filter' ) { 
                this.refreshRules({
                    newloading: false,
                    page: 1,
                });
            } else {
                this.setState({
                    newloading: false,
                })
            }
        });
    }
    handleApplyBtnClick(){
        let items = this.state.items;
        let selectedItems = items ? items.filter(item => ( item.checkbox === true )) : [];
        let val = this.state.bulkaction;
        let actionData = { action: val, selectedItems: selectedItems, filterRule: this.state.filter }; 
        let filter = ( val === 'delete' ) ? '' : this.state.filter;
        if ( selectedItems.length > 0 ) {
            this.setState({
                newloading: true
            });
            this.fetchWP.post('bulkAction', actionData)
                .then(
                    () => {
                        this.refreshRules({
                            newloading: false,
                            filter: filter,
                        });
                    }
                );
        }
    }
    getSelectionState(view) {
        const pageItems = (view || this.getListingView()).paged;
        const total = pageItems.length;
        const selected = pageItems.filter((item) => !!item.checkbox).length;
        return {
            total,
            selected,
            allSelected: total > 0 && selected === total,
            someSelected: selected > 0 && selected < total,
        };
    }
    handleSelectAll(e) {
        const checked = !!(e && e.target && e.target.checked);
        const visibleIds = new Set(
            this.getListingView().paged.map((item) => String(item.discount_id))
        );
        const items = getRuleItems(this.state.items).map((item) => (
            visibleIds.has(String(item.discount_id)) ? { ...item, checkbox: checked } : item
        ));
        this.setState({ items });
    }
    renderSelectAllCheckbox() {
        const { allSelected, total } = this.getSelectionState();
        return (
            <div className="awdp_checkbox awdp_select_all">
                <input
                    ref={this.selectAllInputRef}
                    className="awdp_hidden"
                    id="awdp-select-all-rules"
                    name="awdp_select_all"
                    type="checkbox"
                    checked={allSelected}
                    disabled={total === 0}
                    onChange={this.handleSelectAll}
                    aria-label={__('Select all rules', 'aco-woo-dynamic-pricing')}
                />
                <label
                    htmlFor="awdp-select-all-rules"
                    title={__('Select all', 'aco-woo-dynamic-pricing')}
                    className={total === 0 ? 'disabled' : ''}
                />
            </div>
        );
    }
    handleStatusChange(e, id) { 
        let value = e.target.checked; 
        let ruleData = { 'id' : id, 'status' : value }; 
        this.setState({
            newloading: true
        });
        this.fetchWP.post('statusChange', ruleData)
            .then(
                () => {
                    this.refreshRules({
                        newloading: false
                    });
                }
            );
    }
    handleSort(value, type){
        this.setState({
            newloading: true
        });
        this.refreshRules({
            newloading: false,
            sortValue: value,
            sortType: type,
        });
    }
    handleSortToggle(value, ascType, descType){
        const isCurrentColumn = this.state.sortValue === value;
        const isAscending = (this.state.sortType || '').toLowerCase() === 'asc';
        this.handleSort(value, (isCurrentColumn && isAscending) ? descType : ascType);
    }
    isSortActive(value, type){
        return this.state.sortValue === value && (this.state.sortType || '').toLowerCase() === (type || '').toLowerCase();
    }
    handleInputChange(e, id){
        let items = this.state.items;
        let val = e.target.checked;
        items[id].checkbox = val;
        this.setState({
            items: items
        });
    }
    onSortEnd(index) {
        const view = this.getListingView();
        if (view.searchActive || this.state.filter) {
            return;
        }

        const oldIndex = ((view.page - 1) * view.perPage) + index.oldIndex;
        const newIndex = ((view.page - 1) * view.perPage) + index.newIndex;
        let items = getRuleItems(this.state.items).slice();

        if (!items[oldIndex] || !items[newIndex] || oldIndex === newIndex) {
            return;
        }

        const prioritySlots = items.map((item) => item.discount_priority);
        let ruleID = items[oldIndex].discount_id;
        const element = items.splice(oldIndex, 1)[0];
        items.splice(newIndex, 0, element);
        items = items.map((item, itemIndex) => ({
            ...item,
            discount_priority: prioritySlots[itemIndex],
        }));
        this.setState({
            newloading: true
        });
        let orderUpdate = { 'items': items, 'newIndex': newIndex, 'oldIndex': oldIndex, 'ruleID': ruleID };
        this.fetchWP.post('orderChange', orderUpdate)
            .then(
                () => {
                    this.refreshRules({
                        newloading: false,
                        sortValue: this.state.sortValue,
                        sortType: this.state.sortType,
                        page: view.page,
                        search: this.state.search,
                        perPage: this.state.perPage,
                    });
                },
                () => {
                    this.setState({ newloading: false });
                }
            );
    }
    refreshRules = (extra = {}) => {
        const sortValue = extra.sortValue !== undefined ? extra.sortValue : this.state.sortValue;
        const sortType = extra.sortType !== undefined ? extra.sortType : this.state.sortType;
        const filter = extra.filter !== undefined ? extra.filter : this.state.filter;

        const finish = (json) => {
            this.applyItems(filterItemsByType(json, filter), {
                ...extra,
                sortValue,
                sortType,
            });
        };

        if (sortValue && sortType) {
            this.fetchWP.post('sortList', { value: sortValue, type: sortType })
                .then(finish);
            return;
        }

        const endpoint = filter ? 'rules/' + filter : 'rules';
        this.fetchWP.get(endpoint).then(finish);
    };
    getRules = () => {
        this.refreshRules({ loading: false });
    };
    renderTableHead() {
        return (
            <thead>
                <tr>
                    <th scope="col" className="manage-column awdp-column nano awdp-col-select">
                        {this.renderSelectAllCheckbox()}
                    </th>
                    <th scope="col" id="title" className={'manage-column awdp-column column-primary large' + (this.state.sortValue === 'title' ? ' is-sorted' : '')}><span className="awdp-sort-label" onClick={()=>{ this.handleSortToggle('title', 'asc', 'desc'); }}>{wp.i18n.__('TITLE', 'aco-woo-dynamic-pricing')}</span><span className='awdp-sort'><Link className={'awdp-sort-asc' + (this.isSortActive('title', 'asc') ? ' is-active' : '')} title={wp.i18n.__('Ascending', 'aco-woo-dynamic-pricing')} to={'#'} onClick={()=>{ this.handleSort('title', 'asc'); }}></Link><Link className={'awdp-sort-desc' + (this.isSortActive('title', 'desc') ? ' is-active' : '')} title={wp.i18n.__('Descending', 'aco-woo-dynamic-pricing')} to={'#'} onClick={()=>{ this.handleSort('title', 'desc'); }}></Link></span></th>
                    <th scope="col" className="manage-column awdp-column xlarge"><span>{wp.i18n.__('DISCOUNT TYPE', 'aco-woo-dynamic-pricing')}</span><span className='awdp-sort'></span></th>
                    <th scope="col" className={'manage-column awdp-column micro awdp_center_text' + (this.state.sortValue === 'discount_value' ? ' is-sorted' : '')}><span className="awdp-sort-label" onClick={()=>{ this.handleSortToggle('discount_value', 'ASC', 'DESC'); }}>{wp.i18n.__('VALUE', 'aco-woo-dynamic-pricing')}</span><span className='awdp-sort'><Link className={'awdp-sort-asc' + (this.isSortActive('discount_value', 'ASC') ? ' is-active' : '')} title={wp.i18n.__('Ascending', 'aco-woo-dynamic-pricing')} to={'#'} onClick={()=>{ this.handleSort('discount_value', 'ASC'); }}></Link><Link className={'awdp-sort-desc' + (this.isSortActive('discount_value', 'DESC') ? ' is-active' : '')} title={wp.i18n.__('Descending', 'aco-woo-dynamic-pricing')} to={'#'} onClick={()=>{ this.handleSort('discount_value', 'DESC'); }}></Link></span></th>
                    <th scope="col" className={'manage-column awdp-column tiny awdp_center_text' + (this.state.sortValue === 'discount_priority' ? ' is-sorted' : '')}><span className="awdp-sort-label" onClick={()=>{ this.handleSortToggle('discount_priority', 'ASC', 'DESC'); }}>{wp.i18n.__('PRIORITY', 'aco-woo-dynamic-pricing')}</span><span className='awdp-sort'><Link className={'awdp-sort-asc' + (this.isSortActive('discount_priority', 'ASC') ? ' is-active' : '')} title={wp.i18n.__('Ascending', 'aco-woo-dynamic-pricing')} to={'#'} onClick={()=>{ this.handleSort('discount_priority', 'ASC'); }}></Link><Link className={'awdp-sort-desc' + (this.isSortActive('discount_priority', 'DESC') ? ' is-active' : '')} title={wp.i18n.__('Descending', 'aco-woo-dynamic-pricing')} to={'#'} onClick={()=>{ this.handleSort('discount_priority', 'DESC'); }}></Link></span></th>
                    <th scope="col" className={'manage-column awdp-column large awdp_center_text' + (this.state.sortValue === 'discount_start_date' ? ' is-sorted' : '')}><span className="awdp-sort-label" onClick={()=>{ this.handleSortToggle('discount_start_date', 'ASC', 'DESC'); }}>{wp.i18n.__('SCHEDULE', 'aco-woo-dynamic-pricing')}</span><span className='awdp-sort'><Link className={'awdp-sort-asc' + (this.isSortActive('discount_start_date', 'ASC') ? ' is-active' : '')} title={wp.i18n.__('Ascending', 'aco-woo-dynamic-pricing')} to={'#'} onClick={()=>{ this.handleSort('discount_start_date', 'ASC'); }}></Link><Link className={'awdp-sort-desc' + (this.isSortActive('discount_start_date', 'DESC') ? ' is-active' : '')} title={wp.i18n.__('Descending', 'aco-woo-dynamic-pricing')} to={'#'} onClick={()=>{ this.handleSort('discount_start_date', 'DESC'); }}></Link></span></th>
                    <th scope="col" className={'manage-column awdp-column xsmall awdp_center_text' + (this.state.sortValue === 'discount_status' ? ' is-sorted' : '')}><span className="awdp-sort-label" onClick={()=>{ this.handleSortToggle('discount_status', 'ASC', 'DESC'); }}>{wp.i18n.__('STATUS', 'aco-woo-dynamic-pricing')}</span><span className='awdp-sort'><Link className={'awdp-sort-asc' + (this.isSortActive('discount_status', 'ASC') ? ' is-active' : '')} title={wp.i18n.__('Ascending', 'aco-woo-dynamic-pricing')} to={'#'} onClick={()=>{ this.handleSort('discount_status', 'ASC'); }}></Link><Link className={'awdp-sort-desc' + (this.isSortActive('discount_status', 'DESC') ? ' is-active' : '')} title={wp.i18n.__('Descending', 'aco-woo-dynamic-pricing')} to={'#'} onClick={()=>{ this.handleSort('discount_status', 'DESC'); }}></Link></span></th>
                    <th scope="col" className="manage-column awdp-column awdp-col-actions awdp_center_text"><span>{wp.i18n.__('ACTIONS', 'aco-woo-dynamic-pricing')}</span></th>
                    <th scope="col" className="manage-column awdp-column awdp-col-drag"></th>
                </tr>
            </thead>
        );
    }
    renderToolbar(actionList, disTypeOptions) {
        return (
            <div className='awdp_listing_actions'>
                <div className='awdp_bulk_action'>
                    <div className='awdp_col'>
                        <Select
                            value={actionList.filter(e => ( e.value == this.state.bulkaction ) ? e.label : false)}
                            name={'bulkaction'}
                            isMulti={false}
                            classNamePrefix="awdp_discount"
                            className={'awdp_selectList'}
                            isSearchable={false}
                            onChange={(value) => {
                                this.handleSelectChange(value, 'bulkaction')
                            }}
                            options={actionList}
                            />
                        <Button action={this.handleApplyBtnClick}
                            type={'secondary'}
                            title={wp.i18n.__('Apply', 'aco-woo-dynamic-pricing')}
                            disabled={this.state.actionDisabled} />
                    </div>
                    <div className='awdp_col'>
                        <Select
                            value={disTypeOptions.filter(e => ( e.value == this.state.filter ) ? e.label : false)}
                            name={'filter'}
                            isMulti={false}
                            classNamePrefix="awdp_discount"
                            className={'awdp_selectList'}
                            isSearchable={false}
                            onChange={(value) => {
                                this.handleSelectChange(value, 'filter')
                            }}
                            options={disTypeOptions}
                            />
                    </div>
                    <div className="awdp_col awdp_toolbar_actions">
                        <form className="awdp_listing_search" onSubmit={(e) => e.preventDefault()} role="search">
                            <input
                                type="search"
                                className="form-control"
                                name="awdp_rule_search"
                                value={this.state.search}
                                onChange={this.handleSearchChange}
                                placeholder={wp.i18n.__('Search rules', 'aco-woo-dynamic-pricing')}
                                aria-label={wp.i18n.__('Search rules', 'aco-woo-dynamic-pricing')}
                                autoComplete="off"
                            />
                        </form>
                        <Link
                            className="awdp_quick_setup"
                            title={wp.i18n.__('Quick Setup', 'aco-woo-dynamic-pricing')}
                            to="#"
                            onClick={(e) => { e.preventDefault(); this.openQS(); }}
                        >
                            {wp.i18n.__('Quick Setup', 'aco-woo-dynamic-pricing')}
                        </Link>
                        <Link
                            className="awdp_add_new_link"
                            title={wp.i18n.__('Add New Rule', 'aco-woo-dynamic-pricing')}
                            to="/rule/add"
                        >
                            {wp.i18n.__('Add New Rule', 'aco-woo-dynamic-pricing')}
                        </Link>
                    </div>
                </div>
            </div>
        );
    }
    render() {

        const view = this.getListingView();
        const emptyMessage = view.searchActive
            ? wp.i18n.__('No rules match your search.', 'aco-woo-dynamic-pricing')
            : wp.i18n.__('No product rules found.', 'aco-woo-dynamic-pricing');

        var out = '';
        if (view.paged.length > 0) {
            out = (
                <SortableRulesBody
                    items={view.paged}
                    onSortEnd={this.onSortEnd}
                    action={this.openModal}
                    duplicate={this.duplicate}
                    statusChange={this.handleStatusChange}
                    inputChange={this.handleInputChange}
                    headContent={this.renderTableHead()}
                />
            );
        } else {
            out = (
                <table className="wp-list-table widefat fixed striped">
                    {this.renderTableHead()}
                    <tbody>
                        <tr>
                            <td colSpan="9">
                                <span className="awdp_no_rules">{emptyMessage}</span>
                            </td>
                        </tr>
                    </tbody>
                </table>
            );
        }

        let actionList = [
            { label: wp.i18n.__('Bulk action', 'aco-woo-dynamic-pricing'), value: '' },
            { label: wp.i18n.__('Delete', 'aco-woo-dynamic-pricing'), value: 'delete' },
            { label: wp.i18n.__('Activate', 'aco-woo-dynamic-pricing'), value: 'activate' },
            { label: wp.i18n.__('Deactivate', 'aco-woo-dynamic-pricing'), value: 'deactivate' }
        ];

        let DisTypeOptions = [
            { label: wp.i18n.__('Filter by', 'aco-woo-dynamic-pricing'), value: '' }, 
            { label: wp.i18n.__('Fixed price of the product price', 'aco-woo-dynamic-pricing'), value: 'fixed_product_price' }, 
            { label: wp.i18n.__('Percentage of the product price', 'aco-woo-dynamic-pricing'), value: 'percent_product_price' }, 
            { label: wp.i18n.__('Fixed price of cart total amount', 'aco-woo-dynamic-pricing'), value: 'fixed_cart_amount' }, 
            { label: wp.i18n.__('Percentage of cart total amount', 'aco-woo-dynamic-pricing'), value: 'percent_total_amount' }, 
            { label: wp.i18n.__('Quantity based discount', 'aco-woo-dynamic-pricing'), value: 'cart_quantity' }, 
            // { label: wp.i18n.__('Buy X Get X', 'aco-woo-dynamic-pricing'), value:'bogo'}, 
            // { label: wp.i18n.__('Gift Product', 'aco-woo-dynamic-pricing'), value:'gift'}
        ];

        if(this.state.loading) 
            return (
                <div>
                    {this.renderToolbar(actionList, DisTypeOptions)}
                    <div className='awdp_list_table'>
                        <table className="wp-list-table widefat fixed striped">
                            {this.renderTableHead()}
                            <tbody>
                                <tr>
                                    <td colSpan="9" className="awdp_loader_outter"><Loader /></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            );
        else 
            return (
                <div>
                    {this.renderToolbar(actionList, DisTypeOptions)}
                    <div className='awdp_list_table'>

                        { (this.state.newloading) ?
                            <Loader />
                        :
                            ''
                        }
                        {out}
                        {(view.items.length > 0 || view.searchActive) ?
                            <ListingPagination
                                page={view.page}
                                perPage={view.perPage}
                                total={view.total}
                                onPageChange={this.handlePageChange}
                                onPageSizeChange={this.handlePageSizeChange}
                            />
                        : ''}
                    </div>
                    
                    <Modal
                        isOpen={this.state.modalIsOpen}
                        onAfterOpen={this.afterOpenModal}
                        onRequestClose={this.closeModal}
                        style={customStyles}
                        contentLabel={wp.i18n.__('Delete', 'aco-woo-dynamic-pricing')}>
                        <h2 ref={subtitle => this.subtitle = subtitle}>'{this.state.deleteTitle}' {wp.i18n.__('will be removed.', 'aco-woo-dynamic-pricing')}</h2>
                        <h4 ref={subtitle => this.subtitle = subtitle}>{wp.i18n.__('Are you sure to proceed.', 'aco-woo-dynamic-pricing')}?</h4>
                        <Button action={this.closeModal}
                            type={'primary'}
                            title={wp.i18n.__('No', 'aco-woo-dynamic-pricing')}
                            style={buttonStyle}
                            disabled={this.state.actionDisabled} />
                        <Button action={this.handleFormDeletion}
                            type={'secondary'}
                            title={wp.i18n.__('Yes', 'aco-woo-dynamic-pricing')}
                            style={buttonStyle}
                            disabled={this.state.actionDisabled} />
                        {this.state.actionDisabled ? <div className="warning_msg">{wp.i18n.__('Deleting.. Please Wait..', 'aco-woo-dynamic-pricing')}</div> : ''}
                    </Modal>

                    <Modal
                        isOpen={this.state.QSIsOpen}
                        onAfterOpen={this.afterQS}
                        onRequestClose={this.closeQS}
                        overlayClassName="awdp-modal-overlay awdp-modal-overlay--quicksetup"
                        className="awdp_modalGS"
                        contentLabel={wp.i18n.__('Quick Setup', 'aco-woo-dynamic-pricing')}
                        shouldCloseOnOverlayClick={true}
                    >
                        <div className="awdp_QuickSetup">
                            <Link
                                className="awdp-close"
                                title={wp.i18n.__('Close', 'aco-woo-dynamic-pricing')}
                                to="#"
                                onClick={(e) => { e.preventDefault(); this.closeQS(); }}
                            />
                            {/* <Link className='awdp-close' title={wp.i18n.__('Close', 'aco-woo-dynamic-pricing')} to={'#'} onClick={()=>{ this.handleQuickSetup(); }}></Link> */}
                            <div className="awdp_QuickLeft">
                                <h3>{wp.i18n.__('Start from a template or build from scratch', 'aco-woo-dynamic-pricing')} <Link className='awdp_add_new_link' title={wp.i18n.__('Add New Rule', 'aco-woo-dynamic-pricing')} to={'/rule/add'}>{wp.i18n.__('Add New Rule', 'aco-woo-dynamic-pricing') }</Link></h3>
                                <p>{wp.i18n.__('Select from our predefined templates', 'aco-woo-dynamic-pricing')}</p>
                                <div className='awdp_Quick4Col'>
                                    <span className='awdp_QuickCol'>
                                        <Link className='awdp-icon-01' title={wp.i18n.__('Percentage Discount', 'aco-woo-dynamic-pricing')} to={'/rule/percentage'}>
                                            <span>{wp.i18n.__('Percentage Discount', 'aco-woo-dynamic-pricing')}</span>
                                        </Link>
                                    </span>
                                    <span className='awdp_QuickCol'>
                                        <Link className='awdp-icon-10' title={wp.i18n.__('Fixed Discount', 'aco-woo-dynamic-pricing')} to={'/rule/fixed'}> 
                                            <span>{wp.i18n.__('Fixed Discount', 'aco-woo-dynamic-pricing')}</span>
                                        </Link>
                                    </span>
                                    <span className='awdp_QuickCol'>
                                        <Link className='awdp-icon-02' title={wp.i18n.__('Cart Discount', 'aco-woo-dynamic-pricing')} to={'/rule/cart'}>
                                            <span>{wp.i18n.__('Cart Discount', 'aco-woo-dynamic-pricing')}</span>
                                        </Link>
                                    </span>
                                    <span className='awdp_QuickCol'>
                                        <Link className='awdp-icon-03' title={wp.i18n.__('Multiple Discount Values', 'aco-woo-dynamic-pricing')} to={'/rule/multiDisc'}>
                                            <span>{wp.i18n.__('Multiple Value Discount', 'aco-woo-dynamic-pricing')}</span>
                                        </Link>
                                    </span>
                                    <span className='awdp_QuickCol'>
                                        <Link className='awdp-icon-04' title={wp.i18n.__('Bulk Discount with Price Table', 'aco-woo-dynamic-pricing')} to={'/rule/quantity'}>
                                            <span>{wp.i18n.__('Bulk Discount with Price Table', 'aco-woo-dynamic-pricing')}</span>
                                        </Link>
                                    </span>
                                </div>
                            </div>
                        </div>
                    </Modal>
                </div>
            );
    }

}

function Row(props) {
    return ( 
        <tr>
            <td>
                <Input 
                    inputType={'checkbox'}
                    // title={wp.i18n.__('ID', 'aco-woo-dynamic-pricing')}
                    name={'wdp_id'}
                    value={props.item.discount_id}
                    handleChange={(data) => {
                        props.statusChange(data, props.item.discount_id)
                    }} />
            </td>
            <td><Link title={wp.i18n.__('Edit', 'aco-woo-dynamic-pricing')} to={'/rule/' + props.item.discount_id}>{props.item.discount_title != '' ? props.item.discount_title : __('Pricing Rule', 'aco-woo-dynamic-pricing') }</Link></td>
            <td>{props.item.discount_type != '' ? props.item.discount_type_name : '-'}</td>
            <td className="awdp_center_text">{props.item.discount_value != '' ? props.item.discount_value : '-'}</td>
            <td className="awdp_center_text">{props.item.discount_priority != '' ? props.item.discount_priority : '-'}</td>
            <td className="awdp_center_text">{props.item.discount_schedule != '' ? props.item.discount_schedule : '-'}</td>
            <td className="awdp_center_text">
                <Toggle
                    name={'status'}
                    icons={false}
                    value={props.status ? 'true' : 'false'}
                    checked={props.status}
                    onChange={(data) => {
                        props.statusChange(data, props.item.discount_id)
                    }}/>
            </td>
            <td className="awdp_center_text">
                <Link title={wp.i18n.__('Edit', 'aco-woo-dynamic-pricing')} to={'/rule/' + props.item.discount_id}><span className="awdp_edit_rule"></span></Link>
                <Link title={wp.i18n.__('Duplicate', 'aco-woo-dynamic-pricing')} to='#' onClick={()=>{ props.duplicate(props.item.discount_id, props.item.discount_title); }}><span className="awdp_dupe_rule"></span></Link>
                <Link title={wp.i18n.__('Delete', 'aco-woo-dynamic-pricing')} to='#' onClick={()=>{ props.action(props.item.discount_id, props.item.discount_title); }}><span className="awdp_delete_rule"></span></Link>
            </td>
            <td><span className="awdp_draggable"></span></td>
        </tr>
    );
}