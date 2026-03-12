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
        Schema::create('vacancy_records', function (Blueprint $table) {
            $table->id();
            $table->foreignId('room_id')->constrained()->onDelete('cascade');
            $table->enum('change_type', ['check_in', 'check_out', 'status_change'])->default('status_change');
            $table->enum('previous_status', ['available', 'occupied', 'maintenance', 'reserved'])->nullable();
            $table->enum('new_status', ['available', 'occupied', 'maintenance', 'reserved']);
            $table->string('tenant_name')->nullable();
            $table->string('tenant_phone')->nullable();
            $table->string('tenant_email')->nullable();
            $table->date('check_in_date')->nullable();
            $table->date('check_out_date')->nullable();
            $table->decimal('rent_amount', 12, 2)->nullable();
            $table->text('notes')->nullable();
            $table->foreignId('recorded_by')->nullable()->constrained('users')->onDelete('set null');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('vacancy_records');
    }
};
