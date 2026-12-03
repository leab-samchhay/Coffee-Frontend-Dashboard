import { useEffect, useMemo, useState } from 'react';
import ReactApexChart from 'react-apexcharts';
import { DashboardAllViewService } from '../../service/DashboardAllViewService'; // កែ path ឱ្យត្រូវនឹង file របស់អ្នក

const DEFAULT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const formatMoney = (value) => {
    const num = Number(value ?? 0);
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: num % 1 !== 0 ? 2 : 0,
        maximumFractionDigits: 2,
    }).format(num);
};

const DashboardAllView = () => {
    const currentYear = new Date().getFullYear();
    const [selectedYear, setSelectedYear] = useState(currentYear);
    const [years, setYears] = useState([currentYear]);
    const [labels, setLabels] = useState(DEFAULT_MONTHS);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [summary, setSummary] = useState({
        today_sales: 0,
        total_sales_today: 0,
        all_time_sale_money: 0,
        all_time_purchase_money: 0,
        all_time_expenses_money: 0,
        all_time_profit_money: 0,
        total_orders: 0,
    });

    const [series, setSeries] = useState([
        { name: 'Sale Count', data: Array(12).fill(0) },
        { name: 'TotalMoneySale', data: Array(12).fill(0) },
        { name: 'TotalMoneyPurchase', data: Array(12).fill(0) },
        { name: 'TotalMoneyExpenses', data: Array(12).fill(0) },
        { name: 'TotalMoneyProfit', data: Array(12).fill(0) },
    ]);

    const loadDashboard = async (year) => {
        setLoading(true);
        setError(null);
        try {
            const res = await DashboardAllViewService.getDashboardAllView(year);
            if (!res) return;

            if (Array.isArray(res.years) && res.years.length > 0) {
                setYears(res.years);
            }
            if (res.year) {
                setSelectedYear(Number(res.year));
            }
            if (Array.isArray(res.labels) && res.labels.length > 0) {
                setLabels(res.labels);
            }

            const saleCounts = res.sale_count ?? Array(12).fill(0);

            setSeries([
                { name: 'Sale Count', data: saleCounts },
                { name: 'TotalMoneySale', data: res.total_sale_money ?? Array(12).fill(0) },
                { name: 'TotalMoneyPurchase', data: res.total_purchase_money ?? Array(12).fill(0) },
                { name: 'TotalMoneyExpenses', data: res.total_expenses_money ?? Array(12).fill(0) },
                { name: 'TotalMoneyProfit', data: res.total_profit_money ?? Array(12).fill(0) },
            ]);

            const totalOrders = saleCounts.reduce((acc, v) => acc + Number(v || 0), 0);

            setSummary({
                today_sales: res.summary?.today_sales ?? 0,
                total_sales_today: res.summary?.total_sales_today ?? 0,
                all_time_sale_money: res.summary?.all_time_sale_money ?? 0,
                all_time_purchase_money: res.summary?.all_time_purchase_money ?? 0,
                all_time_expenses_money: res.summary?.all_time_expenses_money ?? 0,
                all_time_profit_money: res.summary?.all_time_profit_money ?? 0,
                total_orders: totalOrders,
            });
        } catch (err) {
            console.error('Error loading dashboard data:', err);
            setError('មិនអាចទាញទិន្នន័យពី Server បានទេ');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboard(currentYear);
    }, [currentYear]);

    const options = useMemo(
        () => ({
            chart: {
                type: 'bar',
                height: 360,
                toolbar: { show: true },
                fontFamily: 'inherit',
            },
            colors: ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#0ea5e9'],
            plotOptions: {
                bar: {
                    horizontal: false,
                    columnWidth: '65%',
                    borderRadius: 6,
                    borderRadiusApplication: 'end',
                },
            },
            dataLabels: { enabled: false },
            stroke: {
                show: true,
                width: 2,
                colors: ['transparent'],
            },
            xaxis: {
                categories: labels,
                axisBorder: { show: false },
                axisTicks: { show: false },
                labels: {
                    style: { colors: '#64748b', fontSize: '12px', fontWeight: 500 },
                },
            },
            yaxis: {
                title: {
                    text: 'Amount / Count',
                    style: { color: '#64748b', fontSize: '12px', fontWeight: 500 },
                },
                labels: {
                    style: { colors: '#64748b', fontSize: '12px' },
                    formatter: (val) => Number(val).toLocaleString(),
                },
            },
            grid: {
                borderColor: '#f1f5f9',
                strokeDashArray: 4,
            },
            legend: {
                position: 'top',
                horizontalAlign: 'left',
                fontSize: '13px',
            },
            fill: { opacity: 1 },
            tooltip: {
                shared: true,
                intersect: false,
                y: {
                    formatter: function (val, { seriesIndex }) {
                        if (seriesIndex === 0) {
                            return `${Number(val).toLocaleString()} orders`;
                        }
                        return formatMoney(val);
                    },
                },
            },
        }),
        [labels]
    );

    const totalOutflow = Number(summary.all_time_expenses_money || 0) + Number(summary.all_time_purchase_money || 0);

    return (
        <div className="space-y-6 p-5 sm:p-6 rounded-2xl border border-slate-200/80 bg-gradient-to-b from-slate-50/70 to-white shadow-sm">
            {/* Header + Year Buttons */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
                        Financial Overview ({selectedYear})
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                        Monthly sales, purchases, expenses & net profit performance
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200/70">
                    {years.map((yr) => {
                        const active = Number(yr) === Number(selectedYear);
                        return (
                            <button
                                key={yr}
                                type="button"
                                onClick={() => loadDashboard(yr)}
                                className={`px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                                    active
                                        ? 'bg-slate-900 text-white shadow-xs'
                                        : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                                }`}
                            >
                                {yr}
                            </button>
                        );
                    })}
                </div>
            </div>

            {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                    {error}
                </div>
            )}

            {/* 4 KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Today Sales</p>
                        <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 mt-2.5 tabular-nums">
                        {formatMoney(summary.today_sales)}
                    </h2>
                    <p className="text-xs text-slate-400 mt-2">{summary.total_sales_today} orders today</p>
                </div>

                <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Sales</p>
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-emerald-600 mt-2.5 tabular-nums">
                        {formatMoney(summary.all_time_sale_money)}
                    </h2>
                    <p className="text-xs text-slate-400 mt-2">{summary.total_orders.toLocaleString()} orders in {selectedYear}</p>
                </div>

                <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Expenses & Purchases</p>
                        <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-rose-600 mt-2.5 tabular-nums">
                        {formatMoney(totalOutflow)}
                    </h2>
                    <p className="text-xs text-slate-400 mt-2 truncate">
                        Exp: {formatMoney(summary.all_time_expenses_money)} | Pur: {formatMoney(summary.all_time_purchase_money)}
                    </p>
                </div>

                <div className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Net Profit</p>
                        <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                    </div>
                    <h2
                        className={`text-2xl font-bold mt-2.5 tabular-nums ${
                            Number(summary.all_time_profit_money) >= 0 ? 'text-indigo-600' : 'text-rose-600'
                        }`}
                    >
                        {formatMoney(summary.all_time_profit_money)}
                    </h2>
                    <p className="text-xs text-slate-400 mt-2">Sales minus purchases & expenses</p>
                </div>
            </div>

            {/* Chart */}
            <div className="relative bg-white p-4 sm:p-6 rounded-2xl border border-slate-200/80 shadow-xs">
                {loading && (
                    <div className="mb-3 inline-flex items-center gap-2 text-xs font-medium text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                        Updating chart data...
                    </div>
                )}
                <div id="chart">
                    <ReactApexChart options={options} series={series} type="bar" height={360} />
                </div>
            </div>
        </div>
    );
};

export default DashboardAllView;