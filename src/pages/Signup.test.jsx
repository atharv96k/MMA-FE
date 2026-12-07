import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {cleanup, fireEvent, render, screen} from "@testing-library/react";
import {useContext} from "react";
import {MemoryRouter, Route, Routes, useLocation} from "react-router-dom";
import Signup from "./Signup.jsx";
import {AppContext, AppContextProvider} from "../context/AppContext.jsx";
import axiosConfig from "../util/axiosConfig.jsx";
import {API_ENDPOINTS} from "../util/apiEndpoints.js";

vi.mock("../util/axiosConfig.jsx", () => ({
    default: {
        post: vi.fn()
    }
}));

vi.mock("../components/ProfilePhotoSelector.jsx", () => ({
    default: () => null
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

const renderSignup = () => render(
    <AppContextProvider>
        <MemoryRouter initialEntries={["/signup"]}>
            <AuthProbe />
            <Routes>
                <Route path="/signup" element={<Signup />} />
                <Route path="/dashboard" element={<p>Dashboard</p>} />
            </Routes>
        </MemoryRouter>
    </AppContextProvider>
);

describe("Signup guest access", () => {
    beforeEach(() => {
        localStorage.clear();
        vi.clearAllMocks();
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    it("starts a guest session from the signup page", async () => {
        axiosConfig.post.mockResolvedValue({
            data: {
                token: "guest-jwt",
                user: {id: 99, fullName: "Demo Guest", email: "guest@example.test", isGuest: true}
            }
        });

        renderSignup();
        fireEvent.click(screen.getByRole("button", {name: "Explore as Guest"}));

        expect(await screen.findByText("Dashboard")).not.toBeNull();
        expect(axiosConfig.post).toHaveBeenCalledWith(API_ENDPOINTS.GUEST_LOGIN);
        expect(localStorage.getItem("token")).toBe("guest-jwt");
        expect(screen.getByTestId("auth-user").textContent).toBe("Demo Guest:true");
        expect(screen.getByTestId("route").textContent).toBe("/dashboard");
    });
});
