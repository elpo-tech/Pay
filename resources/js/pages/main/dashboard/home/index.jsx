import { useState } from "react";
import { Link, useForm, usePage } from "@inertiajs/react";
import ReactApexChart from "react-apexcharts";
import AppLayout from "@/components/layout/app-layout";
import { PageMeta } from "@/components/shared/page-meta";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTheme } from "@/contexts";
import { CheckCircleIcon, DollarIcon, TicketIcon, UsersIcon } from "@/icons";
import MetricCard from "./components/overview/overview-card";

const card =
    "rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 dark:border-gray-800 dark:bg-white/3";
const heading = "text-lg font-semibold text-gray-800 dark:text-white/90";
const muted = "text-sm text-gray-500 dark:text-gray-400";
const money = (value) => `KES ${Math.round(value).toLocaleString()}`;
const short = (value) =>
    Intl.NumberFormat("en", {
        notation: "compact",
        maximumFractionDigits: 1,
    }).format(value);
const products = [
    {
        key: "tickets",
        name: "Tickets",
        color: "#465FFF",
        badge: "bg-blue-50 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400",
    },
    {
        key: "vote",
        name: "Vote",
        color: "#9B8AFB",
        badge: "bg-purple-50 text-purple-600 dark:bg-purple-500/15 dark:text-purple-400",
    },
    {
        key: "fund",
        name: "Fund",
        color: "#12B76A",
        badge: "bg-green-50 text-green-600 dark:bg-green-500/15 dark:text-green-400",
    },
];

// Settings shared by the charts, so they follow light and dark mode.
function useChartBase() {
    const dark = useTheme().theme === "dark";
    const text = dark ? "#94A3B8" : "#667085";

    return {
        dark,
        chart: {
            fontFamily: "Outfit, sans-serif",
            toolbar: { show: false },
            zoom: { enabled: false },
            background: "transparent",
        },
        theme: { mode: dark ? "dark" : "light" },
        grid: { borderColor: dark ? "#1E2640" : "#F2F4F7" },
        dataLabels: { enabled: false },
        labelStyle: { colors: text, fontFamily: "Outfit, sans-serif" },
    };
}

function axes(base, labels) {
    return {
        xaxis: {
            categories: labels,
            axisBorder: { show: false },
            axisTicks: { show: false },
            labels: { style: base.labelStyle },
        },
        yaxis: {
            min: 0,
            forceNiceScale: true,
            labels: { style: base.labelStyle, formatter: short },
        },
        tooltip: { y: { formatter: money } },
    };
}

function MonthlySales({ chart }) {
    const base = useChartBase();
    const options = {
        ...axes(base, chart.labels),
        chart: base.chart,
        theme: base.theme,
        grid: base.grid,
        dataLabels: base.dataLabels,
        colors: ["#465FFF"],
        plotOptions: { bar: { columnWidth: "40%", borderRadius: 6 } },
    };

    return (
        <div className={`${card} h-full`}>
            <h3 className={heading}>Monthly Sales</h3>
            <p className={muted}>Last 12 Months</p>
            <ReactApexChart
                options={options}
                series={[{ name: "Sales", data: chart.sales }]}
                type="bar"
                height={260}
            />
        </div>
    );
}

