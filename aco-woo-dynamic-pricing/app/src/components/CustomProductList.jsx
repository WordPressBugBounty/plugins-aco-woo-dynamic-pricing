import React from 'react';
import Select from './Select'
import update from 'immutability-helper';
// import ReactResponsiveSelect from 'react-responsive-select';

import fetchWP from '../utils/fetchWP';
import AsyncSelect from 'react-select/async';

//Language
const { __, _x, _n, _nx } = wp.i18n;
var defaultTax = [];
var defaultProducts = [];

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

    // function handleChange(value) {
    //     props.onChange(value);
    // }
    let options = [
        { label: wp.i18n.__('IN', 'aco-woo-dynamic-pricing'), value: 'in' },
        { label: wp.i18n.__('NOT IN', 'aco-woo-dynamic-pricing'), value: 'notin' },
    ]
    if (props.options.length) {
        return (
            // <ReactResponsiveSelect
            //     options={props.options}
            //     noSelectionLabel={wp.i18n.__('Select Relation', 'aco-woo-dynamic-pricing')}
            //     onChange={handleChange}
            //     caretIcon={caretIcon}
            //     selectedValue={props.value}
            // />
            <AsyncSelect
                value={options.filter(e => ( e.value == props.value ) ? e.label : false)}
                classNamePrefix="awdp_discount"
                className={'awdp_selectList'}
                isSearchable={false}
                placeholder={wp.i18n.__('Select Relation', 'aco-woo-dynamic-pricing')}
                onChange={(value) => {
                    props.onChange(value);
                }}
                defaultOptions={options} />
        );
    } else {
        return false; 
    }
}

function CategoryList(props) {
    const cats = props.defaultTax;
    // let options = [];
    if (cats) {
        // options.push({ text: wp.i18n.__('Select Category', 'aco-woo-dynamic-pricing'), value: 'null', markup: multiSelectOptionMarkup('Select Category') })
        // for (var id in cats) {
        //     options.push({ text: cats[id], value: id, markup: multiSelectOptionMarkup(cats[id]) })
        // }
        // let handleChange = (value) => {
        //     props.onChange(value);
        // }
        let val = ((Array.isArray(props.value) && props.value.length) ? props.value : ['0']);
        val = val.toString();
        val = val.split(',');
        return (
            // <ReactResponsiveSelect
            //     multiselect={true}
            //     options={options}
            //     caretIcon={caretIcon}
            //     onChange={(value) => {
            //         props.onChange(value);
            //     }}
            //     selectedValues={value}
            // />
            <AsyncSelect
                value={cats.filter(e => Array.isArray(val) ? val.indexOf(Number.isInteger(e.value) ? parseInt(e.value) : e.value) >= 0 : false)}
                isMulti={true}
                classNamePrefix="awdp_discount"
                className={'awdp_selectList'}
                isSearchable={true}
                placeholder={wp.i18n.__('Type to Select Category', 'aco-woo-dynamic-pricing')}
                noOptionsMessage={() => wp.i18n.__('No categories found', 'aco-woo-dynamic-pricing')}
                onChange={(value) => {
                    props.onChange(value);
                }}
                loadOptions={loadCatOptions} />
        );
    }
}

function TagList(props) {
    const tags = props.defaultTax;
    // let options = [];
    if (tags) { 
        // options.push({ text: wp.i18n.__('Select Tag', 'aco-woo-dynamic-pricing'), value: 'null', markup: multiSelectOptionMarkup('Select Tag') })
        // for (var i = 0; i < tags.length; i++) {
        //     options.push({ text: tags[i]['name'], value: tags[i]['term_id'], markup: multiSelectOptionMarkup(tags[i]['name']) })
        // }
        // let handleChange = (value) => {
        //     props.onChange(value);
        // }
        let val = ((Array.isArray(props.value) && props.value.length) ? props.value : ['0']);
        val = val.toString();
        val = val.split(',');
        return (
            // <ReactResponsiveSelect
            //     multiselect={true}
            //     options={options}
            //     caretIcon={caretIcon}
            //     onChange={(value) => {
            //         props.onChange(value);
            //     }}
            //     selectedValues={value}
            // />
            <AsyncSelect
                value={tags.filter(e => Array.isArray(val) ? val.indexOf(e.value) >= 0 : false)}
                isMulti={true}
                classNamePrefix="awdp_discount"
                className={'awdp_selectList'}
                isSearchable={true}
                noOptionsMessage={() => wp.i18n.__('No tags found', 'aco-woo-dynamic-pricing')}
                placeholder={wp.i18n.__('Type to Select Tags', 'aco-woo-dynamic-pricing')}
                onChange={(value) => {
                    props.onChange(value);
                }}
                loadOptions={loadTagOptions} />
        );
    }
}


