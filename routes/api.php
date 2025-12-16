<?php

use App\Http\Controllers\Auth\AuthController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UserManagementController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\SaleController;
use App\Http\Controllers\ExpenseController;
use App\Http\Controllers\ProfitController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DeliveryController;
use App\Http\Controllers\StockSettingController;


// Public routes
Route::post('/login', [AuthController::class, 'login']);

// Admin-only routes for User Management (apiResource handles CRUD)
Route::middleware(['auth:sanctum', 'ability:admin'])->group(function () {
    Route::apiResource('users', UserManagementController::class);
});

// Protected routes (Requires any logged-in user)
Route::middleware('auth:sanctum')->group(function () {
    
    // Courier Routes (ability:courier)
    Route::middleware('ability:courier')->group(function () {
        Route::get('/courier/deliveries', [DeliveryController::class, 'indexCourier']);
        
        // This route handles full updates (payment + delivery status)
        Route::put('/courier/deliveries/{id}', [DeliveryController::class, 'update']); 
        
        // <<< YOU PUT THE NEW ROUTE HERE >>>
        // This is the quick status toggle route implemented in DeliveryController::updateStatus
        Route::patch('/courier/deliveries/{id}/status', [DeliveryController::class, 'updateStatus']); 
        
        // Note: The original 'completeDelivery' route seems redundant now with 'updateStatus'
        // I recommend using the cleaner 'updateStatus' route above.
        // Route::patch('/courier/deliveries/{saleId}/complete', [DeliveryController::class, 'completeDelivery']); 
    });

    // General Routes (Admin/Staff/etc.)
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);

    Route::post('/category', [CategoryController::class, 'store']);
    Route::get('/categories', [CategoryController::class, 'index']);

    Route::post('/product', [ProductController::class, 'store']);
    Route::get('/products', [ProductController::class, 'index']);
    
    Route::put('/product/{id}', [ProductController::class, 'updateDetails']);
    Route::patch('/product/delete/{product}', [ProductController::class, 'disable']);
    Route::put('/product/{product}/update-stock', [ProductController::class, 'updateStock']);

    Route::post('/sales', [SaleController::class, 'store']);
    Route::get('/sales', [SaleController::class, 'index']);

    // Delivery Management Routes (Used by Admin/Staff)
    // NOTE: Keep this group for Admin/Staff delivery views/updates
    Route::get('/deliveries', [DeliveryController::class, 'index']); // All deliveries (Admin View)
    Route::get('/deliveries/{id}', [DeliveryController::class, 'show']);
    Route::put('/deliveries/{id}/payment-status', [DeliveryController::class, 'updatePaymentStatus']);
    
    // Admin Routes (ability:admin) - Requires Auth and Admin role
    Route::middleware('ability:admin')->group(function () {
        
        // 1. Fetch Couriers for Assignment Dropdown
        Route::get('/couriers/list', [UserManagementController::class, 'getCouriers']); 
        
        // 2. Assign Courier to a specific sale
        Route::post('/delivery/{saleId}/assign', [DeliveryController::class, 'assignCourier']);
        
        Route::get('/users', [UserManagementController::class, 'index']);

        Route::post('/expense', [ExpenseController::class, 'store']);
        Route::get('/expenses', [ExpenseController::class, 'index']);

        Route::get('/profit', [ProfitController::class, 'getMonthlyReport']);

        Route::get('/dashboard-summary', [DashboardController::class, 'getSummary']);
        Route::get('/dashboard-graph', [DashboardController::class, 'getGraphData']);

        Route::post('/user/add', [UserManagementController::class, 'store']);
        Route::put('/user/update/{id}', [UserManagementController::class, 'update']);
        Route::put('/user/{user}/disable', [UserManagementController::class, 'disable']);

        Route::put('/low_stock/update', [StockSettingController::class, 'updateThreshold']);
        Route::get('/alert/low_stock_products', [StockSettingController::class, 'lowStockProducts']);
    });
});