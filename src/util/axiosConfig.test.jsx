import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";

const {responseHandlers} = vi.hoisted(() => ({responseHandlers: {}}));

vi.mock("axios", () => ({
    default: {
        create: vi.fn(() => ({
            interceptors: {
                request: {use: vi.fn()},
                response: {
                    use: vi.fn((onSuccess, onError) => {
                        responseHandlers.onError = onError;
                    })
                }
            }
        }))
    }
}));

import "./axiosConfig.jsx";

describe("axios 401 handling", () => {
    beforeEach(() => {
        localStorage.clear();
        sessionStorage.clear();
    });

    afterEach(() => {
        vi.clearAllMocks();
    });

    it("does not show an expired-session notice for a request rejected after logout", async () => {
        const error = {
            response: {status: 401},
            config: {headers: {Authorization: "Bearer logged-out-token"}}
        };

        await expect(responseHandlers.onError(error)).rejects.toBe(error);

        expect(sessionStorage.getItem("authMessage")).toBeNull();
        expect(localStorage.getItem("token")).toBeNull();
    });

    it("does not expire a newer session because an older request received 401", async () => {
        localStorage.setItem("token", "new-session-token");
        const error = {
            response: {status: 401},
            config: {headers: {Authorization: "Bearer old-session-token"}}
        };

        await expect(responseHandlers.onError(error)).rejects.toBe(error);

        expect(localStorage.getItem("token")).toBe("new-session-token");
        expect(sessionStorage.getItem("authMessage")).toBeNull();
    });
});
