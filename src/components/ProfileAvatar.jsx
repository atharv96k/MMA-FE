import {useContext, useState} from "react";
import {User} from "lucide-react";
import {AppContext} from "../context/AppContext.jsx";

const ProfileAvatar = () => {
    const [failedSrc, setFailedSrc] = useState(null);
    const {user} = useContext(AppContext);
    const sourceUrl = user?.profileImageUrl;
    const src = sourceUrl?.startsWith("https://res.cloudinary.com/")
        ? sourceUrl.replace(
            "/image/upload/",
            "/image/upload/f_auto,q_auto:best,w_256,c_limit/"
        )
        : sourceUrl;

    if (!src || sourceUrl === failedSrc) {
        return <User className="w-1/2 h-1/2 text-gray-400" aria-hidden="true" />;
    }

    return (
        <img
            src={src}
            alt=""
            className="w-full h-full rounded-full object-cover"
            onError={() => setFailedSrc(sourceUrl)}
        />
    );
};

export default ProfileAvatar;
