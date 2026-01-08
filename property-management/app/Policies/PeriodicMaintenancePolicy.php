<?php

namespace App\Policies;

use App\Models\PeriodicMaintenance;
use App\Models\User;

class PeriodicMaintenancePolicy
{
    public function view(User $user, PeriodicMaintenance $periodicMaintenance): bool
    {
        return $user->id === $periodicMaintenance->property->user_id;
    }

    public function update(User $user, PeriodicMaintenance $periodicMaintenance): bool
    {
        return $user->id === $periodicMaintenance->property->user_id;
    }

    public function delete(User $user, PeriodicMaintenance $periodicMaintenance): bool
    {
        return $user->id === $periodicMaintenance->property->user_id;
    }
}
