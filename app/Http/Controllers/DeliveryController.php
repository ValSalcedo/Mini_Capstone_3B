<?php

namespace App\Http\Controllers;

use App\Models\Sale;
use App\Models\User;
use App\Models\Delivery;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Http\JsonResponse;


class DeliveryController extends Controller
{
    /**
     * Display a listing of all deliveries (for Admin/Staff use).
     * Corresponds to the route: GET /deliveries
     */
    public function index(Request $request): JsonResponse
    {
        $status = $request->query('status');
        
        $allowedStatuses = ['pending', 'paid']; 
        
        if ($status && !in_array($status, $allowedStatuses)) {
            return response()->json([
                'status' => 'error',
                'message' => 'Invalid status value. Allowed values: ' . implode(', ', $allowedStatuses)
            ], 422);
        }
        
        // Query sales that have deliveries (type = 'delivery')
        $query = Sale::with([
            'customer:id,name',
            'user:id,fname,lname',
            'saleProducts.product:id,name,price',
            'delivery.courier:id,fname,lname' // Load courier name for the admin table
        ])->where('type', 'delivery');
        
        // Apply status filter if provided
        if ($status) {
            $query->where('payment_status', $status);
        }
        
        // Apply pagination
        $pageSize = $request->query('pageSize', 10);
        $sales = $query->latest()->paginate($pageSize);
        
        // Transform the response to include total amount and courier name
        $transformedData = $sales->getCollection()->map(function ($sale) {
            // FIX: CAST TO FLOAT
            $totalAmount = ((float) $sale->subtotal - (float) $sale->discount) + (float) $sale->additional_fee;
            
            return [
                'id' => $sale->id,
                'customer' => $sale->customer,
                'user' => $sale->user,
                'subtotal' => $sale->subtotal,
                'discount' => $sale->discount,
                'additional_fee' => $sale->additional_fee,
                'total_amount' => $totalAmount, // Add total amount here
                'payment_status' => $sale->payment_status,
                'type' => $sale->type,
                'amount_paid' => $sale->amount_paid,
                'date_paid' => $sale->date_paid,
                'created_at' => $sale->created_at,
                'sale_products' => $sale->saleProducts,
                // Add courier name to delivery object for the Admin table
                'delivery' => $sale->delivery ? array_merge($sale->delivery->toArray(), [
                    'courier_name' => $sale->delivery->courier ? $sale->delivery->courier->fname . ' ' . $sale->delivery->courier->lname : 'Unassigned'
                ]) : null,
            ];
        });

        return response()->json([
            'status' => 'success',
            'data' => new \Illuminate\Pagination\LengthAwarePaginator(
                $transformedData,
                $sales->total(),
                $sales->perPage(),
                $sales->currentPage(),
                ['path' => $request->url(), 'query' => $request->query()]
            ),
            'meta' => [
                'total' => $sales->total(),
                'per_page' => $sales->perPage(),
                'current_page' => $sales->currentPage(),
                'last_page' => $sales->lastPage(),
            ]
        ]);
    }

