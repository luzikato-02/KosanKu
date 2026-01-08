<?php

namespace App\Policies;

use App\Models\Furniture;
use App\Models\User;

class FurniturePolicy
{
    public function view(User $user, Furniture $furniture): bool
    {
        return $user->id === $furniture->property->user_id;
    }

    public function update(User $user, Furniture $furniture): bool
    {
        return $user->id === $furniture->property->user_id;
    }

    public function delete(User $user, Furniture $furniture): bool
    {
        return $user->id === $furniture->property->user_id;
    }
}
