<?php

namespace App\Policies;

use App\Models\MaintenanceItem;
use App\Models\User;

class MaintenanceItemPolicy
{
    public function view(User $user, MaintenanceItem $maintenanceItem): bool
    {
        return $user->id === $maintenanceItem->property->user_id;
    }

    public function update(User $user, MaintenanceItem $maintenanceItem): bool
    {
        return $user->id === $maintenanceItem->property->user_id;
    }

    public function delete(User $user, MaintenanceItem $maintenanceItem): bool
    {
        return $user->id === $maintenanceItem->property->user_id;
    }
}
