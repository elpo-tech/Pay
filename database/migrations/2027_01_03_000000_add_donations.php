<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->foreignId('campaign_id')->nullable()->constrained();
            $table->string('message', 200)->nullable();
            $table->boolean('anonymous')->default(false);
            $table->boolean('wants_updates')->default(false);
        });

        Schema::table('ledger_entries', function (Blueprint $table) {
            $table->foreignId('campaign_id')->nullable()->constrained();
        });

        Schema::create('campaign_updates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('campaign_id')->constrained()->cascadeOnDelete();
            $table->text('body');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('campaign_updates');
        Schema::table('ledger_entries', fn (Blueprint $table) => $table->dropConstrainedForeignId('campaign_id'));
        Schema::table('orders', function (Blueprint $table) {
            $table->dropConstrainedForeignId('campaign_id');
            $table->dropColumn(['message', 'anonymous', 'wants_updates']);
        });
    }
};
