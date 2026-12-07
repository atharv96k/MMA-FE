import {createContext, useCallback, useState} from "react";

export const AppContext = createContext();

export const AppContextProvider = ({children}) => {

    const [user, setUser] = useState(null);
    const [isUserLoading, setIsUserLoading] = useState(() => Boolean(localStorage.getItem("token")));

    const updateUser = useCallback((nextUser) => {
        setUser(nextUser);
        setIsUserLoading(false);
    }, []);

    const clearUser = useCallback(() => {
        setUser(null);
        setIsUserLoading(false);
    }, []);

    const contextValue = {
        user,
        setUser: updateUser,
        clearUser,
        isUserLoading,
    }

    return (
        <AppContext.Provider value={contextValue}>
            {children}
        </AppContext.Provider>
    )
}