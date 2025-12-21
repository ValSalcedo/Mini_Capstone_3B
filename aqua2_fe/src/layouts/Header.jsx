import { Link } from "react-router-dom"; // Fixed import (react-router -> react-router-dom)
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useState } from "react";
import { LogOut, Menu } from 'lucide-react';
import NotificationBell from '../components/NotificationBell'; // <--- IMPORT THIS

const Header = () => {
    const [showModal, setShowModal] = useState(false);
    
    // 1. Get 'user' from AuthContext so we can check if they are Admin
    const { logout, close, user } = useAuth(); 
    
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/');
        } catch (error) {
            console.error("Logout failed:", error);
            alert("Logout failed. Please try again.");
        }
    };

    return (
        <div className="flex items-center justify-between h-13 w-full bg-primary sticky top-0 px-5 z-999">
            {/* LEFT SIDE: Menu & Logo */}
            <div className="flex gap-5">
                <button 
                    className='cursor-pointer hover:bg-primary-100 rounded-md p-1 transition-all'
                    onClick={() => close()}
                >
                    <Menu size={20} className='text-white hover:text-white' />
                </button>
                <Link to="/admin-dashboard">
                    <img src="/images/Aqua2.png" alt="Logo" className="h-8 cursor-pointer" />
                </Link>
            </div>

            {/* RIGHT SIDE: Notification & Logout */}
            <div className="flex items-center gap-4">
                
                {/* 2. Notification Bell (Only for Admin) */}
                {user?.role === 'admin' && (
                    <div className="mr-1">
                        <NotificationBell />
                    </div>
                )}

                <button 
                    onClick={() => setShowModal(true)}
                    className="text-white cursor-pointer md:px-2 py-2 hover:bg-primary-100 rounded transition-colors"
                    aria-label="Logout">
                    <LogOut size={20} />
                </button>
            </div>

            {/* Logout Confirmation Modal */}
            <div
                style={{ backgroundColor: 'rgba(0, 0, 0, 0.3)' }} 
                className={`fixed inset-0 flex items-center justify-center z-[1000] transition-opacity duration-300 ${
                    showModal ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
            >
                <div
                    className={`bg-white p-6 rounded-lg shadow-lg transform transition-transform duration-300 ${
                    showModal ? 'scale-100' : 'scale-95'
                    }`}
                >
                    <h2 className="text-xl font-bold mb-4">Confirm Logout</h2>
                    <p className="mb-6">Are you sure you want to log out?</p>
                    <div className="flex justify-end space-x-4">
                        <button
                            onClick={() => setShowModal(false)} 
                            className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 cursor-pointer"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleLogout} 
                            className="px-4 py-2 bg-primary text-white rounded hover:bg-primary-100 cursor-pointer"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Header;