function ProductList(props) {
    const products = props.defaultProducts;
    // let options = [];
    if (products) { 
        // options.push({ text: wp.i18n.__('Select Tag', 'aco-woo-dynamic-pricing'), value: 'null', markup: multiSelectOptionMarkup('Select Tag') })
        // for (var i = 0; i < tags.length; i++) {
        //     options.push({ text: tags[i]['name'], value: tags[i]['term_id'], markup: multiSelectOptionMarkup(tags[i]['name']) })
        // }
        // let handleChange = (value) => {
        //     props.onChange(value);
        // }
        let val = ((Array.isArray(props.value) && props.value.length) ? props.value : ['0']);
        val = val.toString();
        val = val.split(',');
        return (
            // <ReactResponsiveSelect
            //     multiselect={true}
            //     options={options}
            //     caretIcon={caretIcon}
            //     onChange={(value) => {
            //         props.onChange(value);
            //     }}
            //     selectedValues={value}
            // />
            <AsyncSelect
                value={products.filter(e => Array.isArray(val) ? val.indexOf(e.value) >= 0 : false)}
                isMulti={true}
                classNamePrefix="awdp_discount"
                className={'awdp_selectList'}
                isSearchable={true}
                noOptionsMessage={() => wp.i18n.__('No products found', 'aco-woo-dynamic-pricing')}
                placeholder={wp.i18n.__('Type to Select Products', 'aco-woo-dynamic-pricing')}
                onChange={(value) => {
                    props.onChange(value);
                }}
                loadOptions={loadProdOptions} />
        );
    }
}

// Taxonomy Search
let searchWP = new fetchWP({
    restURL: window.awdp_object.root,
    restNonce: window.awdp_object.api_nonce,
});
const loadCatOptions = (inputValue, callback) => {
    searchWP.get('taxsearch/', false, { search: inputValue, tax: 'cat' }).then(
        (json) => {
            callback(json);
        }
    )
};
const loadTagOptions = (inputValue, callback) => {
    searchWP.get('taxsearch/', false, { search: inputValue, tax: 'tag' }).then(
        (json) => {
            callback(json);
        }
    )
};
const loadProdOptions = (inputValue, callback) => {
    searchWP.get('productsearch/', false, { search: inputValue }).then(
        (json) => {
            callback(json);
        }
    )
};
// End

export default class FormTest extends React.Component {

    constructor(props) {
        super(props);
        let forms = [];
        this.state = {
            data: props.rules
        };
        defaultTax = props.defaultTax;
        defaultProducts = props.defaultProducts;
    }

    componentWillReceiveProps(nextProps){
        if(nextProps.rules !== this.props.rules){
            this.setState({data:nextProps.rules});
        }
    }

