import React from 'react';
import { Truck, Clock, CheckCircle, Wallet, ArrowUpRight, ShieldCheck, Activity, Zap } from 'lucide-react';
import { currencyFormat } from "../utils/helpers";

const CourierCardsSection = ({ summary }) => {
    // Math logic for earnings
    const earnings = (summary?.completed || 0) * 10;
    const lastUpdate = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const cards = [
        {
            title: "Total Assigned",
            value: summary?.total || 0,
            icon: <Truck size={20} />,
            color: "blue",
            accent: "border-b-blue-600",
            iconColor: "text-blue-600",
            iconBg: "bg-blue-50",
            detail: "LIFETIME TASKLOAD",
            progress: 100 
        },
        {
            title: "Pending",
            value: summary?.pending || 0,
            icon: <Clock size={20} />,
            color: "amber",
            accent: "border-b-amber-500",
            iconColor: "text-amber-600",
            iconBg: "bg-amber-50",
            detail: "ACTIVE FULFILLMENT",
            isPulse: summary?.pending > 0,
            // Restored pending progress calculation
            progress: summary?.total > 0 ? (summary?.pending / summary?.total) * 100 : 0 
        },
        {
            title: "Completed",
            value: summary?.completed || 0,
            icon: <CheckCircle size={20} />,
            color: "emerald",
            accent: "border-b-emerald-500",
            iconColor: "text-emerald-600",
            iconBg: "bg-emerald-50",
            detail: "FULFILLMENT RATE",
            progress: summary?.total > 0 ? (summary?.completed / summary?.total) * 100 : 0
        }
    ];

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {cards.map((card, index) => (
                <div 
                    key={index} 
                    className={`bg-white p-6 rounded-[24px] shadow-sm border border-slate-100 border-b-4 ${card.accent} flex flex-col justify-between transition-all duration-500 hover:shadow-xl hover:-translate-y-2 relative overflow-hidden group`}
                >
                    {/* Background decorative watermark icon */}
                    <div className="absolute -right-4 -bottom-4 opacity-[0.02] text-black group-hover:scale-125 transition-transform duration-700">
                        {React.cloneElement(card.icon, { size: 120 })}
                    </div>

                    <div className="relative z-10 flex justify-between items-start">
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <Activity size={12} className={card.iconColor} />
                                {/* Title: Pure Black */}
                                <p className="text-[10px] font-black text-black uppercase tracking-[0.2em]">{card.title}</p>
                            </div>
                            {/* Value: Pure Black */}
                            <p className="text-5xl font-black text-black tracking-tighter tabular-nums">{card.value}</p>
                        </div>
                        
                        {/* Dynamic Progress Ring (Now included for Pending) */}
                        <div className="relative flex items-center justify-center">
                            <svg className="w-14 h-14 transform -rotate-90">
                                <circle cx="28" cy="28" r="24" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-slate-50" />
                                <circle 
                                    cx="28" cy="28" r="24" stroke="currentColor" strokeWidth="4" fill="transparent" 
                                    strokeDasharray={150.8} 
                                    strokeDashoffset={150.8 - (150.8 * (card.progress / 100))}
                                    className={`${card.iconColor} transition-all duration-1000 ease-out`} 
                                />
                            </svg>
                            <div className={`absolute ${card.iconBg} ${card.iconColor} p-2 rounded-full`}>
                                {React.cloneElement(card.icon, { size: 18 })}
                            </div>
                            {card.isPulse && (
                                <span className="absolute top-0 right-0 flex h-3 w-3">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-amber-500"></span>
                                </span>
                            )}
                        </div>
                    </div>
                    
                    <div className="relative z-10 mt-6 flex items-center justify-between">
                         {/* Detail label: Pure Black */}
                         <span className="text-[10px] font-black text-black uppercase tracking-widest bg-slate-100 px-2 py-1 rounded-md">{card.detail}</span>
                         <div className="flex items-center gap-1 text-[9px] font-bold text-slate-400">
                             <Zap size={10} className="text-blue-400" />
                             <span>SYNC: {lastUpdate}</span>
                         </div>
                    </div>
                </div>
            ))}

            {/* HIGH-CONTRAST EARNINGS CARD */}
            <div className="bg-[#082f49] p-7 rounded-[24px] shadow-2xl shadow-blue-900/30 flex flex-col justify-between text-white relative overflow-hidden group border border-white/5 transition-all duration-500 hover:-translate-y-2">
                <div className="relative z-10 flex justify-between items-start">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <ShieldCheck size={16} className="text-sky-400 animate-pulse" />
                            <p className="text-[10px] font-black text-white uppercase tracking-[0.25em]">Verified Payout</p>
                        </div>
                        <p className="text-5xl font-black bg-gradient-to-r from-white to-sky-300 bg-clip-text text-transparent tracking-tighter tabular-nums drop-shadow-sm">
                            {currencyFormat(earnings)}
                        </p>
                    </div>
                    <div className="bg-white/10 p-4 rounded-2xl border border-white/10 backdrop-blur-xl group-hover:bg-sky-500/20 transition-all duration-500 shadow-xl">
                        <Wallet size={26} className="text-sky-300" />
                    </div>
                </div>
                
                <div className="relative z-10 flex items-center gap-3 mt-8">
                    <div className="flex items-center text-[10px] font-black text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-3 py-1.5 rounded-full backdrop-blur-md">
                        <ArrowUpRight size={14} className="mr-1.5" />
                        <span>ACTIVE PERFORMANCE</span>
                    </div>
                    <div className="ml-auto text-right">
                        <p className="text-[10px] font-black text-white tracking-widest">₱10.00 / DEL</p>
                    </div>
                </div>

                <div className="absolute -top-24 -left-24 w-48 h-48 bg-sky-500/20 rounded-full blur-[100px] group-hover:bg-sky-500/40 transition-all duration-1000"></div>
                <div className="absolute top-0 right-0 w-full h-full bg-[radial-gradient(circle_at_top_right,rgba(56,189,248,0.1),transparent)] pointer-events-none"></div>
            </div>
        </div>
    );
};

export default CourierCardsSection;