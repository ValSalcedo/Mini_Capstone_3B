<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\Delivery; // <-- Necessary import

class Sale extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'customer_id',          
        'subtotal',             
        'discount',             
        'additional_fee',
        'type',
        'payment_status',
        'date_paid',
        'amount_paid',
        'created_at',
    ];

    public $timestamps = false;

    // --- RELATIONSHIPS ---

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function saleProducts()
    {
        return $this->hasMany(SaleProduct::class);
    }

    public function customer()
    {
        return $this->belongsTo(Customer::class);
    }

    /**
     * Get the delivery associated with the sale.
     * This is the one and only instance of the function.
     */
    public function delivery()
    {
        return $this->hasOne(Delivery::class);
    }
    
}