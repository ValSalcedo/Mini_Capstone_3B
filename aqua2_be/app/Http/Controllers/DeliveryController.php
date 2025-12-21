<?php

namespace App\Http\Controllers;

use App\Models\Sale;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class DeliveryController extends Controller
{
    // 1. Fetch Deliveries & Calculate Stats
    public function index(Request $request)
    {
        $user = Auth::user();
        
        // --- A. PREPARE TABLE DATA ---
        $query = Sale::with(['customer', 'courier'])
                     ->where('type', 'delivery');

        // Courier sees: Their own orders OR Unassigned orders
        if ($user->role === 'courier') {
            $query->where(function($q) use ($user) {
                $q->where('courier_id', $user->id)
                  ->orWhereNull('courier_id');
            });
        }

        // Apply Status Filter (for the table list only)
        if ($request->has('status') && $request->status != '') {
            $query->where('delivery_status', $request->status);
        }

        $deliveries = $query->latest()->paginate($request->pageSize ?? 10);

        // --- B. RESTORE STATS LOGIC (Fixed) ---
        // We create a separate query for stats so filters don't mess up the totals
        $statsQuery = Sale::where('type', 'delivery');

        if ($user->role === 'courier') {
            // For stats, we only count what is explicitly assigned to THIS courier
            $statsQuery->where('courier_id', $user->id);
        }

        // Calculate the 3 numbers
        $totalCount = (clone $statsQuery)->count();
        $pendingCount = (clone $statsQuery)->whereIn('delivery_status', ['pending', 'out_for_delivery'])->count();
        $completedCount = (clone $statsQuery)->where('delivery_status', 'delivered')->count();

        // --- C. RETURN EVERYTHING ---
        return response()->json([
            'data' => $deliveries->items(),
            'meta' => [
                'current_page' => $deliveries->currentPage(),
                'last_page' => $deliveries->lastPage(),
                'total' => $deliveries->total(),
            ],
            // This is the part that was missing!
            'stats' => [
                'total' => $totalCount,
                'pending' => $pendingCount,
                'completed' => $completedCount
            ]
        ]);
    }

    // 2. Get Couriers
    public function getCouriers()
    {
        return response()->json(User::where('role', 'courier')->get());
    }

    // 3. Update Delivery Status (Crash-Proof Version)
    public function updateDeliveryStatus(Request $request, $id)
    {
        try {
            $sale = Sale::findOrFail($id);
            $user = Auth::user(); 
            
            $validated = $request->validate([
                'delivery_status' => 'required',
                'courier_id'      => 'nullable', 
            ]);

            if ($user->role === 'courier') {
                $validated['courier_id'] = $user->id;
            }

            $sale->delivery_status = $validated['delivery_status'];

            if (!empty($validated['courier_id'])) {
                $sale->courier_id = $validated['courier_id'];
            }

            if ($validated['delivery_status'] === 'delivered' && $sale->payment_status === 'pending') {
                $sale->payment_status = 'paid';
                $sale->date_paid = now();
            }
            
            $sale->save();

            return response()->json([
                'message' => 'Delivery status updated successfully',
                'data' => $sale
            ]);

        } catch (\Exception $e) {
            Log::error("Delivery Update Failed: " . $e->getMessage());
            return response()->json(['message' => 'Error: ' . $e->getMessage()], 500);
        }
    }

    public function show($id)
    {
        return response()->json(Sale::with(['customer', 'products', 'courier'])->findOrFail($id));
    }
}