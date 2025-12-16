<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB; // <-- CRITICAL: You must import DB to run SQL commands

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('sales', function (Blueprint $table) {
            $table->decimal('total_amount', 10, 2)
                  ->after('additional_fee')
                  ->nullable();
        });

        // This crucial step calculates the total for ALL existing sales
        // and updates the new 'total_amount' column.
        DB::statement("
            UPDATE sales
            SET total_amount = (COALESCE(subtotal, 0) - COALESCE(discount, 0) + COALESCE(additional_fee, 0))
        ");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('sales', function (Blueprint $table) {
            $table->dropColumn('total_amount');
        });
    }
};