<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('contests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained();
            $table->string('title', 120);
            $table->string('slug')->unique();
            $table->text('description');
            $table->text('rules')->nullable();
            $table->string('banner_path')->nullable();
            $table->dateTime('starts_at');
            $table->dateTime('ends_at');
            $table->string('mode', 10);                          // free | paid | hybrid
            $table->unsignedBigInteger('price_cents')->default(0); // per paid vote
            $table->string('fee_mode', 10)->default('absorb');
            $table->string('results', 10)->default('live');      // live | ranks | hidden
            $table->string('visibility', 10)->default('public');
            $table->string('status', 20)->default('draft')->index();
            $table->timestamp('approved_at')->nullable();
            $table->string('review_note', 500)->nullable();
            $table->timestamps();
            $table->softDeletes();
        });

        Schema::create('contest_categories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('contest_id')->constrained()->cascadeOnDelete();
            $table->string('name', 60);
            $table->timestamps();
        });

        Schema::create('nominees', function (Blueprint $table) {
            $table->id();
            $table->foreignId('contest_id')->constrained()->cascadeOnDelete();
            $table->foreignId('contest_category_id')->constrained()->cascadeOnDelete();
            $table->string('name', 80);
            $table->string('code', 12)->unique();
            $table->string('bio', 300)->nullable();
            $table->string('photo_path')->nullable();
            $table->unsignedBigInteger('votes_count')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('nominees');
        Schema::dropIfExists('contest_categories');
        Schema::dropIfExists('contests');
    }
};
