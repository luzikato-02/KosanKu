<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Room extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'property_id',
        'room_number',
        'name',
        'type',
        'floor',
        'area',
        'monthly_rent',
        'description',
        'amenities',
        'status',
        'image',
    ];

    protected $casts = [
        'amenities' => 'array',
        'area' => 'decimal:2',
        'monthly_rent' => 'decimal:2',
    ];

    /**
     * Get the property that owns the room
     */
    public function property(): BelongsTo
    {
        return $this->belongsTo(Property::class);
    }

    /**
     * Get the vacancy records for the room
     */
    public function vacancyRecords(): HasMany
    {
        return $this->hasMany(VacancyRecord::class);
    }

    /**
     * Get the furniture in the room
     */
    public function furniture(): HasMany
    {
        return $this->hasMany(Furniture::class);
    }

    /**
     * Get the maintenance items for the room
     */
    public function maintenanceItems(): HasMany
    {
        return $this->hasMany(MaintenanceItem::class);
    }

    /**
     * Get the periodic maintenances for the room
     */
    public function periodicMaintenances(): HasMany
    {
        return $this->hasMany(PeriodicMaintenance::class);
    }

    /**
     * Check if the room is available
     */
    public function isAvailable(): bool
    {
        return $this->status === 'available';
    }

    /**
     * Check if the room is occupied
     */
    public function isOccupied(): bool
    {
        return $this->status === 'occupied';
    }

    /**
     * Get the full room name
     */
    public function getFullNameAttribute(): string
    {
        return $this->name ? "{$this->room_number} - {$this->name}" : $this->room_number;
    }

    /**
     * Record a vacancy change
     */
    public function recordVacancyChange(
        string $changeType,
        string $newStatus,
        ?int $recordedBy = null,
        array $additionalData = []
    ): VacancyRecord {
        $record = new VacancyRecord([
            'room_id' => $this->id,
            'change_type' => $changeType,
            'previous_status' => $this->status,
            'new_status' => $newStatus,
            'recorded_by' => $recordedBy,
            ...$additionalData,
        ]);
        $record->save();

        // Update room status
        $this->status = $newStatus;
        $this->save();

        return $record;
    }
}
