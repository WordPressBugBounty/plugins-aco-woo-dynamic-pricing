import React from 'react';

const { __ } = wp.i18n;

const AdminLayout = ({ activePage, title, titleLink, actions, children }) => {
    return (
        <div className="awdp-app">
            <main className="awdp-app__main">
                <header className="awdp-app__header">
                    <div className="awdp-app__header-left">
                        <h1 className="awdp-app__title">
                            {titleLink ? titleLink : <span>{title}</span>}
                        </h1>
                    </div>
                    {actions && (
                        <div className="awdp-app__header-actions">
                            {actions}
                        </div>
                    )}
                </header>

                <div className="awdp-app__content">
                    {children}
                </div>
            </main>

            <aside className="awdp-app__sidebar" aria-label={__('Plugin sidebar', 'aco-woo-dynamic-pricing')}>
                <div className="awdp-app__sidebar-card awdp-app__upgrade">
                    <span className="awdp-app__upgrade-badge">{__('Pro', 'aco-woo-dynamic-pricing')}</span>
                    <h3>{__('Unlock more features', 'aco-woo-dynamic-pricing')}</h3>
                    <p>{__('Advanced rules, BOGO, and more with the Pro version.', 'aco-woo-dynamic-pricing')}</p>
                    <a
                        className="awdp-app__upgrade-btn"
                        href="https://acowebs.com/woocommerce-dynamic-pricing-with-discount-rules/"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        {__('Upgrade Now', 'aco-woo-dynamic-pricing')}
                    </a>
                </div>

                <div className="awdp-app__sidebar-card awdp-app__support">
                    <h4>{__('Need help?', 'aco-woo-dynamic-pricing')}</h4>
                    <p>{__('Our support team is ready to assist you.', 'aco-woo-dynamic-pricing')}</p>
                    <a
                        href="https://wordpress.org/support/plugin/aco-woo-dynamic-pricing/"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        {__('Contact Support', 'aco-woo-dynamic-pricing')}
                    </a>
                </div>

                {activePage === 'rules' && (
                    <div className="awdp-app__sidebar-card awdp-app__tip">
                        <h4>{__('How priority works', 'aco-woo-dynamic-pricing')}</h4>
                        <p>{__('Lower numbers are applied first. Cart-based rules are applied after product rules.', 'aco-woo-dynamic-pricing')}</p>
                    </div>
                )}
            </aside>
        </div>
    );
};

export default AdminLayout;
