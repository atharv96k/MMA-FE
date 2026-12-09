import {ArrowRight, Check, TrendingUp} from "lucide-react";
import {Link} from "react-router-dom";
import {assets} from "../assets/assets.js";

const HeroSection = () => {
    return (
        <section className="relative isolate overflow-hidden bg-gradient-to-br from-purple-50 via-white to-white">
            <div className="absolute -left-24 -top-20 h-72 w-72 rounded-full bg-purple-200/30 blur-3xl" aria-hidden="true" />
            <div className="absolute -bottom-28 right-0 h-80 w-80 rounded-full bg-indigo-100/50 blur-3xl" aria-hidden="true" />

            <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-24">
                <div className="text-center lg:text-left">
                    <div className="inline-flex items-center gap-2 rounded-full border border-purple-100 bg-white/80 px-3 py-1.5 text-sm font-medium text-purple-800 shadow-sm">
                        <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
                        Money management, made simple
                    </div>

                    <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
                        Build a clearer picture of your <span className="text-purple-700">money.</span>
                    </h1>
                    <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-gray-600 sm:text-lg lg:mx-0">
                        Bring your income and expenses together, understand where your money goes, and make your next move with confidence.
                    </p>

                    <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
                        <Link
                            to="/signup"
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-purple-700 px-6 py-3.5 text-base font-semibold text-white shadow-lg shadow-purple-700/20 transition hover:-translate-y-0.5 hover:bg-purple-800 sm:w-auto"
                        >
                            Start tracking for free
                            <ArrowRight className="h-5 w-5" aria-hidden="true" />
                        </Link>
                        <Link
                            to="/use"
                            className="inline-flex w-full items-center justify-center rounded-xl border border-gray-200 bg-white px-6 py-3.5 text-base font-semibold text-gray-700 transition hover:border-purple-200 hover:bg-purple-50 sm:w-auto"
                        >
                            See how it works
                        </Link>
                    </div>

                    <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-gray-600 lg:justify-start">
                        <li className="inline-flex items-center gap-1.5">
                            <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                            Track income and expenses
                        </li>
                        <li className="inline-flex items-center gap-1.5">
                            <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                            See your finances at a glance
                        </li>
                    </ul>
                </div>

                <div className="relative mx-auto w-full max-w-2xl lg:mx-0">
                    <div className="absolute -inset-4 rounded-[2rem] bg-gradient-to-br from-purple-200/70 to-indigo-100/50 blur-xl" aria-hidden="true" />
                    <div className="relative overflow-hidden rounded-2xl border border-white bg-white p-2 shadow-2xl shadow-purple-900/10 sm:p-3">
                        <img
                            src={assets.landing}
                            className="h-auto w-full rounded-xl"
                            alt="Money Manager dashboard with balances, recent transactions, and a financial overview chart"
                        />
                    </div>
                    <div className="absolute -bottom-5 right-3 hidden items-center gap-3 rounded-xl border border-gray-100 bg-white px-4 py-3 shadow-xl sm:flex sm:right-6">
                        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                            <TrendingUp className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span>
                            <span className="block text-xs text-gray-500">A clearer view</span>
                            <span className="block text-sm font-semibold text-gray-900">of your money</span>
                        </span>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default HeroSection;
