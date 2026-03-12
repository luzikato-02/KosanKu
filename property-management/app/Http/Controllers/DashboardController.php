<?php

namespace App\Http\Controllers;

use App\Models\Property;
use App\Models\Room;
use App\Models\MaintenanceItem;
use App\Models\PeriodicMaintenance;
use App\Models\VacancyRecord;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        
        // Get user's properties
        $properties = Property::where('user_id', $user->id)
            ->withCount(['rooms', 'rooms as available_rooms_count' => function ($query) {
                $query->where('status', 'available');
            }, 'rooms as occupied_rooms_count' => function ($query) {
                $query->where('status', 'occupied');
            }])
            ->get();

        $propertyIds = $properties->pluck('id');

        // Stats
        $stats = [
            'total_properties' => $properties->count(),
            'total_rooms' => Room::whereIn('property_id', $propertyIds)->count(),
            'available_rooms' => Room::whereIn('property_id', $propertyIds)->where('status', 'available')->count(),
            'occupied_rooms' => Room::whereIn('property_id', $propertyIds)->where('status', 'occupied')->count(),
            'pending_maintenance' => MaintenanceItem::whereIn('property_id', $propertyIds)->where('status', 'pending')->count(),
            'upcoming_maintenance' => PeriodicMaintenance::whereIn('property_id', $propertyIds)
                ->active()
                ->upcoming(14)
                ->count(),
        ];

        // Recent vacancy changes
        $recentVacancies = VacancyRecord::whereHas('room', function ($query) use ($propertyIds) {
            $query->whereIn('property_id', $propertyIds);
        })
        ->with(['room.property', 'recordedByUser'])
        ->latest()
        ->take(5)
        ->get();

        // Pending maintenance items
        $pendingMaintenance = MaintenanceItem::whereIn('property_id', $propertyIds)
            ->with(['property', 'room'])
            ->pending()
            ->orderBy('priority', 'desc')
            ->take(5)
            ->get();

        // Upcoming periodic maintenance
        $upcomingMaintenance = PeriodicMaintenance::whereIn('property_id', $propertyIds)
            ->with(['property', 'room'])
            ->active()
            ->upcoming(14)
            ->orderBy('next_due_date')
            ->take(5)
            ->get();

        return Inertia::render('Dashboard', [
            'stats' => $stats,
            'properties' => $properties,
            'recentVacancies' => $recentVacancies,
            'pendingMaintenance' => $pendingMaintenance,
            'upcomingMaintenance' => $upcomingMaintenance,
        ]);
    }
}
