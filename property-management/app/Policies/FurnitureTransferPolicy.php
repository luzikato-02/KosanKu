<?php

namespace App\Policies;

use App\Models\FurnitureTransfer;
use App\Models\User;

class FurnitureTransferPolicy
{
    public function view(User $user, FurnitureTransfer $furnitureTransfer): bool
    {
        return $user->id === $furnitureTransfer->furniture->property->user_id;
    }
}
