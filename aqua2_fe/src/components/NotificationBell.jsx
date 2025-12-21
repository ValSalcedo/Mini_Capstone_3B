import { useState, useEffect } from 'react';
import { Bell, Truck, CheckCircle, Clock } from 'lucide-react';

const NotificationBell = () => {
    // Initial State - Matches your dashboard transaction history
    const [notifications, setNotifications] = useState([
        { id: 'h-1', customer: 'Bane', amount: '310.00', status: 'Delivered', time: '15 mins ago', isUnread: false },
        { id: 'h-2', customer: 'Bruno', amount: '310.00', status: 'Delivered', time: '30 mins ago', isUnread: false },
    ]);

    const [isOpen, setIsOpen] = useState(false);
    const unreadCount = notifications.filter(n => n.isUnread).length;

    // Cross-Tab Listener for real-time updates
    useEffect(() => {
        const handleStorageChange = (e) => {
            if (e.key === 'new_delivery_notification' && e.newValue) {
                const data = JSON.parse(e.newValue);
                const newNotif = {
                    id: data.id,
                    customer: data.customer,
                    amount: data.amount,
                    status: 'Delivered',
                    time: 'Just now',
                    isUnread: true 
                };
                setNotifications(prev => [newNotif, ...prev]);
            }
        };
        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, []);

    return (
        <div className="relative">
            {/* The Bell Icon - Deep Navy Active State */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`relative p-2.5 rounded-xl transition-all duration-300 ${
                    isOpen ? 'bg-[#082f49] text-white shadow-lg' : 'text-slate-300 hover:bg-white/10'
                }`}
            >
                <Bell size={22} className={unreadCount > 0 ? 'animate-swing' : ''} />
                {unreadCount > 0 && (
                    <span className="absolute top-1.5 right-1.5 h-4 w-4 bg-rose-500 rounded-full text-[9px] flex items-center justify-center font-black border-2 border-[#031c2e] shadow-md animate-bounce">
                        {unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 mt-4 w-[380px] bg-white rounded-2xl shadow-2xl border border-slate-100 z-50 overflow-hidden origin-top-right animate-in fade-in zoom-in-95 duration-200">
                    
                    {/* Header - Aqua Deep Navy Theme */}
                    <div className="bg-[#082f49] px-5 py-5 flex justify-between items-center">
                        <div>
                            <h3 className="font-black text-white text-sm tracking-widest uppercase">Delivery Alerts</h3>
                            <p className="text-[10px] text-sky-200 font-bold mt-0.5 opacity-80 uppercase tracking-tighter">
                                {unreadCount} New notifications
                            </p>
                        </div>
                        <button
                            className="text-[10px] font-black text-white hover:text-sky-400 uppercase tracking-widest transition-colors"
                            onClick={() => setNotifications(prev => prev.map(n => ({...n, isUnread: false})))}
                        >
                            Mark Read
                        </button>
                    </div>

                    {/* Notification List Content */}
                    <div className="max-h-[420px] overflow-y-auto scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
                        {notifications.length > 0 ? notifications.map((notif) => (
                            <div
                                key={notif.id}
                                className={`p-4 border-b border-slate-50 hover:bg-slate-50/80 transition-all cursor-pointer group relative ${
                                    notif.isUnread ? 'bg-sky-50/40' : 'bg-white'
                                }`}
                            >
                                <div className="flex gap-4">
                                    <div className={`h-11 w-11 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm transition-transform group-hover:scale-110 ${
                                        notif.isUnread ? 'bg-sky-500 text-white' : 'bg-[#082f49] text-sky-200'
                                    }`}>
                                        <Truck size={20} />
                                    </div>

                                    <div className="flex-1 min-w-0 text-left">
                                        <div className="flex justify-between items-start mb-0.5">
                                            <p className="text-xs font-black text-slate-800 uppercase tracking-tight">
                                                Order Delivered
                                            </p>
                                            <span className="text-[9px] font-bold text-slate-400 flex items-center gap-1 uppercase">
                                                <Clock size={10} /> {notif.time}
                                            </span>
                                        </div>
                                        <p className="text-[11px] text-slate-500 mb-2 truncate font-medium">
                                            Delivered to <span className="font-black text-slate-700">{notif.customer}</span>
                                        </p>
                                        <div className="flex items-center gap-2">
                                            {/* Amount Badge - Emerald Styling */}
                                            <span className="text-[11px] font-black text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-500">
                                                ₱{notif.amount}
                                            </span>
                                            {/* Status Badge - Grey Styling */}
                                            <span className="flex items-center gap-1 text-[9px] font-black text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full uppercase tracking-tighter">
                                                <CheckCircle size={10} className="text-emerald-500" /> {notif.status}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )) : (
                            <div className="py-12 text-center text-slate-400 italic text-sm">No recent alerts found</div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationBell;