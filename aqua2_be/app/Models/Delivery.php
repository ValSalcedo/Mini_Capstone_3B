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
        'delivered_by',
        'delivery_date_time',
    ];

    public function sale()
    {
        return $this->belongsTo(Sale::class);
    }
}
