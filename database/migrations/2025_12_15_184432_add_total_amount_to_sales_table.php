use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

class AddTotalAmountToSalesTable extends Migration
{
    public function up(): void
    {
        Schema::table('sales', function (Blueprint $table) {
            $table->decimal('total_amount', 10, 2)
                  ->after('additional_fee')
                  ->nullable();
        });

        DB::statement("
            UPDATE sales
            SET total_amount = COALESCE(subtotal, 0) + COALESCE(additional_fee, 0)
        ");
    }

    public function down(): void
    {
        Schema::table('sales', function (Blueprint $table) {
            $table->dropColumn('total_amount');
        });
    }
}
