import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {cleanup, fireEvent, render, screen, waitFor} from "@testing-library/react";
import {useContext, useEffect} from "react";
import {MemoryRouter, useLocation} from "react-router-dom";
import {AppContext, AppContextProvider} from "../context/AppContext.jsx";
import Menubar from "./Menubar.jsx";
import Dashboard from "./Dashboard.jsx";
import IncomeList from "./IncomeList.jsx";
import ExpenseList from "./ExpenseList.jsx";

const LocationProbe = () => {
    const location = useLocation();
    const {user} = useContext(AppContext);

    return (
        <>
            <span data-testid="route">{location.pathname}</span>
            <span data-testid="guest-state">{user?.isGuest === true ? "guest" : "signed-out"}</span>
        </>
    );
};

const SeedGuestUser = () => {
    const {setUser} = useContext(AppContext);

    useEffect(() => {
        setUser({id: 99, fullName: "Demo Guest", email: "guest@example.test", isGuest: true});
    }, [setUser]);

    return null;
};

describe("guest mode UI", () => {
    beforeEach(() => {
        localStorage.clear();
        vi.clearAllMocks();
    });

    afterEach(() => {
        cleanup();
        vi.restoreAllMocks();
    });

    it("shows the compact guest indicator in the account menu", () => {
        render(
            <AppContext.Provider value={{
                user: {fullName: "Demo Guest", email: "guest@example.test", isGuest: true},
                clearUser: vi.fn()
            }}>
                <MemoryRouter>
                    <Menubar activeMenu="Dashboard" />
                </MemoryRouter>
            </AppContext.Provider>
        );

        fireEvent.click(screen.getByRole("button", {name: "Open account menu"}));

        expect(screen.getByText("Guest Mode")).not.toBeNull();
        expect(screen.queryByText(/delete account|change password/i)).toBeNull();
    });

    it("keeps the account menu unavailable until the profile is restored", () => {
        render(
            <AppContext.Provider value={{user: null, clearUser: vi.fn()}}>
                <MemoryRouter>
                    <Menubar activeMenu="Dashboard" />
                </MemoryRouter>
            </AppContext.Provider>
        );

        const accountButton = screen.getByRole("button", {name: "Open account menu"});
        expect(accountButton.disabled).toBe(true);
        fireEvent.click(accountButton);
        expect(screen.queryByRole("button", {name: "Logout"})).toBeNull();
    });

    it("shows a loading state while restoring the authenticated profile", () => {
        render(
            <AppContext.Provider value={{user: null, isUserLoading: true}}>
                <MemoryRouter>
                    <Dashboard activeMenu="Dashboard">
                        <p>Dashboard content</p>
                    </Dashboard>
                </MemoryRouter>
            </AppContext.Provider>
        );

        expect(screen.getByRole("status").textContent).toContain("Loading your account...");
        expect(screen.queryByText("Dashboard content")).toBeNull();
    });

    it("hides guest email-report actions while retaining them for regular users", () => {
        const {rerender} = render(
            <AppContext.Provider value={{user: {isGuest: true}}}>
                <IncomeList transactions={[]} />
            </AppContext.Provider>
        );
        expect(screen.queryByRole("button", {name: "Email"})).toBeNull();

        rerender(
            <AppContext.Provider value={{user: {isGuest: false}}}>
                <IncomeList transactions={[]} />
            </AppContext.Provider>
        );
        expect(screen.getByRole("button", {name: "Email"})).not.toBeNull();

        rerender(
            <AppContext.Provider value={{user: {isGuest: true}}}>
                <ExpenseList transactions={[]} />
            </AppContext.Provider>
        );
        expect(screen.queryByRole("button", {name: "Email"})).toBeNull();

        rerender(
            <AppContext.Provider value={{user: {isGuest: false}}}>
                <ExpenseList transactions={[]} />
            </AppContext.Provider>
        );
        expect(screen.getByRole("button", {name: "Email"})).not.toBeNull();
    });

    it("clears guest state and persisted auth when logging out", async () => {
        localStorage.setItem("token", "guest-jwt");
        sessionStorage.setItem("authMessage", "Your session expired. Please log in again.");

        render(
            <AppContextProvider>
                <MemoryRouter initialEntries={["/dashboard"]}>
                    <SeedGuestUser />
                    <LocationProbe />
                    <Menubar activeMenu="Dashboard" />
                </MemoryRouter>
            </AppContextProvider>
        );

        await waitFor(() => {
            expect(screen.getByTestId("guest-state").textContent).toBe("guest");
        });
        fireEvent.click(screen.getByRole("button", {name: "Open account menu"}));
        fireEvent.click(screen.getByRole("button", {name: "Logout"}));

        expect(screen.getByTestId("route").textContent).toBe("/login");
        expect(screen.getByTestId("guest-state").textContent).toBe("signed-out");
        expect(localStorage.getItem("token")).toBeNull();
        expect(sessionStorage.getItem("authMessage")).toBeNull();
    });
});
