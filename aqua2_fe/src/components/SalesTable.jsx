import { useState, useMemo, useEffect } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
} from '@tanstack/react-table';
import { format, parseISO } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { Calendar, Eye, X, Filter, Printer, Trash, AlertCircle, FileText, CheckCircle2, Clock, Truck, Store } from 'lucide-react'; 
import api from '../api/axios';
import LoadingAnimation from './LoadingAnimation';
import Snackbar from './Snackbar';
import AlertPopUp from './AlertPopUp';
import { useAuth } from "../contexts/AuthContext";
import { currencyFormat } from "../utils/helpers";
import clsx from 'clsx';

const SalesTable = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  // Data state
  const [data, setData] = useState([]);
  const [sorting, setSorting] = useState([]);
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [loading, setLoading] = useState(false);
  
  // Filters
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showDateRange, setShowDateRange] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [dateRangeError, setDateRangeError] = useState('');
  
  // Stats
  const [totalSales, setTotalSales] = useState(0); 

  // Modals state
  const [viewModal, setViewModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [showDailyReportModal, setShowDailyReportModal] = useState(false); 
  
  const [selectedRow, setSelectedRow] = useState(null);
  
  // Daily Report Data
  const [dailyReportData, setDailyReportData] = useState(null);
  const [dailyLoading, setDailyLoading] = useState(false);

  // Action States
  const [showSnackbar, setShowSnackbar] = useState(false);
  const [message, setMessage] = useState('');
  const [responseStatus, setResponseStatus] = useState('');
  const [refreshKey, setRefreshKey] = useState(0); 

  // --- 1. DAILY REPORT FUNCTION ---
  const handleDailyReportClick = async () => {
    setDailyLoading(true);
    const today = new Date().toISOString().split('T')[0];
    
    try {
        const params = {
            start_date: today,
            end_date: today,
            pageSize: 1000 
        };
        const res = await api.get('/sales', { params });
        const sales = res.data?.data?.data || [];
        
        let totalGross = 0;
        let totalDisc = 0;
        let transCount = sales.length;
        let productBreakdown = {};

        sales.forEach(sale => {
            totalGross += Number(sale.subtotal);
            totalDisc += Number(sale.discount);
            
            if (sale.sale_products) {
                sale.sale_products.forEach(p => {
                    const pName = p.product?.name || 'Unknown Item';
                    if (!productBreakdown[pName]) productBreakdown[pName] = 0;
                    productBreakdown[pName] += Number(p.quantity);
                });
            }
        });

        setDailyReportData({
            date: today,
            sales: sales,
            gross: totalGross,
            discount: totalDisc,
            net: totalGross - totalDisc,
            count: transCount,
            breakdown: productBreakdown
        });
        
        setShowDailyReportModal(true);

    } catch (err) {
        console.error("Failed to generate report", err);
        setMessage("Failed to generate daily report");
        setResponseStatus("error");
        setShowSnackbar(true);
    } finally {
        setDailyLoading(false);
    }
  };

  const handlePrintDaily = () => {
      window.print();
  };

  // --- 2. SAFE DELETE FUNCTION ---
  const handleDeleteClick = (row) => {
    setSelectedRow(row.original);
    setShowDeleteModal(true);
  };

  const handleDeleteSubmit = async () => {
    try {
        // FIXED: Using DELETE method correctly
        await api.delete(`/sales/${selectedRow.id}`);

        setMessage("Transaction deleted successfully");
        setResponseStatus("success");
        setShowDeleteModal(false);
        setRefreshKey(prev => prev + 1); 
        setShowSnackbar(true);

    } catch (error) {
        console.error("Delete failed:", error);
        // Error handling for 404 (Route Missing) or 500 (Server Error)
        if (error.response && error.response.status === 404) {
            setMessage("Error: DELETE route missing in api.php");
            setResponseStatus("error");
        } else {
            setMessage(error.response?.data?.message || "Failed to delete transaction");
            setResponseStatus("error");
        }
        setShowDeleteModal(false);
        setShowSnackbar(true);
    }
  };

  // --- 3. RECEIPT FUNCTION ---
  const handleReceiptClick = (row) => {
    setSelectedRow(row.original);
    setShowReceiptModal(true);
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  // FETCH DATA
  useEffect(() => {
    const fetchSales = async () => {
      setLoading(true);
      try {
        const params = {
          page: pagination.pageIndex + 1,
          pageSize: pagination.pageSize,
        };
        if (startDate) params.start_date = startDate;
        if (endDate) params.end_date = endDate;
        if (statusFilter) params.status = statusFilter;

        const res = await api.get('/sales', { params });
        setData(res.data?.data?.data || []);
        setTotalSales(Number(res.data?.total_sales_amount || 0));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchSales();
  }, [pagination.pageIndex, pagination.pageSize, startDate, endDate, statusFilter, refreshKey]);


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
    setPagination(prev => ({ ...prev, pageIndex: 0 }));
  }

  // --- COLUMNS DEFINITION ---
  const columns = useMemo(
    () => [
      {
        id: 'rowNumber',
        header: 'No.',
        cell: ({ row }) => <span className="text-gray-400 font-medium text-xs">{pagination.pageIndex * pagination.pageSize + row.index + 1}</span>,
        size: 50,
      },
      {
        accessorKey: 'created_at',
        header: 'DATE & TIME',
        cell: info => (
            <div className="flex flex-col">
                <span className="font-bold text-gray-700 text-sm">{format(parseISO(info.getValue()), "MMM dd, yyyy")}</span>
                <span className="text-xs text-gray-400 font-medium">{format(parseISO(info.getValue()), "hh:mm a")}</span>
            </div>
        ),
        size: 160,
      },
      {
        // FIXED: Changed accessorKey to check nested object OR flat key
        // This ensures names appear regardless of Controller format
        id: 'customer',
        header: 'CUSTOMER',
        accessorFn: row => row.customer?.name || row.customer_name,
        cell: info => (
            <span className="font-bold text-gray-700 uppercase text-xs tracking-wide">{info.getValue() || 'WALK-IN'}</span>
        ),
        size: 180,
      },
      {
        accessorKey: 'type',
        header: 'TRANSACTION TYPE',
        cell: info => {
            const type = info.getValue();
            const isDelivery = type === 'delivery';
            return (
                <div className={clsx(
                    'flex items-center gap-2 px-3 py-1 rounded-full w-fit font-bold text-[10px] uppercase tracking-wider border',
                    {
                        'bg-violet-50 text-violet-700 border-violet-200': isDelivery,
                        'bg-blue-50 text-blue-700 border-blue-200': !isDelivery
                    }
                )}>
                    {isDelivery ? <><Truck size={12}/> Delivery</> : <><Store size={12}/> Walk-in</>}
                </div>
            );
        },
        size: 140,
      },
      {
        // FIXED: Single Total Amount Column
        accessorKey: 'total_amount', 
        header: 'TOTAL AMOUNT',
        cell: info => {
            const amount = parseFloat(info.getValue());
            return (
                <span className="font-bold text-blue-900 text-[15px]">
                    {isNaN(amount) ? '₱0.00' : `₱${amount.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`}
                </span>
            );
        },
        size: 130,
      },
      {
        accessorKey: 'payment_status',
        header: 'STATUS',
        cell: info => {
            const status = info.getValue();
            return (
                <div className={clsx('flex items-center gap-1.5 px-3 py-1.5 w-fit rounded-full text-[11px] font-bold uppercase tracking-wide border transition-all', {
                    'bg-emerald-50 text-emerald-700 border-emerald-200 shadow-sm': status === 'paid',
                    'bg-amber-50 text-amber-700 border-amber-200 shadow-sm': status === 'pending',
                })}>
                    {status === 'paid' ? <CheckCircle2 size={12} strokeWidth={3}/> : <Clock size={12} strokeWidth={3}/>}
                    {status}
                </div>
            )
        },
        size: 120,
      },
      {
        id: 'actions',
        header: 'ACTIONS',
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <button 
                onClick={() => { setSelectedRow(row.original); setViewModal(true); }}
                className="group p-2 bg-blue-900 hover:bg-blue-700 text-white rounded-md transition-all shadow-sm"
                title="View Details"
            >
                <Eye size={16} />
            </button>

            <button 
                onClick={() => handleReceiptClick(row)}
                className="group p-2 bg-emerald-900 hover:bg-emerald-700 text-white rounded-md transition-all shadow-sm"
                title="Print Receipt"
            >
                <Printer size={16} />
            </button>

            <button 
                onClick={() => handleDeleteClick(row)}
                className="group p-2 bg-red-900 hover:bg-red-700 text-white rounded-md transition-all shadow-sm"
                title="Delete Transaction"
            >
                <Trash size={16} />
            </button>
          </div>
        ),
        size: 150,
      },
    ],
    [pagination.pageIndex, pagination.pageSize]
  );

  const table = useReactTable({
    data,
    columns,
    pageCount: Math.ceil(data.length / pagination.pageSize),
    state: { sorting, pagination },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    manualPagination: true,
  });

  return (
    <div className="w-full">
      {/* --- STYLES FOR PRINTING --- */}
      <style jsx>{`
        @media print {
            @page { margin: 0; size: auto; }
            body * { visibility: hidden; }
            .print-content, .print-content * { visibility: visible; }
            .print-content {
                position: absolute; left: 0; top: 0; width: 100%;
                background: white; color: black; padding: 20px;
            }
            .no-print { display: none !important; }
            .dashed-line { border-bottom: 1px dashed black; margin: 10px 0; width: 100%; }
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

      {/* --- HEADER CONTROLS --- */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4 bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
        
        {/* Date Filter Badge */}
        <div className="flex items-center gap-2">
            {(startDate || endDate) ? (
                <div className="flex items-center gap-2 bg-blue-50 text-blue-800 px-4 py-1.5 rounded-full text-sm font-bold border border-blue-100 shadow-sm">
                    <Calendar size={15} />
                    <span>
                        {startDate && format(new Date(startDate), 'MMM dd')} 
                        {endDate && ` - ${format(new Date(endDate), 'MMM dd')}`}
                    </span>
                    <button onClick={() => { setStartDate(''); setEndDate(''); }} className="hover:text-blue-900 bg-blue-100 rounded-full p-0.5 ml-1"><X size={12}/></button>
                </div>
            ) : (
                <span className="text-sm text-gray-500 font-medium px-2">Showing All Transactions</span>
            )}
        </div>

        <div className="flex gap-3 w-full md:w-auto">
            {/* Status Dropdown */}
            <div className='relative'>
                <select
                  value={statusFilter}
                  onChange={(e) => { setStatusFilter(e.target.value); setPagination(p => ({...p, pageIndex: 0})); }}
                  className='h-[40px] pl-3 pr-9 bg-white border border-gray-300 rounded-lg text-sm font-medium text-gray-700 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 cursor-pointer shadow-sm appearance-none'
                >
                  <option value="">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="paid">Paid</option>
                </select>
                <Filter className='absolute top-3.5 right-3 size-4 text-gray-400 pointer-events-none' />
            </div>

            {/* Date Range Button */}
            <button 
                onClick={() => setShowDateRange(true)}
                className='flex items-center gap-2 h-[40px] bg-white border border-gray-300 text-gray-700 text-sm font-bold px-5 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all shadow-sm'
            >
                  <Calendar size={16} />
                  <span>Filter Date</span>
            </button>
            
            {/* DAILY REPORT BUTTON */}
            <button 
                onClick={handleDailyReportClick}
                disabled={dailyLoading}
                className='flex items-center gap-2 h-[40px] bg-blue-900 text-white text-sm font-bold px-5 rounded-lg hover:bg-blue-800 hover:shadow-md transition-all shadow-sm disabled:opacity-50'
            >
                  {dailyLoading ? <LoadingAnimation size="sm" color="text-white"/> : <FileText size={16} />}
                  <span>Daily Report</span>
            </button>
        </div>
      </div>

      {/* --- TABLE --- */}
      <div className="min-h-[400px] bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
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
                {table.getRowModel().rows.length > 0 ? (
                table.getRowModel().rows.map(row => (
                    <tr key={row.id} className="group hover:bg-blue-50/30 transition-colors">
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
                        {loading ? <LoadingAnimation /> : (
                            <div className="flex flex-col items-center gap-2">
                                <FileText size={40} className="text-gray-300 mb-2"/>
                                <p>No transactions found for this period.</p>
                            </div>
                        )}
                    </td>
                </tr>
                )}
            </tbody>
            </table>
        </div>
      </div>

      {/* --- FOOTER TOTAL --- */}
      <div className='flex justify-between items-center px-8 py-5 bg-white border border-t-0 border-gray-200 rounded-b-xl shadow-sm mt-0'>
        <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Total Sales in View</p>
        <p className="text-2xl font-bold text-blue-900 font-mono">
          ₱ {totalSales.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
        </p>
      </div>

      {/* --- PAGINATION --- */}
      <div className="flex items-center justify-end mt-4 gap-2">
          <button
            onClick={() => table.previousPage()} 
            disabled={!table.getCanPreviousPage()}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium hover:bg-white hover:shadow-sm disabled:opacity-50 disabled:shadow-none transition-all bg-gray-50"
          >
            Previous
          </button>
          <span className="text-sm font-medium text-gray-600 px-2">
            Page {pagination.pageIndex + 1}
          </span>
          <button
            onClick={() => table.nextPage()} 
            disabled={!table.getCanNextPage()}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium hover:bg-white hover:shadow-sm disabled:opacity-50 disabled:shadow-none transition-all bg-gray-50"
          >
            Next
          </button>
      </div>


      {/* ================= MODALS ================= */}

      {/* 1. DAILY REPORT MODAL */}
      {showDailyReportModal && dailyReportData && (
        <div className="fixed inset-0 flex items-center justify-center z-[70] bg-black/50 backdrop-blur-sm overflow-y-auto pt-10 pb-10">
            <div className="bg-white w-[380px] shadow-2xl relative animate-in fade-in zoom-in duration-200">
                <button 
                    onClick={() => setShowDailyReportModal(false)} 
                    className="no-print absolute -right-3 -top-3 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600"
                >
                    <X size={18} />
                </button>

                {/* THE REPORT CONTENT */}
                <div className="print-content p-6 text-black font-mono">
                    <div className="text-center mb-4">
                        <div className="font-bold text-lg uppercase tracking-wider">AQUA SPRINGS</div>
                        <div className="text-xs uppercase">Daily Sales Report</div>
                        <div className="text-xs mt-1 font-bold">{format(parseISO(dailyReportData.date), "MMMM dd, yyyy")}</div>
                    </div>

                    <div className="dashed-line"></div>

                    {/* Summary Stats */}
                    <div className="mb-4">
                        <div className="flex justify-between text-sm mb-1">
                            <span>Total Transactions:</span>
                            <span className="font-bold">{dailyReportData.count}</span>
                        </div>
                        <div className="flex justify-between text-sm mb-1">
                            <span>Gross Sales:</span>
                            <span>{currencyFormat(dailyReportData.gross)}</span>
                        </div>
                        <div className="flex justify-between text-sm mb-1">
                            <span>Total Discounts:</span>
                            <span>-{currencyFormat(dailyReportData.discount)}</span>
                        </div>
                        <div className="border-t border-dashed border-black my-2"></div>
                        <div className="flex justify-between text-lg font-bold">
                            <span>NET SALES:</span>
                            <span>{currencyFormat(dailyReportData.net)}</span>
                        </div>
                    </div>

                    <div className="dashed-line"></div>
                    
                    {/* Product Breakdown */}
                    <div className="mb-4">
                        <p className="font-bold text-xs uppercase mb-2">Sold Items Breakdown</p>
                        {Object.entries(dailyReportData.breakdown).map(([name, qty]) => (
                            <div key={name} className="flex justify-between text-xs mb-1">
                                <span>{name}</span>
                                <span className="font-bold">x {qty}</span>
                            </div>
                        ))}
                    </div>

                    <div className="dashed-line"></div>

                    <div className="text-center mt-4">
                        <div className="text-[10px] uppercase">Generated by: {user.fname}</div>
                        <div className="text-[10px] mt-1">{new Date().toLocaleTimeString()}</div>
                    </div>
                </div>

                {/* Print Action Bar */}
                <div className="no-print p-4 bg-gray-50 border-t border-gray-100 flex gap-2 justify-center">
                    <button onClick={handlePrintDaily} className="flex items-center gap-2 bg-blue-900 text-white px-6 py-2 rounded shadow hover:bg-blue-800 transition">
                        <Printer size={16} /> Print Report
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* 2. DATE RANGE MODAL */}
      {showDateRange && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/40 backdrop-blur-sm">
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

      {/* 3. DELETE CONFIRMATION MODAL */}
      {showDeleteModal && selectedRow && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/40 backdrop-blur-sm">
            <div className="bg-white w-[400px] p-6 rounded-lg shadow-xl animate-in fade-in zoom-in duration-200">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-lg text-red-600 flex items-center gap-2"><AlertCircle size={20}/> Delete Transaction</h3>
                    <button type="button" onClick={() => setShowDeleteModal(false)}><X size={20} className="text-gray-400 hover:text-gray-600"/></button>
                </div>
                
                <p className="text-gray-600 mb-6">
                    Are you sure you want to delete the transaction for <b>{selectedRow.customer?.name || selectedRow.customer_name}</b> amount <b>₱{currencyFormat(Number(selectedRow.total_amount))}</b>? 
                    <br/><br/>
                    <span className="text-xs text-red-500 font-bold">This action cannot be undone.</span>
                </p>

                <div className="flex gap-2">
                    <button onClick={() => setShowDeleteModal(false)} className="flex-1 bg-gray-100 text-gray-700 font-bold py-2 rounded-md hover:bg-gray-200">Cancel</button>
                    <button onClick={handleDeleteSubmit} className="flex-1 bg-red-600 text-white font-bold py-2 rounded-md hover:bg-red-700">Confirm Delete</button>
                </div>
            </div>
        </div>
      )}

      {/* 4. RECEIPT MODAL (Individual) */}
      {showReceiptModal && selectedRow && (
        <div className="fixed inset-0 flex items-center justify-center z-[60] bg-black/50 backdrop-blur-sm overflow-y-auto pt-10 pb-10">
            <div className="bg-white w-[350px] shadow-2xl relative animate-in fade-in zoom-in duration-200">
                <button 
                    onClick={() => setShowReceiptModal(false)} 
                    className="no-print absolute -right-3 -top-3 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600"
                >
                    <X size={18} />
                </button>

                <div className="print-content p-5 font-mono text-sm text-black">
                    <div className="text-center mb-4">
                        <div className="font-bold text-lg uppercase tracking-wider">AQUA SPRINGS</div>
                        <div className="text-xs uppercase">Water Refilling Station</div>
                        <div className="text-xs mt-1">{format(parseISO(selectedRow.created_at), "MMM dd, yyyy - hh:mm a")}</div>
                    </div>

                    <div className="dashed-line"></div>

                    <div className="text-xs mb-2">
                        <div className="flex justify-between"><span>Trans ID:</span><span>#{selectedRow.id}</span></div>
                        <div className="flex justify-between"><span>Customer:</span><span className="uppercase font-bold">{selectedRow.customer?.name || selectedRow.customer_name}</span></div>
                        <div className="flex justify-between"><span>Cashier:</span><span className="uppercase">{selectedRow.user?.fname || selectedRow.cashier}</span></div>
                        <div className="flex justify-between"><span>Status:</span><span className="uppercase">{selectedRow.payment_status}</span></div>
                    </div>

                    <div className="dashed-line"></div>

                    <div className="flex text-xs font-bold mb-1">
                        <span className="w-8">Qty</span>
                        <span className="flex-1">Item</span>
                        <span className="w-16 text-right">Amt</span>
                    </div>

                    <div className="flex flex-col gap-1 mb-2">
                        {selectedRow.sale_products?.map((p) => (
                            <div key={p.id} className="flex text-xs">
                                <span className="w-8">{p.quantity}</span>
                                <span className="flex-1 uppercase truncate">{p.product?.name}</span>
                                <span className="w-16 text-right">
                                    {currencyFormat(Number(p.total_price))}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="dashed-line"></div>

                    <div className="text-xs flex flex-col gap-1">
                        {/* Adjusted Subtotal calculation */}
                        <div className="flex justify-between">
                            <span>Subtotal:</span>
                            <span>{currencyFormat(Number(selectedRow.total_amount) + Number(selectedRow.discount))}</span>
                        </div>
                        <div className="flex justify-between"><span>Discount:</span><span>-{currencyFormat(selectedRow.discount)}</span></div>
                        <div className="flex justify-between font-bold text-base mt-2"><span>TOTAL:</span><span>{currencyFormat(Number(selectedRow.total_amount))}</span></div>
                    </div>

                    <div className="dashed-line"></div>
                    <div className="text-center mt-4 font-bold uppercase text-xs">Thank you for your business!</div>
                </div>

                <div className="no-print p-4 bg-gray-50 border-t border-gray-100 flex gap-2 justify-center">
                    <button onClick={handlePrintReceipt} className="flex items-center gap-2 bg-blue-900 text-white px-6 py-2 rounded shadow hover:bg-blue-800 transition">
                        <Printer size={16} /> Print Receipt
                    </button>
                </div>
            </div>
        </div>
      )}

      {/* 5. VIEW MODAL (Standard View) */}
      {viewModal && selectedRow && (
         <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/40 backdrop-blur-sm p-4">
              <div className="bg-white w-full max-w-3xl rounded-lg shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="flex justify-between items-center p-5 border-b border-gray-100">
                    <h3 className="font-bold text-lg text-gray-800">Transaction Details</h3>
                    <button onClick={() => setViewModal(false)}><X size={20} className="text-gray-400 hover:text-gray-600"/></button>
                </div>
                <div className="p-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
                        <div><p className="text-xs text-gray-500 uppercase font-bold">Customer</p><p className="font-bold text-gray-800 text-lg">{selectedRow.customer?.name || selectedRow.customer_name}</p></div>
                        <div><p className="text-xs text-gray-500 uppercase font-bold">Date</p><p className="font-bold text-gray-800">{format(parseISO(selectedRow.created_at), "MMM dd, yyyy")}</p></div>
                        <div><p className="text-xs text-gray-500 uppercase font-bold">Cashier</p><p className="font-bold text-gray-800">{selectedRow.user?.fname || selectedRow.cashier}</p></div>
                        <div><p className="text-xs text-gray-500 uppercase font-bold">Status</p><span className="bg-green-100 text-green-800 text-xs font-bold px-2 py-1 rounded uppercase">{selectedRow.payment_status}</span></div>
                    </div>
                    
                    <div className="border border-gray-200 rounded-lg overflow-hidden">
                        <table className="w-full">
                            <thead className="bg-gray-50 text-xs text-gray-500 uppercase font-bold">
                                <tr>
                                    <th className="px-5 py-3 text-left">Product</th>
                                    <th className="px-5 py-3 text-right">Price</th>
                                    <th className="px-5 py-3 text-right">Qty</th>
                                    <th className="px-5 py-3 text-right">Total</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {selectedRow.sale_products?.map((p) => (
                                    <tr key={p.id}>
                                        <td className="px-5 py-3 text-sm font-medium text-gray-800">{p.product?.name}</td>
                                        <td className="px-5 py-3 text-sm text-right text-gray-600">{currencyFormat(p.product?.price)}</td>
                                        <td className="px-5 py-3 text-sm text-right text-gray-600">{p.quantity}</td>
                                        <td className="px-5 py-3 text-sm text-right font-bold text-gray-800">{currencyFormat(p.total_price)}</td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="bg-gray-50">
                                <tr>
                                    <td colSpan="3" className="px-5 py-3 text-right font-bold text-gray-600">Total Amount</td>
                                    <td className="px-5 py-3 text-right font-bold text-blue-900 text-lg">{currencyFormat(Number(selectedRow.total_amount))}</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
              </div>
         </div>
      )}

    </div>
  );
};

export default SalesTable;