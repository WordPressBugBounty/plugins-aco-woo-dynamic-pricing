import React, { Component } from 'react';

export default class Loader extends Component {
	render() {
		const { rows = 0, inline = false } = this.props;

		if (rows > 0) {
			return (
				<div className="awdp-loader-skeleton" aria-busy="true" aria-label="Loading">
					{Array.from({ length: rows }).map((_, i) => (
						<div key={i} className="awdp-skeleton awdp-skeleton--row" />
					))}
				</div>
			);
		}

		return (
			<div
				className={'awdp_loader' + (inline ? ' awdp_loader--inline' : '')}
				role="status"
				aria-label="Loading"
			>
				<span className="awdp-loader-ring" />
			</div>
		);
	}
}
