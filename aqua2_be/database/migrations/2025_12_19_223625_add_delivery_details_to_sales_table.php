<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
{
    Schema::table('sales', function (Blueprint $table) {
        $table->enum('delivery_status', ['pending', 'out_for_delivery', 'delivered', 'cancelled'])
              ->default('pending')
              ->after('payment_status');
        
        $table->foreignId('courier_id')
              ->nullable()
              ->constrained('users')
              ->onDelete('set null')
              ->after('customer_id');
    });
}

public function down(): void
{
    Schema::table('sales', function (Blueprint $table) {
        $table->dropForeign(['courier_id']);
        $table->dropColumn(['delivery_status', 'courier_id']);
    });
}
};
