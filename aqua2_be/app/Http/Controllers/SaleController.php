<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Sale;
use App\Models\Customer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class SaleController extends Controller
{
    // --- 1. GET SALES ---
    public function index(Request $request)
    {
        $pageSize = $request->query('pageSize', 10);
        $startDate = $request->query('start_date');
        $endDate = $request->query('end_date');
        $status = $request->query('status');
        $type = $request->query('type');

        // 1. Build Query
        $query = Sale::with([
            'user:id,fname,lname,role',
            'customer:id,name',
            'saleProducts.product:id,name,price',
            'courier:id,fname,lname'
        ]);

        // 2. Apply Filters
        if ($startDate) $query->whereDate('created_at', '>=', $startDate);
        if ($endDate) $query->whereDate('created_at', '<=', $endDate);
        if ($status) $query->where('payment_status', $status);
        if ($type) $query->where('type', $type);

        // 3. Calculate Total
        $totalSalesAmount = (clone $query)->get()->sum(function ($sale) {
            return ($sale->subtotal + $sale->additional_fee) - $sale->discount;
        });

        // 4. Paginate
        $sales = $query->orderBy('created_at', 'desc')->paginate($pageSize);

        // 5. Transform Data
        $sales->getCollection()->transform(function ($sale) {
            return [
                'id' => $sale->id,
                'created_at' => $sale->created_at,
                'customer' => $sale->customer,
                'user' => $sale->user,
                'courier' => $sale->courier,
                'subtotal' => $sale->subtotal,
                'discount' => $sale->discount,
                'additional_fee' => $sale->additional_fee,
                'total_amount' => ($sale->subtotal + $sale->additional_fee) - $sale->discount,
                'payment_status' => $sale->payment_status,
                'delivery_status' => $sale->delivery_status,
                'type' => $sale->type,
                'sale_products' => $sale->saleProducts
            ];
        });

        return response()->json([
            'status' => 'success',
            'total_sales_amount' => round($totalSalesAmount, 2),
            'data' => $sales
        ]);
    }

    // --- 2. GET CUSTOMERS ---
    public function getCustomers()
    {
        $customers = Customer::orderBy('name')->get();
        return response()->json($customers);
    }

    // --- 3. CREATE SALE (STRICT DEMO VERSION) ---
    public function store(Request $request)
    {
        $request->validate([
            'products' => 'required|array|min:1',
            'products.*.id' => 'required|exists:products,id',
            'products.*.quantity' => 'required|integer|min:1',
            'customer_id' => 'nullable|exists:customers,id',
            'customer_name' => 'nullable|string', 
            // Allow any casing for type to prevent errors
            'type' => 'required|in:walk-in,delivery,Delivery,DELIVERY',
            'courier_id' => 'nullable|exists:users,id',
            'amount_paid' => 'nullable|numeric|min:0',
            // Relaxed validation
            'delivery_address' => 'nullable|string',
            'delivery_date_time' => 'nullable|string',
        ]);

        try {
            DB::beginTransaction();

            // A. Handle Customer
            $customerId = null;
            if ($request->filled('customer_name')) {
                $customer = Customer::firstOrCreate(
                    ['name' => $request->customer_name],
                    ['address' => $request->delivery_address ?? 'Walk-in', 'phone' => 'N/A']
                );
                $customerId = $customer->id;
            } elseif ($request->filled('customer_id')) {
                $customerId = $request->customer_id;
            } else {
                $customerId = 1; 
            }

            // B. Calculate Subtotal & Stock
            $subtotal = 0;
            $itemsToSync = [];

            foreach ($request->products as $item) {
                $product = Product::findOrFail($item['id']);
                
                // Stock Check
                if ($product->track_stock && $product->stock_quantity < $item['quantity']) {
                    return response()->json(['message' => "Not enough stock for {$product->name}"], 400);
                }

                $lineTotal = $product->price * $item['quantity'];
                $subtotal += $lineTotal;

                $itemsToSync[$product->id] = [
                    'quantity' => $item['quantity'],
                    'total_price' => $lineTotal
                ];

                if ($product->track_stock) {
                    $product->decrement('stock_quantity', $item['quantity']);
                }
            }

            // --- FORCE FIX 1: DISABLE DISCOUNT ---
            // We force discount to 0 to stop the "Phantom 5%" error.
            $discount = 0; 

            // --- FORCE FIX 2: ROBUST DELIVERY FEE ---
            // We verify the type using lowercase to ensure we catch "Delivery" or "DELIVERY"
            $additionalFee = $request->additional_fee ?? 0;
            if (strtolower($request->type) === 'delivery') {
                $additionalFee += 10.00; // Force add 10 pesos
            }

            $grandTotal = ($subtotal - $discount) + $additionalFee;

            // C. Prepare Sale Data
            $saleData = [
                'user_id' => Auth::id(),
                'customer_id' => $customerId,
                'courier_id' => $request->courier_id,
                'subtotal' => $subtotal,
                'discount' => $discount,
                'additional_fee' => $additionalFee,
                'type' => strtolower($request->type), // Save as lowercase for consistency
                'payment_status' => 'pending',
                'delivery_address' => $request->delivery_address,
                'delivery_date_time' => $request->delivery_date_time,
            ];

            if (strtolower($request->type) === 'delivery') {
                $saleData['delivery_status'] = 'pending';
                $saleData['amount_paid'] = $request->amount_paid ?? 0;
            } else {
                $amountPaid = $request->amount_paid ?? $grandTotal;
                $saleData['amount_paid'] = $amountPaid;
                
                if ($amountPaid >= $grandTotal) {
                    $saleData['payment_status'] = 'paid';
                    $saleData['date_paid'] = now();
                }
            }

            // D. Create Sale
            $sale = Sale::create($saleData);
            $sale->products()->attach($itemsToSync);

            DB::commit();

            return response()->json([
                'status' => 'success',
                'message' => 'Transaction created successfully',
                'data' => $sale
            ], 201);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error("Sale Error: " . $e->getMessage());
            return response()->json(['message' => 'Error: ' . $e->getMessage()], 500);
        }
    }

    // --- 4. SHOW SINGLE SALE ---
    public function show($id)
    {
        $sale = Sale::with(['user', 'customer', 'saleProducts.product', 'courier'])->findOrFail($id);
        return response()->json(['status' => 'success', 'data' => $sale]);
    }

    // --- 5. DELETE SALE ---
    public function destroy($id)
    {
        DB::beginTransaction();
        try {
            $sale = Sale::with('saleProducts')->findOrFail($id);

            // Restore Stock
            foreach ($sale->saleProducts as $item) {
                $product = Product::find($item->product_id);
                if ($product && $product->track_stock) {
                    $product->increment('stock_quantity', $item->quantity);
                }
            }

            // Clean up dependencies
            DB::table('deliveries')->where('sale_id', $id)->delete();
            $sale->saleProducts()->delete();
            $sale->delete();

            DB::commit();
            return response()->json(['status' => 'success', 'message' => 'Sale deleted and stock restored']);

        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['status' => 'error', 'message' => $e->getMessage()], 500);
        }
    }

    // --- 6. REPORT HELPER ---
    public function getDailySales(Request $request)
    {
        $date = $request->query('date', now()->format('Y-m-d'));
        $sales = Sale::whereDate('created_at', $date)->with(['user', 'customer'])->latest()->get();
        
        $totalRevenue = $sales->sum(fn($s) => ($s->subtotal + $s->additional_fee) - $s->discount);

        return response()->json([
            'status' => 'success',
            'data' => [
                'date' => $date,
                'sales' => $sales,
                'total_revenue' => $totalRevenue,
                'total_sales' => $sales->count()
            ]
        ]);
    }
}