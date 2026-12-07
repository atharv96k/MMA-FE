import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {cleanup, render, screen, waitFor} from "@testing-library/react";
import {useContext} from "react";
import {MemoryRouter, Route, Routes, useLocation} from "react-router-dom";
import {AppContext, AppContextProvider} from "../context/AppContext.jsx";
import {useUser} from "./useUser.jsx";
import axiosConfig from "../util/axiosConfig.jsx";
import {API_ENDPOINTS} from "../util/apiEndpoints.js";

vi.mock("../util/axiosConfig.jsx", () => ({
    default: {
        get: vi.fn()
    }
}));

const ProfileProbe = () => {
    useUser();
    const {user} = useContext(AppContext);
    const location = useLocation();

    return (
        <>
            <span data-testid="route">{location.pathname}</span>
            <span data-testid="auth-message">{location.state?.authMessage || ""}</span>
            <span data-testid="guest">{user?.isGuest === true ? "guest" : "not-guest"}</span>
        </>
    );
};

const renderProfileProbe = () => render(
    <AppContextProvider>
        <MemoryRouter initialEntries={["/dashboard"]}>
            <ProfileProbe />
            <Routes>
                <Route path="/dashboard" element={<p>Dashboard</p>} />
                <Route path="/login" element={<p>Login</p>} />
            </Routes>
        </MemoryRouter>
    </AppContextProvider>
);

describe("useUser", () => {
    beforeEach(() => {
        localStorage.clear();
        localStorage.setItem("token", "stored-jwt");
        vi.clearAllMocks();
        vi.spyOn(console, "log").mockImplementation(() => {});
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    it("restores guest status from the profile after a page refresh", async () => {
        axiosConfig.get.mockResolvedValue({
            data: {id: 99, fullName: "Demo Guest", isGuest: true}
        });

        renderProfileProbe();

        await waitFor(() => {
            expect(screen.getByTestId("guest").textContent).toBe("guest");
        });
        expect(axiosConfig.get).toHaveBeenCalledWith(API_ENDPOINTS.GET_USER_INFO, {timeout: 15000});
        expect(screen.getByTestId("route").textContent).toBe("/dashboard");
    });

    it("fails closed when the refreshed profile omits a boolean guest flag", async () => {
        axiosConfig.get.mockResolvedValue({
            data: {id: 1, fullName: "Regular User"}
        });

        renderProfileProbe();

        await waitFor(() => {
            expect(screen.getByTestId("guest").textContent).toBe("not-guest");
        });
    });

    it("keeps profiles explicitly marked non-guest as regular users", async () => {
        axiosConfig.get.mockResolvedValue({
            data: {id: 1, fullName: "Regular User", isGuest: false}
        });

        renderProfileProbe();

        await waitFor(() => {
            expect(screen.getByTestId("guest").textContent).toBe("not-guest");
        });
    });

    it("does not treat non-boolean guest values as true", async () => {
        axiosConfig.get.mockResolvedValue({
            data: {id: 1, fullName: "Regular User", isGuest: "true"}
        });

        renderProfileProbe();

        await waitFor(() => {
            expect(screen.getByTestId("guest").textContent).toBe("not-guest");
        });
    });

    it("clears expired authentication and redirects to login on HTTP 401", async () => {
        axiosConfig.get.mockRejectedValue({
            response: {status: 401}
        });

        renderProfileProbe();

        await waitFor(() => {
            expect(screen.getByTestId("route").textContent).toBe("/login");
        });
        expect(localStorage.getItem("token")).toBeNull();
        expect(screen.getByTestId("auth-message").textContent).toContain("Please log in again.");
        expect(screen.getByText("Login")).not.toBeNull();
    });

    it("clears the session and asks the user to log in after profile retrieval fails", async () => {
        axiosConfig.get.mockRejectedValue(new Error("Network Error"));

        renderProfileProbe();

        await waitFor(() => {
            expect(screen.getByTestId("route").textContent).toBe("/login");
        });
        expect(localStorage.getItem("token")).toBeNull();
        expect(screen.getByTestId("auth-message").textContent).toContain("Please log in again.");
    });
});
