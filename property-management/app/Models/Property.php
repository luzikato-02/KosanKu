<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Property extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'name',
        'address',
        'city',
        'state',
        'postal_code',
        'country',
        'type',
        'description',
        'total_rooms',
        'total_area',
        'image',
        'status',
        'user_id',
    ];

    protected $casts = [
        'total_area' => 'decimal:2',
    ];

    /**
     * Get the owner of the property
     */
    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * Get the rooms in the property
     */
    public function rooms(): HasMany
    {
        return $this->hasMany(Room::class);
    }

    /**
     * Get the furniture in the property
     */
    public function furniture(): HasMany
    {
        return $this->hasMany(Furniture::class);
    }

    /**
     * Get the maintenance items for the property
     */
    public function maintenanceItems(): HasMany
    {
        return $this->hasMany(MaintenanceItem::class);
    }

    /**
     * Get the periodic maintenances for the property
     */
    public function periodicMaintenances(): HasMany
    {
        return $this->hasMany(PeriodicMaintenance::class);
    }

    /**
     * Get available rooms count
     */
    public function getAvailableRoomsCountAttribute(): int
    {
        return $this->rooms()->where('status', 'available')->count();
    }

    /**
     * Get occupied rooms count
     */
    public function getOccupiedRoomsCountAttribute(): int
    {
        return $this->rooms()->where('status', 'occupied')->count();
    }

    /**
     * Update total rooms count
     */
    public function updateTotalRooms(): void
    {
        $this->total_rooms = $this->rooms()->count();
        $this->save();
    }
}
