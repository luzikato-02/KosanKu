<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class VacancyRecord extends Model
{
    use HasFactory;

    protected $fillable = [
        'room_id',
        'change_type',
        'previous_status',
        'new_status',
        'tenant_name',
        'tenant_phone',
        'tenant_email',
        'check_in_date',
        'check_out_date',
        'rent_amount',
        'notes',
        'recorded_by',
    ];

    protected $casts = [
        'check_in_date' => 'date',
        'check_out_date' => 'date',
        'rent_amount' => 'decimal:2',
    ];

    /**
     * Get the room associated with this record
     */
    public function room(): BelongsTo
    {
        return $this->belongsTo(Room::class);
    }

    /**
     * Get the user who recorded this change
     */
    public function recordedByUser(): BelongsTo
    {
        return $this->belongsTo(User::class, 'recorded_by');
    }

    /**
     * Scope for check-ins
     */
    public function scopeCheckIns($query)
    {
        return $query->where('change_type', 'check_in');
    }

    /**
     * Scope for check-outs
     */
    public function scopeCheckOuts($query)
    {
        return $query->where('change_type', 'check_out');
    }
}
