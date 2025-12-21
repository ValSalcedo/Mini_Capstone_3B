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

// Protected routes (Both Admin and Courier access)
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);

    // Categories
    Route::post('/category', [CategoryController::class, 'store']);
    Route::get('/categories', [CategoryController::class, 'index']);

    // Products
    Route::post('/product', [ProductController::class, 'store']);
    Route::get('/products', [ProductController::class, 'index']);
    Route::put('/product/{id}', [ProductController::class, 'updateDetails']);
    Route::patch('/product/delete/{product}', [ProductController::class, 'disable']);
    Route::put('/product/{product}/update-stock', [ProductController::class, 'updateStock']);

    // Sales (Removed the old PATCH route, kept DELETE)
    Route::post('/sales', [SaleController::class, 'store']);
    Route::get('/sales', [SaleController::class, 'index']);
    Route::delete('/sales/{id}', [SaleController::class, 'destroy']);

    // --- DELIVERIES SECTION ---
    Route::get('/deliveries', [DeliveryController::class, 'index']); 
    Route::get('/deliveries/{id}', [DeliveryController::class, 'show']); 
    Route::put('/deliveries/{id}/payment-status', [DeliveryController::class, 'updatePaymentStatus']);
    Route::post('/delivery/update/{id}', [DeliveryController::class, 'updateDeliveryStatus']); 
    Route::get('/customers', [App\Http\Controllers\SaleController::class, 'getCustomers']);

    // --- COURIER SELECTION ---
    Route::get('/couriers', [DeliveryController::class, 'getCouriers']);

    // --- ADMIN ONLY ROUTES ---
    Route::middleware('ability:admin')->group(function () {
        Route::get('/users', [UserManagementController::class, 'index']);
        Route::apiResource('users', UserManagementController::class);

        Route::post('/expense', [ExpenseController::class, 'store']);
        Route::get('/expenses', [ExpenseController::class, 'index']);
        Route::put('/expenses/{id}', [ExpenseController::class, 'update']);
        Route::patch('/expenses/delete/{id}', [ExpenseController::class, 'destroy']);

        Route::get('/profit', [ProfitController::class, 'getMonthlyReport']);
        Route::get('/dashboard-summary', [DashboardController::class, 'getSummary']);
        Route::get('/dashboard-graph', [DashboardController::class, 'getGraphData']);

        Route::post('/user/add', [UserManagementController::class, 'store']);
        Route::put('/user/update/{id}', [UserManagementController::class, 'update']);
        Route::put('/user/{user}/disable', [UserManagementController::class, 'disable']);

        Route::put('/low_stock/update', [StockSettingController::class, 'updateThreshold']);
        Route::get('/alert/low_stock_products', [StockSettingController::class, 'lowStockProducts']);

        Route::get('/notifications', [App\Http\Controllers\AuthController::class, 'getNotifications']);
        Route::post('/notifications/mark-read', [App\Http\Controllers\AuthController::class, 'markNotificationsRead']);
    });
});