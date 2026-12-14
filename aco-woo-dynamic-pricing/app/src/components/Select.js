import React from 'react';


const Select = (props) => {
	// if(props.type == 'multi'){
	// 	return(<div className="form-group">
	// 			<label for={props.name}> {props.title} </label>
				
	// 	</div>)
	// } 
	return(<div className="form-group">
			<label for={props.name}> {props.title} </label>
			<select
				id = {props.name}
				name={props.name} 
				value={props.value}
				onChange={props.handleChange}
				className="form-control">
				<option value="" disabled>{props.placeholder}</option>
				{props.options.map(option => { 
					if(Array.isArray(option)){
						return (
							<option
								key={option[0]}
								value={option[1]}
								label={option[0]}>{option[0]}</option>
						);
					} 
					return (
						<option
							key={option}
							value={option}
							label={option}>{option}</option>
					);
				})}
			</select>
  </div>)
}

export default Select;