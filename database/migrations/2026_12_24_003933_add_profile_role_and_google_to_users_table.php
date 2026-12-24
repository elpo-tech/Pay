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
        // People who sign up with Google have no password, so it becomes optional.
        Schema::table('users', function (Blueprint $table) {
            $table->string('password')->nullable()->change();
        });

        Schema::table('users', function (Blueprint $table) {
            $table->string('first_name', 60)->nullable()->after('id');
            $table->string('last_name', 60)->nullable()->after('first_name');

            // Saved as 2547XXXXXXXX or 2541XXXXXXXX (no plus sign, no spaces).
            $table->string('phone', 12)->nullable()->unique()->after('email');

            // Filled when someone signs in with Google.
            $table->string('google_id')->nullable()->unique();

            // organizer | admin | gate_staff
            $table->string('role', 20)->default('organizer')->index();

            // active | suspended
            $table->string('status', 20)->default('active');

            // 0 = basic, 1 = ID verified, 2 = business verified
            $table->unsignedTinyInteger('kyc_level')->default(0);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropUnique(['phone']);
            $table->dropUnique(['google_id']);
            $table->dropIndex(['role']);
        });

        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'first_name',
                'last_name',
                'phone',
                'google_id',
                'role',
                'status',
                'kyc_level',
            ]);
        });
    }
};
