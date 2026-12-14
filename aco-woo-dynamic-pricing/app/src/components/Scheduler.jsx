import React from 'react';
import update from 'immutability-helper';
import dateFormat from 'dateformat';

import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css"; 
import moment from 'moment';
import Select from 'react-select';

//Language
const { __, _x, _n, _nx } = wp.i18n;

export default class Scheduler extends React.Component {

    constructor(props) {
        super(props);  
        let schedules = props.schedules && props.schedules.length ? props.schedules : [{ start_date: moment(), end_date: ''}];
        this.state = {
            schedules: schedules,
            errorSelection: false,
            errorTime: false,
            typed_start_times: [],
            typed_end_times: [],
            errorStartTimes: [],
            errorEndTimes: []
        };
    }

    formatTimeInput(value) {
        let clean = value.replace(/[^0-9:]/g, '');
        let digits = clean.replace(/\D/g, '');
        digits = digits.substring(0, 4);
        if (digits.length === 4) {
            return digits.slice(0, 2) + ':' + digits.slice(2);
        }
        return clean.substring(0, 5);
    }

    isValidTime(value) {
        if (!value || value.trim() === '') return true;
        let parts = value.split(':');
        if (parts.length !== 2) return false;
        let hours = parseInt(parts[0], 10);
        let mins = parseInt(parts[1], 10);
        if (isNaN(hours) || hours < 0 || hours > 23) return false;
        if (isNaN(mins) || mins < 0 || mins > 59) return false;
        if (parts[0].length !== 2 || parts[1].length !== 2) return false;
        return true;
    }

    handleTimeInputChange(value, i, name) {
        let formatted = this.formatTimeInput(value);
        if (name === 'start_time') {
            let typed = [...(this.state.typed_start_times || [])];
            typed[i] = formatted;
            this.setState({ typed_start_times: typed });
        } else {
            let typed = [...(this.state.typed_end_times || [])];
            typed[i] = formatted;
            this.setState({ typed_end_times: typed });
        }

        if (formatted.length === 5) {
            let isValid = this.isValidTime(formatted);
            if (name === 'start_time') {
                let errs = [...(this.state.errorStartTimes || [])];
                errs[i] = !isValid;
                this.setState({ errorStartTimes: errs });
            } else {
                let errs = [...(this.state.errorEndTimes || [])];
                errs[i] = !isValid;
                this.setState({ errorEndTimes: errs });
            }

            if (isValid) {
                this.handleDateChange({ value: formatted }, i, name);
            }
        } else {
            if (name === 'start_time') {
                let errs = [...(this.state.errorStartTimes || [])];
                errs[i] = false;
                this.setState({ errorStartTimes: errs });
            } else {
                let errs = [...(this.state.errorEndTimes || [])];
                errs[i] = false;
                this.setState({ errorEndTimes: errs });
            }
        }
    }

    handleTimeInputBlur(value, i, name) {
        let isValid = this.isValidTime(value);
        if (name === 'start_time') {
            let errs = [...(this.state.errorStartTimes || [])];
            errs[i] = !isValid;
            this.setState({ errorStartTimes: errs });

            if (isValid) {
                let typed = [...(this.state.typed_start_times || [])];
                typed[i] = null;
                this.setState({ typed_start_times: typed }, () => {
                    this.handleDateChange({ value: value }, i, 'start_time');
                });
            }
        } else {
            let errs = [...(this.state.errorEndTimes || [])];
            errs[i] = !isValid;
            this.setState({ errorEndTimes: errs });

            if (isValid) {
                let typed = [...(this.state.typed_end_times || [])];
                typed[i] = null;
                this.setState({ typed_end_times: typed }, () => {
                    this.handleDateChange({ value: value }, i, 'end_time');
                });
            }
        }
    }

    UNSAFE_componentWillReceiveProps(nextProps){
        if(nextProps.schedules !== this.props.schedules){
            this.setState({schedules:nextProps.schedules});
        }
    }

