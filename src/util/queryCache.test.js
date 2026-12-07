import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {
    clearCachedData,
    fetchCachedData,
    getCachedData,
    invalidateCachedData,
} from "./queryCache.js";

describe("query cache", () => {
    beforeEach(() => {
        clearCachedData();
        vi.useFakeTimers();
        vi.setSystemTime(new Date("2026-12-07T00:00:00Z"));
    });

    afterEach(() => {
        clearCachedData();
        vi.useRealTimers();
    });

    it("reuses fresh data until its cache duration expires", async () => {
        const fetcher = vi.fn().mockResolvedValue(["income"]);

        await fetchCachedData("incomes", fetcher);
        const result = await fetchCachedData("incomes", fetcher);

        expect(result).toEqual(["income"]);
        expect(fetcher).toHaveBeenCalledTimes(1);

        vi.advanceTimersByTime(30_001);
        await fetchCachedData("incomes", fetcher);

        expect(fetcher).toHaveBeenCalledTimes(2);
    });

    it("shares an in-flight request for the same key", async () => {
        let resolveRequest;
        const fetcher = vi.fn(() => new Promise((resolve) => {
            resolveRequest = resolve;
        }));

        const firstRequest = fetchCachedData("dashboard", fetcher);
        const secondRequest = fetchCachedData("dashboard", fetcher);
        await Promise.resolve();
        resolveRequest({totalIncome: 100});

        await expect(Promise.all([firstRequest, secondRequest])).resolves.toEqual([
            {totalIncome: 100},
            {totalIncome: 100},
        ]);
        expect(fetcher).toHaveBeenCalledTimes(1);
    });

    it("reloads invalidated data and ignores obsolete in-flight results", async () => {
        let resolveOldRequest;
        const oldRequest = fetchCachedData(
            "incomes",
            () => new Promise((resolve) => {
                resolveOldRequest = resolve;
            })
        );

        await Promise.resolve();
        invalidateCachedData("incomes");
        resolveOldRequest(["old"]);
        await oldRequest;

        expect(getCachedData("incomes")).toBeUndefined();
        await fetchCachedData("incomes", async () => ["fresh"]);
        expect(getCachedData("incomes")).toEqual(["fresh"]);
    });

    it("clears cached data when the authenticated session changes", async () => {
        await fetchCachedData("incomes", async () => ["private data"]);

        clearCachedData();

        expect(getCachedData("incomes")).toBeUndefined();
    });
});
