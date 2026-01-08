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
        Schema::create('furniture_transfers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('furniture_id')->constrained()->onDelete('cascade');
            
            // Source location
            $table->foreignId('from_property_id')->nullable()->constrained('properties')->onDelete('set null');
            $table->foreignId('from_room_id')->nullable()->constrained('rooms')->onDelete('set null');
            
            // Destination location
            $table->foreignId('to_property_id')->nullable()->constrained('properties')->onDelete('set null');
            $table->foreignId('to_room_id')->nullable()->constrained('rooms')->onDelete('set null');
            
            $table->enum('transfer_type', ['room_to_room', 'property_to_property', 'to_storage', 'from_storage'])->default('room_to_room');
            $table->date('transfer_date');
            $table->text('reason')->nullable();
            $table->enum('condition_before', ['new', 'good', 'fair', 'poor', 'damaged'])->nullable();
            $table->enum('condition_after', ['new', 'good', 'fair', 'poor', 'damaged'])->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('transferred_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('furniture_transfers');
    }
};
