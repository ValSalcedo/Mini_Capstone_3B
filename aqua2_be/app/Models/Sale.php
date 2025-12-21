<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Sale extends Model
{
    use HasFactory;

    // 1. This replaces $fillable. It means "Allow ALL columns to be saved".
    // This is much safer for you right now so you don't miss fields like 'delivery_address'.
    protected $guarded = [];

    public $timestamps = false;

    // --- RELATIONSHIPS ---

    public function user()
    {
        // The cashier/admin who created the sale
        return $this->belongsTo(User::class, 'user_id');
    }

    public function customer()
    {
        // The customer buying the items
        return $this->belongsTo(Customer::class);
    }

    public function courier()
    {
        // The driver assigned to deliver (linked to users table)
        return $this->belongsTo(User::class, 'courier_id');
    }

    public function products()
    {
        // The list of items in this sale
        // Note: This assumes you have a Pivot Table named 'sale_products'
        return $this->belongsToMany(Product::class, 'sale_products')
                    ->withPivot('quantity', 'total_price');
    }

    public function saleProducts()
    {
        // Helper to access the pivot entries directly if needed
        return $this->hasMany(SaleProduct::class);
    }
}