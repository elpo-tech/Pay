<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->constrained();
            $table->string('reference', 40)->unique(); // secret part of the ticket link
            $table->string('name', 120);
            $table->string('phone', 12)->index();
            $table->string('email')->nullable();
            $table->unsignedBigInteger('total_cents')->default(0);
            $table->string('status', 20);
            $table->timestamps();
        });

        Schema::create('tickets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained();
            $table->foreignId('event_id')->constrained();
            $table->foreignId('ticket_type_id')->constrained();
            $table->string('code', 8)->unique(); // backup code for the gate
            $table->unsignedSmallInteger('admits')->default(1);
            $table->unsignedSmallInteger('admitted')->default(0);
            $table->unsignedBigInteger('price_cents')->default(0);
            $table->string('status', 20)->default('valid');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tickets');
        Schema::dropIfExists('orders');
    }
};
