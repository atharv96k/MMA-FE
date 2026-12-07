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
                const response = await axiosConfig.get(API_ENDPOINTS.GET_USER_INFO);

                if (response.data && localStorage.getItem("token") === token) {
                    setUser({...response.data, isGuest: response.data.isGuest === true});
                }

            }catch (error) {
                console.log("Failed to fetch the user info", error);
                if (isMounted) {
                    if (error.response?.status === 401) {
                        clearCachedData();
                        localStorage.removeItem("token");
                    }
                    clearUser();
                    navigate("/login");
                }
            }
        }

        fetchUserInfo();

        return () => {
            isMounted = false;
        }
    }, [user, setUser, clearUser, navigate]);

}