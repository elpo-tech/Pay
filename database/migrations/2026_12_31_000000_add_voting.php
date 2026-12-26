<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Orders and money history can now belong to an event OR a contest.
        foreach (['orders', 'ledger_entries'] as $name) {
            Schema::table($name, function (Blueprint $table) {
                $table->unsignedBigInteger('event_id')->nullable()->change();
                $table->foreignId('contest_id')->nullable()->constrained();
            });
        }

        // Votes are only ever added.
        Schema::create('votes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('contest_id')->constrained();
            $table->foreignId('contest_category_id')->constrained();
            $table->foreignId('nominee_id')->constrained();
            $table->foreignId('order_id')->nullable()->constrained();
            $table->string('phone', 12);
            $table->unsignedInteger('quantity');
            $table->date('free_day')->nullable(); // empty for paid votes
            $table->timestamps();
            $table->unique(['contest_category_id', 'phone', 'free_day']); // one free vote a day
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('votes');

        foreach (['orders', 'ledger_entries'] as $name) {
            Schema::table($name, fn (Blueprint $table) => $table->dropConstrainedForeignId('contest_id'));
        }
    }
};