    handleRemove(event, i) {
        this.setState(() => ({
            schedules: update(this.state.schedules, { $splice: [[i, 1]] } )
        }), () => {
            this.props.onChange(this.state.schedules)
        })
    }

    handleAdd(event, i) {
        let item = {start_date: '', end_date: ''};
        this.setState(() => ({
            schedules: update(this.state.schedules, { $push: [item] })
        }), () => {
            this.props.onChange(this.state.schedules)
        });
    }

    handleDateChange(newvalue, i, name) { 
        if(name == 'start_time' || name == 'end_time') {
            if(name == 'start_time') {
                let timeString = this.state.schedules[i].start_date;
                if (timeString != '') {
                    let startDate = new Date(timeString);
                    let timeVal = newvalue.value.toString().split(':');
                    startDate.setHours(timeVal[0], timeVal[1]);
                    startDate = dateFormat(startDate, 'mmmm dd, yyyy HH:MM'); 
                    this.setState(() => ({
                        schedules: update(this.state.schedules, { [i]: { start_date : {$set: startDate} }  }),
                        errorTime: false
                    }), () => {
                        this.props.onChange(this.state.schedules)
                    })
                } else {
                    this.setState({
                        errorTime: true
                    });
                }
            } else {
                let timeString = this.state.schedules[i].end_date;
                if (timeString != '') {
                    let endDate = new Date(timeString);
                    let timeVal = newvalue.value.toString().split(':');
                    endDate.setHours(timeVal[0], timeVal[1]);
                    endDate = dateFormat(endDate, 'mmmm dd, yyyy HH:MM');
                    this.setState(() => ({
                        schedules: update(this.state.schedules, { [i]: { end_date : {$set: endDate} }  }),
                        errorTime: false
                    }), () => {
                        this.props.onChange(this.state.schedules)
                    })
                } else if (newvalue && newvalue.value) {
                    this.setState({
                        errorTime: true
                    });
                } else {
                    this.setState({
                        errorTime: false
                    });
                }
            }
        } else {
            if (newvalue) {
                newvalue = moment(newvalue).format("MMMM DD, YYYY HH:mm");
            } else {
                newvalue = '';
            }
            if(name == 'end_date') {
                if (newvalue === '') {
                    let typed = [...(this.state.typed_end_times || [])];
                    typed[i] = null;
                    let errs = [...(this.state.errorEndTimes || [])];
                    errs[i] = false;
                    this.setState(() => ({
                        schedules: update(this.state.schedules, { [i]: { end_date : {$set: ''} } }),
                        errorSelection: false,
                        errorTime: false,
                        typed_end_times: typed,
                        errorEndTimes: errs
                    }), () => {
                        this.props.onChange(this.state.schedules)
                    });
                    return;
                }

                let start_date = this.state.schedules[i]['start_date'];
                let startMs = Date.parse(start_date);
                let endMs = Date.parse(newvalue);
                let endIsOnOrAfterStart = true;
                if (!isNaN(startMs) && !isNaN(endMs)) {
                    let startDay = new Date(startMs);
                    let endDay = new Date(endMs);
                    startDay.setHours(0, 0, 0, 0);
                    endDay.setHours(0, 0, 0, 0);
                    endIsOnOrAfterStart = endDay.getTime() >= startDay.getTime();
                }

                if (endIsOnOrAfterStart) {
                    this.setState(() => ({
                        schedules: update(this.state.schedules, { [i]: { [name] : {$set: newvalue} }  }),
                        errorSelection: false
                    }), () => {
                        this.props.onChange(this.state.schedules)
                    })
                } else {
                    this.setState({
                        errorSelection: true
                    });
                }
            } else { 
                this.setState(() => ({
                    schedules: update(this.state.schedules, { [i]: { [name] : {$set: newvalue} }  })
                }), () => {
                    this.props.onChange(this.state.schedules)
                })
            }
        }
    }

