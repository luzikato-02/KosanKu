<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FurnitureController;
use App\Http\Controllers\FurnitureTransferController;
use App\Http\Controllers\MaintenanceItemController;
use App\Http\Controllers\PeriodicMaintenanceController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\PropertyController;
use App\Http\Controllers\RoomController;
use App\Http\Controllers\VacancyRecordController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

Route::middleware(['auth', 'verified'])->group(function () {
    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');

    // Properties
    Route::resource('properties', PropertyController::class);

    // Rooms
    Route::resource('rooms', RoomController::class);

    // Vacancy Records
    Route::resource('vacancy-records', VacancyRecordController::class)->only(['index', 'create', 'store', 'show']);

    // Furniture
    Route::get('furniture/{furniture}/transfer', [FurnitureController::class, 'transfer'])->name('furniture.transfer');
    Route::post('furniture/{furniture}/transfer', [FurnitureController::class, 'processTransfer'])->name('furniture.process-transfer');
    Route::resource('furniture', FurnitureController::class);

    // Furniture Transfers
    Route::resource('furniture-transfers', FurnitureTransferController::class)->only(['index', 'show']);

    // Maintenance Items
    Route::resource('maintenance', MaintenanceItemController::class)->parameters(['maintenance' => 'maintenanceItem']);

    // Periodic Maintenance
    Route::post('periodic-maintenance/{periodicMaintenance}/mark-completed', [PeriodicMaintenanceController::class, 'markCompleted'])
        ->name('periodic-maintenance.mark-completed');
    Route::resource('periodic-maintenance', PeriodicMaintenanceController::class);

    // API endpoints for fetching rooms by property (for dynamic dropdowns)
    Route::get('/api/properties/{property}/rooms', function (App\Models\Property $property) {
        return $property->rooms()->select('id', 'room_number', 'name', 'status', 'monthly_rent')->get();
    })->name('api.property.rooms');

    // Profile
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
