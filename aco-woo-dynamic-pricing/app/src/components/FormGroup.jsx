import React from 'react';
// import Select from './Select'
import update from 'immutability-helper';
// import ReactResponsiveSelect from 'react-responsive-select';
import Select from 'react-select';

//Language
const { __, _x, _n, _nx } = wp.i18n;

// const caretIcon = (
//     <svg className="caret-icon" x="0px" y="0px" width="11.848px" height="6.338px" viewBox="351.584 2118.292 11.848 6.338">
//         <g><path d="M363.311,2118.414c-0.164-0.163-0.429-0.163-0.592,0l-5.205,5.216l-5.215-5.216c-0.163-0.163-0.429-0.163-0.592,0s-0.163,0.429,0,0.592l5.501,5.501c0.082,0.082,0.184,0.123,0.296,0.123c0.103,0,0.215-0.041,0.296-0.123l5.501-5.501C363.474,2118.843,363.474,2118.577,363.311,2118.414L363.311,2118.414z"/></g>
//     </svg>
// );

// const multiSelectOptionMarkup = (text) => (
//     <div>
//         <span className="checkbox">
//             <svg className="checkbox-icon" x="0px" y="0px" width="12px" height="12px" viewBox="0 0 488.878 488.878">
//                 <g><polygon points="143.294,340.058 50.837,247.602 0,298.439 122.009,420.447 122.149,420.306 144.423,442.58 488.878,98.123 437.055,46.298 "/></g>
//             </svg>
//         </span>
//         <span> {text}</span>
//     </div>
// );

function Conditions(props) {

    function handleChange(value) {
        props.onChange(value);
    }
    if (props.options.length) {
        return (
            // <ReactResponsiveSelect
            //     options={props.options}
            //     noSelectionLabel={wp.i18n.__('Select Relation', 'aco-woo-dynamic-pricing')}
            //     onChange={handleChange}
            //     caretIcon={caretIcon}
            //     selectedValue={props.value}
            // />
            <Select
                value={props.options.filter(u => ( u.value == props.value) ? u.label : false )}
                // name={'dis_type'}
                classNamePrefix="awdp_discount"
                className={'awdp_selectList'}
                isSearchable={false}
                isMulti={false}
                placeholder={wp.i18n.__('Select Relation', 'aco-woo-dynamic-pricing')}
                onChange={(value) => {
                    handleChange(value)
                }}
                options={props.options}
                />
        );
    } else {
        return false;
    }
}

export default class FormTest extends React.Component {

    constructor(props) {
        super(props);
        let forms = [];
        this.state = {
            data: props.rules,
            type: props.type,
            dynamic: props.dynamic
        };
    }

    componentWillReceiveProps(nextProps){
        if(nextProps.rules !== this.props.rules){
            this.setState({data:nextProps.rules});
        }
    }

    handleRemove(event, i, j) {
        let item = null;
        this.setState((prevState) => ({
            data: update(this.state.data, { [i]: { rules: { $unset: [j] } } })
        }), () => {
            this.props.onChange(this.state.data)
        })
    }

    handleGroupRemove(event, i) {
        let item = null;
        this.setState((prevState) => ({
           data: update(this.state.data, { $unset: [i] })
        }), () => {
            this.props.onChange(this.state.data)
        })
    }

    handleAdd(event, i) {
        let item = [{
            "operator": 'AND',
            "rule": {
                "item": "",
                "condition": "",
                "value": ""
            }
        }];

        this.setState((prevState) => ({
             data: update(this.state.data, { [i]: { rules: { $push: item } } })
        }), () => {
            this.props.onChange(this.state.data)
        })
    }

    handleGroupAdd(event, i) {
        let item = [{
            "operator": 'OR',
            "rules": [
                {
                    "operator": 'AND',
                    "rule": {
                        "item": "",
                        "condition": "",
                        "value": ""
                    }
                }
            ],
            "discount": ""
        }];

        this.setState((prevState) => ({
            data: update(this.state.data, { $push: item })
        }), () => {
            this.props.onChange(this.state.data)
        })
    }

    handleDVChange(event, i){
        let val = event.target.value;
        if ( val < 0 && val != '' ) return false;
        this.setState((prevState) => ({
            data: update(this.state.data, { [i]: { discount: { $set: val } } } )
        }), () => {
            this.props.onChange(this.state.data)
        })
    }

