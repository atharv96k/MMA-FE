import Dashboard from "../components/Dashboard.jsx";
import {useUser} from "../hooks/useUser.jsx";
import InfoCard from "../components/InfoCard.jsx";
import {Coins, Wallet, WalletCards} from "lucide-react";
import {addThousandsSeparator} from "../util/util.js";
import {useNavigate} from "react-router-dom";
import {useCallback, useEffect, useRef, useState} from "react";
import axiosConfig from "../util/axiosConfig.jsx";
import {API_ENDPOINTS} from "../util/apiEndpoints.js";
import toast from "react-hot-toast";
import RecentTransactions from "../components/RecentTransactions.jsx";
import FinanceOverview from "../components/FinanceOverview.jsx";
import Transactions from "../components/Transactions.jsx";
import {fetchCachedData, getCachedData, QUERY_KEYS} from "../util/queryCache.js";

const Home = () => {
    useUser();

    const navigate = useNavigate();
    const [dashboardData, setDashboardData] = useState(() => getCachedData(QUERY_KEYS.dashboard) ?? null);
    const isFetchingDashboardData = useRef(false);

    const fetchDashboardData = useCallback(async () => {
        if (isFetchingDashboardData.current) return;
        isFetchingDashboardData.current = true;
        try {
            const data = await fetchCachedData(QUERY_KEYS.dashboard, async () => {
                const response = await axiosConfig.get(API_ENDPOINTS.DASHBOARD_DATA);
                return response.data;
            });
            setDashboardData(data);
        }catch (error) {
            console.error('Something went wrong while fetching dashboard data:', error);
            toast.error('Something went wrong!');
        } finally {
            isFetchingDashboardData.current = false;
        }
    }, []);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    return (
        <div>
            <Dashboard activeMenu="Dashboard">
                <div className="my-5 mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Display the cards*/}
                        <InfoCard
                            icon={<WalletCards />}
                            label="Total Balance"
                            value={addThousandsSeparator(dashboardData?.totalBalance || 0)}
                            color="bg-purple-800"
                        />
                        <div className="hidden md:block">
                            <InfoCard
                                icon={<Wallet />}
                                label="Total Income"
                                value={addThousandsSeparator(dashboardData?.totalIncome || 0)}
                                color="bg-green-800"
                            />
                        </div>
                        <div className="hidden md:block">
                            <InfoCard
                                icon={<Coins />}
                                label="Total Expense"
                                value={addThousandsSeparator(dashboardData?.totalExpense || 0)}
                                color="bg-red-800"
                            />
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                        {/* finance overview chart */}
                        <FinanceOverview
                            totalBalance={dashboardData?.totalBalance || 0}
                            totalIncome={dashboardData?.totalIncome || 0}
                            totalExpense={dashboardData?.totalExpense || 0}
                            className="order-1 md:order-2"
                        />

                        <div className="order-2 grid grid-cols-2 gap-3 md:hidden">
                            <div className="rounded-2xl border border-gray-200/50 bg-white p-4 shadow-md shadow-gray-100">
                                <h6 className="mb-1 text-xs text-gray-500">Total Income</h6>
                                <span className="text-base">&#8377;{addThousandsSeparator(dashboardData?.totalIncome || 0)}</span>
                            </div>
                            <div className="rounded-2xl border border-gray-200/50 bg-white p-4 shadow-md shadow-gray-100">
                                <h6 className="mb-1 text-xs text-gray-500">Total Expense</h6>
                                <span className="text-base">&#8377;{addThousandsSeparator(dashboardData?.totalExpense || 0)}</span>
                            </div>
                        </div>

                        {/* Recent transactions */}
                        <div className="order-3 md:order-1">
                            <RecentTransactions
                                transactions={dashboardData?.recentTransactions}
                                onMore={() => navigate("/expense")}
                            />
                        </div>

                        {/* Expense transactions */}
                        <div className="order-4 md:order-3">
                            <Transactions
                                transactions={dashboardData?.recent5Expenses || []}
                                onMore={() => navigate("/expense")}
                                type="expense"
                                title="Recent Expenses"
                            />
                        </div>

                        {/* Income transactions */}
                        <div className="order-5 md:order-4">
                            <Transactions
                                transactions={dashboardData?.recent5Incomes || []}
                                onMore={() => navigate("/income")}
                                type="income"
                                title="Recent Incomes"
                            />
                        </div>
                    </div>
                </div>
            </Dashboard>
        </div>
    )
}

export default Home;