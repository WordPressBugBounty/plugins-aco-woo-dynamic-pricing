import React from 'react';

const Input = (props) => {
  const {
    inputType,
    handleChange,
    title,
    class: customClass,
    width,
    checked,
    value,
    ...rest
  } = props;

  const cleanValue = value === null ? '' : value;

  return (  
    <div className="form-group">
      {title ? <label htmlFor={props.name} className="form-label">{title}</label> : '' }
      {inputType == 'number' ? 
        <input
          className={customClass ? customClass + " form-control" : "form-control"}
          id={props.name}
          name={props.name}
          type={inputType}
          value={cleanValue}
          min={props.min}
          onChange={handleChange}
          placeholder={props.placeholder} 
          {...rest} />
      : inputType == 'checkbox' ? 
        <div className={width == 'full' ? 'awdp_checkbox fwidth' : 'awdp_checkbox'}>
          <input
            className={'awdp_hidden'}
            id={props.id}
            name={props.name}
            type={inputType}
            value={cleanValue}
            checked={checked == 'checked' ? 'checked' : ''}
            onChange={handleChange} 
            disabled={props.disabled ? 'disabled' : ''}
            {...rest} />
          <label htmlFor={props.id} className={props.disabled ? 'disabled' : ''}></label>
          { title ? <span>{title}</span> : '' }
        </div>
      :
        <input
          className={customClass ? customClass + " form-control" : "form-control"}
          id={props.name}
          name={props.name}
          type={inputType}
          value={cleanValue}
          onChange={handleChange}
          placeholder={props.placeholder} 
          {...rest} />
      }
    </div>
  );
}

export default Input;