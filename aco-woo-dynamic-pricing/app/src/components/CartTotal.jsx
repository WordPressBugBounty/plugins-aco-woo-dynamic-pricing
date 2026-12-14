import React from 'react';
import update from 'immutability-helper';
import Input from './Input'; 
import ReactResponsiveSelect from 'react-responsive-select';

//Language
const { __, _x, _n, _nx } = wp.i18n;

const caretIcon = (
    <svg className="caret-icon" x="0px" y="0px" width="11.848px" height="6.338px"
         viewBox="351.584 2118.292 11.848 6.338">
        <g>
            <path
                d="M363.311,2118.414c-0.164-0.163-0.429-0.163-0.592,0l-5.205,5.216l-5.215-5.216c-0.163-0.163-0.429-0.163-0.592,0s-0.163,0.429,0,0.592l5.501,5.501c0.082,0.082,0.184,0.123,0.296,0.123c0.103,0,0.215-0.041,0.296-0.123l5.501-5.501C363.474,2118.843,363.474,2118.577,363.311,2118.414L363.311,2118.414z"/>
        </g>
    </svg>
);

export default class CartTotal extends React.Component {

    constructor(props) {
        super(props);
        // console.log(props.cartamount);
        if(props.cartamount.length){
            this.state = {
                cartamount: props.cartamount
            };
        } else {
            this.state = {
                cartamount: [{dis_cart_total: '', dis_cart_condition: '',  dis_cart_value: ''}]
            };
        }
    }

    componentWillReceiveProps(nextProps){
        if(nextProps.cartamount !== this.props.cartamount){
            this.setState({cartamount:nextProps.cartamount});
        }
    }

    handleRemove(event, i) {
        this.setState(() => ({
            cartamount: update(this.state.cartamount, { $splice: [[i, 1]] } )
        }), () => {
            this.props.onChange(this.state.cartamount)
        })
    }

    handleAdd(event, i) {
        let item = { dis_cart_total: '', dis_cart_condition: '', dis_cart_value: '' };
        this.setState(() => ({
            cartamount: update(this.state.cartamount, { $push: [item] })
        }), () => {
            this.props.onChange(this.state.cartamount)
        });
    }

    handleRangeInput(e, i) {
        let value = e.target.value;
        let name = e.target.name;
        this.setState(() => ({
            cartamount: update(this.state.cartamount, { [i]: { [name] : {$set: value} }  })
        }), () => {
            this.props.onChange(this.state.cartamount)
        })
    }

    handleRangeSelect(e, i) {
        let value = e.value;
        let name = e.name;
        this.setState(() => ({
            cartamount: update(this.state.cartamount, { [i]: { [name] : {$set: value} }  })
        }), () => {
            this.props.onChange(this.state.cartamount)
        })
    }

    render() {
        let render;
        if (this.state.cartamount.length) {
            render = this.state.cartamount.map((e, i) => {
                let value_render = '';
                value_render = (
                    <div className="awdp_repeat cart_picker clearfix">
                        <div className="awdp_onethird">
                            <label className="form-label">{wp.i18n.__('If cart total', 'aco-woo-dynamic-pricing')}</label>
                            <ReactResponsiveSelect
                                name={'dis_cart_condition'}
                                options={[
                                    {text: wp.i18n.__('Less than', 'aco-woo-dynamic-pricing'), value: 'lessthan'},
                                    {text: wp.i18n.__('Equals', 'aco-woo-dynamic-pricing'), value: 'equals'},
                                    {text: wp.i18n.__('Greater than', 'aco-woo-dynamic-pricing'), value: 'greatedthan'}
                                ]} 
                                caretIcon={caretIcon}
                                noSelectionLabel={wp.i18n.__('Select one', 'aco-woo-dynamic-pricing')}
                                onChange={(e) => {
                                    this.handleRangeSelect(e, i)
                                }}
                                selectedValue={e.dis_cart_condition} />
                        </div>
                        <div className="awdp_onethird">
                            <Input inputType={'number'}
                                title={wp.i18n.__('Amount', 'aco-woo-dynamic-pricing')}
                                name={'dis_cart_total'}
                                value={e.dis_cart_total}
                                placeholder={wp.i18n.__('Cart total', 'aco-woo-dynamic-pricing')}
                                handleChange={(e) => {
                                    this.handleRangeInput(e, i)
                                }} />
                        </div>
                        <div className="awdp_onethird">
                            <Input inputType={'number'}
                                title={wp.i18n.__('Discount Value', 'aco-woo-dynamic-pricing')}
                                name={'dis_cart_value'}
                                value={e.dis_cart_value}
                                placeholder={wp.i18n.__('Discount Value', 'aco-woo-dynamic-pricing')}
                                handleChange={(e) => {
                                    this.handleRangeInput(e, i)
                                }} />
                        </div>
                    </div>
                );
                return (
                    <div className="awdp_group cart_group clearfix">
                        {value_render}
                       
                        { i != 0 ?
                            <button className="awdp_add awdp_remove quantity_remove" title={wp.i18n.__('Remove', 'aco-woo-dynamic-pricing')} onClick={(event) => {
                                this.handleRemove(event, i);
                            }}></button>
                        : '' }

                        { i == (this.state.cartamount.length - 1) ?
                            <button className="awdp_add quantity_add" title={wp.i18n.__('Add', 'aco-woo-dynamic-pricing')} onClick={(event) => {
                                this.handleAdd(event, i);
                            }}></button>
                        : '' }

                    </div>
                );
            });
        }

        return (
            <div>
                {render}
            </div>
        );
    }
}