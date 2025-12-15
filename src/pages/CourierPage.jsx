import { useState, useEffect } from "react"; 
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
// FIX: Corrected import to match file location (../api/axios.jsx)
import axiosClient from "../api/axios.jsx";

import CourierHeader from "../components/CourierHeader";
import LogoutModal from "../components/LogoutModal";
import CourierCardsSection from "../components/CourierCardsSection";
import DeliveryTable from "../components/Tables/DeliveryTable";


const CourierPage = () => {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const [showModal, setShowModal] = useState(false);
    
    // NEW STATES for Delivery Data and Loading
    const [deliveries, setDeliveries] = useState([]);
    const [summary, setSummary] = useState({ total: 0, pending: 0, completed: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Function to fetch data from the Laravel backend
    const fetchDeliveries = () => {
        setLoading(true);
        setError(null);
        
        axiosClient.get('/courier/deliveries')
            .then(({ data }) => {
                setLoading(false);
                // Data structure: { summary: {total, pending, completed}, data: [...] }
                setSummary(data.summary);
                setDeliveries(data.data);
            })
            .catch((err) => {
                setLoading(false);
                console.error("Failed to fetch courier deliveries:", err);
                // The API will return 403 Forbidden if the token doesn't have the 'courier' ability
                setError("Failed to load deliveries. Please ensure you are logged in as a courier.");
            });
    };

    // Fetch data when the component mounts
    useEffect(() => {
        fetchDeliveries();
    }, []); 
    
    // --- Existing Logout Logic ---
    const handleLogout = async () => {
        try {
            await logout();
            navigate('/');
        } catch (error) {
            console.error("Logout failed:", error);
            alert("Logout failed. Please try again.");
        }
    };
    // -----------------------------

    return (
        <>
            <LogoutModal 
                showModal={showModal} 
                setShowModal={setShowModal}
                handleLogout={handleLogout}
            />

            <div className="w-full h-screen overflow-x-hidden scrollbar-thin overflow-hidden">
                <CourierHeader 
                    handleLogout={handleLogout} 
                    showModal={setShowModal}
                />
    
                <div className="flex justify-center w-full h-full bg-gray-200 px-2 pb-2 pt-18">
                    <div className="w-[76%] h-full bg-white rounded-md p-3 scrollbar-thin overflow-y-auto">
                        
                        {/* Display Loading/Error State */}
                        {loading && <p>Loading assigned deliveries...</p>}
                        {error && <p className="text-red-500 text-center font-semibold">{error}</p>}

                        {/* Pass fetched data to child components when not loading and no error */}
                        {!loading && !error && (
                            <>
                                <CourierCardsSection summary={summary} /> {/* PASS summary PROP */}
                                <DeliveryTable deliveries={deliveries} refetch={fetchDeliveries} /> {/* PASS deliveries & refetch PROP */}
                            </>
                        )}
                        
                    </div>
                </div>
            </div>
        </>
    );
};

export default CourierPage;