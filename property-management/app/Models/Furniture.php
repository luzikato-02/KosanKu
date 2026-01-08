<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Furniture extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'furniture';

    protected $fillable = [
        'name',
        'code',
        'category',
        'description',
        'brand',
        'model',
        'purchase_date',
        'purchase_price',
        'condition',
        'image',
        'property_id',
        'room_id',
        'status',
        'notes',
    ];

    protected $casts = [
        'purchase_date' => 'date',
        'purchase_price' => 'decimal:2',
    ];

    /**
     * Get the property where this furniture is located
     */
    public function property(): BelongsTo
    {
        return $this->belongsTo(Property::class);
    }

    /**
     * Get the room where this furniture is located
     */
    public function room(): BelongsTo
    {
        return $this->belongsTo(Room::class);
    }

    /**
     * Get all transfers for this furniture
     */
    public function transfers(): HasMany
    {
        return $this->hasMany(FurnitureTransfer::class);
    }

    /**
     * Get the location string
     */
    public function getLocationAttribute(): string
    {
        if ($this->room) {
            return "{$this->property->name} - Room {$this->room->room_number}";
        }
        return "{$this->property->name} - Storage/Common Area";
    }

    /**
     * Transfer furniture to another room/property
     */
    public function transfer(
        ?int $toPropertyId,
        ?int $toRoomId,
        string $transferType,
        int $transferredBy,
        array $additionalData = []
    ): FurnitureTransfer {
        $transfer = FurnitureTransfer::create([
            'furniture_id' => $this->id,
            'from_property_id' => $this->property_id,
            'from_room_id' => $this->room_id,
            'to_property_id' => $toPropertyId,
            'to_room_id' => $toRoomId,
            'transfer_type' => $transferType,
            'transfer_date' => now()->toDateString(),
            'condition_before' => $this->condition,
            'transferred_by' => $transferredBy,
            ...$additionalData,
        ]);

        // Update furniture location
        $this->property_id = $toPropertyId ?? $this->property_id;
        $this->room_id = $toRoomId;
        $this->status = $toRoomId ? 'in_use' : 'in_storage';
        $this->save();

        return $transfer;
    }

    /**
     * Scope for furniture in storage
     */
    public function scopeInStorage($query)
    {
        return $query->where('status', 'in_storage');
    }

    /**
     * Scope for furniture in use
     */
    public function scopeInUse($query)
    {
        return $query->where('status', 'in_use');
    }
}