    /**
     * Update the payment status of a delivery sale (Admin/Staff use).
     * Corresponds to the route: PUT /deliveries/{id}/payment-status
     */
    public function updatePaymentStatus(Request $request, $id): JsonResponse
    {
        // Validate the request
        $validated = $request->validate([
            'payment_status' => 'required|in:pending,paid',
            'amount_paid' => 'required_if:payment_status,paid|numeric|min:0',
        ]);

        DB::beginTransaction();

        try {
            // Find the sale (must be a delivery sale)
            $sale = Sale::where('id', $id)
                        ->where('type', 'delivery')
                        ->firstOrFail();

            // Check if sale is already paid
            if ($sale->payment_status === 'paid' && $validated['payment_status'] === 'paid') {
                return response()->json([
                    'status' => 'error',
                    'message' => 'This sale is already marked as paid.'
                ], 400);
            }

            // Update sale payment status
            $sale->payment_status = $validated['payment_status'];
            
            // If marking as paid, set amount_paid and date_paid
            if ($validated['payment_status'] === 'paid') {
                // FIX: CAST TO FLOAT
                $totalAmount = ((float) $sale->subtotal - (float) $sale->discount) + (float) $sale->additional_fee;
                
                // Validate amount paid is sufficient
                if ($validated['amount_paid'] < $totalAmount) {
                    return response()->json([
                        'status' => 'error',
                        'message' => 'Amount paid cannot be less than the total amount. Total amount: ' . number_format($totalAmount, 2)
                    ], 422);
                }
                
                $sale->amount_paid = $validated['amount_paid'];
                $sale->date_paid = now();
            } else {
                // If marking as pending, clear amount_paid and date_paid
                $sale->amount_paid = null;
                $sale->date_paid = null;
            }

            $sale->save();

            // Log the action
            Log::info('Delivery payment status updated', [
                'sale_id' => $sale->id,
                'old_status' => $sale->getOriginal('payment_status'),
                'new_status' => $sale->payment_status,
                'amount_paid' => $sale->amount_paid,
                'user_id' => auth()->id(),
            ]);

            // Load relationships for response
            $sale->load([
                'customer:id,name',
                'user:id,fname,lname',
                'saleProducts.product:id,name,price',
                'delivery'
            ]);

            // FIX: CAST TO FLOAT
            $totalAmount = ((float) $sale->subtotal - (float) $sale->discount) + (float) $sale->additional_fee;
            $change = $sale->payment_status === 'paid' ? ((float) $sale->amount_paid - $totalAmount) : 0;

            DB::commit();

            return response()->json([
                'status' => 'success',
                'message' => 'Payment status updated successfully',
                'data' => [
                    'sale' => $sale,
                    'total_amount' => $totalAmount,
                    'change' => $change,
                ]
            ], 200);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            DB::rollBack();
            return response()->json([
                'status' => 'error',
                'message' => 'Delivery sale not found or is not a delivery order.'
            ], 404);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Failed to update delivery payment status', [
                'error' => $e->getMessage(),
                'sale_id' => $id,
                'user_id' => auth()->id(),
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Failed to update payment status: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * Alternative: Update function that also updates delivery status (Used by Courier for PUT /courier/deliveries/{id})
     * This method is generally used for detailed updates, while `updateStatus` is for simple toggles.
     */
    public function update(Request $request, $id): JsonResponse
    {
        $validated = $request->validate([
            'payment_status' => 'required|in:pending,paid',
            'amount_paid' => 'required_if:payment_status,paid|numeric|min:0',
            'delivery_status' => 'nullable|in:pending,in_transit,delivered,cancelled',
        ]);

        DB::beginTransaction();

        try {
            // Find the sale
            $sale = Sale::where('id', $id)
                        ->where('type', 'delivery')
                        ->firstOrFail();

            // Update sale payment status
            $sale->payment_status = $validated['payment_status'];
            
            if ($validated['payment_status'] === 'paid') {
                // FIX: CAST TO FLOAT
                $totalAmount = ((float) $sale->subtotal - (float) $sale->discount) + (float) $sale->additional_fee;
                
                if ($validated['amount_paid'] < $totalAmount) {
                    return response()->json([
                        'status' => 'error',
                        'message' => 'Amount paid cannot be less than the total amount.'
                    ], 422);
                }
                
                $sale->amount_paid = $validated['amount_paid'];
                $sale->date_paid = now();
            } else {
                $sale->amount_paid = null;
                $sale->date_paid = null;
            }

            $sale->save();

            // Update delivery status if provided
            if (isset($validated['delivery_status']) && $sale->delivery) {
                // NOTE: Courier ID check should ideally be here too, but route middleware handles auth.
                $sale->delivery->update([
                    'status' => $validated['delivery_status'],
                ]);
            }

            DB::commit();

            // Load fresh data with relationships
            $sale->load([
                'customer:id,name',
                'user:id,fname,lname',
                'saleProducts.product:id,name,price',
                'delivery'
            ]);

            // FIX: CAST TO FLOAT
            $totalAmount = ((float) $sale->subtotal - (float) $sale->discount) + (float) $sale->additional_fee;
            $change = $sale->payment_status === 'paid' ? ((float) $sale->amount_paid - $totalAmount) : 0;

            return response()->json([
                'status' => 'success',
                'message' => 'Delivery order updated successfully',
                'data' => [
                    'sale' => $sale,
                    'total_amount' => $totalAmount,
                    'change' => $change,
                ]
            ], 200);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            DB::rollBack();
            return response()->json([
                'status' => 'error',
                'message' => 'Delivery sale not found.'
            ], 404);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Failed to update delivery', [
                'error' => $e->getMessage(),
                'sale_id' => $id,
                'user_id' => auth()->id(),
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Failed to update delivery order.'
            ], 500);
        }
    }

