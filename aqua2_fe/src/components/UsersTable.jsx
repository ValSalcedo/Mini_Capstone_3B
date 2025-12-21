import { useState, useMemo, useEffect } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
} from '@tanstack/react-table';
import { X, Pencil, CirclePlus, Search, Trash, User, Shield, UserCog, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import api from '../api/axios';
import LoadingAnimation from './LoadingAnimation';
import Snackbar from './Snackbar';
import AlertPopUp from './AlertPopUp';
import clsx from 'clsx';

const UsersTable = () => {
  // --- DATA & UI STATE ---
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sorting, setSorting] = useState([]);
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [globalFilter, setGlobalFilter] = useState(''); 
  
  const [selectedRow, setSelectedRow] = useState(null);
  const [addUserModal, setAddUserModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [showSnackbar, setShowSnackbar] = useState(false);
  const [message, setMessage ] = useState('');
  const [responseStatus, setResponseStatus ] = useState('');
  const [refreshKey, setRefreshKey] = useState(0); 
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // --- PASSWORD VISIBILITY STATES ---
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  // --- FORM STATES ---
  const [newUser, setNewUser] = useState({
    fname: '', lname: '', username: '', password: '', password_confirmation: '', role: ''
  });

  const [newDetails, setNewDetails] = useState({
    fname: '', lname: '', username: '', password: '', password_confirmation: '', role: ''
  });

  // --- HANDLERS ---
  const handleUpdateClick = (row) => {
    setSelectedRow(row.original);
    setNewDetails({
      fname: row.original.fname,
      lname: row.original.lname,
      username: row.original.username,
      role: row.original.role,
      password: '', 
      password_confirmation: ''
    });
    setShowPass(false); // Reset visibility on open
    setShowConfirmPass(false);
    setShowUpdateModal(true);
  };

  const handleSaveChanges = async (e) => {
    e.preventDefault();
    try {
        if (!selectedRow || !selectedRow.id) return;
        const response = await api.put(`/user/update/${selectedRow.id}`, newDetails);
        setMessage(response.data?.message);
        setResponseStatus('success');
        setShowUpdateModal(false);
        setShowSnackbar(true);
        setRefreshKey(prev => prev + 1);
    } catch (error) {
        setMessage(error.response?.data?.message || "Error updating user");
        setResponseStatus('error');
        setShowSnackbar(true);
    }
  };

  const handleNewUserChange = (e) => {
    const { name, value } = e.target;
    setNewUser(prev => ({ ...prev, [name]: value }));
  };

  const handleNewDetailsChange = (e) => {
    const { name, value } = e.target;
    setNewDetails(prev => ({ ...prev, [name]: value }));
  };

  const addUser = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('/user/add', newUser);
      setMessage(res.data?.message);
      setResponseStatus('success');
      setNewUser({ fname: '', lname: '', username: '', password: '', password_confirmation: '', role: '' });
      setAddUserModal(false);
      setRefreshKey(prev => prev + 1);
    } catch (err) {
      setResponseStatus('error');
      setMessage(err.response?.data?.message || "Error adding user");
    } finally {
      setShowSnackbar(true);
    }
  };

  const handleDeleteUser = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/user/${selectedRow.id}/disable`);
      setRefreshKey(prev => prev + 1);
      setMessage('User deleted successfully');
      setResponseStatus('success');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Error deleting user');
      setResponseStatus('error');
    } finally {
      setShowDeleteModal(false);
      setShowSnackbar(true);
    }
  };

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await api.get('/users');
        setData(response.data || []);
        setLoading(false);
      } catch (error) {
        setLoading(false);
        setError(error);
      }
    };
    fetchUsers();
  }, [refreshKey]);

  const columns = useMemo(() => [
    {
      id: 'rowNumber',
      header: 'No.',
      cell: ({ row }) => <span className="text-gray-400 font-medium text-xs">{row.index + 1}</span>,
      size: 50,
    },
    {
      id: 'fullName',
      accessorFn: row => `${row.fname} ${row.lname}`,
      header: 'USER NAME',
      cell: info => (
          <div className="flex items-center gap-3 py-1">
              <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-900 flex items-center justify-center font-bold text-sm border border-blue-200">
                  <User size={16} />
              </div>
              <div className="flex flex-col">
                  <span className="font-bold text-gray-800 text-sm uppercase">{info.getValue()}</span>
                  <span className="text-[11px] text-gray-400 font-medium">@{info.row.original.username}</span>
              </div>
          </div>
      ),
      size: 250,
    },
    {
      accessorKey: 'role',
      header: 'ROLE',
      cell: info => {
          const role = info.getValue()?.toLowerCase();
          return (
              <span className={clsx("px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border flex items-center gap-1 w-fit", {
                  'bg-blue-50 text-blue-700 border-blue-200': role === 'admin',
                  'bg-teal-50 text-teal-700 border-teal-200': role !== 'admin'
              })}>
                  {role === 'admin' ? <Shield size={12}/> : <UserCog size={12}/>}
                  {role}
              </span>
          );
      },
      size: 150,
    },
    {
      accessorKey: 'created_at',
      header: 'CREATED AT',
      cell: info => (
           info.getValue() ? <span className="text-gray-600 text-sm font-medium">{format(parseISO(info.getValue()), "MMM dd, yyyy • hh:mm a")}</span> : '-'
      ),
      size: 200,
    },
    {
      id: 'actions',
      header: 'ACTIONS',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <button onClick={() => handleUpdateClick(row)} className="p-2 bg-blue-900 hover:bg-blue-700 text-white rounded-md transition-all shadow-sm">
              <Pencil size={15} />
          </button>
          <button onClick={() => { setSelectedRow(row.original); setShowDeleteModal(true); }} className="p-2 bg-red-900 hover:bg-red-700 text-white rounded-md transition-all shadow-sm">
              <Trash size={15} />
          </button>
        </div>
      ),
      size: 100,
    },
  ], []);

  const table = useReactTable({
    data, columns, state: { sorting, pagination, globalFilter },
    onSortingChange: setSorting, onPaginationChange: setPagination, onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(), getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(), getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <div className="w-full">
      {showSnackbar && <Snackbar message={message} type={responseStatus} onClose={() => setShowSnackbar(false)} />}
      {!showSnackbar && <AlertPopUp refresh={refreshKey} />}

      <div className="flex flex-col md:flex-row justify-between items-center w-full py-6 px-1 gap-4">
        <div className="relative w-full md:w-80">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search size={16} className="text-gray-400"/>
            </div>
            <input
                type="text"
                value={globalFilter ?? ''}
                onChange={e => setGlobalFilter(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg text-sm focus:border-blue-900 outline-none transition-all shadow-sm"
                placeholder="Search users..."
            />
        </div>
        <button onClick={() => { setAddUserModal(true); setShowPass(false); setShowConfirmPass(false); }} className='flex items-center gap-2 bg-blue-900 text-white text-sm font-bold px-6 py-2.5 rounded-lg hover:bg-blue-800 transition-all shadow-md active:scale-95'>
              <CirclePlus size={18} />
              <span>Add User</span>
        </button>
      </div>

      <div className="min-h-[500px] bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
            <thead className="bg-gray-50/80">
                {table.getHeaderGroups().map(headerGroup => (
                <tr key={headerGroup.id}>
                    {headerGroup.headers.map(header => (
                    <th key={header.id} className="px-6 py-4 text-left text-[11px] font-bold text-gray-500 uppercase tracking-widest border-b border-gray-100">
                        {flexRender(header.column.columnDef.header, header.getContext())}
                    </th>
                    ))}
                </tr>
                ))}
            </thead>
            <tbody className="bg-white divide-y divide-gray-50">
                {loading ? (
                    <tr><td colSpan={columns.length} className="px-6 py-20 text-center"><LoadingAnimation /></td></tr>
                ) : table.getRowModel().rows.length > 0 ? (
                table.getRowModel().rows.map(row => (
                    <tr key={row.id} className="hover:bg-blue-50/30 transition-colors duration-150">
                    {row.getVisibleCells().map(cell => (
                        <td key={cell.id} className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 font-medium">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </td>
                    ))}
                    </tr>
                ))
                ) : (
                <tr><td colSpan={columns.length} className="px-6 py-16 text-center text-gray-400">No records found.</td></tr>
                )}
            </tbody>
            </table>
        </div>
      </div>

      <div className="flex items-center justify-between mt-6 px-1 no-print">
        <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between text-xs font-bold text-gray-400 uppercase tracking-widest">
           Showing {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1} to {Math.min((table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize, data.length)} of {data.length}
        </div>
        <div className="flex gap-2">
          <button onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} className="px-4 py-2 border rounded-lg text-sm font-bold text-gray-600 hover:bg-gray-50 disabled:opacity-30 transition-all">Prev</button>
          <button onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} className="px-4 py-2 border rounded-lg text-sm font-bold text-gray-600 hover:bg-gray-50 disabled:opacity-30 transition-all">Next</button>
        </div>
      </div>

      {/* --- ADD USER MODAL --- */}
      {addUserModal && (
        <div style={{ backgroundColor: 'rgba(0, 0, 0, 0.4)' }} className="fixed inset-0 flex items-center justify-center z-50 backdrop-blur-sm transition-all p-5 overflow-y-auto">
            <form onSubmit={addUser} className="w-full md:w-[550px] bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-200">
                <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50/50">
                    <h3 className="font-bold text-xl text-blue-900">Create New User</h3>
                    <button type="button" onClick={() => setAddUserModal(false)} className="p-1 hover:bg-gray-200 rounded-full transition-colors"><X size={20} className="text-gray-500"/></button>
                </div>
                <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className='text-[11px] font-bold text-blue-900 uppercase tracking-wider mb-2 block'>First Name <span className='text-red-500'>*</span></label>
                        <input type='text' name="fname" value={newUser.fname} onChange={handleNewUserChange} required className='w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-1 focus:ring-blue-900 outline-none transition-all' placeholder="e.g. Valentina" />
                    </div>
                    <div>
                        <label className='text-[11px] font-bold text-blue-900 uppercase tracking-wider mb-2 block'>Last Name <span className='text-red-500'>*</span></label>
                        <input type='text' name="lname" value={newUser.lname} onChange={handleNewUserChange} required className='w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-1 focus:ring-blue-900 outline-none transition-all' placeholder="e.g. Paxley" />
                    </div>
                    <div className="col-span-1 md:col-span-2">
                        <label className='text-[11px] font-bold text-blue-900 uppercase tracking-wider mb-2 block'>Username <span className='text-red-500'>*</span></label>
                        <input type='text' name="username" value={newUser.username} onChange={handleNewUserChange} required className='w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-1 focus:ring-blue-900 outline-none transition-all' placeholder="User login ID" />
                    </div>
                    
                    {/* PASSWORD FIELD WITH TOGGLE */}
                    <div className="relative">
                        <label className='text-[11px] font-bold text-blue-900 uppercase tracking-wider mb-2 block'>Password <span className='text-red-500'>*</span></label>
                        <input type={showPass ? 'text' : 'password'} name="password" value={newUser.password} onChange={handleNewUserChange} required className='w-full border border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm focus:ring-1 focus:ring-blue-900 outline-none transition-all' />
                        <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-[34px] text-gray-400 hover:text-blue-900">
                          {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>

                    {/* CONFIRM PASSWORD FIELD WITH TOGGLE */}
                    <div className="relative">
                        <label className='text-[11px] font-bold text-blue-900 uppercase tracking-wider mb-2 block'>Confirm Password <span className='text-red-500'>*</span></label>
                        <input type={showConfirmPass ? 'text' : 'password'} name="password_confirmation" value={newUser.password_confirmation} onChange={handleNewUserChange} required className='w-full border border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm focus:ring-1 focus:ring-blue-900 outline-none transition-all' />
                        <button type="button" onClick={() => setShowConfirmPass(!showConfirmPass)} className="absolute right-3 top-[34px] text-gray-400 hover:text-blue-900">
                          {showConfirmPass ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>

                    <div className="col-span-1 md:col-span-2">
                        <label className='text-[11px] font-bold text-blue-900 uppercase tracking-wider mb-2 block'>Account Role <span className='text-red-500'>*</span></label>
                        <select name="role" value={newUser.role} onChange={handleNewUserChange} required className='w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-1 focus:ring-blue-900 outline-none bg-white transition-all'>
                            <option value="">-- Select Role --</option>
                            <option value="admin">Administrator</option>
                            <option value="courier">Courier / Delivery Personnel</option>
                        </select>
                    </div>
                </div>
                <div className="p-8 pt-0">
                    <button type='submit' className='w-full bg-blue-900 text-white font-bold py-3.5 rounded-xl hover:bg-blue-800 transition-all shadow-lg uppercase tracking-widest text-xs active:scale-[0.98]'>Confirm Registration</button>
                </div>
            </form>
        </div>
      )}

      {/* --- EDIT MODAL --- */}
      {showUpdateModal && selectedRow && (
        <div style={{ backgroundColor: 'rgba(0, 0, 0, 0.4)' }} className="fixed inset-0 flex items-center justify-center z-50 backdrop-blur-sm transition-all p-5 overflow-y-auto">
            <form onSubmit={handleSaveChanges} className="w-full md:w-[550px] bg-white rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-200">
                <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-gray-50/50">
                    <h3 className="font-bold text-xl text-blue-900">Update User Details</h3>
                    <button type="button" onClick={() => setShowUpdateModal(false)} className="p-1 hover:bg-gray-200 rounded-full transition-colors"><X size={20} className="text-gray-500"/></button>
                </div>
                <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className='text-[11px] font-bold text-blue-900 uppercase tracking-wider mb-2 block'>First Name</label>
                        <input type='text' name='fname' value={newDetails.fname} onChange={handleNewDetailsChange} required className='w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-1 focus:ring-blue-900 outline-none' />
                    </div>
                    <div>
                        <label className='text-[11px] font-bold text-blue-900 uppercase tracking-wider mb-2 block'>Last Name</label>
                        <input type='text' name='lname' value={newDetails.lname} onChange={handleNewDetailsChange} required className='w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-1 focus:ring-blue-900 outline-none' />
                    </div>
                    <div className="col-span-1 md:col-span-2">
                        <label className='text-[11px] font-bold text-blue-900 uppercase tracking-wider mb-2 block'>Username</label>
                        <input type='text' name='username' value={newDetails.username} onChange={handleNewDetailsChange} required className='w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-1 focus:ring-blue-900 outline-none' />
                    </div>
                    <div className="col-span-1 md:col-span-2">
                        <label className='text-[11px] font-bold text-blue-900 uppercase tracking-wider mb-2 block'>Role</label>
                        <select name='role' value={newDetails.role} onChange={handleNewDetailsChange} required className='w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:ring-1 focus:ring-blue-900 outline-none bg-white'>
                            <option value="admin">Admin</option>
                            <option value="courier">Courier</option>
                        </select>
                    </div>
                    
                    {/* EDIT PASSWORDS WITH TOGGLE */}
                    <div className="relative">
                        <label className='text-[11px] font-bold text-blue-900 uppercase tracking-wider mb-2 block'>New Password (Optional)</label>
                        <input type={showPass ? 'text' : 'password'} name='password' value={newDetails.password} onChange={handleNewDetailsChange} className='w-full border border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm focus:ring-1 focus:ring-blue-900 outline-none' placeholder="Keep empty to stay current" />
                        <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-[34px] text-gray-400">
                          {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                    <div className="relative">
                        <label className='text-[11px] font-bold text-blue-900 uppercase tracking-wider mb-2 block'>Confirm Password</label>
                        <input type={showConfirmPass ? 'text' : 'password'} name='password_confirmation' value={newDetails.password_confirmation} onChange={handleNewDetailsChange} className='w-full border border-gray-300 rounded-lg px-4 py-2.5 pr-10 text-sm focus:ring-1 focus:ring-blue-900 outline-none' />
                        <button type="button" onClick={() => setShowConfirmPass(!showConfirmPass)} className="absolute right-3 top-[34px] text-gray-400">
                          {showConfirmPass ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                </div>
                <div className="p-8 pt-0 flex gap-4">
                    <button type='button' onClick={() => setShowUpdateModal(false)} className="flex-1 border border-gray-200 text-gray-500 font-bold py-3.5 rounded-xl hover:bg-gray-50 transition-all uppercase tracking-widest text-xs">Cancel</button>
                    <button type='submit' className='flex-1 bg-blue-900 text-white font-bold py-3.5 rounded-xl hover:bg-blue-800 transition-all shadow-lg uppercase tracking-widest text-xs'>Save Changes</button>
                </div>
            </form>
        </div>
      )}

      {/* --- DISABLE CONFIRMATION --- */}
      {showDeleteModal && selectedRow && (
        <div style={{ backgroundColor: 'rgba(0, 0, 0, 0.4)' }} className="fixed inset-0 flex items-center justify-center z-50 backdrop-blur-sm p-5">
            <div className="w-full md:w-[450px] bg-white rounded-2xl shadow-2xl p-8 animate-in zoom-in duration-200">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-xl text-red-600 flex items-center gap-2"><AlertCircle size={24}/> Disable Account</h3>
                    <button type="button" onClick={() => setShowDeleteModal(false)} className="p-1 hover:bg-gray-100 rounded-full"><X size={20} className="text-gray-400"/></button>
                </div>
                <p className="text-gray-600 mb-8 leading-relaxed">
                    You are about to disable the account for <span className="font-bold text-blue-900 uppercase">"{`${selectedRow.fname} ${selectedRow.lname}`}"</span>. 
                    <br/><br/>
                    This user will no longer be able to log in to the system. Are you sure?
                </p>
                <div className="flex gap-4">
                    <button onClick={() => setShowDeleteModal(false)} className="flex-1 border border-gray-200 text-gray-500 font-bold py-3.5 rounded-xl hover:bg-gray-50 transition-all uppercase tracking-widest text-[10px]">Cancel</button>
                    <button onClick={handleDeleteUser} className="flex-1 bg-red-600 text-white font-bold py-3.5 rounded-xl hover:bg-red-700 transition-all shadow-lg uppercase tracking-widest text-[10px]">Confirm Deletion</button>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default UsersTable;