    handleRemove(event, i, j) {
        let data = this.state.data[i].rules;
        data = data.slice(0, j).concat(data.slice(j + 1, data.length));
        this.setState((prevState) => ({
            data: update(this.state.data, { [i]: { rules: { $set: data } } })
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
            "operator": 'and',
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
            "operator": false,
            "rules": [
                {
                    "operator": false,
                    "rule": {
                        "item": "",
                        "condition": "",
                        "value": ""
                    }
                }
            ]
        }];
        this.setState((prevState) => ({
            data: update(this.state.data, { $push: item })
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
                data: update(this.state.data, { [i]: { rules: { operator: { $set: val } } } })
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
        let options = value.map(e => {
            return e.value;
        });

        let prodList = defaultTax; 
        let prodLength = prodList.length;
        var ids = [];
        var tax_update = [];

        var vals = value.map(function(item) {
            return { value: item.value.toString(), label: item.label };
        });

        for (var a = 0; a < prodLength; a++) {
            ids.push( prodList[a].value );
        }
        vals.filter ( ( item ) => 
            ( ids.indexOf ( item.value ) === -1 ) ? 
                tax_update.push( item )
            :
                ''
        );
        defaultTax = [...defaultTax, ...tax_update];

        if (value) {
            let options = value.map(e => {
                return e.value;
            }); 
            this.setState((prevState) => ({
                data: update(this.state.data, { [i]: { rules: { [j]: { rule: { value: { $set: options } } } } } })
            }), () => {
                this.props.onChange(this.state.data)
            })
        }
    }

    handleProductChange(value, i, j) {
        let options = value.map(e => {
            return e.value;
        });

        let prodList = defaultProducts; 
        let prodLength = prodList.length;
        var ids = [];
        var tax_update = [];

        var vals = value.map(function(item) {
            return { value: item.value.toString(), label: item.label };
        });

        for (var a = 0; a < prodLength; a++) {
            ids.push( prodList[a].value );
        }
        vals.filter ( ( item ) => 
            ( ids.indexOf ( item.value ) === -1 ) ? 
                tax_update.push( item )
            :
                ''
        );
        defaultProducts = [...defaultProducts, ...tax_update];

        if (value) {
            let options = value.map(e => {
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
            this.setState((prevState) => ({
               data: update(this.state.data, { [i]: { rules: { [j]: { rule: { condition: { $set: value.value } } } } } })
            }), () => {
                this.props.onChange(this.state.data)
            })
        }
    }

    handleItemsChange(newvalue, i, j) {
        let value = newvalue.value;
        this.setState((prevState) => ({
            data: update(this.state.data, { [i]: { rules: { [j]: { rule: { item: { $set: value } } } } } })
        }), () => {
            this.props.onChange(this.state.data)
        })
    }

    render() {
        let render;

        const rules_items = [
            {
                label: wp.i18n.__('Product Selection', 'aco-woo-dynamic-pricing'),
                value: 'product_selection',
                conditions: []
            },
            {
                label: wp.i18n.__('Category', 'aco-woo-dynamic-pricing'),
                value: 'product_cat',
                conditions: [
                    { text: wp.i18n.__('IN', 'aco-woo-dynamic-pricing'), value: 'in', sub: { type: 'product_cat' } },
                    { text: wp.i18n.__('NOT IN', 'aco-woo-dynamic-pricing'), value: 'notin', sub: { type: 'product_cat' } },
                ]
            },
            {
                label: wp.i18n.__('Tag', 'aco-woo-dynamic-pricing'),
                value: 'product_tag',
                conditions: [
                    { text: wp.i18n.__('IN', 'aco-woo-dynamic-pricing'), value: 'in', sub: { type: 'product_tag' } },
                    { text: wp.i18n.__('NOT IN', 'aco-woo-dynamic-pricing'), value: 'notin', sub: { type: 'product_tag' } },
                ]
            }
        ];
        if (this.state.data.length) {

            render = this.state.data.map((e, i) => {
                let temp = [];
                if (e.rules.length) { 
                    let arr = e.rules.filter(item => item); 
                    temp.push(arr.map((f, j) => { 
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
                            } else if (selected_item.length) {
                                value_field = { type: 'product_selection' };
                            }  else {
                                value_field = { type: 'text' };
                            }

                            let value_render = '';
                            if (selected_condition.length) { 
                                if (value_field.type == 'product_cat') {
                                    value_render = (
                                        <div><CategoryList value={f.rule.value} defaultTax={defaultTax} onChange={(val) => {
                                            this.handleCatChange(val, i, j);
                                        }} /></div>

                                    );
                                } else if (value_field.type == 'product_tag') {
                                    value_render = (
                                        <div><TagList value={f.rule.value} defaultTax={defaultTax} onChange={(val) => {
                                            this.handleCatChange(val, i, j);
                                        }} /></div>

                                    );
                                }
                            } else if ( value_field.type == 'product_selection' ) {
                                value_render = (
                                    <div><ProductList value={f.rule.value} defaultProducts={defaultProducts} onChange={(val) => {
                                        this.handleProductChange(val, i, j);
                                    }} /></div>

                                );
                            }
                            let relation = '';
                            // if (j < (e.rules.length - 1) && e.rules.length > 1) {
                            //     relation = (
                            //         <div className="awdp_relation clearfix">
                            //             <ReactResponsiveSelect
                            //                 options={
                            //                     [
                            //                         { text: 'AND', value: 'and' },
                            //                         { text: 'OR', value: 'or' }
                            //                     ]
                            //                 }
                            //                 selectedValue={f.operator}
                            //                 caretIcon={caretIcon}
                            //                 onChange={(newvalue) => {
                            //                     this.handleRelationChange(newvalue, i, j)
                            //                 }}
                            //             />
                            //         </div>
                            //     )
                            // }

                            return (
                                <div>
                                    <div className="awdp_group tax_group clearfix">
                                        <div className="awdp_repeat clearfix taxonomy_repeat">
                                            <div className="awdp_onethird">
                                            {/* <ReactResponsiveSelect
                                                options={rules_items}
                                                // noSelectionLabel={wp.i18n.__('Select Discount Mode', 'aco-woo-dynamic-pricing')}
                                                selectedValue={f.rule.item}
                                                caretIcon={caretIcon}
                                                onChange={(newvalue) => {
                                                    this.handleItemsChange(newvalue, i, j)
                                                }}
                                            /> */}
                                            <AsyncSelect
                                                value={rules_items.filter(e => ( e.value == f.rule.item ) ? e.label : false)}
                                                classNamePrefix="awdp_discount"
                                                className={'awdp_selectList'}
                                                isSearchable={false}
                                                placeholder={wp.i18n.__('Select Type', 'aco-woo-dynamic-pricing')}
                                                onChange={(value) => {
                                                    this.handleItemsChange(value, i, j)
                                                }}
                                                defaultOptions={rules_items} />

                                        </div>
                                        { f.rule.item == 'product_selection' ?
                                            <React.Fragment>
                                                <div className="awdp_onethird widfull">
                                                    {value_render}
                                                </div>
                                            </React.Fragment>
                                        : 
                                            <React.Fragment>
                                                <div className="awdp_onethird">
                                                    <Conditions 
                                                        value={f.rule.condition} 
                                                        onChange={(value) => {
                                                            this.handleConditionChange(value, i, j);
                                                        }}
                                                        options={conditions} />
                                                </div>
                                                <div className="awdp_onethird">
                                                    {value_render}
                                                </div>
                                            </React.Fragment>
                                        }
                                        </div>
                                        {relation} 

                                        {/* { j != 0 ? // Removing remove button for first option
                                            <button className="awdp_add awdp_remove" onClick={(event) => {
                                                this.handleRemove(event, i, j);
                                            }}></button>
                                        : 
                                            ''
                                        } */}
                                        { j != 0 ? // Removing remove button for first option
                                            <div className='awdp_tax_actions'>
                                                {/* <button className="awdp_add" onClick={(event) => {
                                                    this.handleAdd(event, i);
                                                }}></button> */}
                                                <button className="awdp_add awdp_remove" onClick={(event) => {
                                                    this.handleRemove(event, i, j);
                                                }}></button>
                                            </div> 
                                        : 
                                            '' 
                                        }

                                    </div>
                                    { j == ( e.rules.length - 1 ) ?
                                        <div className='awdp_tax_actions'>
                                            <button className="awdp_add" onClick={(event) => {
                                                this.handleAdd(event, i);
                                            }}>{wp.i18n.__('Add New', 'aco-woo-dynamic-pricing')}</button>
                                        </div>
                                    : 
                                        ''
                                    }
                                </div>
                            );
                            
                            //return temp.reduce((a, b) => {a + b});
                        }
                    })) // End push
                    
                }

                let relation = '';
                if (i < (this.state.data.length - 1) && this.state.data.length > 1) {
                    let relOptions = [
                        { label: wp.i18n.__('AND', 'aco-woo-dynamic-pricing'), value: 'and' },
                        { label: wp.i18n.__('OR', 'aco-woo-dynamic-pricing'), value: 'or' }
                    ];
                    relation = (
                        <Select
                            value={relOptions.filter(u => ( u.value == e.operator ) ? u.label : false)}
                            classNamePrefix="awdp_discount"
                            className={'awdp_selectList'}
                            isSearchable={false}
                            placeholder={wp.i18n.__('Select Relation', 'aco-woo-dynamic-pricing')}
                            onChange={(newvalue) => {
                                this.handleRelationChange(newvalue, i, false)
                            }}
                            options={relOptions} />
                    )
                }

                return (<div class="group">
                    {temp.reduce((a, b) => { return a + b })}
                    {/* <div><button className="awdp_add" onClick={(event) => {
                        this.handleAdd(event, i);
                    }}></button></div> */}

                    {/* <button className="awdp_removegroup" onClick={(event) => {
                        this.handleGroupRemove(event, i);
                    }}>Group Remove</button> */} 

                    {relation}
                </div>);
            });
        }

        return (
            <div>
                {render}
                { this.state.data.length == 0 ? 
                    <button className="awdp_addgroup" onClick={(event) => {
                        this.handleGroupAdd(event);
                    }}>{wp.i18n.__('Add Group', 'aco-woo-dynamic-pricing')}</button>
                : '' }
            </div>
        );
    }
}