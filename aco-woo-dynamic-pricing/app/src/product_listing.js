import React, { Component } from 'react';
import { Link } from 'react-router-dom'
import fetchWP from './utils/fetchWP';
import Loader from './utils/loader';
import Modal from 'react-modal';
import Button from './components/Button';

//Language
const { __, _x, _n, _nx } = wp.i18n;

export default class Listing extends Component {
    render() {
        return (
            <div class="awdp_listing">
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
        this.state = {
            loading: true,
            items: [],
            modalIsOpen: false,
            actionDisabled: false,
            deleteID: '',
            deleteTitle: '',
            counts: null
        }
        this.fetchWP = new fetchWP({
            restURL: window.awdp_object.root,
            restNonce: window.awdp_object.api_nonce,
        });
        
        //Model
        this.openModal = this.openModal.bind(this);
        this.afterOpenModal = this.afterOpenModal.bind(this);
        this.closeModal = this.closeModal.bind(this);

        //Deletion
        this.handleFormDeletion = this.handleFormDeletion.bind(this);
    }
    componentDidMount() {
       document.body.classList.remove('wdpa-details'); 
       this.getRules();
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
    getRules = () => {
        this.fetchWP.get('productlist')
            .then( 
                (json) => {
                    this.setState({
                        loading: false,
                        items: json,
                    });
                    // Matched product counts load separately: they can take longer on big catalogs.
                    this.fetchWP.get('productlist/count')
                        .then(
                            (counts) => this.setState({ counts: counts || {} }),
                            () => this.setState({ counts: {} })
                        );
                },
                (err) => console.log('error', err)
            );
    };
    render() {

        var out = '';
        
        if(this.state.items != ''){ 
            out = this.state.items.map((item, i) => (
                <Row key={i} item={item} action={this.openModal} count={this.state.counts ? this.state.counts[item.list_id] : undefined}/>
            ));
        } else { 
            out = <tr><td colSpan="5" className='nopadding'><span className="awdp_no_rules">{wp.i18n.__('No product lists found.', 'aco-woo-dynamic-pricing')}</span></td></tr>;
        }

        if(this.state.loading) 
            return (
            <div className='awdp_list_table'>
                <table class="wp-list-table widefat fixed striped"><thead><tr><th scope="col" id="title" class="manage-column awdp-column column-primary xxxlarge"><span>{wp.i18n.__('TITLE', 'aco-woo-dynamic-pricing')}</span></th><th scope="col" id="type" class="manage-column awdp-column column-primary large"><span>{wp.i18n.__('TYPE', 'aco-woo-dynamic-pricing')}</span></th><th scope="col" id="products" class="manage-column awdp-column small"><span>{wp.i18n.__('PRODUCTS', 'aco-woo-dynamic-pricing')}</span></th><th scope="col" id="date" class="manage-column awdp-column large"><span>{wp.i18n.__('DATE', 'aco-woo-dynamic-pricing')}</span></th><th scope="col" id="date" class="manage-column awdp-column tiny awdp_center_text"><span>{wp.i18n.__('ACTIONS', 'aco-woo-dynamic-pricing')}</span></th></tr></thead><tbody><tr><td colSpan="5" class="awdp_loader_outter"><Loader /></td></tr></tbody></table>
            </div>
            );
        else 
            return (
            <div className='awdp_list_table'>
                <table class="wp-list-table widefat fixed striped"><thead><tr><th scope="col" id="title" class="manage-column awdp-column column-primary xxxlarge"><span>{wp.i18n.__('TITLE', 'aco-woo-dynamic-pricing')}</span></th><th scope="col" id="type" class="manage-column awdp-column column-primary large"><span>{wp.i18n.__('TYPE', 'aco-woo-dynamic-pricing')}</span></th><th scope="col" id="products" class="manage-column awdp-column small"><span>{wp.i18n.__('PRODUCTS', 'aco-woo-dynamic-pricing')}</span></th><th scope="col" id="date" class="manage-column awdp-column large"><span>{wp.i18n.__('DATE', 'aco-woo-dynamic-pricing')}</span></th><th scope="col" id="date" class="manage-column awdp-column tiny awdp_center_text"><span>{wp.i18n.__('ACTIONS', 'aco-woo-dynamic-pricing')}</span></th></tr></thead><tbody>{out}</tbody></table>
                <Modal
                    isOpen={this.state.modalIsOpen}
                    onAfterOpen={this.afterOpenModal}
                    onRequestClose={this.closeModal}
                    style={customStyles}
                    contentLabel={wp.i18n.__('Delete', 'aco-woo-dynamic-pricing')}>
                    <h2 ref={subtitle => this.subtitle = subtitle}>'{this.state.deleteTitle}' {wp.i18n.__('will be removed.', 'aco-woo-dynamic-pricing')}</h2>
                    <h4 ref={subtitle => this.subtitle = subtitle}>{wp.i18n.__('Are you sure to proceed?', 'aco-woo-dynamic-pricing')}</h4>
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
            </div>
            );
    }

}

function Row(props) {
    return ( 
        <tr><td><Link title={wp.i18n.__('Edit', 'aco-woo-dynamic-pricing')} to={'/list/' + props.item.list_id}>{props.item.list_name != '' ? props.item.list_name : 'Product List' }</Link></td><td>{props.item.list_type}</td><td className="awdp_list_count">{props.count === undefined ? '…' : props.count}</td><td>{props.item.list_date}</td><td class="awdp_center_text"><Link title={wp.i18n.__('Edit', 'aco-woo-dynamic-pricing')} to={'/list/' + props.item.list_id}><span class="awdp_edit_rule"></span></Link><Link title={wp.i18n.__('Delete', 'aco-woo-dynamic-pricing')} to='#' onClick={()=>{ props.action(props.item.list_id, props.item.list_name); }}><span class="awdp_delete_rule"></span></Link></td></tr>
    );
}