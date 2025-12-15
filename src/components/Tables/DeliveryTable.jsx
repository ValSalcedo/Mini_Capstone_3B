/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useMemo, useState } from "react";
import { format, parseISO } from 'date-fns';
import { capitalizeFirst, currencyFormat } from "../../utils/helpers";
import LoadingAnimation from '../LoadingAnimation';
import { Search, Edit } from "lucide-react";
import { 
    useReactTable,
    getCoreRowModel,
    getFilteredRowModel,
    getSortedRowModel,
    getPaginationRowModel,
    flexRender,
} from "@tanstack/react-table";
// NOTE: Assuming this 'api' import is correct for the general table (axiosClient)
import api from "../../api/axios.jsx"; 
import clsx from "clsx";
import UpdateDeliveryModal from "../UpdateDeliveryModal";

const DeliveryTable = () => {
    const [data, setData] = useState([]);
    const [sorting, setSorting] = useState([]);
    const [statusFilter, setStatusFilter] = useState('');
    const [globalFilter, setGlobalFilter] = useState(''); // Added Global Filter state
    const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
    const [paginationData, setPaginationData] = useState({ 
        total: 0, 
        per_page: 10, 
        current_page: 1,
        last_page: 1 
    });
    const [loading, setLoading] = useState(false);
    const [selectedSale, setSelectedSale] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchSales = async () => {
        setLoading(true);
        try {
            const params = {
                page: pagination.pageIndex + 1, 
                pageSize: pagination.pageSize,
            };
            
            // Add status filter if it exists
            if (statusFilter) {
                params.status = statusFilter;
            }
            // Add global filter (search) if it exists
            if (globalFilter) {
                params.search = globalFilter; 
            }

            const res = await api.get('/deliveries', { params });
            
            // FIX: Ensure data path is correct (it seems to be nested in your backend response)
            const responseData = res.data?.data?.data || res.data?.data || []; 
            const meta = res.data?.meta || res.data?.data; 
            
            setData(responseData);
            
            if (meta) {
                setPaginationData({
                    total: meta.total || 0,
                    per_page: meta.per_page || pagination.pageSize,
                    current_page: meta.current_page || 1,
                    last_page: meta.last_page || 1
                });
            }
            
        } catch (error) {
            console.error("Error fetching general deliveries:", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // Trigger fetch whenever pagination, page size, status filter, or global filter changes
        fetchSales();
    }, [pagination.pageIndex, pagination.pageSize, statusFilter, globalFilter]); 

    const handleStatusFilterChange = (e) => {
        const value = e.target.value;
        setStatusFilter(value);
        // Reset to first page when changing filter
        setPagination(prev => ({ ...prev, pageIndex: 0 }));
    };
    
    // Handler for global search input
    const handleGlobalFilterChange = (e) => {
        setGlobalFilter(e.target.value);
        // Reset to first page when changing search filter
        setPagination(prev => ({ ...prev, pageIndex: 0 }));
    };

    const handleEditClick = (sale) => {
        setSelectedSale(sale);
        setIsModalOpen(true);
    };

    const handleModalClose = () => {
        setIsModalOpen(false);
        setSelectedSale(null);
    };

    const handleUpdateSuccess = () => {
        // Refresh the table data
        fetchSales();
    };

    const columns = useMemo(
        () => [
            {
                id: 'rowNumber',
                header: '#',
                cell: ({ row }) => {
                    return (pagination.pageIndex * pagination.pageSize) + row.index + 1;
                },
                size: 50,
            },
            {
                accessorKey: 'customer.name',
                header: 'Customer name',
                cell: info => (<div className="text-nowrap">{capitalizeFirst(info.getValue() || '')}</div>),
                size: 160,
            },
            {
                accessorKey: 'delivery.courier.username',
                header: 'Courier',
                cell: info => (<div className="text-nowrap">{capitalizeFirst(info.getValue() || 'Unassigned')}</div>),
                size: 100,
            },
            {
                accessorKey: 'delivery.delivery_date_time',
                header: 'Delivery date',
                cell: info => {
                    const dateTime = info.getValue();
                    if (!dateTime) return 'N/A';
                    try {
                        return format(parseISO(dateTime), "MMM dd, yyyy 'at' hh:mm a");
                    } catch (e) {
                        return dateTime;
                    }
                },
                size: 190,
            },
            {
                accessorKey: 'total_amount',
                header: 'Amount',
                cell: info => `${currencyFormat(Number(info.getValue()) || 0)}`,
                size: 190,
            },
            {
                accessorKey: 'payment_status',
                header: 'Payment Status', // Correctly labeled Payment Status
                cell: info => (
                    <p className={clsx('w-fit text-white px-3 py-[2px] rounded-xl', {
                    'bg-yellow-500': info.getValue() === 'pending',
                    'bg-green-500': info.getValue() === 'paid',
                    })}>
                    {info.getValue() == 'paid' ? 'Paid' : 'Pending'}
                    </p>
                ),
                size: 160,
            },
            {
                accessorKey: 'delivery.status',
                header: 'Delivery Progress', // Separate column for delivery progress
                cell: ({ row }) => {
                    const status = row.original.delivery?.status;
                    return (
                        <p className={clsx('w-fit text-white px-3 py-[2px] rounded-xl', {
                            'bg-blue-500': status === 'assigned' || status === 'picked_up',
                            'bg-green-600': status === 'delivered',
                            'bg-red-500': status === 'failed',
                            'bg-gray-400': status === 'pending' || !status,
                        })}>
                            {capitalizeFirst(status || 'Pending')}
                        </p>
                    );
                },
                size: 160,
            },
            {
                id: 'actions',
                header: 'Actions',
                cell: ({ row }) => (
                    <div className="flex justify-center w-full">
                        <button
                            onClick={() => handleEditClick(row.original)}
                            className="text-white bg-primary hover:bg-primary-100 cursor-pointer rounded-sm px-2 py-2">
                            <Edit className='text-white' size={17} />
                        </button>
                    </div>
                ),
                size: 50,
            },
        ], [pagination.pageIndex, pagination.pageSize]
    );

    const table = useReactTable({
        data,
        columns,
        pageCount: paginationData.last_page,
        state: {
            sorting,
            pagination,
            globalFilter, // Add globalFilter to state for manual sorting
        },
        manualPagination: true, 
        manualSorting: true,
        onSortingChange: setSorting,
        onPaginationChange: setPagination,
        onGlobalFilterChange: setGlobalFilter,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
    });

    return (
        <>
            <div className="w-full">
                <div className="flex gap-3 w-full border-t border-dashed border-gray-400 mt-4 mb-2 pt-4">
                    <div className="w-fit relative">
                        {/* Search is now connected to globalFilter */}
                        <input 
                            type="text" 
                            className="w-45 text-sm border rounded-sm border-gray-400 py-1.5 pl-3 pr-8"
                            placeholder="Search customer..."
                            value={globalFilter ?? ''}
                            onChange={handleGlobalFilterChange} // Use the new handler
                        />
                        <Search className="absolute top-2 right-2 text-gray-500 size-5" />
                    </div>

                    <div className="w-fit relative">
                        <select 
                            name="status" 
                            id="status"
                            value={statusFilter}
                            onChange={handleStatusFilterChange}
                            className="bg-primary text-sm text-white py-1.5 rounded-sm pl-3 pr-7 cursor-pointer"
                        >
                            <option value="">All Status</option>
                            <option value="pending">Pending Payment</option>
                            <option value="paid">Paid</option>
                            {/* You might want to add delivery status filters here later */}
                        </select>
                    </div>
                </div>

                <div className="min-h-[500px] max-h-full overflow-x-auto rounded-lg border border-gray-200">
                    <table className="min-w-full divide-y divide-gray-200 border-collapse">
                        <thead className="bg-gray-200 sticky top-0">
                        {table.getHeaderGroups().map(headerGroup => (
                            <tr key={headerGroup.id}>
                            {headerGroup.headers.map(header => (
                                <th
                                key={header.id}
                                scope="col"
                                className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider border-gray-200"
                                style={{ width: header.getSize() }}
                                >
                                {header.isPlaceholder ? null : (
                                    <div
                                    {...{
                                        className: header.column.getCanSort()
                                        ? 'cursor-pointer select-none flex items-center'
                                        : 'flex items-center',
                                        onClick: header.column.getToggleSortingHandler(),
                                    }}
                                    >
                                    {flexRender(
                                        header.column.columnDef.header,
                                        header.getContext()
                                    )}
                                    {{
                                        asc: <span className="ml-2">↑</span>,
                                        desc: <span className="ml-2">↓</span>,
                                    }[header.column.getIsSorted()] ?? null}
                                    </div>
                                )}
                                </th>
                            ))}
                            </tr>
                        ))}
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                        {loading ? (
                            <tr>
                            <td colSpan={columns.length} className="px-4 py-6 text-center text-gray-500">
                                <LoadingAnimation />
                            </td>
                            </tr>
                        ) : table.getRowModel().rows.length > 0 ? (
                            table.getRowModel().rows.map(row => (
                            <tr key={row.id} className="hover:bg-gray-50">
                                {row.getVisibleCells().map(cell => (
                                <td
                                    key={cell.id}
                                    className="px-4 py-3 text-sm text-gray-600 font-medium border border-gray-200"
                                >
                                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                </td>
                                ))}
                            </tr>
                            ))
                        ) : (
                            <tr>
                            <td colSpan={columns.length} className="px-4 py-6 text-center text-gray-500">
                                No records found
                            </td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Controls */}
                <div className="flex items-center justify-between mt-4 px-1 bg-white">
                    <div className="flex-1">
                        <p className="text-sm text-gray-700">
                            Showing <span className="font-medium">{paginationData.total === 0 ? 0 : (paginationData.current_page - 1) * paginationData.per_page + 1}</span> to{' '}
                            <span className="font-medium">
                                {Math.min(paginationData.current_page * paginationData.per_page, paginationData.total)}
                            </span>{' '}
                            of <span className="font-medium">{paginationData.total}</span> results
                        </p>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                        <button
                            onClick={() => table.setPageIndex(0)}
                            disabled={paginationData.current_page === 1}
                            className="px-3 py-1 border border-gray-300 rounded text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            &laquo;
                        </button>
                        <button
                            onClick={() => table.previousPage()} 
                            disabled={paginationData.current_page === 1}
                            className="px-3 py-1 border border-gray-300 rounded text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Previous
                        </button>
                        
                        <span className="text-sm text-gray-700">
                            Page <span className="font-medium">{paginationData.current_page}</span> of{' '}
                            <span className="font-medium">{paginationData.last_page}</span>
                        </span>
                        
                        <button
                            onClick={() => table.nextPage()} 
                            disabled={paginationData.current_page === paginationData.last_page}
                            className="px-3 py-1 border border-gray-300 rounded text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            Next
                        </button>
                        <button
                            onClick={() => table.setPageIndex(paginationData.last_page - 1)}
                            disabled={paginationData.current_page === paginationData.last_page}
                            className="px-3 py-1 border border-gray-300 rounded text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            &raquo;
                        </button>
                    </div>
                </div>
            </div>

            {/* Update Delivery Modal */}
            <UpdateDeliveryModal
                isOpen={isModalOpen}
                onClose={handleModalClose}
                saleId={selectedSale?.id}
                onSuccess={handleUpdateSuccess}
            />
        </>
    );
};

export default DeliveryTable;