    /**
     * Assigns a specific courier to a delivery sale. (Admin Action)
     * Corresponds to the route: POST /delivery/{saleId}/assign
     */
    public function assignCourier(Request $request, $saleId): JsonResponse
    {
        // 1. Validate the incoming data
        $validated = $request->validate([
            'courier_id' => 'required|exists:users,id', // Must be a valid user ID
        ]);

        DB::beginTransaction();
        try {
            // 2. Find the delivery record associated with the sale ID
            $delivery = Delivery::where('sale_id', $saleId)->firstOrFail();

            // 3. Update the courier_id
            $delivery->courier_id = $validated['courier_id'];
            $delivery->save();

            // 4. Update delivery status to 'in_transit' if it was pending
            if ($delivery->status === 'pending') {
                $delivery->status = 'in_transit';
                $delivery->save();
            }
            
            DB::commit();

            return response()->json([
                'status' => 'success',
                'message' => 'Courier assigned successfully to Sale ID ' . $saleId,
                'data' => $delivery
            ]);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            DB::rollBack();
            return response()->json([
                'status' => 'error',
                'message' => 'Delivery record not found for Sale ID ' . $saleId
            ], 404);
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Failed to assign courier: ' . $e->getMessage());
            return response()->json([
                'status' => 'error',
                'message' => 'Failed to assign courier.'
            ], 500);
        }
    }

    /**
     * Retrieves a list of users with the 'courier' role. (Admin Action - Deprecated, use UserManagementController::getCouriers)
     */
    public function getCouriersList(): JsonResponse
    {
        try {
            $couriers = User::where('role', 'courier')
                            ->select('id', 'fname', 'lname')
                            ->get();

            return response()->json([
                'status' => 'success',
                'data' => $couriers
            ]);

        } catch (\Exception $e) {
            Log::error('Failed to fetch courier list: ' . $e->getMessage());
            return response()->json([
                'status' => 'error',
                'message' => 'Failed to fetch courier list.'
            ], 500);
        }
    }
    
    /**
     * Fetches deliveries assigned to the logged-in courier, including summary counts (FIXED).
     * Corresponds to the route: GET /courier/deliveries
     */
    public function indexCourier(Request $request): JsonResponse 
    {
        $courierId = auth()->id(); // Gets the ID of the logged-in user (the Courier)

        try {
            // Fetch Sales records that are type='delivery' AND are assigned to the logged-in courier
            $sales = Sale::with(['customer:id,name', 'delivery'])
                ->where('type', 'delivery')
                ->whereHas('delivery', function ($query) use ($courierId) {
                    $query->where('courier_id', $courierId);
                }) 
                ->latest()
                ->get();
            
            // Calculate the total amount for the response
            $transformedSales = $sales->map(function ($sale) {
                // FIX: CAST TO FLOAT
                $subtotal = (float) $sale->subtotal;
                $discount = (float) $sale->discount;
                $additionalFee = (float) $sale->additional_fee;

                $sale->total_amount = ($subtotal - $discount) + $additionalFee;
                return $sale;
            });

            // Calculate the Summary Totals for the cards/summary dashboard
            $totalCount = $transformedSales->count();
            
            // Summary calculation based on DELIVERY STATUS
            $pendingCount = $transformedSales->filter(function ($sale) {
                // FIX: Count 'pending' and 'in_transit' as Pending
                return $sale->delivery->status === 'pending' || $sale->delivery->status === 'in_transit';
            })->count();
            
            $completedCount = $transformedSales->filter(function ($sale) {
                // FIX: Count 'delivered' as Completed
                return $sale->delivery->status === 'delivered';
            })->count();

            // Calculate Total Revenue/Amount 
            $totalRevenue = $transformedSales->sum('total_amount');

            return response()->json([
                'status' => 'success',
                'summary' => [
                    // <<< FIX 2: Using simple keys for Front-end component to resolve 0 issue
                    'total' => $totalCount, 
                    'pending' => $pendingCount, 
                    'completed' => $completedCount, 
                    // ---
                    'total_revenue' => $totalRevenue, 
                ],
                // 'data' contains the list of sales (orders)
                'data' => $transformedSales, 
            ]);

        } catch (\Exception $e) {
            // Log the error for debugging
            Log::error('Courier delivery data fetch failed: ' . $e->getMessage()); 
            
            return response()->json([
                'status' => 'error', 
                'message' => 'Internal Server Error: ' . $e->getMessage() 
            ], 500);
        }
    }
    
