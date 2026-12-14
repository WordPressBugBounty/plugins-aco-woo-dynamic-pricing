import React from 'react';


const TextArea = (props) => (  
  <div className="form-group">
    {props.title ? <label className="form-label">{props.title}</label> : ''}
    <textarea
      className="form-control"
      name={props.name}
      rows={props.rows}
      cols = {props.cols}
      value={props.value}
      onChange={props.handleChange}
      placeholder={props.placeholder}
      disabled={props.disabled} 
      {...props} />
  </div>
);

export default TextArea;