import { useState, useEffect } from "react";
import { X, Check, AlertCircle, Package } from "lucide-react";
import api from "../api/axios";
import Snackbar from "./Snackbar";
import LoadingAnimation from "./LoadingAnimation";
import { currencyFormat } from "../utils/helpers";

const UpdateDeliveryModal = ({ isOpen, onClose, saleId, onSuccess }) => {
    const [saleData, setSaleData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [updating, setUpdating] = useState(false);
    const [message, setMessage] = useState('');
    const [responseStatus, setResponseStatus] = useState('');
    const [showSnackbar, setShowSnackbar] = useState(false);
    
    // Form state
    const [paymentStatus, setPaymentStatus] = useState('pending');
    const [amountPaid, setAmountPaid] = useState('');
    const [errors, setErrors] = useState({});
    const [showProducts, setShowProducts] = useState(false);

    useEffect(() => {
        if (isOpen && saleId) {
            fetchSaleData();
        }
    }, [isOpen, saleId]);

    const fetchSaleData = async () => {
        setLoading(true);
        try {
            const response = await api.get(`/deliveries/${saleId}`);
            const sale = response.data?.data?.sale;
            setSaleData(sale);
            
            // Set form values from sale data
            setPaymentStatus(sale.payment_status);
            setAmountPaid(sale.amount_paid || '');
            
        } catch (error) {
            setMessage(error.response?.data?.message || "Failed to fetch sale data");
            setResponseStatus("error");
            setShowSnackbar(true);
        } finally {
            setLoading(false);
        }
    };

    const handleAmountPaidChange = (e) => {
        const value = e.target.value;
        // Allow only numbers and one decimal point
        let sanitized = value.replace(/[^0-9.]/g, '');
        
        // Ensure only one decimal point
        const parts = sanitized.split('.');
        if (parts.length > 2) {
            sanitized = parts[0] + '.' + parts.slice(1).join('');
        }
        
        // Limit to 2 decimal places
        if (parts.length === 2) {
            sanitized = parts[0] + '.' + parts[1].slice(0, 2);
        }
        
        setAmountPaid(sanitized);
        
        // Clear error
        if (errors.amount_paid) {
            setErrors(prev => ({ ...prev, amount_paid: '' }));
        }
    };

    const validateForm = () => {
        const newErrors = {};
        
        if (paymentStatus === 'paid') {
            if (!amountPaid || parseFloat(amountPaid) === 0) {
                newErrors.amount_paid = 'Amount paid is required when marking as paid';
            } else if (saleData) {
                const totalAmount = (saleData.subtotal - saleData.discount) + saleData.additional_fee;
                if (parseFloat(amountPaid) < totalAmount) {
                    newErrors.amount_paid = `Amount paid must be at least ₱${currencyFormat(totalAmount)}`;
                }
            }
        }
        
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }
        
        setUpdating(true);
        try {
            const payload = {
                payment_status: paymentStatus,
            };
            
            if (paymentStatus === 'paid' && amountPaid) {
                payload.amount_paid = parseFloat(amountPaid);
            }
            
            const response = await api.put(`/deliveries/${saleId}/payment-status`, payload);
            
            setMessage(response.data?.message || 'Status updated successfully');
            setResponseStatus("success");
            setShowSnackbar(true);
            
            // Call onSuccess callback to refresh parent data
            if (onSuccess) {
                onSuccess();
            }
            
            // Close modal after 2 seconds
            setTimeout(() => {
                onClose();
            }, 2000);
            
        } catch (error) {
            setMessage(error.response?.data?.message || "Failed to update status");
            setResponseStatus("error");
            setShowSnackbar(true);
        } finally {
            setUpdating(false);
        }
    };

    const calculateTotalAmount = () => {
        if (!saleData) return 0;
        return (saleData.subtotal - saleData.discount) + saleData.additional_fee;
    };

    const calculateChange = () => {
        if (paymentStatus !== 'paid' || !amountPaid) return 0;
        const total = calculateTotalAmount();
        return parseFloat(amountPaid) - total;
    };

    // Calculate total quantity of products
    const calculateTotalQuantity = () => {
        if (!saleData?.sale_products) return 0;
        return saleData.sale_products.reduce((sum, item) => sum + (item.quantity || 0), 0);
    };

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 flex items-center justify-center z-999 overflow-y-auto pt-80 pb-10 scrollbar-thin"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
        >
            {showSnackbar && (
                <Snackbar 
                    message={message}
                    type={responseStatus}
                    onClose={() => setShowSnackbar(false)}
                />
            )}

            <div className="w-[95%] md:w-[700px] bg-white rounded-md shadow-lg h-fit">
                {/* Modal Header */}
                <div className="flex justify-between items-center border-b border-dashed border-gray-400 px-6 py-4">
                    <h2 className="text-xl font-medium text-primary">
                        Update Delivery Status
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-700 transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Modal Content */}
                <div className="p-6">
                    {loading ? (
                        <div className="flex justify-center items-center h-64">
                            <LoadingAnimation />
                        </div>
                    ) : saleData ? (
                        <>
                            {/* Sale Information */}
                            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                                <h3 className="font-semibold text-primary mb-3">Order Information</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm text-gray-600">Customer</p>
                                        <p className="font-medium">{saleData.customer?.name || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Order Date</p>
                                        <p className="font-medium">
                                            {new Date(saleData.created_at).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Delivery Address</p>
                                        <p className="font-medium">{saleData.delivery?.address || 'N/A'}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Delivery Date</p>
                                        <p className="font-medium">
                                            {saleData.delivery?.delivery_date_time 
                                                ? new Date(saleData.delivery.delivery_date_time).toLocaleString()
                                                : 'N/A'
                                            }
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Products Section */}
                            <div className="mb-6">
                                <div className="flex justify-between items-center mb-3">
                                    <h3 className="font-semibold text-primary">Order Items</h3>
                                    <button
                                        type="button"
                                        onClick={() => setShowProducts(!showProducts)}
                                        className="flex items-center text-sm text-primary hover:text-primary-100 cursor-pointer"
                                    >
                                        <Package size={16} className="mr-1" />
                                        {showProducts ? 'Hide Products' : 'Show Products'} 
                                        <span className="ml-1">({calculateTotalQuantity()} items)</span>
                                    </button>
                                </div>
                                
                                {showProducts && saleData.sale_products && saleData.sale_products.length > 0 && (
                                    <div className="border border-gray-200 rounded-lg overflow-hidden">
                                        <div className="bg-gray-100 grid grid-cols-12 px-4 py-2 text-sm font-medium text-gray-700">
                                            <div className="col-span-1">#</div>
                                            <div className="col-span-5">Product</div>
                                            <div className="col-span-2 text-right">Price</div>
                                            <div className="col-span-2 text-right">Qty</div>
                                            <div className="col-span-2 text-right">Total</div>
                                        </div>
                                        
                                        <div className="max-h-60 overflow-y-auto">
                                            {saleData.sale_products.map((item, index) => (
                                                <div 
                                                    key={item.id} 
                                                    className="grid grid-cols-12 px-4 py-3 border-b border-gray-100 hover:bg-gray-50"
                                                >
                                                    <div className="col-span-1 text-sm text-gray-600">
                                                        {index + 1}
                                                    </div>
                                                    <div className="col-span-5">
                                                        <p className="font-medium text-sm">{item.product?.name || 'N/A'}</p>
                                                        {item.product?.unit && (
                                                            <p className="text-xs text-gray-500">{item.product.unit}</p>
                                                        )}
                                                    </div>
                                                    <div className="col-span-2 text-right">
                                                        <span className="text-sm">{currencyFormat(Number(item.product.price) || 0)}</span>
                                                    </div>
                                                    <div className="col-span-2 text-right">
                                                        <span className="text-sm font-medium">{item.quantity || 0}</span>
                                                    </div>
                                                    <div className="col-span-2 text-right">
                                                        <span className="text-sm font-medium text-primary">
                                                            ₱{currencyFormat(item.total_price || 0)}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                        
                                        {/* Products Summary */}
                                        <div className="bg-gray-50 px-4 py-3 border-t border-gray-200">
                                            <div className="flex justify-between text-sm">
                                                <span className="font-medium text-gray-700">Total Items:</span>
                                                <span className="font-medium">{calculateTotalQuantity()}</span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                
                                {showProducts && (!saleData.sale_products || saleData.sale_products.length === 0) && (
                                    <div className="text-center py-8 border border-gray-200 rounded-lg">
                                        <Package size={40} className="mx-auto text-gray-400 mb-2" />
                                        <p className="text-gray-500">No products found in this order</p>
                                    </div>
                                )}
                            </div>

                            {/* Order Summary */}
                            <div className="mb-6">
                                <h3 className="font-semibold text-primary mb-3">Order Summary</h3>
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Subtotal:</span>
                                        <span className="font-medium">₱{currencyFormat(saleData.subtotal)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Discount:</span>
                                        <span className="font-medium">₱{currencyFormat(saleData.discount)}</span>
                                    </div>
                                    {saleData.additional_fee > 0 && (
                                        <div className="flex justify-between">
                                            <span className="text-gray-600">Additional Fee:</span>
                                            <span className="font-medium">₱{currencyFormat(saleData.additional_fee)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between border-t border-gray-200 pt-2">
                                        <span className="font-semibold text-primary">Total Amount:</span>
                                        <span className="font-bold text-primary text-lg">
                                            ₱{currencyFormat(calculateTotalAmount())}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Update Form */}
                            <form onSubmit={handleSubmit}>
                                <div className="mb-6">
                                    <h3 className="font-semibold text-primary mb-3">Update Delivery Status</h3>
                                    
                                    {/* Payment Status Selection */}
                                    <div className="mb-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Delivery Status *
                                        </label>
                                        <div className="flex space-x-4">
                                            <label className="flex items-center">
                                                <input
                                                    type="radio"
                                                    value="pending"
                                                    checked={paymentStatus === 'pending'}
                                                    disabled={paymentStatus === 'paid'}
                                                    onChange={(e) => setPaymentStatus(e.target.value)}
                                                    className="mr-2"
                                                />
                                                <span className={`px-3 py-1 rounded-full ${paymentStatus === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-800'}`}>
                                                    Pending
                                                </span>
                                            </label>
                                            <label className="flex items-center">
                                                <input
                                                    type="radio"
                                                    value="paid"
                                                    checked={paymentStatus === 'paid'}
                                                    disabled={paymentStatus === 'paid'}
                                                    onChange={(e) => setPaymentStatus(e.target.value)}
                                                    className="mr-2"
                                                />
                                                <span className={`px-3 py-1 rounded-full ${paymentStatus === 'paid' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                                    Completed
                                                </span>
                                            </label>
                                        </div>
                                    </div>

                                    {/* Amount Paid Field */}
                                    {paymentStatus === 'paid' && (
                                        <div className="mb-4">
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Amount Paid *
                                            </label>
                                            <input
                                                type="text"
                                                value={amountPaid}
                                                onChange={handleAmountPaidChange}
                                                placeholder={`Minimum: ₱${currencyFormat(calculateTotalAmount())}`}
                                                className={`w-full border rounded-lg px-4 py-2 ${errors.amount_paid ? 'border-red-500' : 'border-gray-300'}`}
                                            />
                                            {errors.amount_paid && (
                                                <p className="text-red-500 text-sm mt-1 flex items-center">
                                                    <AlertCircle size={14} className="mr-1" />
                                                    {errors.amount_paid}
                                                </p>
                                            )}
                                            {amountPaid && parseFloat(amountPaid) >= calculateTotalAmount() && (
                                                <div className="mt-2 p-2 bg-green-50 rounded border border-green-200">
                                                    <p className="text-green-700 text-sm">
                                                        Change: <span className="font-semibold">
                                                            {currencyFormat(calculateChange())}
                                                        </span>
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Current Payment Status */}
                                    <div className="p-3 bg-blue-50 rounded-lg border border-blue-200 mb-4">
                                        <p className="text-sm text-blue-700">
                                            <span className="font-semibold">Current Status:</span>{' '}
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${saleData.payment_status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                                                {saleData.payment_status === 'pending' ? 'PENDING' : 'PAID'}
                                            </span>
                                            {saleData.amount_paid && (
                                                <span className="block mt-1">
                                                    Amount Paid: <span className="font-semibold">₱{currencyFormat(saleData.amount_paid)}</span>
                                                </span>
                                            )}
                                        </p>
                                    </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className="px-4 py-2 border text-sm border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={updating}
                                        className="px-4 py-2 bg-primary text-white text-sm rounded-lg hover:bg-primary-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                                    >
                                        {updating ? (
                                            <>
                                                <span className="ml-2">Updating...</span>
                                            </>
                                        ) : (
                                            <>
                                                <Check size={16} className="mr-2" />
                                                Update Status
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </>
                    ) : (
                        <div className="text-center py-10">
                            <p className="text-gray-500">Unable to load sale data.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default UpdateDeliveryModal;
