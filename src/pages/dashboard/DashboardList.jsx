import React, { useEffect, useState } from "react";
import { dashboardService } from "../../service/DashboardService";

const formatCurrency = (value) => {
  return `$${Number(value || 0).toFixed(2)}`;
};

const DashboardList = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const fetchDashboard = async (start = startDate, end = endDate) => {
    try {
      setLoading(true);
      setError("");
      const res = await dashboardService.getDashboardData(start, end);
      if (res.status === "success") {
        setDashboardData(res.data);
      } else {
        setError(res.message || "Failed to load dashboard data");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong while loading dashboard.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleFilter = (e) => {
    e.preventDefault();
    fetchDashboard(startDate, endDate);
  };

  const handleReset = () => {
    setStartDate("");
    setEndDate("");
    fetchDashboard("", "");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[300px] text-gray-500">
        Loading dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
        {error}
      </div>
    );
  }

  if (!dashboardData) return null;

  const {
    filter = {},
    summary = {},
    sales_chart = [],
    top_selling_coffees = [],
    sales_by_category = [],
    sales_by_payment_method = [],
    orders_by_mode = [],
    low_stock_ingredients = [],
    recent_orders = [],
  } = dashboardData;

  const maxChartSales = Math.max(
    ...sales_chart.map((item) => Number(item.total_sales || 0)),
    1
  );

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header & Date Filter */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Coffee Shop Dashboard</h1>
          <p className="text-sm text-gray-500">
            Showing data from {filter.start_date} to {filter.end_date}
          </p>
        </div>

        <form onSubmit={handleFilter} className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-3 py-2 text-sm border rounded-lg bg-white"
          />
          <span className="text-gray-500 text-sm">to</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-3 py-2 text-sm border rounded-lg bg-white"
          />
          <button
            type="submit"
            className="px-4 py-2 text-sm font-medium text-white bg-amber-700 hover:bg-amber-800 rounded-lg"
          >
            Filter
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border hover:bg-gray-100 rounded-lg"
          >
            Reset
          </button>
        </form>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-xl shadow-sm border">
          <p className="text-sm text-gray-500">Today Sales</p>
          <h2 className="text-2xl font-bold text-amber-700 mt-1">
            {formatCurrency(summary.today_sales)}
          </h2>
          <p className="text-xs text-gray-400 mt-1">{summary.today_orders || 0} orders today</p>
        </div>

        <div className="p-4 bg-white rounded-xl shadow-sm border">
          <p className="text-sm text-gray-500">Total Sales</p>
          <h2 className="text-2xl font-bold text-gray-800 mt-1">
            {formatCurrency(summary.total_sales)}
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            {summary.total_orders || 0} orders / {summary.total_cups_sold || 0} cups
          </p>
        </div>

        <div className="p-4 bg-white rounded-xl shadow-sm border">
          <p className="text-sm text-gray-500">Expenses & Purchases</p>
          <h2 className="text-2xl font-bold text-red-600 mt-1">
            {formatCurrency(
              Number(summary.total_expenses || 0) + Number(summary.total_purchases || 0)
            )}
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Exp: {formatCurrency(summary.total_expenses)} | Pur: {formatCurrency(summary.total_purchases)}
          </p>
        </div>

        <div className="p-4 bg-white rounded-xl shadow-sm border">
          <p className="text-sm text-gray-500">Net Profit</p>
          <h2
            className={`text-2xl font-bold mt-1 ${
              Number(summary.net_profit) >= 0 ? "text-green-600" : "text-red-600"
            }`}
          >
            {formatCurrency(summary.net_profit)}
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Total Customers: {summary.total_customers || 0}
          </p>
        </div>
      </div>

      {/* Sales Chart & Top Selling Coffees */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Sales Chart */}
        <div className="lg:col-span-2 p-5 bg-white rounded-xl shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Daily Sales Trend</h3>
          {sales_chart.length === 0 ? (
            <p className="text-sm text-gray-400">No sales data in this range.</p>
          ) : (
            <div className="space-y-3">
              {sales_chart.map((item) => {
                const percent = (Number(item.total_sales) / maxChartSales) * 100;
                return (
                  <div key={item.date} className="space-y-1">
                    <div className="flex justify-between text-xs text-gray-600">
                      <span>{item.date}</span>
                      <span>
                        {formatCurrency(item.total_sales)} ({item.orders_count} orders)
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 h-3 rounded-full overflow-hidden">
                      <div
                        className="bg-amber-600 h-3 rounded-full transition-all"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Top Selling Coffees */}
        <div className="p-5 bg-white rounded-xl shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Top Selling Coffees</h3>
          {top_selling_coffees.length === 0 ? (
            <p className="text-sm text-gray-400">No coffee sales yet.</p>
          ) : (
            <div className="space-y-3">
              {top_selling_coffees.map((item, idx) => (
                <div
                  key={`${item.coffee_id}-${item.size}-${idx}`}
                  className="flex items-center justify-between border-b pb-2 last:border-b-0"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      {idx + 1}. {item.coffee_name} ({item.size})
                    </p>
                    <p className="text-xs text-gray-400">{item.total_qty} cups sold</p>
                  </div>
                  <span className="text-sm font-semibold text-amber-700">
                    {formatCurrency(item.total_revenue)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Category, Payment Method, Order Mode */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-5 bg-white rounded-xl shadow-sm border">
          <h3 className="text-base font-semibold text-gray-800 mb-3">Sales by Category</h3>
          <div className="space-y-2">
            {sales_by_category.length === 0 ? (
              <p className="text-sm text-gray-400">No data</p>
            ) : (
              sales_by_category.map((cat) => (
                <div key={cat.category_id} className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    {cat.category_name} ({cat.total_qty})
                  </span>
                  <span className="font-medium">{formatCurrency(cat.total_revenue)}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="p-5 bg-white rounded-xl shadow-sm border">
          <h3 className="text-base font-semibold text-gray-800 mb-3">Payment Methods</h3>
          <div className="space-y-2">
            {sales_by_payment_method.length === 0 ? (
              <p className="text-sm text-gray-400">No data</p>
            ) : (
              sales_by_payment_method.map((pay, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    {pay.payment_methord} ({pay.total_transactions})
                  </span>
                  <span className="font-medium">{formatCurrency(pay.total_amount)}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="p-5 bg-white rounded-xl shadow-sm border">
          <h3 className="text-base font-semibold text-gray-800 mb-3">Order Modes</h3>
          <div className="space-y-2">
            {orders_by_mode.length === 0 ? (
              <p className="text-sm text-gray-400">No data</p>
            ) : (
              orders_by_mode.map((mode) => (
                <div key={mode.id} className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    {mode.mode_name} ({mode.total_orders})
                  </span>
                  <span className="font-medium">{formatCurrency(mode.total_sales)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Low Stock Ingredients & Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Low Stock Alert */}
        <div className="p-5 bg-white rounded-xl shadow-sm border">
          <h3 className="text-lg font-semibold text-red-600 mb-4">Low Stock Ingredients</h3>
          {low_stock_ingredients.length === 0 ? (
            <p className="text-sm text-green-600">All ingredients are in good stock.</p>
          ) : (
            <div className="space-y-3">
              {low_stock_ingredients.map((ing) => (
                <div
                  key={ing.id}
                  className="flex items-center justify-between p-2 bg-red-50 rounded-lg"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-800">{ing.name}</p>
                    <p className="text-xs text-gray-500">
                      Min: {ing.min_stock ?? 0} {ing.unite}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-red-600">
                      {ing.qty_stock} {ing.unite}
                    </p>
                    <span className="text-xs text-red-500">{ing.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Orders Table */}
        <div className="lg:col-span-2 p-5 bg-white rounded-xl shadow-sm border overflow-x-auto">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Orders</h3>
          {recent_orders.length === 0 ? (
            <p className="text-sm text-gray-400">No recent orders.</p>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-gray-500 uppercase bg-gray-50">
                <tr>
                  <th className="py-2 px-3">Order #</th>
                  <th className="py-2 px-3">Customer</th>
                  <th className="py-2 px-3">Mode</th>
                  <th className="py-2 px-3">Payment</th>
                  <th className="py-2 px-3">Date</th>
                  <th className="py-2 px-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {recent_orders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="py-2 px-3 font-medium text-gray-800">
                      {order.order_number}
                    </td>
                    <td className="py-2 px-3 text-gray-600">
                      {order.customer?.name || "Walk-in"}
                    </td>
                    <td className="py-2 px-3 text-gray-600">
                      {order.order_mode?.name || order.orderMode?.name || "-"}
                    </td>
                    <td className="py-2 px-3">
                      <span className="px-2 py-0.5 text-xs rounded-full bg-green-100 text-green-700">
                        {order.payment?.payment_methord || "-"}{" "}
                        {order.payment?.payment_status ? `(${order.payment.payment_status})` : ""}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-gray-500">{order.order_at}</td>
                    <td className="py-2 px-3 text-right font-semibold text-gray-800">
                      {formatCurrency(order.total_amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardList;