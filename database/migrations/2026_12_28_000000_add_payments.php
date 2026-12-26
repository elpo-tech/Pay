<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->json('items')->nullable(); // what was chosen, before tickets exist
            $table->unsignedBigInteger('commission_cents')->default(0);
            $table->string('checkout_request_id')->nullable()->unique();
            $table->string('mpesa_receipt', 30)->nullable()->unique();
            $table->string('failure_reason')->nullable();
        });

        // Money history. Rows are only ever added, never edited.
        Schema::create('ledger_entries', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained();
            $table->foreignId('event_id')->constrained();
            $table->foreignId('order_id')->constrained();
            $table->string('type', 20); // sale | commission
            $table->bigInteger('amount_cents'); // commission is negative
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ledger_entries');
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn(['items', 'commission_cents', 'checkout_request_id', 'mpesa_receipt', 'failure_reason']);
        });
    }
};
