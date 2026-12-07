const CACHE_DURATION = {
    transactions: 30_000,
    categories: 300_000,
    dashboard: 30_000,
};

const cache = new Map();
const pendingRequests = new Map();
const requestVersions = new Map();
let cacheVersion = 0;

export const QUERY_KEYS = {
    dashboard: "dashboard",
    incomes: "incomes",
    expenses: "expenses",
    categories: "categories",
    incomeCategories: "income-categories",
    expenseCategories: "expense-categories",
};

export const getCachedData = (key) => cache.get(key)?.data;

export const fetchCachedData = async (key, fetcher, duration) => {
    const cached = cache.get(key);
    const cacheDuration = duration ?? (
        key.toLowerCase().includes("categor")
            ? CACHE_DURATION.categories
            : key === QUERY_KEYS.dashboard
                ? CACHE_DURATION.dashboard
                : CACHE_DURATION.transactions
    );

    if (cached && Date.now() - cached.updatedAt < cacheDuration) {
        return cached.data;
    }

    const pendingRequest = pendingRequests.get(key);
    if (pendingRequest) {
        return pendingRequest;
    }

    const currentCacheVersion = cacheVersion;
    const currentRequestVersion = requestVersions.get(key) ?? 0;
    const request = Promise.resolve()
        .then(fetcher)
        .then((data) => {
            if (
                currentCacheVersion === cacheVersion
                && currentRequestVersion === (requestVersions.get(key) ?? 0)
            ) {
                cache.set(key, {data, updatedAt: Date.now()});
            }
            return data;
        })
        .finally(() => {
            if (pendingRequests.get(key) === request) {
                pendingRequests.delete(key);
            }
        });

    pendingRequests.set(key, request);
    return request;
};

export const invalidateCachedData = (...keys) => {
    keys.forEach((key) => {
        cache.delete(key);
        requestVersions.set(key, (requestVersions.get(key) ?? 0) + 1);
        pendingRequests.delete(key);
    });
};

export const clearCachedData = () => {
    cache.clear();
    pendingRequests.clear();
    requestVersions.clear();
    cacheVersion += 1;
};
