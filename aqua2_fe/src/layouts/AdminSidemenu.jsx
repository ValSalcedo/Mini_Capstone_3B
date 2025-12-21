import { useEffect, useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { CircleGauge, Coins, Package, Calculator, Users, ChartNoAxesCombined, Wallet } from 'lucide-react';

const AdminSidemenu = () => {
    const { user, loading, isClose, setIsClose, close } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        if (!loading && !user) {
            navigate('/');
        }
    }, [user, loading]);

    useEffect(() => {
        location.pathname === "/new-sales" && setIsClose(false);
    }, [])

    // Auto close sidemenu for small screens
    useEffect(() => {
        const width = window.innerWidth;
        if (width <= 640) {
            setIsClose(false);
        }
    }, []);

    if (loading || !user) {
        return <p>Loading...</p>;
    }

    return (
        // 1. UPDATE: Changed overflow to 'overflow-visible' so tooltips can float outside!
        // 2. Added z-50 to keep menu on top
        <div className={`${isClose ? 'w-60 p-5 overflow-y-auto' : 'w-0 border-0 md:w-20 md:border overflow-visible'} 
                         h-screen flex flex-col bg-[url('/images/bgbg.png')] bg-cover bg-center bg-opacity-30 
                         sticky left-0 items-center transition-all ease-in-out border border-gray-400 
                         scrollbar-thin z-50`}
        >
            <div className={`${!isClose && 'hidden'} flex flex-col gap-1 h-fit w-50 rounded-lg mt-3 px-7 md:px-2`}>
                <div className="flex flex-col items-center w-full">
                    <p className="text-[11px] text-gray-600 mb-1">Welcome,</p>
                    <p className="font-bold text-[17px]">{user.fname} {user.lname}</p>
                    <p className="w-full text-center text-primary font-mono text-[17px] mt-3 bg-gray-300 rounded-xl p-1">
                        {user.role ? user.role.toLocaleUpperCase() : "ADMIN"}
                    </p>
                </div>
                <div className="h-full w-full mt-12">
                    <p className="font-bold text-[13px] text-gray-600 mb-3">Menus</p>
                    <SideMenuBtn />
                </div>
            </div>

            {/* Decreased Sidemenu width (The Icon View) */}
            {!isClose && (
                <div className="flex flex-col text-white items-center gap-4 h-full w-3/4 mt-20">
                    
                    {/* DASHBOARD */}
                    <SidebarIcon 
                        to="/admin-dashboard" 
                        icon={CircleGauge} 
                        label="Dashboard" 
                        isActive={location.pathname === "/admin-dashboard"} 
                    />

                    {/* PRODUCTS */}
                    <SidebarIcon 
                        to="/inventory" 
                        icon={Package} 
                        label="Products" 
                        isActive={location.pathname === "/inventory"} 
                    />

                    {/* TRANSACTION */}
                    <SidebarIcon 
                        to="/new-sales" 
                        icon={Wallet} 
                        label="New Transaction" 
                        isActive={location.pathname === "/new-sales"} 
                    />

                    {/* SALES */}
                    <SidebarIcon 
                        to="/sales" 
                        icon={Coins} 
                        label="Sales History" 
                        isActive={location.pathname === "/sales"} 
                    />

                    {/* EXPENSES */}
                    <SidebarIcon 
                        to="/expenses" 
                        icon={Calculator} 
                        label="Expenses" 
                        isActive={location.pathname === "/expenses"} 
                    />

                    {/* REPORTS */}
                    <SidebarIcon 
                        to="/netProfit" 
                        icon={ChartNoAxesCombined} 
                        label="Reports" 
                        isActive={location.pathname === "/netProfit"} 
                    />

                    {/* USERS */}
                    <SidebarIcon 
                        to="/users" 
                        icon={Users} 
                        label="User Management" 
                        isActive={location.pathname === "/users"} 
                    />

                </div>
            )}
        </div>
    );
}

