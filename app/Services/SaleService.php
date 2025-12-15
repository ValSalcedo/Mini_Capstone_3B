<?php
// C:\xampp\htdocs\aqua\aqua_be\app\Services\SaleService.php

namespace App\Services;

use App\Models\Sale;
use App\Models\Customer;
use App\Models\Product;
use App\Models\Delivery;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class SaleService
{
    // ... (createSale method remains unchanged)
    public function createSale(array $validatedData, int $userId)
    {
        DB::beginTransaction();

        try {
            // Calculate totals
            $calculatedData = $this->calculateTotals($validatedData);
            
            // Handle customer
            $customer = $this->handleCustomer($validatedData['customer_name'] ?? 'walk-in');
            
            // Prepare sale data
            $saleData = $this->prepareSaleData(
                $validatedData, 
                $calculatedData, 
                $customer->id, 
                $userId
            );
            
            // Create sale
            $sale = $this->createSaleRecord($saleData);
            
            // Process products
            $this->processProducts($sale, $validatedData['products']);
            
            // Handle delivery if needed
            if ($validatedData['type'] === 'delivery') {
                $this->createDeliveryRecord($sale, $validatedData);
            }
            
            // Load relationships
            $sale = $this->loadSaleRelationships($sale);
            
            DB::commit();
            
            return [
                'success' => true,
                'sale' => $sale,
                'total' => $calculatedData['final_total'],
                'change' => $calculatedData['change'] ?? 0,
            ];
            
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Sale creation failed:', [
                'error' => $e->getMessage(),
                'user_id' => $userId,
                'request_data' => $validatedData
            ]);
            
            throw $e;
        }
    }
    
    /**
     * Calculate subtotal, discount, and final total
     */
    protected function calculateTotals(array $data): array
    {
        // FIX: Explicitly cast all inputs to float to prevent string concatenation
        $rawTotal = (float) $data['subtotal'];
        $discount = (float) ($data['discount'] ?? 0);
        $discountType = $data['discount_type'] ?? 'fixed';
        $additionalFee = (float) ($data['additional_fee'] ?? 0);
        $type = $data['type'];
        
        // Ensure amount_paid is properly cast
        $amountPaid = isset($data['amount_paid']) ? (float) $data['amount_paid'] : null;
        
        // Convert discount if type is percentage
        if ($discountType === 'percentage') {
            $discount = ($discount / 100) * $rawTotal;
        }
        
        $finalTotal = $rawTotal - $discount + $additionalFee;
        
        // Validate amount paid based on sale type
        if ($type === 'walk-in') {
            if ($amountPaid === null || $amountPaid <= 0) {
                throw new \Exception("Amount paid is required for walk-in sales");
            }
            
            if ($amountPaid < $finalTotal) {
                throw new \Exception("Amount paid cannot be less than the total amount");
            }
            
            $change = $amountPaid - $finalTotal;
        } else {
            // For delivery sales, amount_paid should be null
            $amountPaid = null;
            $change = 0;
        }
        
        return [
            'raw_total' => $rawTotal,
            'discount' => $discount,
            'additional_fee' => $additionalFee,
            'final_total' => $finalTotal,
            'amount_paid' => $amountPaid,
            'change' => $change,
            'type' => $type,
        ];
    }
    
    // ... (handleCustomer method remains unchanged)
    protected function handleCustomer(string $customerName): Customer
    {
        $originalName = trim($customerName);
        
        // Try to find customer case-insensitively
        $customer = Customer::whereRaw('LOWER(name) = ?', [strtolower($originalName)])->first();
        
        // If not found, create a new one using the original case
        if (!$customer) {
            $customer = Customer::create(['name' => $originalName]);
        }
        
        return $customer;
    }
    
    /**
     * Prepare sale data array
     */
    protected function prepareSaleData(
        array $requestData, 
        array $calculatedData, 
        int $customerId, 
        int $userId
    ): array {
        return [
            'user_id' => $userId,
            'customer_id' => $customerId,
            'subtotal' => $calculatedData['raw_total'],
            'discount' => $calculatedData['discount'],
            'additional_fee' => $calculatedData['additional_fee'],
            // FIX: Ensure the calculated final total is saved to the new DB column
            'total_amount' => $calculatedData['final_total'], 
            'type' => $requestData['type'],
            'payment_status' => $calculatedData['type'] === 'walk-in' ? 'paid' : 'pending',
            'amount_paid' => $calculatedData['amount_paid'],
            'date_paid' => $calculatedData['type'] === 'walk-in' ? now() : null,
        ];
    }
    
    // ... (createSaleRecord, processProducts, createDeliveryRecord, loadSaleRelationships methods remain unchanged)

    protected function createSaleRecord(array $saleData): Sale
    {
        Log::info('Creating sale with data:', $saleData);
        return Sale::create($saleData);
    }
    
    protected function processProducts(Sale $sale, array $products): void
    {
        foreach ($products as $item) {
            $product = Product::findOrFail($item['product_id']);
            $quantity = $item['quantity'];
            
            if ($product->track_stock) {
                if ($product->stock_quantity < $quantity) {
                    throw new \Exception("Insufficient stock for {$product->name}. Available: {$product->stock_quantity}, Required: {$quantity}");
                }
                $product->decrement('stock_quantity', $quantity);
            }
            
            $sale->saleProducts()->create([
                'product_id' => $product->id,
                'quantity' => $quantity,
                'unit_price' => $item['price'],
                'total_price' => $item['price'] * $quantity,
            ]);
        }
    }
    
    protected function createDeliveryRecord(Sale $sale, array $requestData): Delivery
    {
        return Delivery::create([
            'sale_id' => $sale->id,
            'address' => $requestData['delivery_address'],
            'delivery_date_time' => $requestData['delivery_date_time'],
        ]);
    }
    
    protected function loadSaleRelationships(Sale $sale): Sale
    {
        return $sale->load([
            'user:id,fname,lname',
            'customer:id,name',
            'saleProducts.product:id,name',
            'delivery'
        ]);
    }
}