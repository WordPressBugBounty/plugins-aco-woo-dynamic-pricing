import React from 'react';

const Button = (props) => {
	const className = [
		'btn',
		props.type === 'primary' ? 'btn-primary' : 'btn-secondary',
		props.loading ? 'loading' : '',
		props.className || '',
	].filter(Boolean).join(' ');

	return (
		<button
			style={props.style}
			className={className}
			onClick={props.action}
			disabled={props.disabled}
			type={props.htmlType || 'button'}
		>
			{props.title}
			{props.loading ? (
				<span className="awdp_buttonLoader_wrapper">
					<span className="awdp_buttonLoader" aria-hidden="true" />
				</span>
			) : ''}
		</button>
	);
};

export default Button;
