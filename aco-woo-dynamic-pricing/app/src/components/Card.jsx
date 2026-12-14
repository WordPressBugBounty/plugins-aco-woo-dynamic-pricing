import React from 'react';

const Card = ({ title, description, children, className = '', padding = true }) => (
    <section className={'awdp-card' + (className ? ' ' + className : '')}>
        {(title || description) && (
            <header className="awdp-card__header">
                {title && <h2 className="awdp-card__title">{title}</h2>}
                {description && <p className="awdp-card__desc">{description}</p>}
            </header>
        )}
        <div className={'awdp-card__body' + (padding ? '' : ' awdp-card__body--flush')}>
            {children}
        </div>
    </section>
);

export default Card;
