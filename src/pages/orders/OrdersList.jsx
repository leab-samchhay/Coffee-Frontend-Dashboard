import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Order } from '../../service/Order';
import { IoMdAddCircleOutline } from "react-icons/io";
import { MdClear } from "react-icons/md";
import { IoSearchOutline } from "react-icons/io5";
import { FiEdit3, FiEye } from 'react-icons/fi';
import { RiDeleteBinLine, RiCloseLine } from 'react-icons/ri';

const PER_PAGE_OPTIONS = [5, 10, 20, 50];

const OrdersList = () => {
    // --- State Management ---
    const [orderData, setOrderData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [perPage, setPerPage] = useState(10);
    const [pagination, setPagination] = useState({
        currentPage: 1,
        lastPage: 1,
        from: 0,
        to: 0,
        total: 0
    });

    // Modal state
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [showModal, setShowModal] = useState(false);

    const navigate = useNavigate();

    // --- API Calls ---
    const fetchOrders = async (page = 1, limit = perPage, searchVal = searchTerm) => {
        try {
            setLoading(true);
            const res = await Order.getAll(page, limit, searchVal);
            if (res && res.data) {
                setOrderData(res.data);
                setPagination({
                    currentPage: res.current_page || 1,
                    lastPage: res.last_page || 1,
                    from: res.from || 0,
                    to: res.to || 0,
                    total: res.total || 0
                });
            } else if (Array.isArray(res)) {
                setOrderData(res);
            }
        } catch (error) {
            console.error("Error fetching orders:", error);
        } finally {
            setLoading(false);
        }
    };

    // --- Event Handlers ---
    const handleDelete = async (id) => {
        const isConfirmed = window.confirm("Do you want to delete this order?");
        if (!isConfirmed) return;

        try {
            setLoading(true);
            await Order.deletes(id);
            const targetPage = orderData.length === 1 && pagination.currentPage > 1
                ? pagination.currentPage - 1
                : pagination.currentPage;
            fetchOrders(targetPage, perPage, searchTerm);
        } catch (error) {
            console.error("Error deleting order:", error);
            setLoading(false);
        }
    };

    const handleClearSearch = () => {
        setSearchTerm('');
    };

    const handlePerPageChange = (e) => {
        setPerPage(Number(e.target.value));
    };

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= pagination.lastPage) {
            fetchOrders(newPage, perPage, searchTerm);
        }
    };

    const handleViewDetail = (order) => {
        setSelectedOrder(order);
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setSelectedOrder(null);
    };

    // --- Helpers ---
    const safeRender = (value) => {
        if (value === null || value === undefined) return "N/A";
        if (typeof value === 'object') return value.name || value.id || JSON.stringify(value);
        return value;
    };

    const formatCurrency = (amount) => {
        if (amount === null || amount === undefined) return "N/A";
        return Number(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return "N/A";
        try {
            return new Date(dateStr).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch {
            return dateStr;
        }
    };

    const getStatusBadge = (status) => {
        const rawStatus = (typeof status === 'object' && status !== null) ? status.id ?? status.name ?? '' : status;
        const statusNum = Number(rawStatus);
        const statusMap = {
            0: { label: 'Pending', className: 'bg-amber-50 text-amber-600 border border-amber-200' },
            1: { label: 'Completed', className: 'bg-emerald-50 text-emerald-600 border border-emerald-200' },
            2: { label: 'Cancelled', className: 'bg-rose-50 text-rose-600 border border-rose-200' },
        };
        const info = statusMap[statusNum] || { label: 'Unknown', className: 'bg-gray-50 text-gray-600 border border-gray-200' };
        return (
            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${info.className}`}>
                {info.label}
            </span>
        );
    };

    // --- Effects ---
    useEffect(() => {
        const delayTimer = setTimeout(() => {
            fetchOrders(1, perPage, searchTerm);
        }, 400);

        return () => clearTimeout(delayTimer);
    }, [searchTerm, perPage]);

    return (
        <div className="">
            <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">

                {/* 1. Header & Filters Section */}
                <div className="bg-white px-5 py-4 flex flex-col sm:flex-row justify-between items-center gap-4 border-b border-gray-200">
                    <h1 className="text-gray-800 font-semibold text-xl">
                        Order Management
                    </h1>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto justify-end">
                        {/* Search Input */}
                        <div className="relative flex items-center w-full sm:w-64">
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search order number..."
                                className="w-full border border-gray-300 bg-white text-gray-800 text-sm px-4 py-2 pr-10 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600 transition-all placeholder:text-gray-400 h-[38px]"
                            />
                            <div className="absolute right-3 flex items-center text-gray-400">
                                {searchTerm ? (
                                    <button
                                        type="button"
                                        onClick={handleClearSearch}
                                        title="Clear search"
                                        className="hover:text-gray-600 cursor-pointer transition-colors"
                                    >
                                        <MdClear size={18} />
                                    </button>
                                ) : (
                                    <IoSearchOutline size={18} />
                                )}
                            </div>
                        </div>

                        {/* Controls Row */}
                        <div className="flex items-center gap-3 w-full sm:w-auto">
                            {/* Per Page Select */}
                            <div className="relative flex-1 sm:flex-initial">
                                <select
                                    id="per-page"
                                    name="per-page"
                                    value={perPage}
                                    onChange={handlePerPageChange}
                                    className="w-full sm:w-auto border border-gray-300 bg-white text-gray-800 text-sm px-3 py-2 rounded-md cursor-pointer shadow-sm focus:outline-none focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600 transition-all text-center sm:text-left h-[38px]"
                                >
                                    {PER_PAGE_OPTIONS.map((option) => (
                                        <option key={option} value={option}>
                                            {option} per page
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Add New Button */}
                            <button
                                type="button"
                                onClick={() => navigate('/order/create')}
                                className="flex-1 sm:flex-initial flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-800 active:scale-95 text-white text-sm font-medium px-4 py-2 rounded-md shadow-sm transition-all duration-200 cursor-pointer h-[38px] whitespace-nowrap"
                            >
                                <span className="text-lg leading-none">
                                    <IoMdAddCircleOutline />
                                </span>
                                <span>Add New</span>
                            </button>
                        </div>
                    </div>
                </div>

                {/* 2. Table Content Section */}
                <div className="relative min-h-[300px]">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-3">
                            <div className="w-8 h-8 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></div>
                            <p className="text-sm font-medium text-gray-500 animate-pulse">
                                Loading Data...
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-200 text-xs font-semibold uppercase tracking-wider text-gray-500">
                                        <th className="py-3 px-6 w-16">No</th>
                                        <th className="py-3 px-6">Order Number</th>
                                        <th className="py-3 px-6 text-right">Discount</th>
                                        <th className="py-3 px-6 text-right">Total Amount</th>
                                        <th className="py-3 px-6">Status</th>
                                        <th className="py-3 px-6 text-end">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                                    {orderData.length > 0 ? (
                                        orderData.map((order, index) => (
                                            <tr
                                                key={order.id}
                                                className="hover:bg-gray-50/80 transition-colors duration-150"
                                            >
                                                <td className="py-3 px-6 font-medium text-gray-900">
                                                    {(pagination.from || 1) + index}
                                                </td>
                                                <td className="py-3 px-6 font-medium text-gray-900">
                                                    {safeRender(order.order_number)}
                                                </td>
                                                <td className="py-3 px-6 text-right text-gray-600">
                                                    {formatCurrency(order.discount)}
                                                </td>
                                                <td className="py-3 px-6 text-right font-semibold text-gray-900">
                                                    {formatCurrency(order.total_amount)}
                                                </td>
                                                <td className="py-3 px-6">
                                                    {getStatusBadge(order.status)}
                                                </td>
                                                <td className="py-3 px-6 text-end space-x-2">
                                                    <button
                                                        type="button"
                                                        title="View Detail"
                                                        onClick={() => handleViewDetail(order)}
                                                        className="inline-flex items-center justify-center p-2 rounded-lg text-blue-600 bg-blue-50 hover:bg-blue-100 active:scale-95 transition-all cursor-pointer shadow-sm"
                                                    >
                                                        <FiEye className="text-base" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        title="Edit Order"
                                                        onClick={() => navigate(`/order/edit/${order.id}`)}
                                                        className="inline-flex items-center justify-center p-2 rounded-lg text-emerald-700 bg-emerald-50 hover:bg-emerald-100 active:scale-95 transition-all cursor-pointer shadow-sm"
                                                    >
                                                        <FiEdit3 className="text-base" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        title="Delete Order"
                                                        onClick={() => handleDelete(order.id)}
                                                        className="inline-flex items-center justify-center p-2 rounded-lg text-rose-600 bg-rose-50 hover:bg-rose-100 active:scale-95 transition-all cursor-pointer shadow-sm"
                                                    >
                                                        <RiDeleteBinLine className="text-base" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="6" className="py-12 text-center text-gray-400">
                                                No orders found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* 3. Pagination Footer Section */}
                <div className="flex flex-col sm:flex-row justify-between items-center py-3 px-6 gap-3 border-t border-gray-200 bg-gray-50/50">
                    <div className="text-sm text-gray-600">
                        Showing <span className="font-medium text-gray-900">{pagination.from || 0}</span> to{' '}
                        <span className="font-medium text-gray-900">{pagination.to || 0}</span> of{' '}
                        <span className="font-medium text-gray-900">{pagination.total || 0}</span> results
                    </div>

                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            disabled={pagination.currentPage <= 1 || loading}
                            onClick={() => handlePageChange(pagination.currentPage - 1)}
                            className="px-3 py-1.5 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                        >
                            Previous
                        </button>

                        <span className="text-sm text-gray-700 px-2 font-medium">
                            Page {pagination.currentPage} of {pagination.lastPage || 1}
                        </span>

                        <button
                            type="button"
                            disabled={pagination.currentPage >= pagination.lastPage || loading}
                            onClick={() => handlePageChange(pagination.currentPage + 1)}
                            className="px-3 py-1.5 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors cursor-pointer"
                        >
                            Next
                        </button>
                    </div>
                </div>

            </div>

            {/* ========== View Detail Modal ========== */}
            {showModal && selectedOrder && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4"
                    onClick={handleCloseModal}
                >
                    {/* Backdrop */}
                    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>

                    {/* Modal Content */}
                    <div
                        className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-[fadeInUp_0.2s_ease-out]"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-emerald-600 to-emerald-700 rounded-t-xl">
                            <h2 className="text-lg font-semibold text-white">
                                Order Detail
                            </h2>
                            <button
                                type="button"
                                onClick={handleCloseModal}
                                className="text-white/80 hover:text-white hover:bg-white/20 rounded-lg p-1 transition-all cursor-pointer"
                            >
                                <RiCloseLine size={22} />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="px-6 py-5 space-y-4">
                            {/* Order Number highlight */}
                            <div className="text-center pb-3 border-b border-gray-100">
                                <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Order Number</p>
                                <p className="text-xl font-bold text-gray-900">{safeRender(selectedOrder.order_number)}</p>
                            </div>

                            {/* Detail Grid */}
                            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                                <div>
                                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-0.5">Customer</p>
                                    <p className="text-sm font-medium text-gray-800">{safeRender(selectedOrder.customer_id)}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-0.5">User ID</p>
                                    <p className="text-sm font-medium text-gray-800">{safeRender(selectedOrder.user_id)}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-0.5">Order Mode</p>
                                    <p className="text-sm font-medium text-gray-800">{safeRender(selectedOrder.order_mode)}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-0.5">Exchange</p>
                                    <p className="text-sm font-medium text-gray-800">{safeRender(selectedOrder.exchange)}</p>
                                </div>
                            </div>

                            {/* Financial Section */}
                            <div className="mt-2 p-4 bg-gray-50 rounded-lg border border-gray-100">
                                <div className="space-y-2.5">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">Sub Total</span>
                                        <span className="text-gray-800 font-medium">{formatCurrency(selectedOrder.sub_total)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">Discount</span>
                                        <span className="text-rose-500 font-medium">- {formatCurrency(selectedOrder.discount)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">Tax</span>
                                        <span className="text-gray-800 font-medium">+ {formatCurrency(selectedOrder.tax)}</span>
                                    </div>
                                    <div className="border-t border-gray-200 pt-2.5 flex justify-between">
                                        <span className="text-sm font-semibold text-gray-700">Total Amount</span>
                                        <span className="text-lg font-bold text-emerald-700">{formatCurrency(selectedOrder.total_amount)}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Date & Status */}
                            <div className="grid grid-cols-2 gap-x-6 gap-y-4 pt-1">
                                <div>
                                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-0.5">Order Date</p>
                                    <p className="text-sm font-medium text-gray-800">{formatDate(selectedOrder.order_at)}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-0.5">Status</p>
                                    <div className="mt-0.5">{getStatusBadge(selectedOrder.status)}</div>
                                </div>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50/50 rounded-b-xl">
                            <button
                                type="button"
                                onClick={handleCloseModal}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors cursor-pointer"
                            >
                                Close
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    handleCloseModal();
                                    navigate(`/order/edit/${selectedOrder.id}`);
                                }}
                                className="px-4 py-2 text-sm font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-md transition-colors cursor-pointer flex items-center gap-2"
                            >
                                <FiEdit3 className="text-sm" />
                                Edit Order
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OrdersList;
