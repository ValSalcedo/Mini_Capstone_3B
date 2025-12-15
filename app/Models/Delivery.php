<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Delivery extends Model
{
    use HasFactory;

    protected $fillable = [
        'sale_id',
        'address',
        'delivery_date_time',
        'courier_id', // ⬅️ ADDED: This column is required for the query
        'status',     // ⬅️ ADDED: If you track delivery status in this table
        'delivery_date' // ⬅️ ADDED: Based on common schema for delivery_date_time
    ];

    public $timestamps = false; // ⬅️ Recommended if you don't have created_at/updated_at

    // This relationship correctly links the delivery back to the sale (Good!)
    public function sale()
    {
        return $this->belongsTo(Sale::class);
    }
    
    // 💥 CRITICAL FIX: The relationship that links to the Courier (User)
    public function courier()
    {
        // Links the 'courier_id' column in the 'deliveries' table to the 'id' in the 'users' table
        return $this->belongsTo(User::class, 'courier_id');
    }
}