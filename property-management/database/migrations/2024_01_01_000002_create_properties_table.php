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
        Schema::create('properties', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->text('address');
            $table->string('city');
            $table->string('state')->nullable();
            $table->string('postal_code')->nullable();
            $table->string('country')->default('Indonesia');
            $table->enum('type', ['apartment', 'house', 'commercial', 'kost', 'villa', 'other'])->default('kost');
            $table->text('description')->nullable();
            $table->integer('total_rooms')->default(0);
            $table->decimal('total_area', 10, 2)->nullable()->comment('in square meters');
            $table->string('image')->nullable();
            $table->enum('status', ['active', 'inactive', 'under_maintenance'])->default('active');
            $table->foreignId('user_id')->constrained()->onDelete('cascade')->comment('Owner of the property');
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('properties');
    }
};
