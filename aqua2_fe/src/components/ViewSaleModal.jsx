import { useEffect, useState, useRef } from "react";
import { X, Printer, MapPin, User } from "lucide-react";
import { format, parseISO } from 'date-fns';
import { currencyFormat } from "../utils/helpers"; // Make sure this path is correct for your project
import api from "../api/axios";
import LoadingAnimation from "./LoadingAnimation"; // Make sure this path is correct

const ViewSaleModal = ({ isOpen, onClose, saleId }) => {
    const [sale, setSale] = useState(null);
    const [loading, setLoading] = useState(false);
    const printRef = useRef();

    useEffect(() => {
        if (isOpen && saleId) {
            const fetchDetails = async () => {
                setLoading(true);
                try {
                    const res = await api.get(`/deliveries/${saleId}`);
                    setSale(res.data);
                } catch (error) {
                    console.error("Failed to load receipt", error);
                } finally {
                    setLoading(false);
                }
            };
            fetchDetails();
        }
    }, [isOpen, saleId]);

    const handlePrint = () => {
        const printContent = printRef.current.innerHTML;
        const originalContents = document.body.innerHTML;

        document.body.innerHTML = printContent;
        window.print();
        document.body.innerHTML = originalContents;
        window.location.reload(); // Reload to restore event listeners
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-200">
                
                {/* Header */}
                <div className="bg-gray-900 text-white px-6 py-4 flex justify-between items-center shrink-0">
                    <h3 className="font-bold text-lg flex items-center gap-2">
                        Delivery Receipt #{sale?.id}
                    </h3>
                    <button onClick={onClose} className="text-white/70 hover:text-white transition-colors">
                        <X size={24} />
                    </button>
                </div>

                {/* Scrollable Content */}
                <div className="overflow-y-auto p-6 bg-gray-50 flex-1">
                    {loading ? (
                        <div className="flex justify-center py-10"><LoadingAnimation /></div>
                    ) : sale ? (
                        <div ref={printRef} className="bg-white p-6 shadow-sm border border-gray-200 rounded-md">
                            {/* Receipt Header */}
                            <div className="text-center border-b border-gray-200 pb-4 mb-4">
                                <h1 className="text-xl font-bold text-blue-900">AQUA SPRINGS</h1>
                                <p className="text-xs text-gray-500">Water Refilling Station</p>
                                <p className="text-xs text-gray-400 mt-1">Date: {format(parseISO(sale.created_at), "MMM dd, yyyy h:mm a")}</p>
                            </div>

                            {/* Info Section */}
                            <div className="grid grid-cols-2 gap-4 text-sm mb-6">
                                <div>
                                    <p className="text-gray-500 text-xs uppercase font-bold">Customer</p>
                                    <p className="font-semibold text-gray-800 flex items-center gap-1">
                                        <User size={12}/> {sale.customer?.name || "Walk-in"}
                                    </p>
                                    {sale.customer?.address && (
                                        <p className="text-xs text-gray-500 flex items-start gap-1 mt-1">
                                            <MapPin size={12} className="shrink-0 mt-0.5"/> {sale.customer.address}
                                        </p>
                                    )}
                                </div>
                                <div className="text-right">
                                    <p className="text-gray-500 text-xs uppercase font-bold">Courier</p>
                                    <p className="font-semibold text-gray-800">
                                        {sale.courier ? `${sale.courier.fname} ${sale.courier.lname}` : "Unassigned"}
                                    </p>
                                    <p className={`text-xs font-bold mt-1 ${
                                        sale.payment_status === 'paid' ? 'text-green-600' : 'text-amber-600'
                                    }`}>
                                        {sale.payment_status === 'paid' ? 'PAID' : 'UNPAID'}
                                    </p>
                                </div>
                            </div>

                            {/* Items Table */}
                            <table className="w-full text-sm border-collapse mb-6">
                                <thead>
                                    <tr className="border-b-2 border-gray-100 text-gray-500">
                                        <th className="text-left py-2 font-semibold">Item</th>
                                        <th className="text-center py-2 font-semibold">Qty</th>
                                        <th className="text-right py-2 font-semibold">Total</th>
                                    </tr>
                                </thead>
                                <tbody className="text-gray-700">
                                    {sale.products?.map((item, index) => (
                                        <tr key={index} className="border-b border-gray-50">
                                            <td className="py-2">{item.name}</td>
                                            <td className="py-2 text-center">{item.pivot.quantity}</td>
                                            <td className="py-2 text-right">{currencyFormat(item.pivot.total_price)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {/* Totals */}
                            <div className="space-y-1 text-right text-sm">
                                <div className="flex justify-between text-gray-500">
                                    <span>Subtotal</span>
                                    <span>{currencyFormat(sale.subtotal)}</span>
                                </div>
                                {Number(sale.discount) > 0 && (
                                    <div className="flex justify-between text-green-600">
                                        <span>Discount</span>
                                        <span>- {currencyFormat(sale.discount)}</span>
                                    </div>
                                )}
                                {Number(sale.additional_fee) > 0 && (
                                    <div className="flex justify-between text-gray-500">
                                        <span>Delivery Fee</span>
                                        <span>+ {currencyFormat(sale.additional_fee)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-lg font-bold text-gray-900 border-t border-gray-200 pt-2 mt-2">
                                    <span>Total</span>
                                    <span>{currencyFormat((Number(sale.subtotal) - Number(sale.discount)) + Number(sale.additional_fee))}</span>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <p className="text-center text-gray-500">Receipt not found.</p>
                    )}
                </div>

                {/* Footer Actions */}
                <div className="bg-gray-50 p-4 border-t border-gray-200 shrink-0 flex gap-3">
                    <button 
                        onClick={onClose}
                        className="flex-1 py-2 border border-gray-300 rounded-md hover:bg-gray-100 transition-colors font-medium text-gray-700"
                    >
                        Close
                    </button>
                    <button 
                        onClick={handlePrint}
                        className="flex-1 py-2 bg-blue-900 text-white rounded-md hover:bg-blue-800 transition-colors font-medium flex justify-center items-center gap-2"
                    >
                        <Printer size={18} /> Print Receipt
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ViewSaleModal;