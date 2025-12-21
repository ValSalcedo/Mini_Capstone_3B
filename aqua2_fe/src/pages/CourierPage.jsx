import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import CourierHeader from "../components/CourierHeader";
import LogoutModal from "../components/LogoutModal";
import DeliveryTable from "../components/Tables/DeliveryTable"; // The all-in-one table

const CourierPage = () => {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const [showModal, setShowModal] = useState(false);

    const handleLogout = async () => {
        try { await logout(); navigate('/'); } catch (error) { console.error(error); }
    };

    return (
        <>
            <LogoutModal showModal={showModal} setShowModal={setShowModal} handleLogout={handleLogout} />
            <div className="w-full h-screen overflow-x-hidden scrollbar-thin">
                <CourierHeader handleLogout={handleLogout} showModal={setShowModal} />
                <div className="flex justify-center w-full h-full bg-gray-200 px-2 pb-2 pt-18">
                    <div className="w-[76%] h-full bg-white rounded-md p-3 scrollbar-thin overflow-y-auto">
                        {/* No CourierCardsSection here! The table handles it all. */}
                        <DeliveryTable />
                    </div>
                </div>
            </div>
        </>
    );
};
export default CourierPage;