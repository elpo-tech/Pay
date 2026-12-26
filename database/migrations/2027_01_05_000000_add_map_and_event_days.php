<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('events', fn (Blueprint $table) => $table->string('map_query', 200)->nullable());

        Schema::create('event_days', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->constrained()->cascadeOnDelete();
            $table->date('date');
            $table->unsignedInteger('capacity');
            $table->unsignedInteger('sold')->default(0);
            $table->timestamps();
            $table->unique(['event_id', 'date']);
        });

        foreach (['orders', 'tickets'] as $name) {
            Schema::table($name, fn (Blueprint $table) => $table->foreignId('event_day_id')->nullable()->constrained());
        }
    }

    public function down(): void
    {
        foreach (['orders', 'tickets'] as $name) {
            Schema::table($name, fn (Blueprint $table) => $table->dropConstrainedForeignId('event_day_id'));
        }
        Schema::dropIfExists('event_days');
        Schema::table('events', fn (Blueprint $table) => $table->dropColumn('map_query'));
    }
};
