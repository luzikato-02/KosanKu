<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'phone',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    /**
     * Check if user is an owner
     */
    public function isOwner(): bool
    {
        return $this->role === 'owner';
    }

    /**
     * Check if user is staff
     */
    public function isStaff(): bool
    {
        return $this->role === 'staff';
    }

    /**
     * Get the properties owned by the user
     */
    public function properties(): HasMany
    {
        return $this->hasMany(Property::class);
    }

    /**
     * Get the vacancy records recorded by the user
     */
    public function vacancyRecords(): HasMany
    {
        return $this->hasMany(VacancyRecord::class, 'recorded_by');
    }

    /**
     * Get the furniture transfers performed by the user
     */
    public function furnitureTransfers(): HasMany
    {
        return $this->hasMany(FurnitureTransfer::class, 'transferred_by');
    }

    /**
     * Get the maintenance items requested by the user
     */
    public function requestedMaintenanceItems(): HasMany
    {
        return $this->hasMany(MaintenanceItem::class, 'requested_by');
    }

    /**
     * Get the maintenance items assigned to the user
     */
    public function assignedMaintenanceItems(): HasMany
    {
        return $this->hasMany(MaintenanceItem::class, 'assigned_to');
    }

    /**
     * Get the periodic maintenances created by the user
     */
    public function periodicMaintenances(): HasMany
    {
        return $this->hasMany(PeriodicMaintenance::class, 'created_by');
    }
}
