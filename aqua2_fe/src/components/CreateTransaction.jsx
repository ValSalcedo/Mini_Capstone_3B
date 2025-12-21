import { useState, useMemo, useEffect } from "react";
import Snackbar from "./Snackbar";
import { Search, Funnel, Store, X, Plus, Minus, Printer, Truck, User } from "lucide-react"; 
import api from "../api/axios";
import LoadingAnimation from "./LoadingAnimation";
import { useAuth } from "../contexts/AuthContext";
import { currencyFormat, sanitizeNumericInput } from "../utils/helpers";

const getCategoryTheme = (categoryName) => {
    const name = categoryName?.toLowerCase() || '';
    if (name.includes('refill')) {
        return {
            border: 'border-blue-900',
            badge: 'bg-blue-800 text-white',
            button: 'bg-blue-900 hover:bg-blue-700',
            text: 'text-blue-800',
            bg: 'bg-blue-100'
        };
    }
    if (name.includes('item') || name.includes('container')) {
        return {
            border: 'border-violet-800',
            badge: 'bg-violet-800 text-white',
            button: 'bg-violet-800 hover:bg-violet-700',
            text: 'text-violet-800',
            bg: 'bg-violet-50'
        };
    }
    // Default
    return {
        border: 'border-gray-200',
        badge: 'bg-gray-600 text-white',
        button: 'bg-primary hover:bg-primary-100',
        text: 'text-gray-800',
        bg: 'bg-white'
    };
};

