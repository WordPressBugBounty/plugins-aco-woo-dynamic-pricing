import React from 'react';
import Select from 'react-select';
import { PAGE_SIZE_OPTIONS, getVisiblePages } from '../utils/ruleListing';

const { __, sprintf } = wp.i18n;

const ListingPagination = ({ page, perPage, total, onPageChange, onPageSizeChange }) => {
    const totalPages = Math.max(1, Math.ceil(total / Math.max(1, perPage)));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const start = total === 0 ? 0 : ((safePage - 1) * perPage) + 1;
    const end = Math.min(safePage * perPage, total);
    const pages = getVisiblePages(safePage, totalPages);

    const sizeOptions = PAGE_SIZE_OPTIONS.map((size) => ({
        label: String(size),
        value: size,
    }));

    return (
        <div className="awdp_listing_footer">
            <div className="awdp_listing_footer__info">
                {total === 0
                    ? __('No matching rules', 'aco-woo-dynamic-pricing')
                    : sprintf(
                        __('Showing %1$s–%2$s of %3$s', 'aco-woo-dynamic-pricing'),
                        start,
                        end,
                        total
                    )
                }
            </div>
            <div className="awdp_listing_footer__size">
                <span className="awdp_listing_footer__size-label">
                    {__('Per page', 'aco-woo-dynamic-pricing')}
                </span>
                <Select
                    value={sizeOptions.filter((option) => option.value == perPage)}
                    name="perPage"
                    isMulti={false}
                    classNamePrefix="awdp_discount"
                    className="awdp_selectList awdp_listing_page_size"
                    isSearchable={false}
                    onChange={onPageSizeChange}
                    options={sizeOptions}
                    menuPortalTarget={typeof document !== 'undefined' ? document.body : null}
                    menuPosition="fixed"
                    styles={{
                        menuPortal: (base) => ({ ...base, zIndex: 100000 }),
                    }}
                />
            </div>
            {totalPages > 1 ? (
                <nav className="awdp_listing_footer__pages" aria-label={__('Rule list pagination', 'aco-woo-dynamic-pricing')}>
                    <button
                        type="button"
                        className="awdp_page_btn"
                        disabled={safePage <= 1}
                        onClick={() => onPageChange(safePage - 1)}
                        aria-label={__('Previous page', 'aco-woo-dynamic-pricing')}
                    >
                        ‹
                    </button>
                    {pages.map((entry, index) => (
                        entry === 'ellipsis' ? (
                            <span key={'ellipsis-' + index} className="awdp_page_ellipsis" aria-hidden="true">…</span>
                        ) : (
                            <button
                                type="button"
                                key={entry}
                                className={entry === safePage ? 'awdp_page_btn is-current' : 'awdp_page_btn'}
                                onClick={() => onPageChange(entry)}
                                aria-current={entry === safePage ? 'page' : undefined}
                                aria-label={sprintf(__('Page %s', 'aco-woo-dynamic-pricing'), entry)}
                            >
                                {entry}
                            </button>
                        )
                    ))}
                    <button
                        type="button"
                        className="awdp_page_btn"
                        disabled={safePage >= totalPages}
                        onClick={() => onPageChange(safePage + 1)}
                        aria-label={__('Next page', 'aco-woo-dynamic-pricing')}
                    >
                        ›
                    </button>
                </nav>
            ) : null}
        </div>
    );
};

export default ListingPagination;