    /**
     * Show a single delivery sale.
     * Corresponds to the route: GET /deliveries/{id}
     */
    public function show($id): JsonResponse
    {
        try {
            $sale = Sale::with([
                'customer:id,name',
                'user:id,fname,lname',
                'saleProducts.product:id,name,price',
                'delivery'
            ])->where('id', $id)
                ->where('type', 'delivery')
                ->firstOrFail();

            // FIX: CAST TO FLOAT
            $totalAmount = ((float) $sale->subtotal - (float) $sale->discount) + (float) $sale->additional_fee;

            return response()->json([
                'status' => 'success',
                'data' => [
                    'sale' => $sale,
                    'total_amount' => $totalAmount,
                ]
            ], 200);

        } catch (\Illuminate\Database\Eloquent\ModelNotFoundException $e) {
            return response()->json([
                'status' => 'error',
                'message' => 'Delivery sale not found.'
            ], 404);
        }
    }
    
    /**
     * Update the status of a specific delivery (used by courier for quick status toggle).
     * Corresponds to the NEW route: PATCH /courier/deliveries/{id}/status
     */
    public function updateStatus($id, Request $request)
    {
        // 1. Validation
        $validated = $request->validate([
            // Allows courier to switch between these states easily
            'status' => 'required|in:pending,delivered,in_transit,cancelled',
        ]);

        // 2. Find Delivery
        $delivery = Delivery::with('sale')->findOrFail($id);
        
        // 3. Authorization Check (CRITICAL)
        if ($delivery->courier_id !== auth()->id()) {
            return response()->json(['message' => 'Unauthorized. Cannot update another courier\'s delivery.'], 403);
        }
        
        DB::beginTransaction();
        try {
            // 4. Update Delivery Status
            $delivery->status = $validated['status'];
            $delivery->save();

            // 5. Business Logic: Link Delivery Status to Sale Payment Status
            if ($delivery->status === 'delivered') {
                 // Mark the related Sale as paid upon successful delivery
                 $delivery->sale->payment_status = 'paid';
                 // Assume Cash on Delivery (COD) payment is received now
                 $delivery->sale->amount_paid = $delivery->sale->total_amount; // You might need to adjust this field based on your Sale model logic
                 $delivery->sale->date_paid = now();
                 $delivery->sale->save();
            } else if ($delivery->status === 'pending' || $delivery->status === 'in_transit' || $delivery->status === 'cancelled') {
                 // Revert payment status if delivery is no longer delivered (e.g., failed delivery attempt)
                 $delivery->sale->payment_status = 'pending';
                 $delivery->sale->amount_paid = null;
                 $delivery->sale->date_paid = null;
                 $delivery->sale->save();
            }

            DB::commit();

            return response()->json([
                'status' => 'success',
                'message' => 'Delivery status updated successfully.', 
                'new_status' => $delivery->status
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Delivery status update failed: ' . $e->getMessage(), ['delivery_id' => $id]);
            return response()->json(['message' => 'Failed to update status.', 'error' => $e->getMessage()], 500);
        }
    }
}