    handleValueChange(event, i, j) {
        let val = event.target.value;
        //    let data = update(this.state.data, { [i]: { rules: { [j]: { rule: { value: { $set: val } } } } }} );
        this.setState((prevState) => ({
         data: update(this.state.data, { [i]: { rules: { [j]: { rule: { value: { $set: val } } } } } })
        }), () => {
            this.props.onChange(this.state.data)
        })
    }

    handleRelationChange(value, i, j = false) {
        let val = value.value;
        if (j === false) {
            this.setState((prevState) => ({
                data: update(this.state.data, { [i]: { operator: { $set: val } } } )
            }), () => {
                this.props.onChange(this.state.data)
            })
        } else {
            this.setState((prevState) => ({
                 data: update(this.state.data, { [i]: { rules: { [j]: { operator: { $set: val } } } } })
            }), () => {
                this.props.onChange(this.state.data)
            })
        }
    }

    handleCatChange(value, i, j) {
        if (value) {
            let options = value.options.map(e => {
                return e.value;
            });
            this.setState((prevState) => ({
                data: update(this.state.data, { [i]: { rules: { [j]: { rule: { value: { $set: options } } } } } })
            }), () => {
                this.props.onChange(this.state.data)
            })
        }
    }

    handleConditionChange(value, i, j) {
        let item = null;
        if (value) {
            let sub = '';
            // if (item.sub) {
            //     sub = item.sub;
            // }
            // this.setState((prevState) => ({
            //     ...prevState, value: item[0].conditions
            // }))
            this.setState((prevState) => ({
               data: update(this.state.data, { [i]: { rules: { [j]: { rule: { condition: { $set: value.value } } } } } })
            }), () => {
                this.props.onChange(this.state.data)
            })
        }
    }

    handleItemsChange(newvalue, i, j) {
        // if (newvalue !== undefined) {
            //this.state.data[i].rules[j].value =  event.target.value;
            let value = newvalue.value;
            this.setState((prevState) => ({
                data: update(this.state.data, { [i]: { rules: { [j]: { rule: { item: { $set: value } } } } } })
            }), () => {
                this.props.onChange(this.state.data)
            })
        // }
    }

