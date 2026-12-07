import {useState} from "react";
import {Layers2, TrendingDown, TrendingUp} from "lucide-react";

const FinanceItemIcon = ({icon, type}) => {
    const [failedIcon, setFailedIcon] = useState(null);
    const normalizedType = type?.toLowerCase();
    const FallbackIcon = normalizedType === "income"
        ? TrendingUp
        : normalizedType === "expense"
            ? TrendingDown
            : Layers2;
    const colorClass = normalizedType === "income"
        ? "text-green-700"
        : normalizedType === "expense"
            ? "text-red-700"
            : "text-purple-800";

    if (icon && icon !== failedIcon) {
        return (
            <img
                src={icon}
                alt=""
                className="h-6 w-6 object-contain"
                onError={() => setFailedIcon(icon)}
            />
        );
    }

    return <FallbackIcon className={colorClass} size={24} aria-hidden="true" />;
};

export default FinanceItemIcon;
