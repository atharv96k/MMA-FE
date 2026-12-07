import Menubar from "./Menubar.jsx";
import Sidebar from "./Sidebar.jsx";
import {useContext} from "react";
import {AppContext} from "../context/AppContext.jsx";
import {LoaderCircle} from "lucide-react";

const Dashboard = ({children, activeMenu}) => {
    const {user, isUserLoading} = useContext(AppContext);
    return (
        <div>
            <Menubar activeMenu={activeMenu} />

            {user ? (
                <div className="flex">
                    <div className="max-[1080px]:hidden">
                        <Sidebar activeMenu={activeMenu}/>
                    </div>

                    <div className="grow mx-5">{children}</div>
                </div>
            ) : isUserLoading ? (
                <div className="flex min-h-[50vh] items-center justify-center gap-2 text-gray-500" role="status">
                    <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />
                    <span>Loading your account...</span>
                </div>
            ) : null}
        </div>
    )
}

export default Dashboard;