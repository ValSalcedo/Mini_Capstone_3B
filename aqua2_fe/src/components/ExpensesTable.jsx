import { useState, useMemo, useEffect } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
} from '@tanstack/react-table';
import { X, Calendar, Trash, Pencil, Wallet, User, Plus, AlertCircle, Printer, Save } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import api from '../api/axios';
import Snackbar from './Snackbar';
import LoadingAnimation from './LoadingAnimation';
import AlertPopUp from './AlertPopUp';
import { useAuth } from "../contexts/AuthContext";

const ExpensesTable = () => {
  const { user } = useAuth();

  // --- DATA STATE ---
  const [data, setData] = useState([]);
  const [sorting, setSorting] = useState([]);
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [loading, setLoading] = useState(true);
  
  // --- FILTER STATE ---
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [showDateRange, setShowDateRange] = useState(false);
  const [dateRangeError, setDateRangeError] = useState('');

  // --- MODAL STATE ---
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false); // NEW: Edit Modal State
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);

  // --- FORM STATE ---
  const [newExpense, setNewExpense] = useState({ description: '', amount: '' });
  const [editExpense, setEditExpense] = useState({ description: '', amount: '' }); // NEW: Edit Form Data

  // --- FEEDBACK STATE ---
  const [message, setMessage] = useState('');
  const [responseStatus, setResponseStatus] = useState('');
  const [showSnackbar, setShowSnackbar] = useState(false);
  const [totalExpenses, setTotalExpenses] = useState('');
  const [paginationData, setPaginationData] = useState({ total: 0, last_page: 1 });
  const [refreshKey, setRefreshKey] = useState(0);

  // --- HANDLERS ---

  const handlePrint = () => {
    window.print();
  };

  const handleChangeInput = (e) => {
    const { name, value } = e.target;
    setNewExpense(prev => ({
      ...prev, 
      [name]: name === 'amount' ? (value === '' ? null : Number(value)) : value
    }));
  };

  // NEW: Handle Edit Inputs
  const handleEditInput = (e) => {
    const { name, value } = e.target;
    setEditExpense(prev => ({
      ...prev, 
      [name]: name === 'amount' ? (value === '' ? null : Number(value)) : value
    }));
  };

  // NEW: Open Edit Modal
  const handleEditClick = (row) => {
    setSelectedRow(row.original);
    setEditExpense({
        description: row.original.description,
        amount: row.original.amount
    });
    setShowEditModal(true);
  };

  // NEW: Submit Edit
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    try {
        await api.put(`/expenses/${selectedRow.id}`, editExpense);
        
        setMessage("Expense updated successfully");
        setResponseStatus("success");
        setShowEditModal(false);
        setRefreshKey(prev => prev + 1);
        setShowSnackbar(true);
    } catch (error) {
        console.error(error);
        setMessage(error.response?.data?.message || "Failed to update expense");
        setResponseStatus("error");
        setShowSnackbar(true);
    }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post('/expense', newExpense);
      setMessage(response.data?.message);
      setResponseStatus('success');
      setShowAddModal(false);
      setNewExpense({ description: '', amount: '' });
      setRefreshKey(prev => prev + 1); 
      setShowSnackbar(true);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to add expense');
      setResponseStatus('error');
      setShowSnackbar(true);
    }
  };

  const handleDeleteClick = (row) => {
    setSelectedRow(row.original);
    setShowDeleteModal(true);
  };

  const handleDeleteSubmit = async () => {
    try {
        await api.patch(`/expenses/delete/${selectedRow.id}`);
        setMessage("Expense deleted successfully");
        setResponseStatus("success");
        setShowDeleteModal(false);
        setRefreshKey(prev => prev + 1);
        setShowSnackbar(true);
    } catch (error) {
        console.error("Delete failed:", error);
        if (error.response && error.response.status === 404) {
            setMessage("Error: Backend route not found. Check api.php");
            setResponseStatus("error");
        } else {
            setMessage(error.response?.data?.message || "Failed to delete expense");
            setResponseStatus("error");
        }
        setShowDeleteModal(false);
        setShowSnackbar(true);
    }
  };

  const handleDateRangeSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const startDateValue = formData.get('start_date');
    const endDateValue = formData.get('end_date');
    
    if (startDateValue && endDateValue && new Date(endDateValue) < new Date(startDateValue)) {
      setDateRangeError('End date cannot be earlier than start date');
      return;
    }
    
    setDateRangeError('');
    setStartDate(startDateValue);
    setEndDate(endDateValue);
    setShowDateRange(false);
    setPagination(prev => ({ ...prev, pageIndex: 0 }));
  }

  const clearDateFilter = () => {
    setStartDate('');
    setEndDate('');
    setPagination(prev => ({ ...prev, pageIndex: 0 }));
  }

  // --- FETCH DATA ---
  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const params = {
        page: pagination.pageIndex + 1,
        per_page: pagination.pageSize,
      };
      
      if (startDate) params.start_date = startDate;
      if (endDate) params.end_date = endDate;

      const response = await api.get('/expenses', { params });
      
      setData(response.data?.data?.data || []);
      setTotalExpenses(response.data?.total_expenses);
      setPaginationData({
        total: response.data?.total || 0,
        last_page: response.data?.last_page || 1,
      });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, [pagination.pageIndex, pagination.pageSize, startDate, endDate, refreshKey]);

  // --- COLUMNS ---
  const columns = useMemo(
    () => [
      {
        id: 'rowNumber',
        header: '#',
        cell: ({ row }) => <span className="text-gray-400 font-medium text-xs">{pagination.pageIndex * pagination.pageSize + row.index + 1}</span>,
        size: 50,
      },
      {
        accessorKey: 'created_at',
        header: 'DATE PAID',
        cell: info => (
            info.getValue() ? <span className="font-bold text-gray-700 text-sm">{format(parseISO(info.getValue()), "MMM dd, yyyy")}</span> : '-'
        ),
        size: 150,
      },
      {
        accessorKey: 'description',
        header: 'DESCRIPTION',
        cell: info => <span className="font-bold text-gray-800 uppercase text-xs tracking-wide">{info.getValue() || '-'}</span>,
        size: 250,
      },
      {
        accessorKey: 'amount',
        header: 'AMOUNT',
        cell: info => (
          <span className="font-mono font-bold text-orange-800 text-[15px]">
             {Number(info.getValue()).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        ),
        size: 160,
      },
      {
        id: 'name',
        accessorFn: row => row.user ? `${row.user.fname} ${row.user.lname}` : 'System',
        header: 'RECORDED BY',
        cell: info => (
            <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center font-bold text-xs border border-orange-100">
                    <User size={14}/>
                </div>
                <span className="text-gray-600 text-xs font-medium uppercase">{info.getValue()}</span>
            </div>
        ),
        size: 200,
      },
      {
        id: 'actions',
        header: 'ACTIONS',
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <button 
                onClick={() => handleEditClick(row)}
                className="group p-2 bg-blue-900 hover:bg-blue-700 text-white rounded-md transition-all shadow-sm"
                title="Edit Expense"
            >
                <Pencil size={16} />
            </button>

            <button 
                onClick={() => handleDeleteClick(row)}
                className="group p-2 bg-red-900 hover:bg-red-700 text-white rounded-md transition-all shadow-sm"
                title="Delete Expense"
            >
                <Trash size={16} />
            </button>
          </div>
        ),
        size: 120,
      },
    ],
    [pagination.pageIndex, pagination.pageSize]
  );

  const table = useReactTable({
    data,
    columns,
    pageCount: paginationData.last_page,
    state: { sorting, pagination },
    manualPagination: true,
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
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
            td:last-child, th:last-child { display: none; }
            .print-header { display: block !important; margin-bottom: 20px; padding-bottom: 10px; border-bottom: 2px solid #000; }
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
      <div className="no-print flex flex-col md:flex-row justify-between items-center mb-6 gap-4 bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
        <div className="flex items-center gap-2">
            {(startDate || endDate) ? (
                <div className="flex items-center gap-2 bg-orange-50 text-orange-800 px-4 py-1.5 rounded-full text-sm font-bold border border-orange-100 shadow-sm">
                    <Calendar size={15} />
                    <span>
                        {startDate && format(new Date(startDate), 'MMM dd')} 
                        {endDate && ` - ${format(new Date(endDate), 'MMM dd')}`}
                    </span>
                    <button onClick={clearDateFilter} className="hover:text-orange-900 bg-orange-100 rounded-full p-0.5 ml-1"><X size={12}/></button>
                </div>
            ) : (
                <span className="text-sm text-gray-500 font-medium px-2">Showing All Expenses</span>
            )}
        </div>

        <div className="flex gap-3 w-full md:w-auto">
            <button 
                onClick={() => setShowDateRange(true)}
                className='flex items-center gap-2 h-[40px] bg-white border border-gray-300 text-gray-700 text-sm font-bold px-5 rounded-lg hover:bg-gray-50 hover:border-gray-400 transition-all shadow-sm'
            >
                  <Calendar size={16} />
                  <span>Filter Date</span>
            </button>
            
            <button 
                onClick={handlePrint}
                className='flex items-center gap-2 h-[40px] bg-emerald-600 text-white text-sm font-bold px-5 rounded-lg hover:bg-emerald-700 hover:shadow-md transition-all shadow-sm'
            >
                  <Printer size={18} strokeWidth={2.5} />
                  <span>Print Report</span>
            </button>

            <button 
                onClick={() => setShowAddModal(true)}
                className='flex items-center gap-2 h-[40px] bg-blue-900 text-white text-sm font-bold px-5 rounded-lg hover:bg-blue-800 hover:shadow-md transition-all shadow-sm'
            >
                  <Plus size={18} strokeWidth={3} />
                  <span>Add Expense</span>
            </button>
        </div>
      </div>

      {/* --- PRINT CONTAINER --- */}
      <div className="print-container">
        
        <div className="print-header hidden">
            <h1 className="text-2xl font-bold uppercase">Aqua Springs - Expenses Report</h1>
            <div className="flex justify-between mt-2 text-sm font-mono">
                <span>Generated By: {user.fname} {user.lname}</span>
                <span>Date: {new Date().toLocaleString()}</span>
            </div>
            {(startDate || endDate) && (
                <div className="mt-1 text-sm font-bold">
                    Period: {startDate || 'Start'} to {endDate || 'Today'}
                </div>
            )}
        </div>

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
                    {loading ? (
                        <tr>
                            <td colSpan={columns.length} className="px-6 py-16 text-center text-gray-400">
                                <LoadingAnimation />
                            </td>
                        </tr>
                    ) : table.getRowModel().rows.length > 0 ? (
                    table.getRowModel().rows.map(row => (
                        <tr key={row.id} className="group hover:bg-orange-50/30 transition-colors">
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
                                <Wallet size={40} className="text-gray-300 mb-2"/>
                                <p>No expense records found.</p>
                            </div>
                        </td>
                    </tr>
                    )}
                </tbody>
                </table>
            </div>
        </div>

        <div className='flex justify-between items-center px-8 py-5 bg-white border border-t-0 border-gray-200 rounded-b-xl shadow-sm mt-0'>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">Total Expenses</p>
            <p className="text-2xl font-bold text-orange-900 font-mono">
            ₱ {Number(totalExpenses).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
        </div>
      </div>

      <div className="no-print flex items-center justify-end mt-4 gap-2">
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
      <div className="no-print">
          {/* 1. DATE RANGE MODAL */}
          {showDateRange && (
            <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/40 backdrop-blur-sm">
                <form onSubmit={handleDateRangeSubmit} className="bg-white w-[350px] p-6 rounded-lg shadow-xl animate-in fade-in zoom-in duration-200">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-bold text-lg text-gray-800">Filter by Date</h3>
                        <button type="button" onClick={() => setShowDateRange(false)}><X size={20} className="text-gray-400 hover:text-gray-600"/></button>
                    </div>
                    <div className="space-y-4">
                        <input type="date" name="start_date" defaultValue={startDate} className="w-full border border-gray-300 rounded-md px-3 py-2 mt-1" />
                        <input type="date" name="end_date" defaultValue={endDate} className="w-full border border-gray-300 rounded-md px-3 py-2 mt-1" />
                        <button type="submit" className="w-full bg-blue-900 text-white font-bold py-2 rounded-md hover:bg-blue-800 mt-2">Apply Filter</button>
                    </div>
                </form>
            </div>
          )}

          {/* 2. ADD EXPENSE MODAL */}
          {showAddModal && (
            <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/40 backdrop-blur-sm">
                <div className="w-[90%] md:w-[500px] bg-white rounded-lg shadow-xl animate-in fade-in zoom-in duration-200 overflow-hidden">
                    <div className="flex justify-between items-center p-5 border-b border-gray-100">
                        <h3 className="font-bold text-lg text-gray-800">Add New Expense</h3>
                        <button onClick={() => setShowAddModal(false)}><X size={20} className="text-gray-400 hover:text-gray-600"/></button>
                    </div>
                    <form onSubmit={handleAddExpense} className="p-6">
                        <div className="space-y-4">
                            <div>
                                <label className='text-xs font-bold text-gray-500 uppercase'>Description</label>
                                <input type='text' name='description' value={newExpense.description} onChange={handleChangeInput} required className='w-full border border-gray-300 rounded-md px-3 py-2 mt-1' placeholder="e.g. Electric Bill" />
                            </div>
                            <div>
                                <label className='text-xs font-bold text-gray-500 uppercase'>Amount (₱)</label>
                                <input type='number' name='amount' value={newExpense.amount} onChange={handleChangeInput} required min="0" step="0.01" className='w-full border border-gray-300 rounded-md px-3 py-2 mt-1 font-mono' placeholder="0.00" />
                            </div>
                        </div>
                        <div className="mt-8">
                            <button type='submit' className='w-full bg-blue-900 text-white font-bold py-3 rounded-md hover:bg-blue-800 transition-all shadow-md'>SAVE EXPENSE</button>
                        </div>
                    </form>
                </div>
            </div>
          )}

          {/* 3. EDIT EXPENSE MODAL (NEW) */}
          {showEditModal && selectedRow && (
            <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/40 backdrop-blur-sm">
                <div className="w-[90%] md:w-[500px] bg-white rounded-lg shadow-xl animate-in fade-in zoom-in duration-200 overflow-hidden">
                    <div className="flex justify-between items-center p-5 border-b border-gray-100">
                        <h3 className="font-bold text-lg text-blue-900 flex items-center gap-2"><Pencil size={20}/> Edit Expense</h3>
                        <button onClick={() => setShowEditModal(false)}><X size={20} className="text-gray-400 hover:text-gray-600"/></button>
                    </div>
                    <form onSubmit={handleEditSubmit} className="p-6">
                        <div className="bg-blue-50 border-l-4 border-blue-500 p-3 mb-6">
                            <p className="text-xs text-blue-800"><b>Correction Mode:</b> You are editing an existing record. Please ensure accuracy.</p>
                        </div>
                        <div className="space-y-4">
                            <div>
                                <label className='text-xs font-bold text-gray-500 uppercase'>Description</label>
                                <input type='text' name='description' value={editExpense.description} onChange={handleEditInput} required className='w-full border border-gray-300 rounded-md px-3 py-2 mt-1' />
                            </div>
                            <div>
                                <label className='text-xs font-bold text-gray-500 uppercase'>Amount (₱)</label>
                                <input type='number' name='amount' value={editExpense.amount} onChange={handleEditInput} required min="0" step="0.01" className='w-full border border-gray-300 rounded-md px-3 py-2 mt-1 font-mono' />
                            </div>
                        </div>
                        <div className="mt-8 flex gap-3">
                             <button type='button' onClick={() => setShowEditModal(false)} className='flex-1 bg-gray-100 text-gray-700 font-bold py-3 rounded-md hover:bg-gray-200 transition-all'>CANCEL</button>
                             <button type='submit' className='flex-1 bg-blue-900 text-white font-bold py-3 rounded-md hover:bg-blue-800 transition-all shadow-md flex items-center justify-center gap-2'><Save size={18}/> UPDATE</button>
                        </div>
                    </form>
                </div>
            </div>
          )}

          {/* 4. DELETE CONFIRMATION MODAL */}
          {showDeleteModal && selectedRow && (
            <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/40 backdrop-blur-sm">
                <div className="bg-white w-[400px] p-6 rounded-lg shadow-xl animate-in fade-in zoom-in duration-200">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-lg text-red-600 flex items-center gap-2"><AlertCircle size={20}/> Delete Expense</h3>
                        <button type="button" onClick={() => setShowDeleteModal(false)}><X size={20} className="text-gray-400 hover:text-gray-600"/></button>
                    </div>
                    <p className="text-gray-600 mb-6">
                        Are you sure you want to delete the expense for <b>{selectedRow.description}</b> amount <b>₱{Number(selectedRow.amount).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</b>? 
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
      </div>

    </div>
  );
};

export default ExpensesTable;