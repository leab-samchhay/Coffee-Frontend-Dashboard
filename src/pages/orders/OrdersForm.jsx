import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Order } from "../../service/Order";
import { CustomerService } from "../../service/CustomerService";
import { OrderModeService } from "../../service/OrderModeService";
import { ExchangeService } from "../../service/ExchangeService";
import { TiArrowBackOutline } from "react-icons/ti";
import { MdOutlineSaveAlt } from "react-icons/md";
import { FaRegEdit } from "react-icons/fa";

const initialFormState = {
    customer_id: "",
    user_id: "",
    order_mode: "",
    exchange: "",
    order_number: "",
    sub_total: "",
    discount: "0",
    tax: "0",
    total_amount: "",
    order_at: "",
    status: "0"
};

const OrdersForm = () => {
    const [loading, setLoading] = useState(false);
    const { id } = useParams();
    const navigate = useNavigate();
    const IsEditMode = Boolean(id);

    const [form, setForm] = useState(initialFormState);

    // Dropdown data
    const [customers, setCustomers] = useState([]);
    const [orderModes, setOrderModes] = useState([]);
    const [exchanges, setExchanges] = useState([]);

    const handleInput = (e) => {
        const { name, value } = e.target;
        setForm((prev) => {
            const updated = { ...prev, [name]: value };

            // Auto-calculate total_amount when sub_total, discount, or tax changes
            if (name === 'sub_total' || name === 'discount' || name === 'tax') {
                const subTotal = parseFloat(updated.sub_total) || 0;
                const discount = parseFloat(updated.discount) || 0;
                const tax = parseFloat(updated.tax) || 0;
                updated.total_amount = (subTotal - discount + tax).toFixed(2);
            }

            return updated;
        });
    };

    const handleClear = () => {
        setForm(initialFormState);
    };

    // Fetch dropdown data
    const fetchDropdownData = async () => {
        try {
            const [customerRes, orderModeRes, exchangeRes] = await Promise.all([
                CustomerService.getAll(1, 100),
                OrderModeService.getAll(1, 100),
                ExchangeService.getAll(1, 100)
            ]);

            if (customerRes?.data) setCustomers(customerRes.data);
            else if (Array.isArray(customerRes)) setCustomers(customerRes);

            if (orderModeRes?.data) setOrderModes(orderModeRes.data);
            else if (Array.isArray(orderModeRes)) setOrderModes(orderModeRes);

            if (exchangeRes?.data) setExchanges(exchangeRes.data);
            else if (Array.isArray(exchangeRes)) setExchanges(exchangeRes);
        } catch (error) {
            console.error("Error fetching dropdown data:", error);
        }
    };

    const fetchById = async () => {
        try {
            setLoading(true);
            const data = await Order.getById(id);
            if (data) {
                setForm({
                    customer_id: data.customer_id !== undefined && data.customer_id !== null ? String(data.customer_id) : "",
                    user_id: data.user_id !== undefined && data.user_id !== null ? String(data.user_id) : "",
                    order_mode: data.order_mode !== undefined && data.order_mode !== null ? String(data.order_mode) : "",
                    exchange: data.exchange !== undefined && data.exchange !== null ? String(data.exchange) : "",
                    order_number: data.order_number || "",
                    sub_total: data.sub_total !== undefined && data.sub_total !== null ? String(data.sub_total) : "",
                    discount: data.discount !== undefined && data.discount !== null ? String(data.discount) : "0",
                    tax: data.tax !== undefined && data.tax !== null ? String(data.tax) : "0",
                    total_amount: data.total_amount !== undefined && data.total_amount !== null ? String(data.total_amount) : "",
                    order_at: data.order_at ? data.order_at.slice(0, 16) : "",
                    status: data.status !== undefined && data.status !== null ? String(data.status) : "0"
                });
            }
        } catch (error) {
            console.error("Error fetching order by ID:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDropdownData();
        if (IsEditMode) {
            fetchById();
        }
    }, [id, IsEditMode]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!form.order_number.trim()) {
            alert("Please enter order number");
            return;
        }
        if (!form.customer_id) {
            alert("Please select a customer");
            return;
        }

        const payload = {
            customer_id: Number(form.customer_id) || null,
            user_id: Number(form.user_id) || null,
            order_mode: Number(form.order_mode) || null,
            exchange: Number(form.exchange) || null,
            order_number: form.order_number.trim(),
            sub_total: parseFloat(form.sub_total) || 0,
            discount: parseFloat(form.discount) || 0,
            tax: parseFloat(form.tax) || 0,
            total_amount: parseFloat(form.total_amount) || 0,
            order_at: form.order_at || null,
            status: Number(form.status)
        };

        try {
            setLoading(true);
            if (IsEditMode) {
                await Order.update(id, payload);
            } else {
                await Order.create(payload);
                handleClear();
            }
            navigate('/order');
        } catch (error) {
            console.error("Error saving order:", error);
            const errorMsg = error.response?.data?.message || "Failed to save order.";
            alert(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm px-5 py-4">
            <div className="flex justify-between items-center mb-4">
                <div className="text-black/70 font-medium text-xl">
                    {IsEditMode ? "Edit Order" : "Create Order"}
                </div>
                <div 
                    onClick={() => navigate("/order")}
                    className="cursor-pointer bg-green-700 px-4 py-1 flex gap-2 items-center rounded-sm text-white font-medium hover:scale-110 duration-400"
                >
                    <span className="text-lg"><TiArrowBackOutline /></span>
                    <span>Back</span>
                </div>
            </div>

            <div>
                <form onSubmit={handleSubmit} className="space-y-3">
                    {/* Order Number */}
                    <div>
                        <label htmlFor="order_number" className="text-sm font-semibold text-gray-700 block mb-1">
                            Order Number <span className="text-rose-500">*</span>
                        </label>
                        <input 
                            type="text"
                            name="order_number"
                            id="order_number"
                            value={form.order_number}
                            onChange={handleInput}
                            placeholder="Enter order number..."
                            required
                            className="w-full px-3.5 py-2.5 text-sm text-gray-800 bg-white border border-gray-300 rounded-sm shadow-xs outline-none transition-all duration-200 focus:border-green-500 focus:ring-2 focus:ring-blue-100 hover:border-gray-400 placeholder:text-gray-400" 
                        />
                    </div>

                    {/* Customer & User ID (Grid) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                            <label htmlFor="customer_id" className="text-sm font-semibold text-gray-700 block mb-1">
                                Customer <span className="text-rose-500">*</span>
                            </label>
                            <select 
                                name="customer_id"
                                id="customer_id"
                                value={form.customer_id}
                                onChange={handleInput}
                                required
                                className="w-full px-3.5 py-2.5 text-sm text-gray-800 bg-white border border-gray-300 rounded-sm shadow-xs outline-none transition-all duration-200 focus:border-green-500 focus:ring-2 focus:ring-blue-100 hover:border-gray-400 cursor-pointer"
                            >
                                <option value="">-- Select Customer --</option>
                                {customers.map((customer) => (
                                    <option key={customer.id} value={customer.id}>
                                        {customer.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="user_id" className="text-sm font-semibold text-gray-700 block mb-1">
                                User ID
                            </label>
                            <input 
                                type="number"
                                name="user_id"
                                id="user_id"
                                value={form.user_id}
                                onChange={handleInput}
                                placeholder="Enter user ID..."
                                className="w-full px-3.5 py-2.5 text-sm text-gray-800 bg-white border border-gray-300 rounded-sm shadow-xs outline-none transition-all duration-200 focus:border-green-500 focus:ring-2 focus:ring-blue-100 hover:border-gray-400 placeholder:text-gray-400" 
                            />
                        </div>
                    </div>

                    {/* Order Mode & Exchange (Grid) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                            <label htmlFor="order_mode" className="text-sm font-semibold text-gray-700 block mb-1">
                                Order Mode
                            </label>
                            <select 
                                name="order_mode"
                                id="order_mode"
                                value={form.order_mode}
                                onChange={handleInput}
                                className="w-full px-3.5 py-2.5 text-sm text-gray-800 bg-white border border-gray-300 rounded-sm shadow-xs outline-none transition-all duration-200 focus:border-green-500 focus:ring-2 focus:ring-blue-100 hover:border-gray-400 cursor-pointer"
                            >
                                <option value="">-- Select Order Mode --</option>
                                {orderModes.map((mode) => (
                                    <option key={mode.id} value={mode.id}>
                                        {mode.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="exchange" className="text-sm font-semibold text-gray-700 block mb-1">
                                Exchange
                            </label>
                            <select 
                                name="exchange"
                                id="exchange"
                                value={form.exchange}
                                onChange={handleInput}
                                className="w-full px-3.5 py-2.5 text-sm text-gray-800 bg-white border border-gray-300 rounded-sm shadow-xs outline-none transition-all duration-200 focus:border-green-500 focus:ring-2 focus:ring-blue-100 hover:border-gray-400 cursor-pointer"
                            >
                                <option value="">-- Select Exchange --</option>
                                {exchanges.map((ex) => (
                                    <option key={ex.id} value={ex.id}>
                                        {ex.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Sub Total, Discount, Tax (Grid) */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div>
                            <label htmlFor="sub_total" className="text-sm font-semibold text-gray-700 block mb-1">
                                Sub Total
                            </label>
                            <input 
                                type="number"
                                step="0.01"
                                name="sub_total"
                                id="sub_total"
                                value={form.sub_total}
                                onChange={handleInput}
                                placeholder="0.00"
                                className="w-full px-3.5 py-2.5 text-sm text-gray-800 bg-white border border-gray-300 rounded-sm shadow-xs outline-none transition-all duration-200 focus:border-green-500 focus:ring-2 focus:ring-blue-100 hover:border-gray-400 placeholder:text-gray-400" 
                            />
                        </div>

                        <div>
                            <label htmlFor="discount" className="text-sm font-semibold text-gray-700 block mb-1">
                                Discount
                            </label>
                            <input 
                                type="number"
                                step="0.01"
                                name="discount"
                                id="discount"
                                value={form.discount}
                                onChange={handleInput}
                                placeholder="0.00"
                                className="w-full px-3.5 py-2.5 text-sm text-gray-800 bg-white border border-gray-300 rounded-sm shadow-xs outline-none transition-all duration-200 focus:border-green-500 focus:ring-2 focus:ring-blue-100 hover:border-gray-400 placeholder:text-gray-400" 
                            />
                        </div>

                        <div>
                            <label htmlFor="tax" className="text-sm font-semibold text-gray-700 block mb-1">
                                Tax
                            </label>
                            <input 
                                type="number"
                                step="0.01"
                                name="tax"
                                id="tax"
                                value={form.tax}
                                onChange={handleInput}
                                placeholder="0.00"
                                className="w-full px-3.5 py-2.5 text-sm text-gray-800 bg-white border border-gray-300 rounded-sm shadow-xs outline-none transition-all duration-200 focus:border-green-500 focus:ring-2 focus:ring-blue-100 hover:border-gray-400 placeholder:text-gray-400" 
                            />
                        </div>
                    </div>

                    {/* Total Amount (Read-only, auto-calculated) */}
                    <div>
                        <label htmlFor="total_amount" className="text-sm font-semibold text-gray-700 block mb-1">
                            Total Amount
                        </label>
                        <input 
                            type="number"
                            step="0.01"
                            name="total_amount"
                            id="total_amount"
                            value={form.total_amount}
                            readOnly
                            placeholder="0.00"
                            className="w-full px-3.5 py-2.5 text-sm text-gray-800 bg-gray-100 border border-gray-300 rounded-sm shadow-xs outline-none cursor-not-allowed font-semibold" 
                        />
                    </div>

                    {/* Order Date & Status (Grid) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                            <label htmlFor="order_at" className="text-sm font-semibold text-gray-700 block mb-1">
                                Order Date
                            </label>
                            <input 
                                type="datetime-local"
                                name="order_at"
                                id="order_at"
                                value={form.order_at}
                                onChange={handleInput}
                                className="w-full px-3.5 py-2.5 text-sm text-gray-800 bg-white border border-gray-300 rounded-sm shadow-xs outline-none transition-all duration-200 focus:border-green-500 focus:ring-2 focus:ring-blue-100 hover:border-gray-400 cursor-pointer" 
                            />
                        </div>

                        <div>
                            <label htmlFor="status" className="text-sm font-semibold text-gray-700 block mb-1">
                                Status
                            </label>
                            <select 
                                name="status"
                                id="status"
                                value={form.status}
                                onChange={handleInput}
                                className="w-full px-3.5 py-2.5 text-sm text-gray-800 bg-white border border-gray-300 rounded-sm shadow-xs outline-none transition-all duration-200 focus:border-green-500 focus:ring-2 focus:ring-blue-100 hover:border-gray-400 cursor-pointer"
                            >
                                <option value="0">Pending</option>
                                <option value="1">Completed</option>
                                <option value="2">Cancelled</option>
                            </select>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="pt-2">
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="flex items-center justify-center min-w-[120px] px-5 py-2.5 bg-green-700 hover:bg-green-800 active:bg-blue-800 text-white font-medium text-sm rounded-sm shadow-sm transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                        >
                            {loading ? (
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    <span>Loading...</span>
                                </div>
                            ) : IsEditMode ? (
                                <div className="flex items-center gap-2">
                                    <span>Update</span>
                                    <FaRegEdit className="text-base" />
                                </div>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <span>Save</span>
                                    <MdOutlineSaveAlt className="text-base" />
                                </div>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default OrdersForm;
