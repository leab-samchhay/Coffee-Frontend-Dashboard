import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { OrderDetailService } from "../../service/OrderDetail";
import { Order } from "../../service/Order";
import { CoffeeVariantsService } from "../../service/CoffeeVariantsService";
import { TiArrowBackOutline } from "react-icons/ti";
import { MdOutlineSaveAlt } from "react-icons/md";
import { FaRegEdit } from "react-icons/fa";

const initialFormState = {
    order_id: "",
    coffee_variant_id: "",
    sugar_percent: "0",
    quantity: "1",
    unit_price: "",
    sub_total: "",
    status: "1"
};

const OrderDetailForm = () => {
    const [loading, setLoading] = useState(false);
    const { id } = useParams();
    const navigate = useNavigate();
    const IsEditMode = Boolean(id);

    const [form, setForm] = useState(initialFormState);

    // Dropdown data
    const [orders, setOrders] = useState([]);
    const [coffeeVariants, setCoffeeVariants] = useState([]);

    const handleInput = (e) => {
        const { name, value } = e.target;
        setForm((prev) => {
            const updated = { ...prev, [name]: value };

            // Auto-calculate sub_total when quantity or unit_price changes
            if (name === 'quantity' || name === 'unit_price') {
                const quantity = parseFloat(updated.quantity) || 0;
                const unitPrice = parseFloat(updated.unit_price) || 0;
                updated.sub_total = (quantity * unitPrice).toFixed(2);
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
            const [orderRes, variantRes] = await Promise.all([
                Order.getAll(1, 100),
                CoffeeVariantsService.getAll(1, 100)
            ]);

            if (orderRes?.data) setOrders(orderRes.data);
            else if (Array.isArray(orderRes)) setOrders(orderRes);

            if (variantRes?.data) setCoffeeVariants(variantRes.data);
            else if (Array.isArray(variantRes)) setCoffeeVariants(variantRes);
        } catch (error) {
            console.error("Error fetching dropdown data:", error);
        }
    };

    const fetchById = async () => {
        try {
            setLoading(true);
            const data = await OrderDetailService.getById(id);
            if (data) {
                const getIdValue = (val) => {
                    if (val === null || val === undefined) return "";
                    if (typeof val === 'object') return String(val.id || "");
                    return String(val);
                };

                setForm({
                    order_id: getIdValue(data.order_id),
                    coffee_variant_id: getIdValue(data.coffee_variant_id),
                    sugar_percent: data.sugar_percent !== undefined && data.sugar_percent !== null ? String(data.sugar_percent) : "0",
                    quantity: data.quantity !== undefined && data.quantity !== null ? String(data.quantity) : "1",
                    unit_price: data.unit_price !== undefined && data.unit_price !== null ? String(data.unit_price) : "",
                    sub_total: data.sub_total !== undefined && data.sub_total !== null ? String(data.sub_total) : "",
                    status: data.status !== undefined && data.status !== null ? String(typeof data.status === 'object' ? data.status.id || 1 : data.status) : "1"
                });
            }
        } catch (error) {
            console.error("Error fetching order detail by ID:", error);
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

        if (!form.order_id) {
            alert("Please select an order");
            return;
        }
        if (!form.coffee_variant_id) {
            alert("Please select a coffee variant");
            return;
        }

        const payload = {
            order_id: Number(form.order_id) || null,
            coffee_variant_id: Number(form.coffee_variant_id) || null,
            sugar_percent: parseFloat(form.sugar_percent) || 0,
            quantity: parseInt(form.quantity) || 1,
            unit_price: parseFloat(form.unit_price) || 0,
            sub_total: parseFloat(form.sub_total) || 0,
            status: Number(form.status)
        };

        try {
            setLoading(true);
            if (IsEditMode) {
                await OrderDetailService.update(id, payload);
            } else {
                await OrderDetailService.create(payload);
                handleClear();
            }
            navigate('/order-detail');
        } catch (error) {
            console.error("Error saving order detail:", error);
            const errorMsg = error.response?.data?.message || "Failed to save order detail.";
            alert(errorMsg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm px-5 py-4">
            <div className="flex justify-between items-center mb-4">
                <div className="text-black/70 font-medium text-xl">
                    {IsEditMode ? "Edit Order Detail" : "Create Order Detail"}
                </div>
                <div 
                    onClick={() => navigate("/order-detail")}
                    className="cursor-pointer bg-green-700 px-4 py-1 flex gap-2 items-center rounded-sm text-white font-medium hover:scale-110 duration-400"
                >
                    <span className="text-lg"><TiArrowBackOutline /></span>
                    <span>Back</span>
                </div>
            </div>

            <div>
                <form onSubmit={handleSubmit} className="space-y-3">
                    {/* Order & Coffee Variant (Grid) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                            <label htmlFor="order_id" className="text-sm font-semibold text-gray-700 block mb-1">
                                Order <span className="text-rose-500">*</span>
                            </label>
                            <select 
                                name="order_id"
                                id="order_id"
                                value={form.order_id}
                                onChange={handleInput}
                                required
                                className="w-full px-3.5 py-2.5 text-sm text-gray-800 bg-white border border-gray-300 rounded-sm shadow-xs outline-none transition-all duration-200 focus:border-green-500 focus:ring-2 focus:ring-blue-100 hover:border-gray-400 cursor-pointer"
                            >
                                <option value="">-- Select Order --</option>
                                {orders.map((order) => (
                                    <option key={order.id} value={order.id}>
                                        {order.order_number || `Order #${order.id}`}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label htmlFor="coffee_variant_id" className="text-sm font-semibold text-gray-700 block mb-1">
                                Coffee Variant <span className="text-rose-500">*</span>
                            </label>
                            <select 
                                name="coffee_variant_id"
                                id="coffee_variant_id"
                                value={form.coffee_variant_id}
                                onChange={handleInput}
                                required
                                className="w-full px-3.5 py-2.5 text-sm text-gray-800 bg-white border border-gray-300 rounded-sm shadow-xs outline-none transition-all duration-200 focus:border-green-500 focus:ring-2 focus:ring-blue-100 hover:border-gray-400 cursor-pointer"
                            >
                                <option value="">-- Select Coffee Variant --</option>
                                {coffeeVariants.map((variant) => (
                                    <option key={variant.id} value={variant.id}>
                                        {variant.name || `Variant #${variant.id}`}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Sugar Percent & Quantity (Grid) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                            <label htmlFor="sugar_percent" className="text-sm font-semibold text-gray-700 block mb-1">
                                Sugar Percent (%)
                            </label>
                            <input 
                                type="number"
                                step="1"
                                min="0"
                                max="100"
                                name="sugar_percent"
                                id="sugar_percent"
                                value={form.sugar_percent}
                                onChange={handleInput}
                                placeholder="0"
                                className="w-full px-3.5 py-2.5 text-sm text-gray-800 bg-white border border-gray-300 rounded-sm shadow-xs outline-none transition-all duration-200 focus:border-green-500 focus:ring-2 focus:ring-blue-100 hover:border-gray-400 placeholder:text-gray-400" 
                            />
                        </div>

                        <div>
                            <label htmlFor="quantity" className="text-sm font-semibold text-gray-700 block mb-1">
                                Quantity
                            </label>
                            <input 
                                type="number"
                                step="1"
                                min="1"
                                name="quantity"
                                id="quantity"
                                value={form.quantity}
                                onChange={handleInput}
                                placeholder="1"
                                className="w-full px-3.5 py-2.5 text-sm text-gray-800 bg-white border border-gray-300 rounded-sm shadow-xs outline-none transition-all duration-200 focus:border-green-500 focus:ring-2 focus:ring-blue-100 hover:border-gray-400 placeholder:text-gray-400" 
                            />
                        </div>
                    </div>

                    {/* Unit Price & Sub Total (Grid) */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                            <label htmlFor="unit_price" className="text-sm font-semibold text-gray-700 block mb-1">
                                Unit Price
                            </label>
                            <input 
                                type="number"
                                step="0.01"
                                min="0"
                                name="unit_price"
                                id="unit_price"
                                value={form.unit_price}
                                onChange={handleInput}
                                placeholder="0.00"
                                className="w-full px-3.5 py-2.5 text-sm text-gray-800 bg-white border border-gray-300 rounded-sm shadow-xs outline-none transition-all duration-200 focus:border-green-500 focus:ring-2 focus:ring-blue-100 hover:border-gray-400 placeholder:text-gray-400" 
                            />
                        </div>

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
                                readOnly
                                placeholder="0.00"
                                className="w-full px-3.5 py-2.5 text-sm text-gray-800 bg-gray-100 border border-gray-300 rounded-sm shadow-xs outline-none cursor-not-allowed font-semibold" 
                            />
                        </div>
                    </div>

                    {/* Status */}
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
                            <option value="1">Active</option>
                            <option value="0">Pending</option>
                            <option value="2">Cancelled</option>
                        </select>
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

export default OrderDetailForm;