    render() {
        let render;
        const conditions_set_1 = [
            { label: wp.i18n.__('Equal to', 'aco-woo-dynamic-pricing'), value: 'equal_to', sub: { type: 'number' } },
            { label: wp.i18n.__('Less than', 'aco-woo-dynamic-pricing'), value: 'less_than', sub: { type: 'number' } },
            { label: wp.i18n.__('Less than or Equal', 'aco-woo-dynamic-pricing'), value: 'less_than_eq', sub: { type: 'number' } },
            { label: wp.i18n.__('Greater than', 'aco-woo-dynamic-pricing'), value: 'greater_than', sub: { type: 'number' } },
            { label: wp.i18n.__('Greater than or Equal', 'aco-woo-dynamic-pricing'), value: 'greater_than_eq', sub: { type: 'number' } }
        ];
        const rules_items = [
            {
                label: wp.i18n.__('Select Item', 'aco-woo-dynamic-pricing'),
                value: '',
                conditions: []
            },
            {
                label: wp.i18n.__('Product price', 'aco-woo-dynamic-pricing'),
                value: 'product_price',
                conditions: [...conditions_set_1],
            },
            {
                label: wp.i18n.__('Cart total amount (Product list)', 'aco-woo-dynamic-pricing'),
                value: 'cart_total_amount',
                conditions: [...conditions_set_1],
            },
            {
                label: wp.i18n.__('Cart total amount', 'aco-woo-dynamic-pricing'),
                value: 'cart_total_amount_all_prods',
                conditions: [...conditions_set_1],
            }
        ];

        if(this.state.type != 'cart_quantity'){
            rules_items.push({
                label: wp.i18n.__('Cart total quantity (Product list)', 'aco-woo-dynamic-pricing'),
                value: 'cart_items',
                conditions: [...conditions_set_1]
            },
            {
                label: wp.i18n.__('Cart total quantity', 'aco-woo-dynamic-pricing'),
                value: 'cart_items_all_prods',
                conditions: [...conditions_set_1]
            },
            {
                label: wp.i18n.__('Cart items count', 'aco-woo-dynamic-pricing'),
                value: 'cart_products',
                conditions: [...conditions_set_1]
            },
            {
                label: wp.i18n.__('Cart items count (Product List)', 'aco-woo-dynamic-pricing'),
                value: 'cart_products_list',
                conditions: [...conditions_set_1]
            });
        }

        if (this.state.data.length) {

            render = this.state.data.map((e, i) => {
                let temp = [];
                // console.log(e.discount);
                let dynmVal = e.discount;
                if (e.rules.length) {
                    temp.push(e.rules.map((f, j) => {
                        if(f != null) {
                            let selected_item = rules_items.filter(option => {
                                return (option.value === f.rule.item);
                            });
                            let conditions = []
                            let value_field = false;
                            if (selected_item && selected_item.length) {
                                conditions = selected_item[0].conditions;
                            }

                            let selected_condition = conditions.filter(option => {
                                return (option.value === f.rule.condition);
                            });

                            if (selected_item.length && selected_item[0].sub) {
                                value_field = selected_item[0].sub;
                            } else if (selected_condition.length && selected_condition[0].sub) {
                                value_field = selected_condition[0].sub;
                            } else {
                                value_field = { type: 'text' };
                            }

                            let value_render = '';
                            if (selected_condition.length) {
                                if (value_field.type == 'text') {
                                    value_render = (
                                        <input type="text" value={f.rule.value} onChange={((event) => {
                                            this.handleValueChange(event, i, j);
                                        })} />
                                    );
                                } else if (value_field.type == 'number') {
                                    value_render = (
                                        <input type="number" value={f.rule.value} min={'0'} onChange={((event) => {
                                            this.handleValueChange(event, i, j);
                                        })} />
                                    );
                                }
                            }
                            let relation = '';
                            if (j < (e.rules.length - 1) && e.rules.length > 1) {
                                let rel_options_2 = [
                                    { label: wp.i18n.__('AND', 'aco-woo-dynamic-pricing'), value: 'AND' },
                                    { label: wp.i18n.__('OR', 'aco-woo-dynamic-pricing'), value: 'OR' }
                                ];
                                relation = (
                                    <div className="awdp_relation clearfix">
                                        {/* <ReactResponsiveSelect
                                            options={
                                                [
                                                    { text: wp.i18n.__('AND', 'aco-woo-dynamic-pricing'), value: 'AND' },
                                                    { text: wp.i18n.__('OR', 'aco-woo-dynamic-pricing'), value: 'OR' }
                                                ]
                                            }
                                            selectedValue={f.operator}
                                            caretIcon={caretIcon}
                                            onChange={(newvalue) => {
                                                this.handleRelationChange(newvalue, i, j)
                                            }}
                                        /> */}
                                        <Select
                                            value={rel_options_2.filter(u => ( u.value == f.operator ) ? u.label : false )}
                                            // name={'dis_type'}
                                            classNamePrefix="awdp_discount"
                                            className={'awdp_selectList'}
                                            isSearchable={false}
                                            isMulti={false}
                                            // placeholder={wp.i18n.__('Select Discount Mode', 'aco-woo-dynamic-pricing')}
                                            onChange={(newvalue) => {
                                                this.handleRelationChange(newvalue, i, j)
                                            }}
                                            options={rel_options_2}
                                            />
                                    </div>
                                )
                            }

                            return (
                                <div className="awdp_group clearfix">

                                    <div className="awdp_repeat clearfix">
                                        <div className="awdp_onethird">
                                        {/* <ReactResponsiveSelect
                                            options={rules_items}
                                            noSelectionLabel={wp.i18n.__('Select Discount Mode', 'aco-woo-dynamic-pricing')}
                                            selectedValue={f.rule.item}
                                            caretIcon={caretIcon}
                                            onChange={(newvalue) => {
                                                this.handleItemsChange(newvalue, i, j)
                                            }}
                                        /> */}
                                        <Select
                                            value={rules_items.filter(u => ( u.value == f.rule.item ) ? u.label : false )}
                                            // name={'dis_type'}
                                            classNamePrefix="awdp_discount"
                                            className={'awdp_selectList'}
                                            isSearchable={false}
                                            isMulti={false}
                                            placeholder={wp.i18n.__('Select Discount Mode', 'aco-woo-dynamic-pricing')}
                                            onChange={(newvalue) => {
                                                this.handleItemsChange(newvalue, i, j)
                                            }}
                                            options={rules_items}
                                            />
                                        </div>
                                        <div className="awdp_onethird">
                                            <Conditions value={f.rule.condition} onChange={(value) => {
                                                this.handleConditionChange(value, i, j);
                                                }} options={conditions} />
                                        </div>
                                        <div className="awdp_onethird">
                                            {value_render}
                                        </div>
                                    </div>
                                    {relation}
                                    { j != 0 ?
                                        <button className="awdp_add awdp_remove" title={wp.i18n.__('Remove', 'aco-woo-dynamic-pricing')} onClick={(event) => {
                                            this.handleRemove(event, i, j);
                                        }}></button>
                                    : '' }
                                    {/* <button className="awdp_add awdp_remove" title={wp.i18n.__('Remove', 'aco-woo-dynamic-pricing')} onClick={(event) => {
                                        this.handleRemove(event, i, j);
                                    }}></button> */}
                                </div>
                            );
                            
                            //return temp.reduce((a, b) => {a + b});
                        }
                    }))
                }

                let relation = '';
                if (i < (this.state.data.length - 1) && this.state.data.length > 1) {
                    let rel_options = [
                        { label: wp.i18n.__('AND', 'aco-woo-dynamic-pricing'), value: 'AND' },
                        { label: wp.i18n.__('OR', 'aco-woo-dynamic-pricing'), value: 'OR' }
                    ];
                    relation = (
                        // <ReactResponsiveSelect
                        //     options={
                        //         [
                        //             { text: wp.i18n.__('AND', 'aco-woo-dynamic-pricing'), value: 'AND' },
                        //             { text: wp.i18n.__('OR', 'aco-woo-dynamic-pricing'), value: 'OR' }
                        //         ]
                        //     }
                        //     selectedValue={e.operator}
                        //     caretIcon={caretIcon}
                        //     onChange={(newvalue) => {
                        //         this.handleRelationChange(newvalue, i, false)
                        //     }}
                        // />
                        <div className={'groupSep'}>
                            <Select
                                value={rel_options.filter(u => ( u.value == e.operator ) ? u.label : false )}
                                // name={'dis_type'}
                                classNamePrefix="awdp_discount"
                                className={'awdp_selectList'}
                                isSearchable={false}
                                isMulti={false}
                                // placeholder={wp.i18n.__('Select Discount Mode', 'aco-woo-dynamic-pricing')}
                                isDisabled={this.state.dynamic}
                                onChange={(newvalue) => {
                                    this.handleRelationChange(newvalue, i, false)
                                }}
                                options={rel_options}
                                />
                        </div>
                    )
                }

                return (<div class="group">
                    {temp.length != 0 ? temp.reduce((a, b) => { return a + b }) : '' }
                    
                    { this.state.dynamic && ( e.discount == '' || e.discount != '' ) ? 
                        <div className='awdp_dynamic_value'>
                            <label>{wp.i18n.__('Discount Value', 'aco-woo-dynamic-pricing')} </label>
                            <input 
                                type="number" 
                                placeholder={wp.i18n.__('Discount Value', 'aco-woo-dynamic-pricing')} 
                                value={dynmVal}
                                onChange={((event) => {
                                    this.handleDVChange(event, i);
                                })} />
                        </div>
                    :
                        ''
                    }

                    <div>
                        <button className="awdp_add" title={wp.i18n.__('Add', 'aco-woo-dynamic-pricing')} onClick={(event) => {
                            this.handleAdd(event, i);
                        }}>{wp.i18n.__('Add New', 'aco-woo-dynamic-pricing')}</button>
                    </div>

                    <div className='awdp_removegrp_outter'>
                        <button className="awdp_removegroup" onClick={(event) => {
                            this.handleGroupRemove(event, i);
                        }}>{wp.i18n.__('Remove Group', 'aco-woo-dynamic-pricing')}</button>
                    </div>

                    {relation}
                </div>);
            });
        }

        return (
            <div>
                {render}
                <button className="awdp_addgroup" onClick={(event) => {
                    this.handleGroupAdd(event);
                }}>{wp.i18n.__('Add Group', 'aco-woo-dynamic-pricing')}</button>
            </div>
        );
    }
}