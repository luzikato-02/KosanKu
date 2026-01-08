<?php

namespace App\Providers;

use App\Models\Furniture;
use App\Models\FurnitureTransfer;
use App\Models\MaintenanceItem;
use App\Models\PeriodicMaintenance;
use App\Models\Property;
use App\Models\Room;
use App\Models\VacancyRecord;
use App\Policies\FurniturePolicy;
use App\Policies\FurnitureTransferPolicy;
use App\Policies\MaintenanceItemPolicy;
use App\Policies\PeriodicMaintenancePolicy;
use App\Policies\PropertyPolicy;
use App\Policies\RoomPolicy;
use App\Policies\VacancyRecordPolicy;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);

        // Register policies
        Gate::policy(Property::class, PropertyPolicy::class);
        Gate::policy(Room::class, RoomPolicy::class);
        Gate::policy(VacancyRecord::class, VacancyRecordPolicy::class);
        Gate::policy(Furniture::class, FurniturePolicy::class);
        Gate::policy(FurnitureTransfer::class, FurnitureTransferPolicy::class);
        Gate::policy(MaintenanceItem::class, MaintenanceItemPolicy::class);
        Gate::policy(PeriodicMaintenance::class, PeriodicMaintenancePolicy::class);
    }
}
