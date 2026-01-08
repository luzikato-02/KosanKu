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
        Schema::create('periodic_maintenances', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->enum('category', [
                'plumbing', 'electrical', 'hvac', 'painting', 
                'flooring', 'roofing', 'appliance', 'structural',
                'cleaning', 'pest_control', 'landscaping', 'security', 
                'general', 'other'
            ])->default('general');
            $table->text('description')->nullable();
            $table->foreignId('property_id')->constrained()->onDelete('cascade');
            $table->foreignId('room_id')->nullable()->constrained()->onDelete('set null');
            
            // Schedule configuration
            $table->enum('frequency', ['daily', 'weekly', 'biweekly', 'monthly', 'quarterly', 'semi_annual', 'annual'])->default('monthly');
            $table->integer('interval_value')->default(1)->comment('e.g., every 2 weeks, every 3 months');
            $table->date('start_date');
            $table->date('end_date')->nullable();
            $table->date('next_due_date');
            $table->date('last_completed_date')->nullable();
            
            $table->decimal('estimated_cost', 12, 2)->nullable();
            $table->string('vendor_name')->nullable();
            $table->string('vendor_phone')->nullable();
            $table->text('checklist')->nullable()->comment('Tasks to be performed');
            $table->boolean('is_active')->default(true);
            $table->integer('reminder_days_before')->default(7);
            $table->foreignId('created_by')->nullable()->constrained('users')->onDelete('set null');
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->softDeletes();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('periodic_maintenances');
    }
};
