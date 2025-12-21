import { useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Menu, HandCoins, Package, Wallet } from 'lucide-react';

const StaffSidemenu = () => {
    const { user, loading, isClose, setIsClose } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    // Auto close sidemenu for small screens
    useEffect(() => {
        const width = window.innerWidth;
        if (width <= 640) {
            setIsClose(false);
        }
    }, []);

    useEffect(() => {
        if (!loading && !user) {
            navigate('/');
        }
    }, [user, loading]);

    useEffect(() => {
        location.pathname === "/new-sales" && setIsClose(false);
    }, [])

    if (loading || !user) {
        return <p>Loading...</p>;
    }

    const handleFocus = (currPage) => {
        if(location.pathname == currPage) {
            return "bg-primary-500";
        } else {
            return "bg-primary";
        }
    };

    return (
        // 🔴 FIX APPLIED HERE:
        // 1. Added 'z-50' so it floats above other content.
        // 2. MOVED overflow logic: 'overflow-y-auto' is only active when Wide. 'overflow-visible' is active when Small.
        <div className={`${isClose ? 'w-60 p-5 overflow-y-auto' : 'w-0 border-0 md:w-20 md:border overflow-visible'} 
                         h-screen flex flex-col bg-[url('/images/bgbg.png')] bg-cover bg-center bg-opacity-30 
                         sticky top-0 left-0 items-center transition-all ease-in-out border border-gray-400 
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

            {/* Decreased Sidemenu width (Collapsed View) */}
            {!isClose && (
                <div className="flex flex-col text-white items-center gap-5 h-full w-3/4 mt-20">
                    
                    {/* NEW TRANSACTION ICON */}
                    <Link to="/new-sales"
                        className={`group relative flex justify-center items-center gap-3 h-11 w-3/4 ${handleFocus("/new-sales")} rounded-full
                                  rounded-br-full cursor-pointer hover:bg-sky-950 hover:scale-103 transition-all`}
                    >
                        <Wallet />
                        
                        {/* TOOLTIP: Now visible because parent is overflow-visible */}
                        <span className="absolute left-16 top-1/2 -translate-y-1/2 z-50 
                                       bg-gray-800 text-white text-[12px] font-bold px-3 py-2 rounded-md 
                                       opacity-0 group-hover:opacity-100 transition-opacity duration-200 
                                       pointer-events-none whitespace-nowrap shadow-xl">
                            New Transaction
                            {/* Little Arrow */}
                            <span className="absolute left-[-4px] top-1/2 -translate-y-1/2 border-y-4 border-y-transparent border-r-4 border-r-gray-800"></span>
                        </span>
                    </Link>

                    {/* SALES HISTORY ICON */}
                    <Link to="/sales"
                        className={`group relative flex justify-center items-center gap-3 h-11 w-3/4 ${handleFocus("/sales")} rounded-full
                                  rounded-br-full cursor-pointer hover:bg-sky-950 hover:scale-103 transition-all`}
                    >
                        <HandCoins />

                        {/* TOOLTIP */}
                        <span className="absolute left-16 top-1/2 -translate-y-1/2 z-50 
                                       bg-gray-800 text-white text-[12px] font-bold px-3 py-2 rounded-md 
                                       opacity-0 group-hover:opacity-100 transition-opacity duration-200 
                                       pointer-events-none whitespace-nowrap shadow-xl">
                            Sales History
                            {/* Little Arrow */}
                            <span className="absolute left-[-4px] top-1/2 -translate-y-1/2 border-y-4 border-y-transparent border-r-4 border-r-gray-800"></span>
                        </span>
                    </Link>   
                </div>
            )}
        </div>
    );
}

const SideMenuBtn = () => {
    const location = useLocation();

    const handleFocus = (currPage) => {
        if(location.pathname == currPage) {
            return "bg-primary-500";
        } else {
            return "bg-primary";
        }
    };

    return (
        <div className="flex flex-col h-full w-full text-white font-medium">
             <Link to="/new-sales" 
                  className={`flex items-center ${handleFocus("/new-sales")} gap-3 min-h-10 xl:h-10 2xl:h-11 lg:text-[14px] w-full rounded-tr-full
                                rounded-br-full cursor-pointer hover:bg-primary-100 hover:scale-103 transition-all mb-3`}
            >
                <div className="h-full w-2 bg-primary-500"></div>
                <div className="flex justify-between w-full">
                    <p className='text-[12px]'>TRANSACTION</p>
                    <Wallet className='mr-3' size={20} />
                </div>
            </Link>

            <Link to="/sales" 
                  className={`flex items-center ${handleFocus("/sales")} gap-3 min-h-10 xl:h-10 2xl:h-11 lg:text-[14px] w-full rounded-tr-full
                                rounded-br-full cursor-pointer hover:bg-primary-100 hover:scale-103 transition-all mb-3`}
            >
                <div className="h-full w-2 bg-primary-500"></div>
                <div className="flex justify-between w-full">
                    <p className='text-[12px]'>SALES</p>
                    <HandCoins className='mr-3' size={20} />
                </div>
            </Link>
        </div>
    );
}

export default StaffSidemenu;