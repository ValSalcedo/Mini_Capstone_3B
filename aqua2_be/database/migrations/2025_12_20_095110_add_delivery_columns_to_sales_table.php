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
            if (!Schema::hasColumn('sales', 'delivery_address')) {
            $table->text('delivery_address')->nullable();
        }
        if (!Schema::hasColumn('sales', 'delivery_date_time')) {
            $table->string('delivery_date_time')->nullable();
        }
        if (!Schema::hasColumn('sales', 'delivery_status')) {
            $table->string('delivery_status')->default('pending');
        }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('sales', function (Blueprint $table) {
            //
        });
    }
};
