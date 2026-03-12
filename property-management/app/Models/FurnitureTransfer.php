<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class FurnitureTransfer extends Model
{
    use HasFactory;

    protected $fillable = [
        'furniture_id',
        'from_property_id',
        'from_room_id',
        'to_property_id',
        'to_room_id',
        'transfer_type',
        'transfer_date',
        'reason',
        'condition_before',
        'condition_after',
        'notes',
        'transferred_by',
    ];

    protected $casts = [
        'transfer_date' => 'date',
    ];

    /**
     * Get the furniture being transferred
     */
    public function furniture(): BelongsTo
    {
        return $this->belongsTo(Furniture::class);
    }

    /**
     * Get the source property
     */
    public function fromProperty(): BelongsTo
    {
        return $this->belongsTo(Property::class, 'from_property_id');
    }

    /**
     * Get the source room
     */
    public function fromRoom(): BelongsTo
    {
        return $this->belongsTo(Room::class, 'from_room_id');
    }

    /**
     * Get the destination property
     */
    public function toProperty(): BelongsTo
    {
        return $this->belongsTo(Property::class, 'to_property_id');
    }

    /**
     * Get the destination room
     */
    public function toRoom(): BelongsTo
    {
        return $this->belongsTo(Room::class, 'to_room_id');
    }

    /**
     * Get the user who performed the transfer
     */
    public function transferredByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'transferred_by');
    }

    /**
     * Get source location string
     */
    public function getSourceLocationAttribute(): string
    {
        $location = $this->fromProperty?->name ?? 'Unknown';
        if ($this->fromRoom) {
            $location .= " - Room {$this->fromRoom->room_number}";
        } else {
            $location .= " - Storage";
        }
        return $location;
    }

    /**
     * Get destination location string
     */
    public function getDestinationLocationAttribute(): string
    {
        $location = $this->toProperty?->name ?? 'Unknown';
        if ($this->toRoom) {
            $location .= " - Room {$this->toRoom->room_number}";
        } else {
            $location .= " - Storage";
        }
        return $location;
    }
}
