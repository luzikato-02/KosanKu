<?php

namespace App\Http\Controllers;

use App\Models\PeriodicMaintenance;
use App\Models\Property;
use App\Models\Room;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PeriodicMaintenanceController extends Controller
{
    public function index(Request $request): Response
    {
        $propertyId = $request->query('property_id');
        $isActive = $request->query('is_active');

        $query = PeriodicMaintenance::with(['property', 'room', 'createdByUser'])
            ->whereHas('property', function ($q) use ($request) {
                $q->where('user_id', $request->user()->id);
            });

        if ($propertyId) {
            $query->where('property_id', $propertyId);
        }

        if ($isActive !== null) {
            $query->where('is_active', $isActive === '1');
        }

        $periodicMaintenances = $query->orderBy('next_due_date')->paginate(15);

        $properties = Property::where('user_id', $request->user()->id)
            ->select('id', 'name')
            ->get();

        return Inertia::render('PeriodicMaintenance/Index', [
            'periodicMaintenances' => $periodicMaintenances,
            'properties' => $properties,
            'selectedPropertyId' => $propertyId,
            'selectedIsActive' => $isActive,
        ]);
    }

    public function create(Request $request): Response
    {
        $properties = Property::where('user_id', $request->user()->id)
            ->select('id', 'name')
            ->get();

        $rooms = [];
        $selectedPropertyId = $request->query('property_id');

        if ($selectedPropertyId) {
            $rooms = Room::where('property_id', $selectedPropertyId)
                ->select('id', 'room_number', 'name')
                ->get();
        }

        return Inertia::render('PeriodicMaintenance/Create', [
            'properties' => $properties,
            'rooms' => $rooms,
            'selectedPropertyId' => $selectedPropertyId,
            'selectedRoomId' => $request->query('room_id'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'category' => ['required', Rule::in(['plumbing', 'electrical', 'hvac', 'painting', 'flooring', 'roofing', 'appliance', 'structural', 'cleaning', 'pest_control', 'landscaping', 'security', 'general', 'other'])],
            'description' => 'nullable|string',
            'property_id' => ['required', Rule::exists('properties', 'id')->where('user_id', $request->user()->id)],
            'room_id' => ['nullable', Rule::exists('rooms', 'id')],
            'frequency' => ['required', Rule::in(['daily', 'weekly', 'biweekly', 'monthly', 'quarterly', 'semi_annual', 'annual'])],
            'interval_value' => 'required|integer|min:1',
            'start_date' => 'required|date',
            'end_date' => 'nullable|date|after:start_date',
            'estimated_cost' => 'nullable|numeric|min:0',
            'vendor_name' => 'nullable|string|max:255',
            'vendor_phone' => 'nullable|string|max:50',
            'checklist' => 'nullable|string',
            'is_active' => 'boolean',
            'reminder_days_before' => 'required|integer|min:1|max:30',
            'notes' => 'nullable|string',
        ]);

        // Verify room belongs to property if provided
        if ($validated['room_id']) {
            $room = Room::find($validated['room_id']);
            if ($room->property_id !== (int) $validated['property_id']) {
                return back()->withErrors(['room_id' => 'The selected room does not belong to the selected property.']);
            }
        }

        $validated['next_due_date'] = $validated['start_date'];
        $validated['created_by'] = $request->user()->id;
        $validated['is_active'] = $validated['is_active'] ?? true;

        PeriodicMaintenance::create($validated);

        return redirect()->route('periodic-maintenance.index', ['property_id' => $validated['property_id']])
            ->with('success', 'Periodic maintenance schedule created successfully.');
    }

    public function show(PeriodicMaintenance $periodicMaintenance): Response
    {
        $this->authorize('view', $periodicMaintenance);

        $periodicMaintenance->load(['property', 'room', 'createdByUser']);

        return Inertia::render('PeriodicMaintenance/Show', [
            'periodicMaintenance' => $periodicMaintenance,
        ]);
    }

    public function edit(PeriodicMaintenance $periodicMaintenance): Response
    {
        $this->authorize('update', $periodicMaintenance);

        $periodicMaintenance->load(['property', 'room']);

        $properties = Property::where('user_id', request()->user()->id)
            ->select('id', 'name')
            ->get();

        $rooms = Room::where('property_id', $periodicMaintenance->property_id)
            ->select('id', 'room_number', 'name')
            ->get();

        return Inertia::render('PeriodicMaintenance/Edit', [
            'periodicMaintenance' => $periodicMaintenance,
            'properties' => $properties,
            'rooms' => $rooms,
        ]);
    }

    public function update(Request $request, PeriodicMaintenance $periodicMaintenance): RedirectResponse
    {
        $this->authorize('update', $periodicMaintenance);

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'category' => ['required', Rule::in(['plumbing', 'electrical', 'hvac', 'painting', 'flooring', 'roofing', 'appliance', 'structural', 'cleaning', 'pest_control', 'landscaping', 'security', 'general', 'other'])],
            'description' => 'nullable|string',
            'room_id' => ['nullable', Rule::exists('rooms', 'id')],
            'frequency' => ['required', Rule::in(['daily', 'weekly', 'biweekly', 'monthly', 'quarterly', 'semi_annual', 'annual'])],
            'interval_value' => 'required|integer|min:1',
            'end_date' => 'nullable|date|after:start_date',
            'estimated_cost' => 'nullable|numeric|min:0',
            'vendor_name' => 'nullable|string|max:255',
            'vendor_phone' => 'nullable|string|max:50',
            'checklist' => 'nullable|string',
            'is_active' => 'boolean',
            'reminder_days_before' => 'required|integer|min:1|max:30',
            'notes' => 'nullable|string',
        ]);

        // Verify room belongs to property if provided
        if ($validated['room_id']) {
            $room = Room::find($validated['room_id']);
            if ($room->property_id !== $periodicMaintenance->property_id) {
                return back()->withErrors(['room_id' => 'The selected room does not belong to the property.']);
            }
        }

        $periodicMaintenance->update($validated);

        return redirect()->route('periodic-maintenance.show', $periodicMaintenance)
            ->with('success', 'Periodic maintenance schedule updated successfully.');
    }

    public function destroy(PeriodicMaintenance $periodicMaintenance): RedirectResponse
    {
        $this->authorize('delete', $periodicMaintenance);

        $propertyId = $periodicMaintenance->property_id;
        $periodicMaintenance->delete();

        return redirect()->route('periodic-maintenance.index', ['property_id' => $propertyId])
            ->with('success', 'Periodic maintenance schedule deleted successfully.');
    }

    public function markCompleted(Request $request, PeriodicMaintenance $periodicMaintenance): RedirectResponse
    {
        $this->authorize('update', $periodicMaintenance);

        $validated = $request->validate([
            'completed_date' => 'nullable|date',
            'create_maintenance_item' => 'boolean',
        ]);

        $periodicMaintenance->markCompleted($validated['completed_date'] ?? null);

        // Optionally create a maintenance item record
        if ($validated['create_maintenance_item'] ?? false) {
            $periodicMaintenance->createMaintenanceItem($request->user()->id);
        }

        return redirect()->route('periodic-maintenance.show', $periodicMaintenance)
            ->with('success', 'Maintenance marked as completed. Next due date updated.');
    }
}
