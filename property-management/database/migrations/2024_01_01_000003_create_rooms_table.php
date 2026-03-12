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
        Schema::create('rooms', function (Blueprint $table) {
            $table->id();
            $table->foreignId('property_id')->constrained()->onDelete('cascade');
            $table->string('room_number');
            $table->string('name')->nullable();
            $table->enum('type', ['single', 'double', 'suite', 'studio', 'master', 'other'])->default('single');
            $table->integer('floor')->default(1);
            $table->decimal('area', 8, 2)->nullable()->comment('in square meters');
            $table->decimal('monthly_rent', 12, 2)->default(0);
            $table->text('description')->nullable();
            $table->json('amenities')->nullable()->comment('List of amenities like AC, bathroom, etc.');
            $table->enum('status', ['available', 'occupied', 'maintenance', 'reserved'])->default('available');
            $table->string('image')->nullable();
            $table->timestamps();
            $table->softDeletes();

            $table->unique(['property_id', 'room_number']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('rooms');
    }
};