    render() {
        let render;
        let TimeOptions = [{ label: '00:00', value: '00:00' },{ label: '00:15', value: '00:15' },{ label: '00:30', value: '00:30' },{ label: '00:45', value: '00:45' },{ label: '01:00', value: '01:00' },{ label: '01:15', value: '01:15' },{ label: '01:30', value: '01:30' },{ label: '01:45', value: '01:45' },{ label: '02:00', value: '02:00' },{ label: '02:15', value: '02:15' },{ label: '02:30', value: '02:30' },{ label: '02:45', value: '02:45' },{ label: '03:00', value: '03:00' },{ label: '03:15', value: '03:15' },{ label: '03:30', value: '03:30' },{ label: '03:45', value: '03:45' },{ label: '04:00', value: '04:00' },{ label: '04:15', value: '04:15' },{ label: '04:30', value: '04:30' },{ label: '04:45', value: '04:45' },{ label: '05:00', value: '05:00' },{ label: '05:15', value: '05:15' },{ label: '05:30', value: '05:30' },{ label: '05:45', value: '05:45' },{ label: '06:00', value: '06:00' },{ label: '06:15', value: '06:15' },{ label: '06:30', value: '06:30' },{ label: '06:45', value: '06:45' },{ label: '07:00', value: '07:00' },{ label: '07:15', value: '07:15' },{ label: '07:30', value: '07:30' },{ label: '07:45', value: '07:45' },{ label: '08:00', value: '08:00' },{ label: '08:15', value: '08:15' },{ label: '08:30', value: '08:30' },{ label: '08:45', value: '08:45' },{ label: '09:00', value: '09:00' },{ label: '09:15', value: '09:15' },{ label: '09:30', value: '09:30' },{ label: '09:45', value: '09:45' },{ label: '10:00', value: '10:00' },{ label: '10:15', value: '10:15' },{ label: '10:30', value: '10:30' },{ label: '10:45', value: '10:45' },{ label: '11:00', value: '11:00' },{ label: '11:15', value: '11:15' },{ label: '11:30', value: '11:30' },{ label: '11:45', value: '11:45' },{ label: '12:00', value: '12:00' },{ label: '12:15', value: '12:15' },{ label: '12:30', value: '12:30' },{ label: '12:45', value: '12:45' },{ label: '13:00', value: '13:00' },{ label: '13:15', value: '13:15' },{ label: '13:30', value: '13:30' },{ label: '13:45', value: '13:45' },{ label: '14:00', value: '14:00' },{ label: '14:15', value: '14:15' },{ label: '14:30', value: '14:30' },{ label: '14:45', value: '14:45' },{ label: '15:00', value: '15:00' },{ label: '15:15', value: '15:15' },{ label: '15:30', value: '15:30' },{ label: '15:45', value: '15:45' },{ label: '16:00', value: '16:00' },{ label: '16:15', value: '16:15' },{ label: '16:30', value: '16:30' },{ label: '16:45', value: '16:45' },{ label: '17:00', value: '17:00' },{ label: '17:15', value: '17:15' },{ label: '17:30', value: '17:30' },{ label: '17:45', value: '17:45' },{ label: '18:00', value: '18:00' },{ label: '18:15', value: '18:15' },{ label: '18:30', value: '18:30' },{ label: '18:45', value: '18:45' },{ label: '19:00', value: '19:00' },{ label: '19:15', value: '19:15' },{ label: '19:30', value: '19:30' },{ label: '19:45', value: '19:45' },{ label: '20:00', value: '20:00' },{ label: '20:15', value: '20:15' },{ label: '20:30', value: '20:30' },{ label: '20:45', value: '20:45' },{ label: '21:00', value: '21:00' },{ label: '21:15', value: '21:15' },{ label: '21:30', value: '21:30' },{ label: '21:45', value: '21:45' },{ label: '22:00', value: '22:00' },{ label: '22:15', value: '22:15' },{ label: '22:30', value: '22:30' },{ label: '22:45', value: '22:45' },{ label: '23:00', value: '23:00' },{ label: '23:15', value: '23:15' },{ label: '23:30', value: '23:30' },{ label: '23:45', value: '23:45' }];

        if (this.state.schedules.length) {
            render = this.state.schedules.map((e, i) => {
                let value_render = '';
                let discount_start = null;
                let time_start = '00:00';
                if (e.start_date) {
                    let startDate = null;
                    if (moment.isMoment(e.start_date)) {
                        startDate = e.start_date.toDate();
                    } else if (e.start_date instanceof Date) {
                        startDate = e.start_date;
                    } else if (typeof e.start_date === 'string' && e.start_date !== '') {
                        startDate = new Date(e.start_date.replace(/-/g, "/"));
                    }
                    
                    if (startDate && !isNaN(startDate.getTime())) {
                        discount_start = startDate;
                        let minsVal = startDate.getMinutes();
                        let mins = (minsVal < 10) ? "0" + minsVal : minsVal.toString();
                        let hours = (startDate.getHours().toString().length == 1) ? "0" + startDate.getHours() : startDate.getHours();
                        time_start = hours + ':' + mins;
                    }
                }

                let discount_end = null;
                let time_end = '';
                if (e.end_date) {
                    let endDate = null;
                    if (moment.isMoment(e.end_date)) {
                        endDate = e.end_date.toDate();
                    } else if (e.end_date instanceof Date) {
                        endDate = e.end_date;
                    } else if (typeof e.end_date === 'string' && e.end_date !== '') {
                        endDate = new Date(e.end_date.replace(/-/g, "/"));
                    }

                    if (endDate && !isNaN(endDate.getTime())) {
                        discount_end = endDate;
                        let minsVal = endDate.getMinutes();
                        let mins = (minsVal < 10) ? "0" + minsVal : minsVal.toString();
                        let hours = (endDate.getHours().toString().length == 1) ? "0" + endDate.getHours() : endDate.getHours();
                        time_end = hours + ':' + mins;
                    }
                }

                let display_time_start = (this.state.typed_start_times && this.state.typed_start_times[i] !== undefined && this.state.typed_start_times[i] !== null)
                    ? this.state.typed_start_times[i]
                    : time_start;

                let display_time_end = (this.state.typed_end_times && this.state.typed_end_times[i] !== undefined && this.state.typed_end_times[i] !== null)
                    ? this.state.typed_end_times[i]
                    : time_end;

                value_render = (
                    <div className="awdp_repeat date_repeat clearfix">
                        <div className="awdp_half">
                            { i == 0 ? <label className="form-label">{wp.i18n.__('From Date / Time', 'aco-woo-dynamic-pricing')}</label> : '' }
                            <DatePicker
                                selected={discount_start}
                                name="start_date"
                                onChange={(newvalue) => {
                                    this.handleDateChange(newvalue, i, 'start_date')
                                }}
                                // showTimeSelect 
                                selectsStart
                                autoComplete="off"
                                startDate={discount_start}
                                endDate={discount_end}
                                placeholderText={'Pick a date'}
                                dateFormat="MMMM d, yyyy"
                                // timeFormat="HH:mm"
                                // timeIntervals={15}
                                />
                            <div className="awdp_selectList">
                                <input
                                    type="text"
                                    value={display_time_start}
                                    placeholder="Start Time"
                                    autoComplete="off"
                                    className={this.state.errorStartTimes && this.state.errorStartTimes[i] ? 'errorField' : ''}
                                    list={`time-options-start-${i}`}
                                    onChange={(event) => {
                                        this.handleTimeInputChange(event.target.value, i, 'start_time')
                                    }}
                                    onBlur={(event) => {
                                        this.handleTimeInputBlur(event.target.value, i, 'start_time')
                                    }}
                                />
                                <datalist id={`time-options-start-${i}`}>
                                    {TimeOptions.map(opt => (
                                        <option key={opt.value} value={opt.value} />
                                    ))}
                                </datalist>
                            </div>
                            {this.state.errorStartTimes && this.state.errorStartTimes[i] ? (
                                <p style={{ color: '#c02f2f', fontSize: '11px', margin: '2px 0 0 0', position: 'absolute', right: '0', bottom: '-18px', zIndex: 10 }}>
                                    {wp.i18n.__('Enter a valid time (00:00 - 23:59).', 'aco-woo-dynamic-pricing')}
                                </p>
                            ) : ''}
                        </div>
                        <div className="awdp_half">
                            { i == 0 ? <label className="form-label">{wp.i18n.__('To Date / Time', 'aco-woo-dynamic-pricing')}</label> : '' }
                            { this.state.errorSelection ? <p className="errorDate">{wp.i18n.__('End date should be greater than start date.', 'aco-woo-dynamic-pricing')}</p> : '' }
                            { !this.state.errorSelection && this.state.errorTime ? <p className="errorDate">{wp.i18n.__('Pick a date.', 'aco-woo-dynamic-pricing')}</p> : '' }
                            <DatePicker
                                selected={discount_end}
                                name="end_date"
                                onChange={(newvalue) => {
                                    this.handleDateChange(newvalue, i, 'end_date')
                                }}
                                // showTimeSelect 
                                selectsEnd
                                isClearable
                                autoComplete="off"
                                startDate={discount_start}
                                endDate={discount_end}
                                placeholderText={wp.i18n.__('No end date', 'aco-woo-dynamic-pricing')}
                                // className={this.state.errorClass ? 'errorField' : ''}
                                dateFormat="MMMM d, yyyy"
                                // timeFormat="HH:mm"
                                // timeIntervals={15}
                                />
                            <div className="awdp_selectList">
                                <input
                                    type="text"
                                    value={display_time_end}
                                    placeholder={e.end_date ? wp.i18n.__('End Time', 'aco-woo-dynamic-pricing') : wp.i18n.__('No end date', 'aco-woo-dynamic-pricing')}
                                    autoComplete="off"
                                    disabled={!e.end_date}
                                    className={this.state.errorEndTimes && this.state.errorEndTimes[i] ? 'errorField' : ''}
                                    list={`time-options-end-${i}`}
                                    onChange={(event) => {
                                        this.handleTimeInputChange(event.target.value, i, 'end_time')
                                    }}
                                    onBlur={(event) => {
                                        this.handleTimeInputBlur(event.target.value, i, 'end_time')
                                    }}
                                />
                                <datalist id={`time-options-end-${i}`}>
                                    {TimeOptions.map(opt => (
                                        <option key={opt.value} value={opt.value} />
                                    ))}
                                </datalist>
                            </div>
                            {this.state.errorEndTimes && this.state.errorEndTimes[i] ? (
                                <p style={{ color: '#c02f2f', fontSize: '11px', margin: '2px 0 0 0', position: 'absolute', right: '0', bottom: '-18px', zIndex: 10 }}>
                                    {wp.i18n.__('Enter a valid time (00:00 - 23:59).', 'aco-woo-dynamic-pricing')}
                                </p>
                            ) : ''}
                        </div>
                    </div>
                );
                return (
                    <div key={i}>
                        <div className="awdp_group date_group clearfix">
                            {value_render}
                            { i != 0 ?
                                <button className="awdp_add awdp_remove sch_remove" title={wp.i18n.__('Remove', 'aco-woo-dynamic-pricing')} onClick={(event) => {
                                    this.handleRemove(event, i);
                                }}></button>
                            : '' }
                        </div>
                        { i == (this.state.schedules.length - 1) ?
                            <button className="awdp_add sch_add" title={wp.i18n.__('Add', 'aco-woo-dynamic-pricing')} onClick={(event) => {
                                    this.handleAdd(event, i);
                            }}>{wp.i18n.__('Add New', 'aco-woo-dynamic-pricing')}</button>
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