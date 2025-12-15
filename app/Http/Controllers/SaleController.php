<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Sale;
use App\Models\Delivery; // <-- Imported for the new logic
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use App\Services\SaleService;
use Illuminate\Http\JsonResponse;
use App\Http\Requests\CreateSaleRequest;

class SaleController extends Controller
{

    protected $saleService;
    
    public function __construct(SaleService $saleService)
    {
        $this->saleService = $saleService;
    }

    public function index(Request $request)
    {
        $pageSize = $request->query('pageSize', 10);
        $startDate = $request->query('start_date');
        $endDate = $request->query('end_date');
        $status = $request->query('status'); // Add status parameter

        // Validate date range
        if ($startDate && $endDate && $endDate < $startDate) {
            return response()->json([
                'status' => 'error',
                'message' => 'The end date cannot be earlier than the start date.'
            ], 422);
        }

        // Validate status if provided
        if ($status && !in_array($status, ['pending', 'paid'])) {
            return response()->json([
                'status' => 'error',
                'message' => 'Invalid status value. Allowed values: pending, paid.'
            ], 422);
        }

        $query = Sale::with([
            'user:id,fname,lname,role',
            'customer:id,name',
            'saleProducts.product:id,name,price',
            'delivery' // Load delivery relationship for full context
        ]);

        // Apply date filtering
        if ($startDate) {
            $query->whereDate('created_at', '>=', $startDate);
        }

        if ($endDate) {
            $query->whereDate('created_at', '<=', $endDate);
        }

        // Apply status filtering if provided
        if ($status) {
            $query->where('payment_status', $status);
        }

        // Clone the query to calculate total sales amount
        $totalSalesAmount = (clone $query)->get()->sum(function ($sale) {
            return ($sale->subtotal + $sale->additional_fee) - $sale->discount;
        });

        // Paginate the sales
        $sales = $query->orderBy('created_at', 'desc')->paginate($pageSize);

        return response()->json([
            'status' => 'success',
            'total_sales_amount' => round($totalSalesAmount, 2),
            'data' => $sales
        ]);
    }

    public function store(CreateSaleRequest $request): JsonResponse
    {
        // Get validated data BEFORE the service call
        $validated = $request->validated(); 
        // Ensure 'type' field exists in the validated data (should be 'walk-in' or 'delivery')
        $type = $validated['type'] ?? 'walk-in'; 
        
        try {
            // 1. Service creates the sale, handles stock/products, and returns the result
            $result = $this->saleService->createSale(
                $validated, 
                auth()->id()
            );
            
            $sale = $result['sale'];

            // 2. --- LOGIC FOR DELIVERY LINKING ---
            if ($type === 'delivery') {
                
                // Courier ID should come from request if assigned at sale, otherwise, null.
                $courierId = $validated['courier_id'] ?? null; 
                
                // Create a new Delivery record linked to this Sale
                Delivery::create([
                    'sale_id' => $sale->id,
                    'courier_id' => $courierId,
                    
                    // CRITICAL FIX: Use 'status' for delivery progress (requires migration)
                    'status' => 'pending', 
                    
                    // Use 'paid' for payment status (optional, but good practice for consistency, 
                    // though usually handled by the 'sales' table payment_status field)
                    'paid' => $sale->payment_status, 
                    
                    // Assumes the request has the required fields
                    'address' => $validated['delivery_address'], 
                    'delivery_date_time' => $validated['delivery_date_time'], 
                ]);
                
                // Load the new 'delivery' relationship onto the sale object for the response
                $sale->load('delivery'); 
            }
            // --- END DELIVERY LOGIC ---
            
            // 3. Prepare the final response
            $responseData = [
                'status' => 'success',
                'message' => $type === 'walk-in' 
                    ? 'Walk-in sale recorded successfully' 
                    : 'Delivery sale recorded successfully',
                'data' => [
                    'sale' => $sale,
                    'total' => $result['total'],
                    'change' => $result['change'],
                ]
            ];
            
            // 4. Attach delivery info to response if it was created
            if ($type === 'delivery' && $sale->relationLoaded('delivery')) {
                $responseData['data']['delivery'] = $sale->delivery;
            }
            
            return response()->json($responseData, 201);
            
        } catch (\Exception $e) {
            Log::error('Sale failed:', ['error' => $e->getMessage(), 'user' => auth()->id()]);
            return response()->json([
                'status' => 'error',
                'message' => 'Sale failed: ' . $e->getMessage(),
            ], 500);
        }
    }


