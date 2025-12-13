<?php

namespace App\Http\Controllers;

use App\Models\Sale;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class DeliveryController extends Controller
{
    public function index(Request $request)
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
            'delivery'
        ])->where('type', 'delivery');
        
        // Apply status filter if provided
        if ($status) {
            $query->where('payment_status', $status);
        }
        
        // Apply pagination
        $pageSize = $request->query('pageSize', 10);
        $sales = $query->latest()->paginate($pageSize);
        
        // Transform the response to include total amount
        $transformedData = $sales->getCollection()->map(function ($sale) {
            // Calculate total amount: subtotal - discount + additional_fee
            $totalAmount = ($sale->subtotal - $sale->discount) + $sale->additional_fee;
            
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
                'delivery' => $sale->delivery,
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
     * Update the payment status of a delivery sale
     */
    public function updatePaymentStatus(Request $request, $id)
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
                // Calculate total amount
                $totalAmount = ($sale->subtotal - $sale->discount) + $sale->additional_fee;
                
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

            // Calculate total amount for response
            $totalAmount = ($sale->subtotal - $sale->discount) + $sale->additional_fee;
            $change = $sale->payment_status === 'paid' ? ($sale->amount_paid - $totalAmount) : 0;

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
     * Alternative: Update function that also updates delivery status
     */
    public function update(Request $request, $id)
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
                $totalAmount = ($sale->subtotal - $sale->discount) + $sale->additional_fee;
                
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

            $totalAmount = ($sale->subtotal - $sale->discount) + $sale->additional_fee;
            $change = $sale->payment_status === 'paid' ? ($sale->amount_paid - $totalAmount) : 0;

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
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Failed to update delivery order.'
            ], 500);
        }
    }

    /**
     * Show a single delivery sale
     */
    public function show($id)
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

            $totalAmount = ($sale->subtotal - $sale->discount) + $sale->additional_fee;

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
}