function MonthlyTarget({ target }) {
    const base = useChartBase();
    const [editing, setEditing] = useState(false);
    const form = useForm({ target: target.goal ?? "" });
    const percent = target.goal
        ? Math.round((target.earned / target.goal) * 1000) / 10
        : 0;

    const save = (e) => {
        e.preventDefault();
        form.post("/dashboard/target", {
            preserveScroll: true,
            onSuccess: () => setEditing(false),
        });
    };

    const options = {
        chart: { ...base.chart, sparkline: { enabled: true } },
        colors: ["#465FFF"],
        stroke: { lineCap: "round" },
        plotOptions: {
            radialBar: {
                startAngle: -90,
                endAngle: 90,
                hollow: { size: "72%" },
                track: { background: base.dark ? "#1E2640" : "#E4E7EC" },
                dataLabels: {
                    name: { show: false },
                    value: {
                        offsetY: -4,
                        fontSize: "32px",
                        fontWeight: 700,
                        color: base.dark ? "#fff" : "#1D2939",
                        formatter: () => `${percent}%`,
                    },
                },
            },
        },
    };

    return (
        <div className={`${card} flex h-full flex-col`}>
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h3 className={heading}>Monthly Target</h3>
                    <p className={muted}>Your Earnings Goal For This Month</p>
                </div>
                <button
                    type="button"
                    className="text-sm font-medium text-brand-500"
                    onClick={() => setEditing(!editing)}
                >
                    {target.goal ? "Change" : "Set Target"}
                </button>
            </div>

            {editing && (
                <form onSubmit={save} className="mt-3">
                    <div className="flex gap-2">
                        <Input
                            type="number"
                            min={100}
                            placeholder="Target In KES"
                            aria-label="Target In KES"
                            value={form.data.target}
                            onChange={(e) =>
                                form.setData("target", e.target.value)
                            }
                        />
                        <Button type="submit" disabled={form.processing}>
                            Save
                        </Button>
                    </div>
                    {form.errors.target && (
                        <p className="mt-1 text-sm text-red-500">
                            {form.errors.target}
                        </p>
                    )}
                </form>
            )}

            <div className="flex flex-1 flex-col justify-center">
                <ReactApexChart
                    options={options}
                    series={[Math.min(100, percent)]}
                    type="radialBar"
                    height={300}
                />
                <p className={`-mt-8 text-center ${muted}`}>
                    {!target.goal
                        ? "Set A Target To Track Your Progress."
                        : percent >= 100
                          ? "Target Reached. Great Work!"
                          : `${money(target.goal - target.earned)} To Go.`}
                </p>
            </div>

            <div className="mt-4 grid grid-cols-3 divide-x divide-gray-200 border-t border-gray-200 pt-4 text-center dark:divide-gray-800 dark:border-gray-800">
                {[
                    ["Target", target.goal],
                    ["This Month", target.earned],
                    ["Today", target.today],
                ].map(([label, value]) => (
                    <div key={label}>
                        <p className={muted}>{label}</p>
                        <p className="font-semibold text-gray-800 dark:text-white/90">
                            {value === null ? "—" : `KES ${short(value)}`}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );
}

function Statistics({ chart }) {
    const base = useChartBase();
    const [tab, setTab] = useState("all");
    const shown = products.filter((p) => tab === "all" || tab === p.key);
    const options = {
        ...axes(base, chart.labels),
        chart: base.chart,
        theme: base.theme,
        grid: base.grid,
        dataLabels: base.dataLabels,
        colors: shown.map((p) => p.color),
        stroke: { curve: "smooth", width: 2 },
        fill: {
            type: "gradient",
            gradient: { opacityFrom: 0.4, opacityTo: 0 },
        },
        legend: { show: false },
    };

    return (
        <div className={card}>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h3 className={heading}>Statistics</h3>
                    <p className={muted}>Sales By Product</p>
                </div>
                <div className="flex gap-1 rounded-lg bg-gray-100 p-1 dark:bg-gray-900">
                    {[{ key: "all", name: "All" }, ...products].map(
                        ({ key, name }) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => setTab(key)}
                                className={`rounded-md px-3 py-1.5 text-sm font-medium ${tab === key ? "bg-white text-gray-900 shadow-theme-xs dark:bg-gray-800 dark:text-white" : "text-gray-500"}`}
                            >
                                {name}
                            </button>
                        ),
                    )}
                </div>
            </div>
            <ReactApexChart
                key={tab}
                options={options}
                series={shown.map((p) => ({
                    name: p.name,
                    data: chart[p.key],
                }))}
                type="area"
                height={310}
            />
        </div>
    );
}

function RecentOrders({ orders }) {
    return (
        <div className={`${card} h-full`}>
            <h3 className={`mb-4 ${heading}`}>Recent Orders</h3>
            {orders.length === 0 ? (
                <p className={`py-12 text-center ${muted}`}>
                    No Payments Yet. Share Your Event, Contest Or Campaign Link.
                </p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[520px] text-left text-sm">
                        <thead className="border-y border-gray-100 dark:border-gray-800">
                            <tr>
                                {["From", "For", "Product", "Amount"].map(
                                    (h) => (
                                        <th
                                            key={h}
                                            className="py-3 text-xs font-medium text-gray-500"
                                        >
                                            {h}
                                        </th>
                                    ),
                                )}
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                            {orders.map((o) => (
                                <tr key={o.id}>
                                    <td className="py-3 pe-3">
                                        <p className="font-medium text-gray-800 dark:text-white/90">
                                            {o.name}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            {o.date}
                                        </p>
                                    </td>
                                    <td className="py-3 pe-3">
                                        <Link
                                            href={o.link}
                                            className="text-gray-600 hover:text-brand-500 dark:text-gray-300"
                                        >
                                            {o.item}
                                        </Link>
                                    </td>
                                    <td className="py-3 pe-3">
                                        <span
                                            className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${products.find((p) => p.name === o.product).badge}`}
                                        >
                                            {o.product}
                                        </span>
                                    </td>
                                    <td className="py-3 font-medium whitespace-nowrap text-gray-800 dark:text-white/90">
                                        {o.amount ? money(o.amount) : "Free"}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

function ProductMix({ chart }) {
    const base = useChartBase();
    const totals = products.map((p) => chart[p.key].reduce((a, b) => a + b, 0));
    const sum = totals.reduce((a, b) => a + b, 0);
    const options = {
        chart: base.chart,
        theme: base.theme,
        dataLabels: base.dataLabels,
        labels: products.map((p) => p.name),
        colors: products.map((p) => p.color),
        legend: { show: false },
        stroke: { width: 0 },
        tooltip: { y: { formatter: money } },
        plotOptions: {
            pie: {
                donut: {
                    size: "75%",
                    labels: {
                        show: true,
                        total: {
                            show: true,
                            label: "12 Months",
                            formatter: () => short(sum),
                        },
                    },
                },
            },
        },
    };

    return (
        <div className={`${card} h-full`}>
            <h3 className={heading}>Where Sales Come From</h3>
            {sum > 0 ? (
                <div className="my-4">
                    <ReactApexChart
                        options={options}
                        series={totals}
                        type="donut"
                        height={230}
                    />
                </div>
            ) : (
                <p className={`py-12 text-center ${muted}`}>
                    Your Sales Split Will Show Here.
                </p>
            )}
            <div className="space-y-3">
                {products.map((p, i) => (
                    <div
                        key={p.key}
                        className="flex items-center justify-between text-sm"
                    >
                        <span className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
                            <span
                                className="size-2.5 rounded-full"
                                style={{ backgroundColor: p.color }}
                            />
                            {p.name}
                        </span>
                        <span className="font-semibold text-gray-800 dark:text-white/90">
                            {money(totals[i])}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function greeting() {
    const hour = new Date().getHours(); // the time on the user's device
    if (hour >= 5 && hour < 12) return "Good Morning";
    if (hour >= 12 && hour < 17) return "Good Afternoon";
    return "Good Evening";
}

export default function HomePage({ isAdmin, cards, chart, target, recent }) {
    const { auth } = usePage().props;
    const metrics = [
        [
            <DollarIcon />,
            isAdmin ? "Commission This Month" : "Earnings This Month",
            money(cards.earnings.value),
            cards.earnings.change,
        ],
        [
            <TicketIcon />,
            "Tickets This Month",
            cards.tickets.value.toLocaleString(),
            cards.tickets.change,
        ],
        [
            <CheckCircleIcon />,
            "Votes This Month",
            cards.votes.value.toLocaleString(),
            cards.votes.change,
        ],
        [
            <UsersIcon />,
            "Donations This Month",
            money(cards.donations.value),
            cards.donations.change,
        ],
    ];

    return (
        <>
            <PageMeta title="Dashboard" description="Your ELPO PAY Dashboard" />

            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-2xl font-semibold text-gray-800 dark:text-white/90">
                        {greeting()}, {auth.user.first_name}
                    </h1>
                    <p className={muted}>
                        {isAdmin ? (
                            <>
                                Everything Across ELPO PAY.{" "}
                                <a
                                    href="/admin/site"
                                    className="font-medium text-brand-500 hover:underline"
                                >
                                    See Maintenance Page
                                </a>
                            </>
                        ) : (
                            "Here Is How You Are Doing."
                        )}
                    </p>
                </div>
                <div className="flex flex-wrap gap-2">
                    {[
                        ["✚ Event", "/tickets/create"],
                        ["✚ Contest", "/vote/create"],
                        ["✚ Campaign", "/fund/create"],
                    ].map(([label, href]) => (
                        <Link
                            key={href}
                            href={href}
                            className="rounded-lg !rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:border-brand-500 hover:text-brand-500 dark:border-gray-800 dark:bg-white/3 dark:text-gray-300"
                        >
                            {label}
                        </Link>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-12 gap-4 md:gap-6">
                <div className="col-span-12 grid gap-4 sm:grid-cols-2 md:gap-6 xl:grid-cols-4">
                    {metrics.map(([icon, title, value, change]) => (
                        <MetricCard
                            key={title}
                            icon={icon}
                            title={title}
                            value={value}
                            change={
                                change === null
                                    ? undefined
                                    : `${Math.abs(change)}%`
                            }
                            direction={change < 0 ? "down" : "up"}
                        />
                    ))}
                </div>
                <div className="col-span-12 xl:col-span-8">
                    <MonthlySales chart={chart} />
                </div>
                <div className="col-span-12 xl:col-span-4">
                    <MonthlyTarget target={target} />
                </div>
                <div className="col-span-12">
                    <Statistics chart={chart} />
                </div>
                <div className="col-span-12 xl:col-span-8">
                    <RecentOrders orders={recent} />
                </div>
                <div className="col-span-12 xl:col-span-4">
                    <ProductMix chart={chart} />
                </div>
            </div>
        </>
    );
}

HomePage.layout = (page) => <AppLayout>{page}</AppLayout>;