    public function show($id)
    {
        $sale = Sale::with([
            'user:id,fname,lname,role',
            'customer:id,name',
            'saleProducts.product:id,name,price',
            'delivery' // Load delivery relationship
        ])->findOrFail($id);

        return response()->json([
            'status' => 'success',
            'data' => $sale
        ]);
    }

    public function destroy($id)
    {
        DB::beginTransaction();

        try {
            $sale = Sale::with('delivery')->findOrFail($id);
            
            // IMPORTANT: Delete the associated delivery record first if it exists.
            if ($sale->delivery) {
                $sale->delivery->delete();
            }

            // Restore stock for all products in this sale
            foreach ($sale->saleProducts as $saleProduct) {
                $product = $saleProduct->product;
                if ($product) {
                    $product->increment('stock_quantity', $saleProduct->quantity);
                }
            }

            // Delete sale products
            $sale->saleProducts()->delete();
            
            // Delete the sale
            $sale->delete();

            DB::commit();

            return response()->json([
                'status' => 'success',
                'message' => 'Sale deleted successfully'
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Sale deletion failed:', [
                'error' => $e->getMessage(),
                'sale_id' => $id,
                'user_id' => auth()->id()
            ]);

            return response()->json([
                'status' => 'error',
                'message' => 'Failed to delete sale: ' . $e->getMessage()
            ], 500);
        }
    }

    public function getSalesReport(Request $request)
    {
        $validated = $request->validate([
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'user_id' => 'nullable|exists:users,id'
        ]);

        $query = Sale::with(['user:id,fname,lname', 'customer:id,name']);

        if (!empty($validated['start_date'])) {
            $query->whereDate('created_at', '>=', $validated['start_date']);
        }

        if (!empty($validated['end_date'])) {
            $query->whereDate('created_at', '<=', $validated['end_date']);
        }

        if (!empty($validated['user_id'])) {
            $query->where('user_id', $validated['user_id']);
        }

        $sales = $query->orderBy('created_at', 'desc')->get();

        $totalSales = $sales->count();
        $totalRevenue = $sales->sum(function ($sale) {
            return $sale->subtotal - $sale->discount + $sale->additional_fee;
        });
        $totalDiscount = $sales->sum('discount');
        $totalFees = $sales->sum('additional_fee');

        return response()->json([
            'status' => 'success',
            'data' => [
                'sales' => $sales,
                'summary' => [
                    'total_sales' => $totalSales,
                    'total_revenue' => $totalRevenue,
                    'total_discount' => $totalDiscount,
                    'total_additional_fees' => $totalFees,
                ]
            ]
        ]);
    }

    public function getDailySales(Request $request)
    {
        $date = $request->query('date', now()->format('Y-m-d'));

        $sales = Sale::with(['user:id,fname,lname', 'customer:id,name'])
            ->whereDate('created_at', $date)
            ->orderBy('created_at', 'desc')
            ->get();

        $totalRevenue = $sales->sum(function ($sale) {
            return $sale->subtotal - $sale->discount + $sale->additional_fee;
        });

        return response()->json([
            'status' => 'success',
            'data' => [
                'date' => $date,
                'sales' => $sales,
                'total_sales' => $sales->count(),
                'total_revenue' => $totalRevenue,
            ]
        ]);
    }
}