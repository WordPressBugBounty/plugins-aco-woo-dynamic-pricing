export const LISTING_STATE_KEY = 'awdp_rules_listing_state';
export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100];
export const DEFAULT_PER_PAGE = 20;
export const SORT_FIELDS = [
    'title',
    'discount_value',
    'discount_priority',
    'discount_start_date',
    'discount_status',
];

export function sanitizeListingSort(sortValue, sortType) {
    const value = typeof sortValue === 'string' ? sortValue : '';
    const type = typeof sortType === 'string' ? sortType : '';
    const direction = type.toLowerCase();

    if (SORT_FIELDS.indexOf(value) === -1 || (direction !== 'asc' && direction !== 'desc')) {
        return { sortValue: '', sortType: '' };
    }

    return { sortValue: value, sortType: type };
}

export function readListingState() {
    const defaults = { page: 1, perPage: DEFAULT_PER_PAGE, search: '', sortValue: '', sortType: '' };

    try {
        const raw = window.localStorage.getItem(LISTING_STATE_KEY);
        if (!raw) {
            return defaults;
        }

        const parsed = JSON.parse(raw);
        const perPage = PAGE_SIZE_OPTIONS.indexOf(Number(parsed.perPage)) !== -1
            ? Number(parsed.perPage)
            : DEFAULT_PER_PAGE;
        const page = Math.max(1, parseInt(parsed.page, 10) || 1);
        const search = typeof parsed.search === 'string' ? parsed.search : '';
        const sort = sanitizeListingSort(parsed.sortValue, parsed.sortType);

        return { page, perPage, search, sortValue: sort.sortValue, sortType: sort.sortType };
    } catch (e) {
        return defaults;
    }
}

export function writeListingState(state) {
    try {
        const sort = sanitizeListingSort(state.sortValue, state.sortType);
        window.localStorage.setItem(LISTING_STATE_KEY, JSON.stringify({
            page: state.page,
            perPage: state.perPage,
            search: state.search || '',
            sortValue: sort.sortValue,
            sortType: sort.sortType,
        }));
    } catch (e) {
        // Private browsing / blocked storage should not break the listing.
    }
}

export function getRuleItems(items) {
    return Array.isArray(items) ? items : [];
}

export function ruleMatchesSearch(item, search) {
    const query = (search || '').trim().toLowerCase();
    if (!query) {
        return true;
    }

    const statusLabel = item.discount_status == 1 ? 'active' : 'inactive';
    const fields = [
        item.discount_title,
        item.discount_type_name,
        item.discount_type,
        item.discount_value,
        item.discount_priority,
        item.discount_schedule,
        item.discount_id,
        item.discount_expiry,
        statusLabel,
        item.discount_state,
    ];

    const haystack = fields
        .map((value) => (value === null || value === undefined ? '' : String(value).toLowerCase()))
        .join(' ');

    return haystack.indexOf(query) !== -1;
}

export function getFilteredItems(items, search) {
    const list = getRuleItems(items);
    if (!(search || '').trim()) {
        return list;
    }

    return list.filter((item) => ruleMatchesSearch(item, search));
}

export function filterItemsByType(items, filter) {
    const list = getRuleItems(items);
    if (!filter) {
        return list;
    }

    return list.filter((item) => item.discount_type === filter);
}

export function clampPage(page, totalItems, perPage) {
    const size = Math.max(1, parseInt(perPage, 10) || DEFAULT_PER_PAGE);
    const totalPages = Math.max(1, Math.ceil(Math.max(0, totalItems) / size));
    const current = parseInt(page, 10) || 1;

    return Math.min(Math.max(1, current), totalPages);
}

export function pageFromItemOffset(currentPage, currentPerPage, nextPerPage, totalItems) {
    const offset = (Math.max(1, currentPage) - 1) * Math.max(1, currentPerPage);
    const nextPage = Math.floor(offset / Math.max(1, nextPerPage)) + 1;

    return clampPage(nextPage, totalItems, nextPerPage);
}

export function getVisiblePages(current, total) {
    if (total <= 7) {
        const pages = [];
        for (let i = 1; i <= total; i++) {
            pages.push(i);
        }
        return pages;
    }

    const candidates = [1, total, current - 1, current, current + 1];
    const unique = [];

    candidates
        .filter((page) => page >= 1 && page <= total)
        .sort((a, b) => a - b)
        .forEach((page) => {
            if (unique.indexOf(page) === -1) {
                unique.push(page);
            }
        });

    const pages = [];
    unique.forEach((page, index) => {
        if (index > 0 && page - unique[index - 1] > 1) {
            pages.push('ellipsis');
        }
        pages.push(page);
    });

    return pages;
}
