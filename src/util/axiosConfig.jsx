import axios from "axios";
import {BASE_URL} from "./apiEndpoints.js";
import {clearCachedData} from "./queryCache.js";

const axiosConfig = axios.create({
    baseURL: BASE_URL,
    headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
    }
});

//list of endpoints that do not required authorization header
const excludeEndpoints = ["/login", "/register", "/status", "/activate", "/health"];

//request interceptor
axiosConfig.interceptors.request.use((config) => {
    const shouldSkipToken = excludeEndpoints.some((endpoint) => {
        return config.url?.includes(endpoint)
    });

    if (!shouldSkipToken) {
        const accessToken = localStorage.getItem("token");
        if (accessToken) {
            config.headers.Authorization = `Bearer ${accessToken}`;
        }
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

//response interceptor
axiosConfig.interceptors.response.use((response) => {
    return response;
}, (error) => {
    if(error.response) {
        if (error.response.status === 401) {
            const activeToken = localStorage.getItem("token");
            const authorization = error.config?.headers?.Authorization;
            const requestToken = typeof authorization === "string"
                ? authorization.replace(/^Bearer\s+/i, "")
                : null;

            if (!activeToken || (requestToken && requestToken !== activeToken)) {
                return Promise.reject(error);
            }

            clearCachedData();
            localStorage.removeItem("token");
            sessionStorage.setItem("authMessage", "Your session expired. Please log in again.");
            window.location.href = "/login";
        } else if (error.response.status === 500) {
            console.error("Server error. Please try again later");
        }
    } else if(error.code === "ECONNABORTED") {
        console.error("Request timeout. Please try again.");
    }
    return Promise.reject(error);
})

export default axiosConfig;