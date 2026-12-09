import {ArrowRight, ChartPie, FunnelPlus, WalletCards} from "lucide-react";
import {Link} from "react-router-dom";

const ProductShowcase = () => {
    return (
        <section className="bg-white py-16 sm:py-20 lg:py-24">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-2xl text-center">
                    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-purple-700">
                        Your money, made easier
                    </p>
                    <h2 className="mt-3 text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
                        Everything you need to stay in control
                    </h2>
                    <p className="mt-4 text-base leading-7 text-gray-600">
                        Simple tools to help you understand your day-to-day finances and make more informed decisions.
                    </p>
                </div>

                <div className="mt-10 grid gap-5 md:grid-cols-3">
                    <article className="rounded-2xl border border-gray-100 bg-gray-50/70 p-6 transition hover:-translate-y-1 hover:border-purple-100 hover:bg-white hover:shadow-lg hover:shadow-purple-900/5">
                        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-purple-100 text-purple-800">
                            <WalletCards className="h-6 w-6" aria-hidden="true" />
                        </span>
                        <h3 className="mt-5 text-lg font-semibold text-gray-900">Know where you stand</h3>
                        <p className="mt-2 text-sm leading-6 text-gray-600">
                            Keep income and expenses together and get a quick view of your current balance.
                        </p>
                    </article>

                    <article className="rounded-2xl border border-gray-100 bg-gray-50/70 p-6 transition hover:-translate-y-1 hover:border-purple-100 hover:bg-white hover:shadow-lg hover:shadow-purple-900/5">
                        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                            <ChartPie className="h-6 w-6" aria-hidden="true" />
                        </span>
                        <h3 className="mt-5 text-lg font-semibold text-gray-900">See the bigger picture</h3>
                        <p className="mt-2 text-sm leading-6 text-gray-600">
                            Visual summaries make it easier to compare what you earn with what you spend.
                        </p>
                    </article>

                    <article className="rounded-2xl border border-gray-100 bg-gray-50/70 p-6 transition hover:-translate-y-1 hover:border-purple-100 hover:bg-white hover:shadow-lg hover:shadow-purple-900/5">
                        <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                            <FunnelPlus className="h-6 w-6" aria-hidden="true" />
                        </span>
                        <h3 className="mt-5 text-lg font-semibold text-gray-900">Find what matters</h3>
                        <p className="mt-2 text-sm leading-6 text-gray-600">
                            Use categories and filters to organize transactions and find details quickly.
                        </p>
                    </article>
                </div>

                <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-r from-purple-900 to-purple-800 px-6 py-8 text-white sm:px-10 md:flex-row md:items-center">
                    <div>
                        <h3 className="text-2xl font-semibold">Ready to make money feel simpler?</h3>
                        <p className="mt-2 text-sm leading-6 text-purple-100 sm:text-base">
                            Start building a clearer picture of your finances today.
                        </p>
                    </div>
                    <Link
                        to="/signup"
                        className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-white px-5 py-3 font-semibold text-purple-900 transition hover:bg-purple-50"
                    >
                        Get started
                        <ArrowRight className="h-5 w-5" aria-hidden="true" />
                    </Link>
                </div>
            </div>
        </section>
    );
};

export default ProductShowcase;
