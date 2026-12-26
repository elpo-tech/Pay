<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('campaigns', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained();
            $table->string('title', 120);
            $table->string('slug')->unique();
            $table->string('category', 30);
            $table->text('story');
            $table->string('cover_path')->nullable();
            $table->string('beneficiary_type', 15); // myself | someone | organization
            $table->string('beneficiary_name', 120);
            $table->string('county', 40);
            $table->string('contact_phone', 12);
            $table->unsignedBigInteger('goal_cents')->nullable();
            $table->date('deadline')->nullable();
            $table->string('mode', 10)->default('suggested'); // suggested | open | fixed
            $table->json('amounts')->nullable();              // whole shillings
            $table->json('documents')->nullable();            // private files
            $table->unsignedBigInteger('raised_cents')->default(0);
            $table->unsignedInteger('donors_count')->default(0);
            $table->string('visibility', 10)->default('public');
            $table->string('status', 20)->default('draft')->index();
            $table->timestamp('approved_at')->nullable();
            $table->string('review_note', 500)->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('campaigns');
    }
};
