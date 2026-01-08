<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class MaintenanceItem extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'title',
        'category',
        'description',
        'property_id',
        'room_id',
        'priority',
        'status',
        'requested_date',
        'scheduled_date',
        'completed_date',
        'estimated_cost',
        'actual_cost',
        'vendor_name',
        'vendor_phone',
        'invoice_number',
        'work_performed',
        'images',
        'requested_by',
        'assigned_to',
        'notes',
    ];

    protected $casts = [
        'requested_date' => 'date',
        'scheduled_date' => 'date',
        'completed_date' => 'date',
        'estimated_cost' => 'decimal:2',
        'actual_cost' => 'decimal:2',
        'images' => 'array',
    ];

    /**
     * Get the property for this maintenance item
     */
    public function property(): BelongsTo
    {
        return $this->belongsTo(Property::class);
    }

    /**
     * Get the room for this maintenance item
     */
    public function room(): BelongsTo
    {
        return $this->belongsTo(Room::class);
    }

    /**
     * Get the user who requested this maintenance
     */
    public function requestedByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'requested_by');
    }

    /**
     * Get the user assigned to this maintenance
     */
    public function assignedToUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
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
     * Mark as completed
     */
    public function markCompleted(array $data = []): self
    {
        $this->status = 'completed';
        $this->completed_date = now()->toDateString();
        
        if (isset($data['actual_cost'])) {
            $this->actual_cost = $data['actual_cost'];
        }
        if (isset($data['work_performed'])) {
            $this->work_performed = $data['work_performed'];
        }
        
        $this->save();
        return $this;
    }

    /**
     * Scope for pending items
     */
    public function scopePending($query)
    {
        return $query->where('status', 'pending');
    }

    /**
     * Scope for in progress items
     */
    public function scopeInProgress($query)
    {
        return $query->where('status', 'in_progress');
    }

    /**
     * Scope for completed items
     */
    public function scopeCompleted($query)
    {
        return $query->where('status', 'completed');
    }

    /**
     * Scope for urgent items
     */
    public function scopeUrgent($query)
    {
        return $query->where('priority', 'urgent');
    }

    /**
     * Scope for high priority items
     */
    public function scopeHighPriority($query)
    {
        return $query->whereIn('priority', ['high', 'urgent']);
    }
}
