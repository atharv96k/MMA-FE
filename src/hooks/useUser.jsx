import {useContext, useEffect} from "react";
import {AppContext} from "../context/AppContext.jsx";
import {useNavigate} from "react-router-dom";
import axiosConfig from "../util/axiosConfig.jsx";
import {API_ENDPOINTS} from "../util/apiEndpoints.js";
import {clearCachedData} from "../util/queryCache.js";

export const useUser = () => {
    const {user, setUser, clearUser} = useContext(AppContext);
    const navigate = useNavigate();

    useEffect(() => {
        if (user) {
            return;
        }

        let isMounted = true;
        const token = localStorage.getItem("token");

        const fetchUserInfo = async () => {
            try {
                const response = await axiosConfig.get(API_ENDPOINTS.GET_USER_INFO, {timeout: 15000});

                if (response.data && localStorage.getItem("token") === token) {
                    setUser({...response.data, isGuest: response.data.isGuest === true});
                } else if (!response.data) {
                    throw new Error("Profile response was empty");
                }

            }catch (error) {
                console.log("Failed to fetch the user info", error);
                if (isMounted && localStorage.getItem("token") === token) {
                    clearCachedData();
                    localStorage.removeItem("token");
                    clearUser();
                    navigate("/login", {
                        replace: true,
                        state: {authMessage: "We couldn't restore your account. Please log in again."},
                    });
                }
            }
        }

        fetchUserInfo();

        return () => {
            isMounted = false;
        }
    }, [user, setUser, clearUser, navigate]);

}