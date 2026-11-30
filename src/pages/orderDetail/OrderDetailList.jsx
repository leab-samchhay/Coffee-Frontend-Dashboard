import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { OrderDetailService } from '../../service/OrderDetail';
import { IoMdAddCircleOutline } from "react-icons/io";
import { MdClear } from "react-icons/md";
import { IoSearchOutline } from "react-icons/io5";
import { FiEdit3, FiEye } from 'react-icons/fi';
import { RiDeleteBinLine, RiCloseLine } from 'react-icons/ri';

const PER_PAGE_OPTIONS = [5, 10, 20, 50];

const OrderDetailList = () => {
    // --- State Management ---
    const [detailData, setDetailData] = useState([]);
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
    const [selectedDetail, setSelectedDetail] = useState(null);
    const [showModal, setShowModal] = useState(false);

    const navigate = useNavigate();

    // --- API Calls ---
    const fetchOrderDetails = async (page = 1, limit = perPage, searchVal = searchTerm) => {
        try {
            setLoading(true);
            const res = await OrderDetailService.getAll(page, limit, searchVal);
            if (res && res.data) {
                setDetailData(res.data);
                setPagination({
                    currentPage: res.current_page || 1,
                    lastPage: res.last_page || 1,
                    from: res.from || 0,
                    to: res.to || 0,
                    total: res.total || 0
                });
            } else if (Array.isArray(res)) {
                setDetailData(res);
            }
        } catch (error) {
            console.error("Error fetching order details:", error);
        } finally {
            setLoading(false);
        }
    };

    // --- Event Handlers ---
    const handleDelete = async (id) => {
        const isConfirmed = window.confirm("Do you want to delete this order detail?");
        if (!isConfirmed) return;

        try {
            setLoading(true);
            await OrderDetailService.deletes(id);
            const targetPage = detailData.length === 1 && pagination.currentPage > 1
                ? pagination.currentPage - 1
                : pagination.currentPage;
            fetchOrderDetails(targetPage, perPage, searchTerm);
        } catch (error) {
            console.error("Error deleting order detail:", error);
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
            fetchOrderDetails(newPage, perPage, searchTerm);
        }
    };

    const handleViewDetail = (detail) => {
        setSelectedDetail(detail);
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setSelectedDetail(null);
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

    const getStatusBadge = (status) => {
        const rawStatus = (typeof status === 'object' && status !== null) ? status.id ?? status.name ?? '' : status;
        const statusNum = Number(rawStatus);
        const statusMap = {
            0: { label: 'Pending', className: 'bg-amber-50 text-amber-600 border border-amber-200' },
            1: { label: 'Active', className: 'bg-emerald-50 text-emerald-600 border border-emerald-200' },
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
            fetchOrderDetails(1, perPage, searchTerm);
        }, 400);

        return () => clearTimeout(delayTimer);
    }, [searchTerm, perPage]);

    return (
        <div className="">
            <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">

                {/* 1. Header & Filters Section */}
                <div className="bg-white px-5 py-4 flex flex-col sm:flex-row justify-between items-center gap-4 border-b border-gray-200">
                    <h1 className="text-gray-800 font-semibold text-xl">
                        Order Detail Management
                    </h1>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto justify-end">
                        {/* Search Input */}
                        <div className="relative flex items-center w-full sm:w-64">
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search order detail..."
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
                                onClick={() => navigate('/order-detail/create')}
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
                                        <th className="py-3 px-6">Order</th>
                                        <th className="py-3 px-6">Coffee Variant</th>
                                        <th className="py-3 px-6 text-right">Quantity</th>
                                        <th className="py-3 px-6 text-right">Sub Total</th>
                                        <th className="py-3 px-6">Status</th>
                                        <th className="py-3 px-6 text-end">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 text-sm text-gray-700">
                                    {detailData.length > 0 ? (
                                        detailData.map((detail, index) => (
                                            <tr
                                                key={detail.id}
                                                className="hover:bg-gray-50/80 transition-colors duration-150"
                                            >
                                                <td className="py-3 px-6 font-medium text-gray-900">
                                                    {(pagination.from || 1) + index}
                                                </td>
                                                <td className="py-3 px-6 font-medium text-gray-900">
                                                    {safeRender(detail.order_id)}
                                                </td>
                                                <td className="py-3 px-6 text-gray-600">
                                                    {safeRender(detail.coffee_variant_id)}
                                                </td>
                                                <td className="py-3 px-6 text-right text-gray-600">
                                                    {detail.quantity ?? "N/A"}
                                                </td>
                                                <td className="py-3 px-6 text-right font-semibold text-gray-900">
                                                    {formatCurrency(detail.sub_total)}
                                                </td>
                                                <td className="py-3 px-6">
                                                    {getStatusBadge(detail.status)}
                                                </td>
                                                <td className="py-3 px-6 text-end space-x-2">
                                                    <button
                                                        type="button"
                                                        title="View Detail"
                                                        onClick={() => handleViewDetail(detail)}
                                                        className="inline-flex items-center justify-center p-2 rounded-lg text-blue-600 bg-blue-50 hover:bg-blue-100 active:scale-95 transition-all cursor-pointer shadow-sm"
                                                    >
                                                        <FiEye className="text-base" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        title="Edit"
                                                        onClick={() => navigate(`/order-detail/edit/${detail.id}`)}
                                                        className="inline-flex items-center justify-center p-2 rounded-lg text-emerald-700 bg-emerald-50 hover:bg-emerald-100 active:scale-95 transition-all cursor-pointer shadow-sm"
                                                    >
                                                        <FiEdit3 className="text-base" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        title="Delete"
                                                        onClick={() => handleDelete(detail.id)}
                                                        className="inline-flex items-center justify-center p-2 rounded-lg text-rose-600 bg-rose-50 hover:bg-rose-100 active:scale-95 transition-all cursor-pointer shadow-sm"
                                                    >
                                                        <RiDeleteBinLine className="text-base" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="7" className="py-12 text-center text-gray-400">
                                                No order details found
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
            {showModal && selectedDetail && (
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
                                Order Detail Info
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
                            {/* Detail Grid */}
                            <div className="grid grid-cols-2 gap-x-6 gap-y-4">
                                <div>
                                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-0.5">Order</p>
                                    <p className="text-sm font-medium text-gray-800">{safeRender(selectedDetail.order_id)}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-0.5">Coffee Variant</p>
                                    <p className="text-sm font-medium text-gray-800">{safeRender(selectedDetail.coffee_variant_id)}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-0.5">Sugar Percent</p>
                                    <p className="text-sm font-medium text-gray-800">{selectedDetail.sugar_percent !== null && selectedDetail.sugar_percent !== undefined ? `${selectedDetail.sugar_percent}%` : "N/A"}</p>
                                </div>
                                <div>
                                    <p className="text-xs text-gray-400 uppercase tracking-wider mb-0.5">Quantity</p>
                                    <p className="text-sm font-medium text-gray-800">{selectedDetail.quantity ?? "N/A"}</p>
                                </div>
                            </div>

                            {/* Financial Section */}
                            <div className="mt-2 p-4 bg-gray-50 rounded-lg border border-gray-100">
                                <div className="space-y-2.5">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">Unit Price</span>
                                        <span className="text-gray-800 font-medium">{formatCurrency(selectedDetail.unit_price)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500">Quantity</span>
                                        <span className="text-gray-800 font-medium">× {selectedDetail.quantity ?? 0}</span>
                                    </div>
                                    <div className="border-t border-gray-200 pt-2.5 flex justify-between">
                                        <span className="text-sm font-semibold text-gray-700">Sub Total</span>
                                        <span className="text-lg font-bold text-emerald-700">{formatCurrency(selectedDetail.sub_total)}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Status */}
                            <div>
                                <p className="text-xs text-gray-400 uppercase tracking-wider mb-1">Status</p>
                                <div>{getStatusBadge(selectedDetail.status)}</div>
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
                                    navigate(`/order-detail/edit/${selectedDetail.id}`);
                                }}
                                className="px-4 py-2 text-sm font-medium text-white bg-emerald-700 hover:bg-emerald-800 rounded-md transition-colors cursor-pointer flex items-center gap-2"
                            >
                                <FiEdit3 className="text-sm" />
                                Edit Detail
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default OrderDetailList;
