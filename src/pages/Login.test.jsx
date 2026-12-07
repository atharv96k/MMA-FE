import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {cleanup, fireEvent, render, screen, waitFor} from "@testing-library/react";
import {useContext} from "react";
import {MemoryRouter, Route, Routes, useLocation} from "react-router-dom";
import Login from "./Login.jsx";
import {AppContext, AppContextProvider} from "../context/AppContext.jsx";
import axiosConfig from "../util/axiosConfig.jsx";
import {API_ENDPOINTS} from "../util/apiEndpoints.js";

vi.mock("../util/axiosConfig.jsx", () => ({
    default: {
        post: vi.fn()
    }
}));

const AuthProbe = () => {
    const {user} = useContext(AppContext);
    const location = useLocation();

    return (
        <>
            <span data-testid="route">{location.pathname}</span>
            <span data-testid="auth-user">
                {user ? `${user.fullName}:${user.isGuest === true}` : "none"}
            </span>
        </>
    );
};

const renderLogin = (initialEntries = ["/login"]) => render(
    <AppContextProvider>
        <MemoryRouter initialEntries={initialEntries}>
            <AuthProbe />
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/dashboard" element={<p>Dashboard</p>} />
            </Routes>
        </MemoryRouter>
    </AppContextProvider>
);

describe("Login", () => {
    beforeEach(() => {
        localStorage.clear();
        vi.clearAllMocks();
        vi.spyOn(console, "error").mockImplementation(() => {});
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    it("renders a guest login button and disables it during the request", async () => {
        let finishRequest;
        axiosConfig.post.mockReturnValue(new Promise((resolve) => {
            finishRequest = resolve;
        }));

        renderLogin();
        const button = screen.getByRole("button", {name: "Explore as Guest"});
        fireEvent.click(button);

        const loadingButton = await screen.findByRole("button", {name: "Starting guest session..."});
        expect(loadingButton.disabled).toBe(true);
        fireEvent.click(loadingButton);
        expect(axiosConfig.post).toHaveBeenCalledTimes(1);

        finishRequest({
            data: {
                token: "guest-jwt",
                user: {id: 99, fullName: "Demo Guest", email: "guest@example.test", isGuest: true}
            }
        });

        expect(await screen.findByText("Dashboard")).not.toBeNull();
    });

    it("shows a clear login-again message when the prior session could not be restored", () => {
        renderLogin([{
            pathname: "/login",
            state: {authMessage: "We couldn't restore your account. Please log in again."}
        }]);

        expect(screen.getByText("We couldn't restore your account. Please log in again.")).not.toBeNull();
    });

    it("stores guest auth, updates the user, and redirects to the dashboard", async () => {
        axiosConfig.post.mockResolvedValue({
            data: {
                token: "guest-jwt",
                user: {id: 99, fullName: "Demo Guest", email: "guest@example.test", isGuest: true}
            }
        });

        renderLogin();
        fireEvent.click(screen.getByRole("button", {name: "Explore as Guest"}));

        expect(await screen.findByText("Dashboard")).not.toBeNull();
        expect(axiosConfig.post).toHaveBeenCalledWith(API_ENDPOINTS.GUEST_LOGIN);
        expect(localStorage.getItem("token")).toBe("guest-jwt");
        expect(screen.getByTestId("auth-user").textContent).toBe("Demo Guest:true");
        expect(screen.getByTestId("route").textContent).toBe("/dashboard");
    });

    it("shows the guest-unavailable message for HTTP 503", async () => {
        axiosConfig.post.mockRejectedValue({
            response: {status: 503}
        });

        renderLogin();
        fireEvent.click(screen.getByRole("button", {name: "Explore as Guest"}));

        expect(await screen.findByText("Guest mode is unavailable.")).not.toBeNull();
    });

    it("shows the existing error message for a network failure", async () => {
        axiosConfig.post.mockRejectedValue(new Error("Network Error"));

        renderLogin();
        fireEvent.click(screen.getByRole("button", {name: "Explore as Guest"}));

        expect(await screen.findByText("Network Error")).not.toBeNull();
    });

    it("keeps normal login behavior unchanged", async () => {
        axiosConfig.post.mockResolvedValue({
            data: {
                token: "user-jwt",
                user: {id: 1, fullName: "Regular User", email: "user@example.test"}
            }
        });

        renderLogin();
        fireEvent.change(screen.getByPlaceholderText("name@example.com"), {
            target: {value: "user@example.test"}
        });
        fireEvent.change(screen.getByPlaceholderText("*********"), {
            target: {value: "password"}
        });
        fireEvent.click(screen.getByRole("button", {name: "LOGIN"}));

        expect(await screen.findByText("Dashboard")).not.toBeNull();
        expect(axiosConfig.post).toHaveBeenCalledWith(API_ENDPOINTS.LOGIN, {
            email: "user@example.test",
            password: "password"
        });
        expect(localStorage.getItem("token")).toBe("user-jwt");
        await waitFor(() => {
            expect(screen.getByTestId("auth-user").textContent).toBe("Regular User:false");
        });
    });
});
