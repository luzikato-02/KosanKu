<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;
use Carbon\Carbon;

class PeriodicMaintenance extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'title',
        'category',
        'description',
        'property_id',
        'room_id',
        'frequency',
        'interval_value',
        'start_date',
        'end_date',
        'next_due_date',
        'last_completed_date',
        'estimated_cost',
        'vendor_name',
        'vendor_phone',
        'checklist',
        'is_active',
        'reminder_days_before',
        'created_by',
        'notes',
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
        'next_due_date' => 'date',
        'last_completed_date' => 'date',
        'estimated_cost' => 'decimal:2',
        'is_active' => 'boolean',
    ];

    /**
     * Get the property for this periodic maintenance
     */
    public function property(): BelongsTo
    {
        return $this->belongsTo(Property::class);
    }

    /**
     * Get the room for this periodic maintenance
     */
    public function room(): BelongsTo
    {
        return $this->belongsTo(Room::class);
    }

    /**
     * Get the user who created this schedule
     */
    public function createdByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Get the location string
     */
    public function getLocationAttribute(): string
    {
        $location = $this->property->name;
        if ($this->room) {
            $location .= " - Room {$this->room->room_number}";
        }
        return $location;
    }

    /**
     * Check if maintenance is due
     */
    public function isDue(): bool
    {
        return $this->is_active && $this->next_due_date <= now()->toDateString();
    }

    /**
     * Check if maintenance is upcoming
     */
    public function isUpcoming(): bool
    {
        return $this->is_active && 
            $this->next_due_date > now()->toDateString() &&
            $this->next_due_date <= now()->addDays($this->reminder_days_before)->toDateString();
    }

    /**
     * Mark as completed and calculate next due date
     */
    public function markCompleted(?string $completedDate = null): self
    {
        $this->last_completed_date = $completedDate ?? now()->toDateString();
        $this->next_due_date = $this->calculateNextDueDate();
        $this->save();

        return $this;
    }

    /**
     * Calculate the next due date based on frequency
     */
    public function calculateNextDueDate(): Carbon
    {
        $baseDate = $this->last_completed_date 
            ? Carbon::parse($this->last_completed_date)
            : Carbon::parse($this->next_due_date);

        return match($this->frequency) {
            'daily' => $baseDate->addDays($this->interval_value),
            'weekly' => $baseDate->addWeeks($this->interval_value),
            'biweekly' => $baseDate->addWeeks(2 * $this->interval_value),
            'monthly' => $baseDate->addMonths($this->interval_value),
            'quarterly' => $baseDate->addMonths(3 * $this->interval_value),
            'semi_annual' => $baseDate->addMonths(6 * $this->interval_value),
            'annual' => $baseDate->addYears($this->interval_value),
            default => $baseDate->addMonths($this->interval_value),
        };
    }

    /**
     * Create a maintenance item from this schedule
     */
    public function createMaintenanceItem(?int $requestedBy = null): MaintenanceItem
    {
        return MaintenanceItem::create([
            'title' => $this->title,
            'category' => $this->category,
            'description' => $this->description,
            'property_id' => $this->property_id,
            'room_id' => $this->room_id,
            'priority' => 'medium',
            'status' => 'pending',
            'requested_date' => now()->toDateString(),
            'estimated_cost' => $this->estimated_cost,
            'vendor_name' => $this->vendor_name,
            'vendor_phone' => $this->vendor_phone,
            'requested_by' => $requestedBy ?? $this->created_by,
            'notes' => "Auto-generated from periodic maintenance schedule: {$this->title}",
        ]);
    }

    /**
     * Scope for active schedules
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true);
    }

    /**
     * Scope for due maintenance
     */
    public function scopeDue($query)
    {
        return $query->where('is_active', true)
            ->where('next_due_date', '<=', now()->toDateString());
    }

    /**
     * Scope for upcoming maintenance
     */
    public function scopeUpcoming($query, int $days = 7)
    {
        return $query->where('is_active', true)
            ->where('next_due_date', '>', now()->toDateString())
            ->where('next_due_date', '<=', now()->addDays($days)->toDateString());
    }
}
