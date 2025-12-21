/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useMemo, useState } from "react";
import { format, parseISO } from 'date-fns';
import { capitalizeFirst, currencyFormat } from "../../utils/helpers";
import LoadingAnimation from '../LoadingAnimation';
import { Edit, Truck, CheckCircle, Clock, Trash2, Eye } from "lucide-react"; 
import { useReactTable, getCoreRowModel, flexRender } from "@tanstack/react-table";
import api from "../../api/axios";
import clsx from "clsx";
import CourierCardsSection from "../CourierCardsSection"; 
import UpdateDeliveryModal from "../UpdateDeliveryModal";
import ViewSaleModal from "../ViewSaleModal"; 

const DeliveryTable = () => {
    // --- 1. SAFE USER CHECK (No Crash) ---
    const [isAdmin, setIsAdmin] = useState(false);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            const parsed = JSON.parse(storedUser);
            if (parsed.role === 'admin') setIsAdmin(true);
        }
    }, []);
    
    // --- STATE ---
    const [data, setData] = useState([]);
    const [statusFilter, setStatusFilter] = useState('');
    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
    const [stats, setStats] = useState({ total: 0, pending: 0, completed: 0 }); 
    const [paginationData, setPaginationData] = useState({ total: 0, last_page: 1 });
    const [loading, setLoading] = useState(false);
    
    const [selectedSale, setSelectedSale] = useState(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);

    // --- FETCH DATA ---
    const fetchSales = async () => {
        setLoading(true);
        try {
            const params = { 
                page: pagination.pageIndex + 1, 
                pageSize: pagination.pageSize 
            };
            if (statusFilter) params.status = statusFilter;
            
            const res = await api.get('/deliveries', { params }); 
            
            if (res.data) {
                setData(res.data.data || []);
                setPaginationData(res.data.meta || { total: 0, last_page: 1 });
                if (res.data.stats) setStats(res.data.stats);
            }
        } catch (error) { 
            console.error("Error fetching delivery data:", error); 
        } finally { 
            setLoading(false); 
        }
    };

    useEffect(() => { fetchSales(); }, [pagination.pageIndex, pagination.pageSize, statusFilter]);

    // --- 2. TRIGGER NOTIFICATION ON SUCCESS ---
    const handleUpdateSuccess = () => {
        fetchSales(); // Refresh the table

        // --- THE TRIGGER CODE ---
        // This fires the "order-delivered" signal to the bell immediately after you click Save.
        if (selectedSale) {
            // Calculate the correct total amount
            const total = Number(selectedSale.subtotal) - Number(selectedSale.discount) + Number(selectedSale.additional_fee);
            
            window.dispatchEvent(new CustomEvent('order-delivered', { 
                detail: { 
                    customer: selectedSale.customer?.name || selectedSale.customer_name || 'Walk-in', 
                    amount: total.toFixed(2) 
                } 
            }));
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this delivery record?")) return;
        try {
            await api.delete(`/sales/${id}`); 
            alert("Record deleted successfully");
            fetchSales();
        } catch (error) {
            console.error("Delete failed", error);
            alert("Failed to delete record");
        }
    };

    // --- COLUMNS ---
    const columns = useMemo(() => [
        { 
            id: 'rowNumber', 
            header: '#', 
            cell: ({ row }) => (pagination.pageIndex * pagination.pageSize) + row.index + 1, 
            size: 50 
        },
        { 
            id: 'customer',
            header: 'Customer Name', 
            accessorFn: row => row.customer?.name || 'Walk-in',
            cell: info => <div className="font-bold text-gray-700 text-nowrap">{capitalizeFirst(info.getValue())}</div>, 
            size: 160 
        },
        { 
            accessorKey: 'created_at', 
            header: 'Date Ordered', 
            cell: info => info.getValue() ? (
                <div className="flex flex-col">
                    <span className="font-bold text-gray-700">{format(parseISO(info.getValue()), "MMM dd, yyyy")}</span>
                    <span className="text-xs text-gray-400">{format(parseISO(info.getValue()), "hh:mm a")}</span>
                </div>
            ) : 'N/A', 
            size: 190 
        },
        { 
            id: 'amount',
            header: 'Amount', 
            accessorFn: row => (Number(row.subtotal) - Number(row.discount) + Number(row.additional_fee)),
            cell: info => <span className="font-mono font-bold text-blue-900">{currencyFormat(info.getValue() || 0)}</span>, 
            size: 150 
        },
        { 
            accessorKey: 'delivery_status', 
            header: 'Status',
            cell: info => {
                const status = info.getValue() || 'pending';
                return (
                    <div className={clsx('flex items-center gap-1.5 px-3 py-1.5 w-fit rounded-full text-[11px] font-bold uppercase tracking-wide border', {
                        'bg-amber-50 text-amber-700 border-amber-200': status === 'pending',
                        'bg-blue-50 text-blue-700 border-blue-200': status === 'out_for_delivery',
                        'bg-emerald-50 text-emerald-700 border-emerald-200': status === 'delivered',
                        'bg-red-50 text-red-700 border-red-200': status === 'cancelled',
                    })}>
                        {status === 'delivered' ? <CheckCircle size={12} /> : <Clock size={12} />}
                        {status.replace(/_/g, ' ')}
                    </div>
                );
            },
            size: 160,
        },
        { 
            id: 'courier', 
            header: 'Courier',
            accessorFn: row => row.courier ? `${row.courier.fname} ${row.courier.lname}` : null,
            cell: info => {
                const courierName = info.getValue();
                return courierName ? (
                    <span className="font-bold text-blue-600 flex items-center gap-1">
                        <Truck size={14} /> {capitalizeFirst(courierName)}
                    </span>
                ) : (
                    <span className="text-gray-400 italic text-xs">Not assigned</span>
                );
            },
            size: 180,
        },
        { 
            id: 'actions', 
            header: 'Actions', 
            cell: ({ row }) => (
            <div className="flex justify-center gap-2 w-full">
                
                {/* 1. View Receipt */}
                <button 
                    onClick={() => { setSelectedSale(row.original); setIsViewModalOpen(true); }} 
                    className="p-2 bg-gray-100 text-gray-600 rounded hover:bg-gray-200 transition-colors"
                    title="View Receipt"
                >
                    <Eye size={18} /> 
                </button>

                {/* 2. Edit / Assign Courier */}
                <button 
                    onClick={() => { setSelectedSale(row.original); setIsEditModalOpen(true); }} 
                    className="p-2 bg-blue-50 text-blue-600 rounded hover:bg-blue-100 transition-colors"
                    title="Edit / Assign Courier"
                >
                    <Edit size={18} />
                </button>

                {/* 3. Delete Button (VISIBLE ONLY IF ADMIN) */}
                {isAdmin && (
                    <button 
                        onClick={() => handleDelete(row.original.id)}
                        className="p-2 bg-red-50 text-red-600 rounded hover:bg-red-100 transition-colors"
                        title="Delete Record"
                    >
                        <Trash2 size={18} />
                    </button>
                )}
            </div>
        ), size: 140 },
    ], [pagination.pageIndex, pagination.pageSize, isAdmin]);

    const table = useReactTable({ 
        data, 
        columns, 
        pageCount: paginationData.last_page, 
        state: { pagination }, 
        manualPagination: true, 
        onPaginationChange: setPagination, 
        getCoreRowModel: getCoreRowModel() 
    });

    return (
        <div className="w-full h-full flex flex-col gap-4">
            <CourierCardsSection summary={stats} />

            <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm border border-gray-200">
                <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                    <Truck className="text-primary"/> Delivery List
                </h2>
                <select 
                    value={statusFilter} 
                    onChange={(e) => { setStatusFilter(e.target.value); setPagination(prev => ({...prev, pageIndex: 0})); }} 
                    className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-blue-500"
                >
                    <option value="">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="out_for_delivery">Out for Delivery</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                </select>
            </div>

            <div className="flex-1 bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden flex flex-col">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            {table.getHeaderGroups().map(headerGroup => (
                                <tr key={headerGroup.id}>{headerGroup.headers.map(header => (
                                    <th key={header.id} className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                        {flexRender(header.column.columnDef.header, header.getContext())}
                                    </th>
                                ))}</tr>
                            ))}
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? <tr><td colSpan={7} className="py-20 text-center"><LoadingAnimation /></td></tr> :
                            (data.length > 0 ? table.getRowModel().rows.map(row => (
                                <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                                    {row.getVisibleCells().map(cell => (
                                        <td key={cell.id} className="px-6 py-4 text-sm whitespace-nowrap">
                                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                        </td>
                                    ))}
                                </tr>
                            )) : (
                                <tr><td colSpan={7} className="py-20 text-center text-gray-400">No delivery records found.</td></tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="p-4 border-t border-gray-200 flex justify-between items-center bg-gray-50">
                    <span className="text-sm text-gray-500">
                        Page {pagination.pageIndex + 1} of {paginationData.last_page}
                    </span>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setPagination(prev => ({ ...prev, pageIndex: Math.max(0, prev.pageIndex - 1) }))}
                            disabled={pagination.pageIndex === 0}
                            className="px-3 py-1 border rounded bg-white hover:bg-gray-50 disabled:opacity-50 text-sm"
                        >
                            Previous
                        </button>
                        <button
                            onClick={() => setPagination(prev => ({ ...prev, pageIndex: Math.min(paginationData.last_page - 1, prev.pageIndex + 1) }))}
                            disabled={pagination.pageIndex + 1 >= paginationData.last_page}
                            className="px-3 py-1 border rounded bg-white hover:bg-gray-50 disabled:opacity-50 text-sm"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>

            {/* --- MODALS --- */}
            <UpdateDeliveryModal 
                isOpen={isEditModalOpen} 
                onClose={() => { setIsEditModalOpen(false); setSelectedSale(null); }} 
                sale={selectedSale} 
                onSuccess={handleUpdateSuccess} 
            />

            <ViewSaleModal 
                isOpen={isViewModalOpen}
                onClose={() => { setIsViewModalOpen(false); setSelectedSale(null); }}
                saleId={selectedSale?.id}
            />
        </div>
    );
};
export default DeliveryTable;