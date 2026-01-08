<?php

namespace App\Policies;

use App\Models\VacancyRecord;
use App\Models\User;

class VacancyRecordPolicy
{
    public function view(User $user, VacancyRecord $vacancyRecord): bool
    {
        return $user->id === $vacancyRecord->room->property->user_id;
    }
}