const CreateTransaction = () => {
    const { user } = useAuth();
    
    // --- Data State ---
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [customers, setCustomers] = useState([]); 
    const [couriers, setCouriers] = useState([]); 

    // --- Selection State ---
    const [selectedProduct, setSelectedProduct] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    
    // --- Form State ---
    const [discountType, setDiscountType] = useState('percentage'); 
    const [placeOrder, setPlaceOrder] = useState(false);
    
    const [customerName, setCustomerName] = useState(""); 
    
    const [message, setMessage] = useState('');
    const [responseStatus, setResponseStatus] = useState('');
    const [showSnackbar, setShowSnackbar] = useState(false);
    const [loading, setLoading] = useState(true);
    const [discount, setDiscount] = useState(''); 
    const [transactionType, setTransactionType] = useState('walk-in');
    
    // Delivery State
    const [deliveryAddress, setDeliveryAddress] = useState('');
    const [deliveryDateTime, setDeliveryDateTime] = useState('');
    const [amountPaid, setAmountPaid] = useState('');
    const [showDeliveryFields, setShowDeliveryFields] = useState(false);

    const totalItems = useMemo(() => 
        selectedProduct.reduce((sum, item) => sum + (item.quantity || 0), 0), 
    [selectedProduct]);

    const prepTimeMinutes = totalItems * 2;
    
    const minDeliveryTime = useMemo(() => {
        const earliest = new Date();
        earliest.setMinutes(earliest.getMinutes() + prepTimeMinutes);
        const offset = earliest.getTimezoneOffset() * 60000;
        const localISOTime = new Date(earliest.getTime() - offset).toISOString().slice(0, 16);
        return localISOTime;
    }, [prepTimeMinutes]);

    const formatPrepTime = (mins) => {
        const h = Math.floor(mins / 60);
        const m = mins % 60;
        if (h > 0) return `${h} hr ${m} min`;
        return `${m} min`;
    };

    const fetchAllData = async () => {
        try {
            setLoading(true);
            const [prodRes, catRes, custRes, courRes] = await Promise.all([
                api.get('/products'),
                api.get('/categories'),
                api.get('/customers'),
                api.get('/couriers')
            ]);

            setProducts(prodRes.data.data || prodRes.data);
            
            const cats = catRes.data?.data || catRes.data || [];
            setCategories(['All', ...cats]);

            setCustomers(custRes.data || []);
            setCouriers(courRes.data || []);

            setLoading(false);
        } catch (error) {
            console.error(error);
            setMessage("Failed to fetch data.");
            setResponseStatus("error");
            setShowSnackbar(true);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAllData();
    }, []);

    const handleAddProduct = (product) => {
        if (product.track_stock === 1 && product.stock_quantity <= 0) return;
        
        setSelectedProduct(prev => {
            const existing = prev.find(p => p.id === product.id);
            if (existing) {
                if (product.track_stock === 1 && existing.quantity >= product.stock_quantity) return prev;
                return prev.map(p => 
                    p.id === product.id 
                        ? {...p, quantity: (p.quantity || 1) + 1} 
                        : p
                );
            }
            return [...prev, {...product, quantity: 1}];
        });
    };

    const handleMinusProduct = (product) => {
        setSelectedProduct(prev => {
            const existingIndex = prev.findIndex(p => p.id === product.id);
            if (existingIndex !== -1) {
                const existing = prev[existingIndex];
                if (existing.quantity <= 1) {
                    return prev.filter(p => p.id !== product.id);
                }
                return prev.map(p => 
                    p.id === product.id 
                        ? {...p, quantity: p.quantity - 1} 
                        : p
                );
            }
            return prev;
        });
    };

    const handleQuantityChange = (productId, newQuantity) => {
        const product = products.find(p => p.id === productId);
        const numQuantity = Math.max(1, parseInt(newQuantity) || 1);
        const maxQuantity = product.track_stock === 0 ? numQuantity : product.stock_quantity;
        setSelectedProduct(prev =>
            prev.map(product =>
                product.id === productId 
                    ? { ...product, quantity: Math.min(numQuantity, maxQuantity) }
                    : product
            )
        );
    };

    const numericDiscount = discount === '' ? 0 : parseFloat(discount);

    const subtotal = useMemo(() => 
        selectedProduct.reduce((sum, product) => 
            sum + (parseFloat(product.price) * (product.quantity || 1)), 
        0
    ), [selectedProduct]);

    const discountedAmount = useMemo(() => {
        if (discountType === 'percentage') {
            return subtotal - (subtotal * (numericDiscount / 100));
        } else {
            return subtotal - numericDiscount;
        }
    }, [subtotal, numericDiscount, discountType]);

    const filteredProducts = useMemo(() => 
        products.filter(product => {
            const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
            const productCategory = typeof product.category === 'object' ? product.category.name : product.category;
            const matchesCategory = selectedCategory === 'All' || productCategory === selectedCategory;
            return matchesSearch && matchesCategory;
        }),
        [products, searchTerm, selectedCategory]
    );

    const handleRemoveProduct = (productId) => {
        setSelectedProduct(prev => 
            prev.filter(product => product.id !== productId)
        );
    };
    
    const handleDiscountChange = (e) => {
        const value = e.target.value;
        if ((value.match(/\./g) || []).length > 1) return;
        if (value !== '' && isNaN(value)) return;

        if (value !== '') {
            const numValue = parseFloat(value);
            if (discountType === 'percentage' && numValue > 100) return; 
            if (discountType === 'fixed' && numValue > subtotal) return;
        }
        setDiscount(value);
    };

    // --- MAIN SUBMIT HANDLER ---
    const handlePlaceOrder = async (e) => {
        e.preventDefault();
        
        if (!customerName.trim()) {
            setMessage("Please enter a customer name.");
            setResponseStatus("error");
            setShowSnackbar(true);
            return;
        }

        if (transactionType === 'walk-in' && (!amountPaid || parseFloat(amountPaid) < discountedAmount)) {
            setMessage(`Amount paid must be at least ₱${discountedAmount.toFixed(2)} for walk-in sales`);
            setResponseStatus("error");
            setShowSnackbar(true);
            return;
        }
        
        if (transactionType === 'delivery') {
            if (!deliveryAddress.trim()) {
                setMessage("Delivery address is required");
                setResponseStatus("error");
                setShowSnackbar(true);
                return;
            }
            if (!deliveryDateTime) {
                setMessage("Delivery date and time is required");
                setResponseStatus("error");
                setShowSnackbar(true);
                return;
            }
            
            const selectedDate = new Date(deliveryDateTime);
            const earliestDate = new Date(minDeliveryTime);
            const hour = selectedDate.getHours();

            if (selectedDate < earliestDate) {
                setMessage(`Impossible Request: We need ${formatPrepTime(prepTimeMinutes)} to prepare.`);
                setResponseStatus("error");
                setShowSnackbar(true);
                return;
            }

            if (hour >= 18 || hour < 7) {
                setMessage("Delivery Declined: We only open 7:00 AM - 6:00 PM.");
                setResponseStatus("error");
                setShowSnackbar(true);
                return;
            }
         }
        
        try {
            const transactionData = {
                customer_name: customerName,
                type: transactionType,
                products: selectedProduct.map(product => ({
                    id: product.id,
                    quantity: product.quantity,
                    price: product.price
                })),
                subtotal: subtotal,
                discount: discount || 0,
                additional_fee: 0, 
                amount_paid: amountPaid || 0,
                delivery_address: deliveryAddress,
                delivery_date_time: deliveryDateTime,
                courier_id: null 
            };
            
            const response = await api.post('/sales', transactionData);
            
            setPlaceOrder(true);
            setMessage(response.data?.message || 'Transaction created successfully!');
            setResponseStatus(response.data?.status || 'success');
            
            const prodRes = await api.get('/products');
            setProducts(prodRes.data.data || prodRes.data);
            
        } catch (error) {
            console.error(error);
            setMessage(error.response?.data?.message || "Failed to create transaction");
            setResponseStatus(error.response?.data?.status || "error");
            setShowSnackbar(true);
        }
    };

    const resetSale = () => {
        setPlaceOrder(false);
        setSelectedProduct([]);
        setDiscount('');
        setTransactionType('walk-in');
        setDeliveryAddress('');
        setDeliveryDateTime('');
        setAmountPaid('');
        setShowDeliveryFields(false);
        setCustomerName(""); 
    };

    const handlePrint = () => {
        window.print();
    };

    return(
        <div className="grid grid-cols-1 md:grid-cols-6 gap-10 w-full pb-3">
            {showSnackbar && (
                <Snackbar 
                    message={message}
                    type={responseStatus}
                    onClose={() => setShowSnackbar(false)}
                />
            )}

            <div className="md:col-span-3 flex flex-col items-center h-full">
                <div className="flex justify-between items-center w-full bg-white border border-gray-300 px-3 py-3 mb-10 rounded-lg">
                    
                <div className="flex flex-col gap-4 w-full mb-4">
                    <div className="flex justify-between items-center">
                        <p className="font-bold text-[15px] text-primary">AVAILABLE PRODUCTS</p>
                        <div className="relative">
                            <Search size={18} className="text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                            <input 
                                type="text" 
                                placeholder="Search products..." 
                                className="pl-10 pr-4 py-2 text-sm border border-gray-300 rounded-full w-[250px] focus:outline-none focus:border-primary" 
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="flex gap-3 pb-2 overflow-x-auto scrollbar-hide">
                        {categories.map((category, index) => {
                            const catName = typeof category === 'object' ? category.name : category;
                            const isActive = selectedCategory === catName;

                            let activeStyle = "bg-gray-700 text-white"; 
                            if (isActive && catName.toLowerCase().includes('refill')) activeStyle = "bg-blue-900 text-white shadow-md shadow-blue-200";
                            if (isActive && (catName.toLowerCase().includes('item') || catName.toLowerCase().includes('container'))) activeStyle = "bg-violet-900 text-white shadow-md shadow-violet-200";

                            return (
                                <button
                                    key={index}
                                    onClick={() => setSelectedCategory(catName)}
                                    className={`px-5 py-2 rounded-full text-sm font-bold transition-all duration-200 whitespace-nowrap ${
                                        isActive 
                                        ? activeStyle 
                                        : "bg-white border border-gray-300 text-gray-600 hover:bg-gray-100"
                                    }`}
                                >
                                    {catName === 'All' ? 'All Items' : catName}
                                </button>
                            )
                        })}
                    </div>
                </div>

                </div>

                {loading ? (
                    <div className="flex justify-center items-center h-full">
                        <LoadingAnimation />
                    </div>
                ) : (
                    <div className="w-full overflow-x-auto">                        
                        <div className="flex md:grid md:grid-cols-3 gap-8 md:w-full w-[800px] scrollbar-thin overflow-x-auto sticky top-45">
                            <Card2 products={filteredProducts} add={handleAddProduct} selectedProducts={selectedProduct} />
                        </div>
                    </div>
                )}
            </div>

            <form 
                onSubmit={handlePlaceOrder}
                className="md:col-span-3 w-full h-fit bg-white rounded-md p-4"
            >
                <p className="font-medium text-center bg-primary text-gray-200 rounded-sm py-2 mb-1">Current Order</p>
                <div className="w-full min-h-[20%] bg-gray-200 border-1 border-gray-100 rounded-sm p-3 overflow-auto">
                    <div className="flex flex-col justify-center items-center gap-3 w-full h-full">
                        {selectedProduct.length === 0 && 
                            <div className="flex justify-center items-center h-full w-full">
                                <p className="text-[17px] font-medium text-gray-500 my-5">Select a product to create new sale</p>
                            </div>
                        }

                        {selectedProduct.map((product, index) => (
                            <Card3
                                key={index} 
                                product={product} 
                                onQuantityChange={handleQuantityChange}
                                onRemove={handleRemoveProduct}
                                add={() => handleAddProduct(product)}
                                minus={() => handleMinusProduct(product)}
                            />
                        ))}
                    </div>
                </div>

                <div className="flex flex-col gap-10 justify-between p-5 mt-10">
                    <div className="flex flex-col gap-2">
                        <label 
                            htmlFor="cust-name"
                            className={`text-[14px] font-medium ${selectedProduct.length == 0 ? 'text-gray-500' : 'text-primary'}`}
                        >
                            Customer Name <span className="text-red-500">*</span>
                        </label>
                        
                        <div className="relative">
                            <input 
                                type="text"
                                id="cust-name"
                                required
                                disabled={selectedProduct.length === 0}
                                value={customerName}
                                onChange={(e) => setCustomerName(e.target.value)}
                                placeholder="Type customer name here..."
                                className={`min-h-[40px] text-[15px] w-full border-1 border-gray-400 rounded-sm px-5 border-r-37 appearance-none ${selectedProduct.length == 0 ? 'border-r-gray-500 bg-gray-100' : 'border-r-primary bg-white'}`}
                            />
                        </div>
                    </div>
                    
                    <div className="flex flex-col gap-2">
                        <label 
                            htmlFor="discount"
                            className={`text-[14px] font-medium ${selectedProduct.length == 0 ? 'text-gray-500' : 'text-primary'}`}
                        >
                            Discount
                        </label>
                        <div className="flex gap-3">
                            <button 
                                type="button"
                                disabled={selectedProduct.length === 0}
                                className={`${discountType === 'percentage' ? 'bg-primary' : 'bg-gray-400'} text-white text-[13px] font-medium px-3 py-1 rounded-sm cursor-pointer disabled:bg-gray-400 disabled:cursor-not-allowed`}
                                onClick={() => {
                                    setDiscountType('percentage');
                                    setDiscount(''); 
                                }}
                            >
                                Percent
                            </button>
                            <button
                                type="button" 
                                disabled={selectedProduct.length === 0}
                                className={`${discountType === 'fixed' ? 'bg-primary' : 'bg-gray-400'} text-white text-[13px] font-medium px-3 py-1 rounded-sm cursor-pointer disabled:bg-gray-400 disabled:cursor-not-allowed`}
                                onClick={() => {
                                    setDiscountType('fixed');
                                    setDiscount('');
                                }}
                            >
                                Fixed
                            </button>
                        </div>
                        <input 
                            type="text"
                            min={0}
                            max={discountType === 'percentage' ? 100 : subtotal}
                            disabled={selectedProduct.length === 0}
                            value={discount}
                            onChange={handleDiscountChange}
                            className="border border-gray-400 text-[15px] min-h-[40px] rounded-sm px-5 py-1"
                        />
                    </div>
                </div>

                <div className="flex flex-col gap-3 h-[60px] w-full mt-2 p-5 mb-25">
                    <div className="flex justify-between w-full">
                        <p className={`text-[18px] font-medium ${selectedProduct.length == 0 ? 'text-gray-500' : 'text-primary'}`}>
                            Subtotal
                        </p>
                        <p className={`text-[18px] font-medium ${selectedProduct.length == 0 ? 'text-gray-500' : 'text-primary'}`}>
                            ₱{subtotal.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </p>
                    </div>
                    <div className="flex justify-between w-full">
                        <p className={`text-[18px] font-medium ${selectedProduct.length == 0 ? 'text-gray-500' : 'text-primary'}`}>
                            Discount Applied
                        </p>
                        <p className={`text-[18px] font-medium ${selectedProduct.length == 0 ? 'text-gray-500' : 'text-primary'}`}>
                            ₱{(subtotal - discountedAmount).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </p>
                    </div>
                    <div className="flex justify-between w-full">
                        <p className={`text-[25px] font-bold ${selectedProduct.length == 0 ? 'text-gray-500' : 'text-primary'}`}>
                            To Pay
                        </p>
                        <p className={`text-[25px] font-bold ${selectedProduct.length == 0 ? 'text-gray-500' : 'text-primary'}`}>
                            ₱{discountedAmount.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </p>
                    </div>
                </div>

                <div className="w-full px-5 mb-5">
                    <div className="border-b border-dashed border-primary/40" />
                </div>

                <div className="w-full px-5 space-y-3">
                    <p className={`text-[18px] font-medium ${selectedProduct.length == 0 ? 'text-gray-500' : 'text-primary'}`}>
                        Transaction Type
                    </p>
                    <select 
                        name="type" 
                        id="type" 
                        value={transactionType}
                        onChange={(e) => {
                            setTransactionType(e.target.value);
                            setShowDeliveryFields(e.target.value === 'delivery');
                            if (e.target.value === 'delivery') {
                                setAmountPaid('');
                            }
                        }}
                        disabled={selectedProduct.length === 0}
                        className={`min-h-[40px] text-[15px] w-full border-1 border-gray-400 rounded-sm px-5 ${selectedProduct.length == 0 ? 'border-r-gray-500' : 'border-r-primary'}`}
                    >
                        {selectedProduct.length !== 0 && (
                            <>
                                <option value="walk-in">Walk-in</option>
                                <option value="delivery">Delivery</option>
                            </>
                        )}
                    </select>
                </div>

                <div className="w-full px-5 mt-10 mb-5">
                    <div className="border-b border-dashed border-primary/40" />
                </div>

                {showDeliveryFields && (
                    <div className="w-full px-5 space-y-3 mt-3">
                        <p className={`text-[18px] font-medium ${selectedProduct.length == 0 ? 'text-gray-500' : 'text-primary'}`}>
                            Delivery Information
                        </p>

                        <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-3 text-base text-blue-900">
                            <div className="flex justify-between font-bold mb-1">
                                <span>Total Items: {totalItems}</span>
                                <span>Prep Time: 2 min/item</span>
                            </div>
                            <div className="border-t border-blue-200 my-1"></div>
                            <div className="flex justify-between items-center">
                                <span className="font-bold">Est. Preparation:</span>
                                <span className="font-bold text-lg">{formatPrepTime(prepTimeMinutes)}</span>
                            </div>
                            <p className="text-lg text-blue-900 mt-1 italic">
                                * Earliest available delivery: {new Date(minDeliveryTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                            </p>
                        </div>
                        
                        <div className="flex flex-col gap-2">
                            <label 
                                htmlFor="delivery-address"
                                className={`text-[14px] font-medium ${selectedProduct.length == 0 ? 'text-gray-500' : 'text-primary'}`}
                            >
                                Delivery Address <span className="text-red-500">*</span>
                            </label>
                            <textarea 
                                id="delivery-address"
                                required
                                value={deliveryAddress}
                                onChange={(e) => setDeliveryAddress(e.target.value)}
                                placeholder={selectedProduct.length === 0 ? '' : "Enter full delivery address"}
                                disabled={selectedProduct.length === 0}
                                className="border border-gray-400 text-[15px] min-h-[80px] rounded-sm px-5 py-2"
                            />
                        </div>

                        <div className="flex flex-col gap-2">
                            <label 
                                htmlFor="delivery-datetime"
                                className={`text-[14px] font-medium ${selectedProduct.length == 0 ? 'text-gray-500' : 'text-primary'}`}
                            >
                                Delivery Date & Time <span className="text-red-500">*</span>
                            </label>
                            <input 
                                type={selectedProduct.length === 0 ? '' : "datetime-local"}
                                id="delivery-datetime"
                                required
                                value={deliveryDateTime}
                                onChange={(e) => setDeliveryDateTime(e.target.value)}
                                disabled={selectedProduct.length === 0}
                                className="border border-gray-400 text-[15px] min-h-[40px] rounded-sm px-5 py-1"
                            />
                        </div>
                    </div>
                )}

                {transactionType === 'walk-in' && (
                <div className="w-full px-5 space-y-3 mt-3">
                    <div className="flex flex-col gap-2">
                        <label 
                            htmlFor="amount-paid"
                            className={`text-[18px] font-medium ${selectedProduct.length == 0 ? 'text-gray-500' : 'text-primary'}`}
                        >
                            Amount Paid <span className="text-red-500">*</span>
                        </label>
                        <input 
                            type="text"
                            id="amount-paid"
                            required
                            min={discountedAmount}
                            value={amountPaid}
                            onChange={(e) => {
                                const sanitizedValue = sanitizeNumericInput(e.target.value, true);
                                setAmountPaid(sanitizedValue);
                            }}
                            placeholder={selectedProduct.length === 0 ? '' : `Minimum: ₱${discountedAmount.toFixed(2)}`}
                            disabled={selectedProduct.length === 0}
                            className="border border-gray-400 text-[15px] min-h-[40px] rounded-sm px-5 py-1"
                        />
                        {amountPaid && amountPaid < discountedAmount && (
                            <p className="text-red-500 text-sm">
                                Amount paid must be at least ₱{discountedAmount.toFixed(2)}
                            </p>
                        )}
                    </div>

                    {amountPaid && amountPaid >= discountedAmount && (
                        <div className="bg-green-50 p-3 rounded-sm border border-green-200">
                            <p className="text-green-700 font-medium">Change: 
                                <span className="ml-2">
                                    ₱{(parseFloat(amountPaid) - discountedAmount).toLocaleString('en-PH', { 
                                        minimumFractionDigits: 2, 
                                        maximumFractionDigits: 2 
                                    })}
                                </span>
                            </p>
                        </div>
                    )}
                </div>
            )}

                <div className="flex justify-end items-end h-[110px] bg-white w-full mt-6 px-15 pb-5">
                    <button 
                        type="submit"
                        disabled={(!customerName || selectedProduct.length === 0) || (transactionType === 'walk-in' && amountPaid < 1)}
                        className={`
                            bg-primary w-full h-[50px] text-white text-[20px] font-medium rounded-md shadow-md disabled:cursor-not-allowed shadow-black transition-colors duration-200
                            ${(!customerName || selectedProduct.length === 0) | (transactionType === 'walk-in' && amountPaid < 1)
                            ? 'opacity-50 cursor-default' 
                            : 'cursor-pointer hover:bg-primary-100'}`}
                    >
                        Proceed
                    </button>
                </div>
            </form>

            {/* Print styles - Thermal Receipt Layout */}
            <style jsx>{`
                @media print {
                    @page {
                        margin: 0;
                        size: auto;
                    }
                    body * {
                        visibility: hidden;
                    }
                    .receipt-container, .receipt-container * {
                        visibility: visible;
                    }
                    .receipt-container {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%; /* Full width of thermal paper */
                        margin: 0;
                        padding: 10px 0;
                        background: white;
                        color: black;
                        font-family: 'Courier New', Courier, monospace; /* Thermal font */
                    }
                    .no-print {
                        display: none !important;
                    }
                    /* Utilities for alignment */
                    .text-center { text-align: center; }
                    .text-right { text-align: right; }
                    .text-left { text-align: left; }
                    .font-bold { font-weight: bold; }
                    .uppercase { text-transform: uppercase; }
                    .text-xs { font-size: 10px; }
                    .text-sm { font-size: 12px; }
                    .text-md { font-size: 14px; }
                    .text-lg { font-size: 18px; }
                    
                    /* Dashed Line Divider */
                    .dashed-line {
                        border-bottom: 1px dashed #000;
                        margin: 8px 0;
                        width: 100%;
                    }
                }
            `}</style>

            {placeOrder && (
            <div
                className="fixed h-screen inset-0 flex flex-col items-center justify-center z-[9999] overflow-y-auto pb-10 pt-20"
                style={{ backgroundColor: 'rgba(0, 0, 0, 0.6)' }}
            >
                {/* RECEIPT PAPER CONTAINER */}
                <div className="receipt-container w-[350px] bg-white p-5 shadow-2xl">
                    
                    {/* HEADER */}
                    <div className="text-center mb-4">
                        <div className="font-bold text-lg uppercase tracking-wider">AQUA SPRINGS</div>
                        <div className="text-xs uppercase">Water Refilling Station</div>
                        <div className="text-xs mt-1">Tagoloan, Misamis Oriental</div>
                        <div className="text-xs mt-1">{new Date().toLocaleString()}</div>
                    </div>

                    <div className="dashed-line"></div>

                    {/* DETAILS */}
                    <div className="text-xs font-mono mb-2">
                        <div className="flex justify-between">
                            <span>Order Type:</span>
                            <span className="font-bold uppercase">{transactionType}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Customer:</span>
                            {/* Updated to show Manual Name */}
                            <span className="uppercase">{customerName}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Cashier:</span>
                            <span className="uppercase">{user.fname}</span>
                        </div>
                    </div>

                    <div className="dashed-line"></div>

                    {/* ITEMS HEADER */}
                    <div className="flex text-xs font-bold mb-1">
                        <span className="w-8">Qty</span>
                        <span className="flex-1">Item</span>
                        <span className="w-16 text-right">Amount</span>
                    </div>

                    {/* ITEM LIST */}
                    <div className="flex flex-col gap-1 mb-2">
                        {selectedProduct.map((p) => (
                            <div key={p.id} className="flex text-xs font-mono">
                                <span className="w-8">{p.quantity}</span>
                                <span className="flex-1 uppercase truncate">{p.name}</span>
                                <span className="w-16 text-right">
                                    {currencyFormat(parseFloat(p.price) * parseFloat(p.quantity))}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="dashed-line"></div>

                    {/* TOTALS */}
                    <div className="text-xs font-mono flex flex-col gap-1">
                        <div className="flex justify-between">
                            <span>Subtotal:</span>
                            <span>{currencyFormat(subtotal)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Discount:</span>
                            <span>-₱0.00</span> {/* FORCED ZERO */}
                        </div>

                        {transactionType === 'delivery' && (
                            <div className="flex justify-between">
                                <span>Delivery Fee:</span>
                                <span>₱10.00</span>
                            </div>
                        )}
                        
                        {/* Grand Total */}
                        <div className="flex justify-between font-bold text-md mt-2">
                            <span>TOTAL:</span>
                            <span>{currencyFormat(subtotal + (transactionType === 'delivery' ? 10 : 0))}</span>
                        </div>

                        {/* Payment Details (Walk-in) */}
                        {transactionType === 'walk-in' && amountPaid && (
                            <div className="mt-2 pt-2 border-t border-dashed border-black">
                                <div className="flex justify-between">
                                    <span>Cash:</span>
                                    <span>{currencyFormat(parseFloat(amountPaid))}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Change:</span>
                                    {/* Calculated based on subtotal (0 discount, 0 fee) */}
                                    <span>{currencyFormat(parseFloat(amountPaid) - subtotal)}</span>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="dashed-line"></div>

                    {/* FOOTER */}
                    <div className="text-center mt-4">
                        <div className="font-bold text-md uppercase">Thank You!</div>
                        <div className="text-xs mt-1">Please come again</div>
                    </div>

                </div>

                {/* NO PRINT BUTTONS (Control Panel) */}
                <div className="no-print flex gap-2 mt-4">
                    <button
                        onClick={handlePrint}
                        className="flex items-center gap-2 bg-blue-900 text-white px-6 py-2 rounded shadow hover:bg-blue-800 transition"
                    >
                        <Printer size={16} /> Print Receipt
                    </button>
                    <button
                        onClick={() => {
                            resetSale();
                        }}
                        className="flex items-center gap-2 bg-gray-600 text-white px-6 py-2 rounded shadow hover:bg-gray-500 transition"
                    >
                        New Sale
                    </button>
                </div>
            </div>
        )}
        </div>
    );
}

const Card2 = ({ products, add, selectedProducts }) => {
    return (
        <>
            {products.map(product => {
                const selected = selectedProducts.find(p => p.id === product.id);
                const availableStock = product.track_stock === 0 ? Infinity : (product.stock_quantity - (selected ? selected.quantity : 0));
                const isOutOfStock = product.track_stock === 1 && availableStock <= 0;
                
                const theme = getCategoryTheme(product.category.name);

                return (
                    <div 
                        key={product.id}
                        className={`flex flex-col h-full w-full bg-white rounded-xl shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden border-2 ${theme.border} ${
                            isOutOfStock ? 'opacity-60 grayscale' : ''
                        }`}
                    >
                        {/* Colored Header */}
                        <div className={`flex justify-between items-start p-4 ${theme.bg}`}>
                            <div>
                                <h3 className="font-bold text-gray-800 text-lg leading-tight mb-1">
                                    {product.name}
                                </h3>
                                <span className={`text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded-sm ${theme.badge}`}>
                                    {product.category.name}
                                </span>
                            </div>
                        </div>

                        {/* Card Body */}
                        <div className='p-4 pt-2 flex flex-col justify-between h-full'>
                            <div className="mb-4">
                                <p className="text-sm text-gray-700 mb-1">Current Stock</p>
                                <p className={`text-xl font-bold ${product.track_stock === 0 ? 'text-blue-800' : 'text-gray-800'}`}>
                                    {product.track_stock === 0 ? (
                                        <span className="flex items-center gap-1 text-sm">
                                            <span>∞</span> Unlimited
                                        </span>
                                    ) : (
                                        <span>{availableStock} <span className="text-xs font-normal text-gray-700">{product.unit}</span></span>
                                    )}
                                </p>
                            </div>

                            <div className='flex justify-between items-end border-t border-gray-100 pt-3'>
                                <div>
                                    <p className="text-xs text-gray-700">Price</p>
                                    <p className="font-bold text-xl text-primary">
                                        ₱{parseFloat(product.price).toFixed(2)}
                                    </p>
                                </div>
                                <button 
                                    className={`w-10 h-10 flex items-center justify-center rounded-full text-white shadow-sm transition-transform active:scale-95 ${
                                        isOutOfStock ? 'bg-gray-300 cursor-not-allowed' : theme.button
                                    }`}
                                    onClick={() => !isOutOfStock && add(product)}
                                    disabled={isOutOfStock}
                                >
                                    <Plus size={20} />
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })}
        </>
    );
}

const Card3 = ({ product, onQuantityChange, onRemove, add, minus }) => {
    const [quantity, setQuantity] = useState(product.quantity || 1);

    const catName = typeof product.category === 'object' ? product.category.name : product.category;
    const theme = getCategoryTheme(catName);
    
    let leftBorderColor = "border-l-gray-400"; 
    if (catName.toLowerCase().includes('refill')) leftBorderColor = "border-l-blue-800";
    if (catName.toLowerCase().includes('item') || catName.toLowerCase().includes('container')) leftBorderColor = "border-l-violet-500";

    const handleQuantityChange = (e) => {
        const newQty = Math.max(1, parseInt(e.target.value) || 1);
        const finalQty = product.track_stock === 0 ? newQty : Math.min(newQty, product.stock_quantity);
        setQuantity(finalQty);
        onQuantityChange(product.id, finalQty);
    };

    useEffect(() => {
        setQuantity(product.quantity || 1);
    }, [product.quantity]);

    return (
        <div className={`flex flex-col md:flex-row items-center min-h-[60px] justify-between gap-4 w-full border-l-[6px] border-y border-r border-gray-200 
                ${leftBorderColor} bg-white rounded-md py-3 px-4 shadow-sm mb-2 transition-all duration-200`}>
            
            {/* Product Name & Price */}
            <div className="flex w-full md:block justify-between items-center">
                <p className="font-bold text-[15px] text-gray-800 leading-tight">{product.name}</p>
                <p className={`text-[13px] font-bold mt-1 ${theme.text}`}>₱{parseFloat(product.price).toFixed(2)}</p>
            </div>

            {/* Quantity Controls */}
            <div className="flex w-full justify-between items-center gap-3">  
                <div className="flex items-center gap-2 bg-white rounded-full p-1 shadow-sm border border-gray-200">
                     <button 
                        type="button" 
                        onClick={() => minus(product)}
                        disabled={quantity <= 1}
                        className={`w-7 h-7 flex items-center justify-center rounded-full text-white transition-colors ${quantity <= 1 ? 'bg-gray-300' : (theme.button)}`}
                    >
                        <Minus size={14} />
                    </button>

                    <input 
                        id="quantity"
                        className="h-7 w-10 border-none text-center font-bold text-gray-700 text-sm focus:outline-none" 
                        min="1"
                        max={product.track_stock === 0 ? '' : product.stock_quantity}
                        value={quantity}
                        onChange={handleQuantityChange}
                    />

                    <button 
                        type="button" 
                        onClick={() => add(product)}
                        disabled={product.track_stock === 1 && quantity >= product.stock_quantity}
                        className={`w-7 h-7 flex items-center justify-center rounded-full text-white transition-colors ${product.track_stock === 1 && quantity >= product.stock_quantity ? 'bg-gray-300' : (theme.button)}`}
                    >
                        <Plus size={14} />
                    </button> 
                </div>

                <button 
                    type="button"
                    onClick={() => onRemove(product.id)}
                    className="cursor-pointer ml-1 p-2 rounded-full text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                >
                    <X size={18} />
                </button>
            </div>
        </div>
    );
}

export default CreateTransaction;