const SideMenuBtn = () => {
    const location = useLocation();

    const handleFocus = (currPage) => {
        if(location.pathname === currPage) {
            return "bg-primary-500";
        } else {
            return "bg-primary"
        }
    };

    return (
        <div className="flex flex-col h-full w-full text-white font-medium">
            <Link to="/admin-dashboard" 
                  className={`flex items-center ${handleFocus("/admin-dashboard")} gap-3 min-h-10 xl:h-10 2xl:h-11 lg:text-[14px] w-full rounded-tr-full
                             rounded-br-full cursor-pointer hover:bg-primary-100 hover:scale-103 transition-all mb-3`}
            >
                <div className="h-full w-2 bg-primary-500"></div>
                <div className="flex justify-between items-center w-full">
                    <p className='text-[12px]'>DASHBOARD</p>
                    <CircleGauge className='mr-3' size={20} />
                </div>
            </Link>

            <Link to="/inventory" 
                className={`flex items-center gap-3 min-h-10 xl:h-10 2xl:h-11 lg:text-[14px] w-full ${handleFocus("/inventory")} rounded-tr-full
                               rounded-br-full cursor-pointer hover:bg-primary-100 hover:scale-103 transition-all mb-3`}
            >
                <div className="h-full w-2 bg-primary-500"></div>
                <div className="flex justify-between items-center w-full">
                    <p className='text-[12px]'>PRODUCTS</p>
                    <Package className='mr-3' size={20} />
                </div>
            </Link>

            <Link to="/new-sales"
                  className={`flex items-center gap-3 min-h-10 xl:h-10 2xl:h-11 lg:text-[14px] w-full ${handleFocus("/new-sales")} rounded-tr-full
                                rounded-br-full cursor-pointer hover:bg-primary-100 hover:scale-103 transition-all mb-3`}
            >
                <div className="h-full w-2 bg-primary-500"></div>
                <div className="flex justify-between items-center w-full">
                    <p className='text-[12px]'>TRANSACTION</p>
                    <Wallet className='mr-3' size={20} />
                </div>
            </Link>

            <Link to="/sales"
                  className={`flex items-center gap-3 min-h-10 xl:h-10 2xl:h-11 lg:text-[14px] w-full ${handleFocus("/sales")} rounded-tr-full
                                rounded-br-full cursor-pointer hover:bg-primary-100 hover:scale-103 transition-all mb-3`}
            >
                <div className="h-full w-2 bg-primary-500"></div>
                <div className="flex justify-between items-center w-full">
                    <p className='text-[12px]'>SALES</p>
                    <Coins className='mr-3' size={20} />
                </div>
            </Link>

            <Link to="/expenses" 
                className={`flex items-center gap-3 min-h-10 xl:h-10 2xl:h-11 lg:text-[14px] w-full ${handleFocus("/expenses")} rounded-tr-full
                            rounded-br-full cursor-pointer hover:bg-primary-100 hover:scale-103 transition-all mb-3`}
            >
                <div className="h-full w-2 bg-primary-500"></div>
                <div className="flex justify-between items-center w-full">
                    <p className='text-[12px]'>EXPENSES</p>
                    <Calculator className='mr-3' size={20} />
                </div>
            </Link>

            <Link to="/netProfit"
                className={`flex items-center gap-3 min-h-10 xl:h-10 2xl:h-11 lg:text-[14px] w-full ${handleFocus("/netProfit")} rounded-tr-full
                                rounded-br-full cursor-pointer hover:bg-primary-100 hover:scale-103 transition-all mb-3`}
            >
                <div className="h-full w-2 bg-primary-500"></div>
                <div className="flex justify-between items-center w-full">
                    <p className='text-[12px]'>REPORTS</p>
                    <ChartNoAxesCombined className='mr-3' size={20} />
                </div>
            </Link>

            <Link to="/users" 
                className={`flex items-center gap-3 min-h-10 xl:h-10 2xl:h-11 lg:text-[14px] w-full ${handleFocus("/users")} rounded-tr-full
                                rounded-br-full cursor-pointer hover:bg-primary-100 hover:scale-103 transition-all mb-3`}
            >
                <div className="h-full w-2 bg-primary-500"></div>
                <div className="flex justify-between items-center w-full">
                    <p className='text-[12px]'>USERS</p>
                    <Users className='mr-3' size={20} />
                </div>
            </Link>
        </div>
    );
}

// 👇 THIS IS THE NEW HELPER COMPONENT AT THE BOTTOM
const SidebarIcon = ({ icon: Icon, label, to, isActive }) => {
    const navigate = useNavigate();

    return (
        <div 
            onClick={() => navigate(to)} 
            // FIXED: Added 'bg-primary' to the else case so it's never transparent
            className={`group relative flex justify-center items-center gap-3 h-11 w-3/4 rounded-full rounded-br-full cursor-pointer transition-all mb-5 text-white
                ${isActive ? "bg-primary-500 shadow-md scale-105" : "bg-primary hover:bg-primary-100 hover:scale-110"}`}
        >
            <Icon size={20} />

            {/* The Tooltip */}
            <span className="absolute left-14 top-1/2 -translate-y-1/2 z-50 
                           bg-gray-800 text-white text-[12px] font-bold px-3 py-2 rounded-md 
                           opacity-0 group-hover:opacity-100 transition-opacity duration-200 
                           pointer-events-none whitespace-nowrap shadow-xl">
                {label}
                <span className="absolute left-[-4px] top-1/2 -translate-y-1/2 border-y-4 border-y-transparent border-r-4 border-r-gray-800"></span>
            </span>
        </div>
    );
};

export default AdminSidemenu;