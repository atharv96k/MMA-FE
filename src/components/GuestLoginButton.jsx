import {useContext, useState} from "react";
import {useNavigate} from "react-router-dom";
import {LoaderCircle} from "lucide-react";
import {AppContext} from "../context/AppContext.jsx";
import axiosConfig from "../util/axiosConfig.jsx";
import {API_ENDPOINTS} from "../util/apiEndpoints.js";
import {clearCachedData} from "../util/queryCache.js";

const GuestLoginButton = ({disabled = false, onLoadingChange}) => {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const {setUser} = useContext(AppContext);
    const navigate = useNavigate();

    const handleGuestLogin = async () => {
        setError("");
        setIsLoading(true);
        onLoadingChange(true);

        try {
            const response = await axiosConfig.post(API_ENDPOINTS.GUEST_LOGIN);
            const {token, user} = response.data;

            if (!token || !user) {
                throw new Error("Unable to start guest session. Please try again.");
            }

            clearCachedData();
            localStorage.setItem("token", token);
            setUser({...user, isGuest: user.isGuest === true});
            navigate("/dashboard");
        } catch (error) {
            if (error.response?.status === 503) {
                setError("Guest mode is unavailable.");
            } else if (error.response?.data?.message) {
                setError(error.response.data.message);
            } else {
                console.error("Failed to start guest session", error);
                setError(error.message);
            }
        } finally {
            setIsLoading(false);
            onLoadingChange(false);
        }
    };

    return (
        <>
            <button
                disabled={disabled || isLoading}
                className={`w-full py-3 text-sm font-medium border border-purple-200 text-purple-900 rounded-md hover:bg-purple-50 flex items-center justify-center gap-2 ${disabled || isLoading ? "opacity-60 cursor-not-allowed" : ""}`}
                type="button"
                onClick={handleGuestLogin}
            >
                {isLoading ? (
                    <>
                        <LoaderCircle className="animate-spin w-5 h-5" />
                        Starting guest session...
                    </>
                ) : "Explore as Guest"}
            </button>
            {error && (
                <p className="text-red-800 text-sm text-center bg-red-50 p-2 rounded">
                    {error}
                </p>
            )}
        </>
    );
};

export default GuestLoginButton;
