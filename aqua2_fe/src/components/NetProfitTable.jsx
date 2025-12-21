import { useState, useMemo, useEffect } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
} from '@tanstack/react-table';
import { Calendar, X, Printer, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import { format } from 'date-fns';
import api from '../api/axios';
import Snackbar from './Snackbar';
import LoadingAnimation from './LoadingAnimation';
import AlertPopUp from './AlertPopUp';
import { useAuth } from "../contexts/AuthContext";
import clsx from 'clsx';

const NetProfitTable = () => {
  const { user } = useAuth();

  // --- DATA STATE ---
  const [data, setData] = useState([]);
  const [sorting, setSorting] = useState([]);
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 12 }); // Default to 12 rows (monthly view)
  const [loading, setLoading] = useState(true);

  // --- FILTER STATE ---
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showDateRange, setShowDateRange] = useState(false);
  const [dateRangeError, setDateRangeError] = useState('');

  // --- FEEDBACK STATE ---
  const [message, setMessage] = useState('');
  const [responseStatus, setResponseStatus] = useState('');
  const [showSnackbar, setShowSnackbar] = useState(false);
  const [totalProfit, setTotalProfit] = useState(0);

  // --- HANDLERS ---
  
  const handlePrint = () => {
    window.print();
  };

  const handleDateRangeSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const start = formData.get('start_date');
    const end = formData.get('end_date');
    
    if (start && end && new Date(end) < new Date(start)) {
      setDateRangeError('End date cannot be earlier than start date');
      return;
    }
    setDateRangeError('');
    setStartDate(start);
    setEndDate(end);
    setShowDateRange(false);
  }

  const clearDateFilter = () => {
    setStartDate('');
    setEndDate('');
  }

  // --- FETCH DATA ---
  useEffect(() => {
    const fetchProfitData = async () => {
      setLoading(true);
      try {
        const params = {};
        
        // We use start/end date now for flexibility (Monthly/Quarterly/Yearly)
        if (startDate) params.start_date = startDate;
        if (endDate) params.end_date = endDate;

        // NOTE: Ensure your backend supports date ranges on '/profit'
        // If it only supports 'year', you might need to adjust the backend logic
        const res = await api.get('/profit', { params }); 

        const fetchedData = res.data?.data || [];
        setData(fetchedData);
        
        // Calculate total net profit for the footer
        // If the API provides a total, use that. Otherwise calculate it.
        const total = res.data?.net_profit 
            ? Number(res.data.net_profit)
            : fetchedData.reduce((acc, curr) => acc + (Number(curr.net_profit) || 0), 0);
            
        setTotalProfit(total);

      } catch (err) {
        console.error("Failed to fetch profit reports:", err);
        setMessage(err.response?.data?.message || 'Failed to fetch data');
        setResponseStatus('error');
        setShowSnackbar(true);
      } finally {
        setLoading(false);
      }
    };

    fetchProfitData();
  }, [startDate, endDate]);

  // --- COLUMNS ---
  const columns = useMemo(
    () => [
      {
        id: 'rowNumber',
        header: 'No.',
        cell: ({ row }) => <span className="text-gray-400 font-medium text-xs">{row.index + 1}</span>,
        size: 50,
      },
      {
        accessorKey: 'month', // Assuming API returns 'month' or 'date'
        header: 'DATE',
        cell: info => {
            const val = info.getValue();
            // Try to format it nicely if it's a date string
            try {
                const dateObj = new Date(val);
                // Check if valid date
                if (!isNaN(dateObj.getTime())) {
                     // If it looks like "2025-01", format to "January 2025"
                     // If your API returns "2025-01", parsing might depend on browser, 
                     // usually better to parse specifically if it's YYYY-MM
                     return <span className="font-bold text-gray-700 text-sm">{val}</span>;
                }
                return <span className="font-bold text-gray-700 text-sm">{val}</span>;
            } catch (e) {
                return val;
            }
        },
        size: 200,
      },
      {
        accessorKey: 'total_sales',
        header: 'SALES',
        cell: info => (
          <span className="font-mono font-bold text-blue-700 text-[15px]">
             {Number(info.getValue() || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
          </span>
        ),
        size: 180,
      },
      {
        accessorKey: 'total_expenses',
        header: 'EXPENSES',
        cell: info => (
          <span className="font-mono font-bold text-red-700 text-[15px]">
             {Number(info.getValue() || 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
          </span>
        ),
        size: 180,
      },
      {
        accessorKey: 'net_profit',
        header: 'NET PROFIT',
        cell: info => {
            const val = Number(info.getValue() || 0);
            const isPositive = val >= 0;
            return (
                <div className={clsx("flex items-center gap-2 font-mono font-bold text-[15px]", {
                    'text-emerald-600': isPositive,
                    'text-red-600': !isPositive
                })}>
                    {isPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                    {val.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                </div>
            );
        },
        size: 200,
      },
    ],
    []
  );

  const table = useReactTable({
    data,
    columns,
    state: { sorting, pagination },
    onSortingChange: setSorting,
    onPaginationChange: setPagination, // Allow pagination
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <div className="w-full">
      {/* --- PRINT STYLES --- */}
      <style jsx>{`
        @media print {
            @page { margin: 15mm; size: auto; }
            body * { visibility: hidden; }
            .print-container, .print-container * { visibility: visible; }
            .print-container {
                position: absolute; left: 0; top: 0; width: 100%;
                background: white; color: black;
            }
            .no-print { display: none !important; }
            
            /* Print Header Styling */
            .print-header { display: block !important; margin-bottom: 30px; border-bottom: 2px solid #000; padding-bottom: 10px; }
            .table-print { width: 100%; border-collapse: collapse; }
            .table-print th { border-bottom: 1px solid #000; text-align: left; padding: 10px; font-size: 12px; }
            .table-print td { border-bottom: 1px solid #ddd; padding: 10px; font-size: 12px; }
        }
      `}</style>

      {showSnackbar && (
        <Snackbar 
          message={message}
          type={responseStatus}
          onClose={() => setShowSnackbar(false)}
        />
      )}

      {user.role === 'admin' && !showSnackbar && <AlertPopUp />}

      {/* --- HEADER CONTROLS (Hidden on Print) --- */}
      <div className="no-print flex flex-col md:flex-row justify-between items-center mb-6 gap-4 bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
        
        {/* Date Filter Badge */}
        <div className="flex items-center gap-2">
            {(startDate || endDate) ? (
                <div className="flex items-center gap-2 bg-emerald-50 text-emerald-800 px-4 py-1.5 rounded-full text-sm font-bold border border-emerald-100 shadow-sm">
                    <Calendar size={15} />
                    <span>
                        {startDate && format(new Date(startDate), 'MMM dd')} 
                        {endDate && ` - ${format(new Date(endDate), 'MMM dd')}`}
                    </span>
                    <button onClick={clearDateFilter} className="hover:text-emerald-900 bg-emerald-100 rounded-full p-0.5 ml-1"><X size={12}/></button>
                </div>
            ) : (
                <span className="text-sm text-gray-500 font-medium px-2">Showing Profit Reports</span>
            )}
        </div>

        <div className="flex gap-3 w-full md:w-auto">
            {/* Filter Date Button */}
            <button 
                onClick={() => setShowDateRange(true)}
                className='flex items-center gap-2 h-[40px] bg-white border border-gray-300 text-gray-700 text-sm font-bold px-5 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all shadow-sm'
            >
                  <Calendar size={16} />
                  <span>Filter Date</span>
            </button>
            
            {/* PRINT BUTTON */}
            <button 
                onClick={handlePrint}
                className='flex items-center gap-2 h-[40px] bg-blue-900 text-white text-sm font-bold px-5 rounded-lg hover:bg-blue-800 hover:shadow-md transition-all shadow-sm'
            >
                  <Printer size={18} strokeWidth={2.5} />
                  <span>Print Report</span>
            </button>
        </div>
      </div>

      {/* --- PRINT CONTAINER --- */}
      <div className="print-container">
        
        {/* PRINT HEADER */}
        <div className="print-header hidden">
            <h1 className="text-2xl font-bold uppercase tracking-wide">Aqua Springs - Profit Report</h1>
            <div className="flex justify-between mt-4 text-sm font-mono text-gray-600">
                <span>Generated By: {user.fname} {user.lname}</span>
                <span>Date: {new Date().toLocaleString()}</span>
            </div>
        </div>

        {/* TABLE */}
        <div className="min-h-[400px] bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-100 table-print">
                <thead className="bg-gray-50">
                    {table.getHeaderGroups().map(headerGroup => (
                    <tr key={headerGroup.id}>
                        {headerGroup.headers.map(header => (
                        <th key={header.id} className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">
                            {header.isPlaceholder ? null : flexRender(header.column.columnDef.header, header.getContext())}
                        </th>
                        ))}
                    </tr>
                    ))}
                </thead>
                <tbody className="bg-white divide-y divide-gray-50">
                    {loading ? (
                        <tr>
                            <td colSpan={columns.length} className="px-6 py-16 text-center text-gray-400">
                                <LoadingAnimation />
                            </td>
                        </tr>
                    ) : table.getRowModel().rows.length > 0 ? (
                    table.getRowModel().rows.map(row => (
                        <tr key={row.id} className="group hover:bg-gray-50/50 transition-colors">
                        {row.getVisibleCells().map(cell => (
                            <td key={cell.id} className="px-6 py-4 whitespace-nowrap text-sm">
                            {flexRender(cell.column.columnDef.cell, cell.getContext())}
                            </td>
                        ))}
                        </tr>
                    ))
                    ) : (
                    <tr>
                        <td colSpan={columns.length} className="px-6 py-16 text-center text-gray-400">
                            <div className="flex flex-col items-center gap-2">
                                <DollarSign size={40} className="text-gray-300 mb-2"/>
                                <p>No profit records available.</p>
                            </div>
                        </td>
                    </tr>
                    )}
                </tbody>
                </table>
            </div>
        </div>

        {/* --- FOOTER TOTAL --- */}
        <div className='flex justify-between items-center px-8 py-5 bg-white border border-t-0 border-gray-200 rounded-b-xl shadow-sm mt-0'>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Total Net Profit</p>
            <p className={clsx("text-2xl font-bold font-mono", {
                'text-emerald-700': totalProfit >= 0,
                'text-red-700': totalProfit < 0
            })}>
            ₱ {Number(totalProfit).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
        </div>
      </div>

      {/* ================= MODALS ================= */}

      {/* 1. DATE RANGE MODAL (Replaces simple Year Picker) */}
      {showDateRange && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/40 backdrop-blur-sm no-print">
            <form onSubmit={handleDateRangeSubmit} className="bg-white w-[350px] p-6 rounded-lg shadow-xl animate-in fade-in zoom-in duration-200">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-lg text-gray-800">Filter by Date</h3>
                    <button type="button" onClick={() => setShowDateRange(false)}><X size={20} className="text-gray-400 hover:text-gray-600"/></button>
                </div>
                <div className="space-y-4">
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase">Start Date</label>
                        <input type="date" name="start_date" defaultValue={startDate} className="w-full border border-gray-300 rounded-md px-3 py-2 mt-1 focus:border-blue-500 outline-none" />
                    </div>
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase">End Date</label>
                        <input type="date" name="end_date" defaultValue={endDate} className="w-full border border-gray-300 rounded-md px-3 py-2 mt-1 focus:border-blue-500 outline-none" />
                    </div>
                    {dateRangeError && <p className="text-red-500 text-xs">{dateRangeError}</p>}
                    <button type="submit" className="w-full bg-blue-900 text-white font-bold py-2 rounded-md hover:bg-blue-800 mt-2">Apply Filter</button>
                </div>
            </form>
        </div>
      )}

    </div>
  );
};

export default NetProfitTable;