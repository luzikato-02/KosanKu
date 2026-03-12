<?php

namespace App\Http\Controllers;

use App\Models\MaintenanceItem;
use App\Models\Property;
use App\Models\Room;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class MaintenanceItemController extends Controller
{
    public function index(Request $request): Response
    {
        $propertyId = $request->query('property_id');
        $status = $request->query('status');
        $priority = $request->query('priority');

        $query = MaintenanceItem::with(['property', 'room', 'requestedByUser', 'assignedToUser'])
            ->whereHas('property', function ($q) use ($request) {
                $q->where('user_id', $request->user()->id);
            });

        if ($propertyId) {
            $query->where('property_id', $propertyId);
        }

        if ($status) {
            $query->where('status', $status);
        }

        if ($priority) {
            $query->where('priority', $priority);
        }

        $maintenanceItems = $query->latest()->paginate(15);

        $properties = Property::where('user_id', $request->user()->id)
            ->select('id', 'name')
            ->get();

        return Inertia::render('Maintenance/Index', [
            'maintenanceItems' => $maintenanceItems,
            'properties' => $properties,
            'selectedPropertyId' => $propertyId,
            'selectedStatus' => $status,
            'selectedPriority' => $priority,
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

        $staff = User::where('role', 'staff')->select('id', 'name')->get();

        return Inertia::render('Maintenance/Create', [
            'properties' => $properties,
            'rooms' => $rooms,
            'staff' => $staff,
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
            'priority' => ['required', Rule::in(['low', 'medium', 'high', 'urgent'])],
            'status' => ['required', Rule::in(['pending', 'in_progress', 'completed', 'cancelled', 'on_hold'])],
            'scheduled_date' => 'nullable|date',
            'estimated_cost' => 'nullable|numeric|min:0',
            'vendor_name' => 'nullable|string|max:255',
            'vendor_phone' => 'nullable|string|max:50',
            'assigned_to' => ['nullable', Rule::exists('users', 'id')],
            'notes' => 'nullable|string',
        ]);

        // Verify room belongs to property if provided
        if ($validated['room_id']) {
            $room = Room::find($validated['room_id']);
            if ($room->property_id !== (int) $validated['property_id']) {
                return back()->withErrors(['room_id' => 'The selected room does not belong to the selected property.']);
            }
        }

        $validated['requested_date'] = now()->toDateString();
        $validated['requested_by'] = $request->user()->id;

        MaintenanceItem::create($validated);

        return redirect()->route('maintenance.index', ['property_id' => $validated['property_id']])
            ->with('success', 'Maintenance item created successfully.');
    }

    public function show(MaintenanceItem $maintenanceItem): Response
    {
        $this->authorize('view', $maintenanceItem);

        $maintenanceItem->load(['property', 'room', 'requestedByUser', 'assignedToUser']);

        return Inertia::render('Maintenance/Show', [
            'maintenanceItem' => $maintenanceItem,
        ]);
    }

    public function edit(MaintenanceItem $maintenanceItem): Response
    {
        $this->authorize('update', $maintenanceItem);

        $maintenanceItem->load(['property', 'room']);

        $properties = Property::where('user_id', request()->user()->id)
            ->select('id', 'name')
            ->get();

        $rooms = Room::where('property_id', $maintenanceItem->property_id)
            ->select('id', 'room_number', 'name')
            ->get();

        $staff = User::where('role', 'staff')->select('id', 'name')->get();

        return Inertia::render('Maintenance/Edit', [
            'maintenanceItem' => $maintenanceItem,
            'properties' => $properties,
            'rooms' => $rooms,
            'staff' => $staff,
        ]);
    }

    public function update(Request $request, MaintenanceItem $maintenanceItem): RedirectResponse
    {
        $this->authorize('update', $maintenanceItem);

        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'category' => ['required', Rule::in(['plumbing', 'electrical', 'hvac', 'painting', 'flooring', 'roofing', 'appliance', 'structural', 'cleaning', 'pest_control', 'landscaping', 'security', 'general', 'other'])],
            'description' => 'nullable|string',
            'room_id' => ['nullable', Rule::exists('rooms', 'id')],
            'priority' => ['required', Rule::in(['low', 'medium', 'high', 'urgent'])],
            'status' => ['required', Rule::in(['pending', 'in_progress', 'completed', 'cancelled', 'on_hold'])],
            'scheduled_date' => 'nullable|date',
            'completed_date' => 'nullable|date',
            'estimated_cost' => 'nullable|numeric|min:0',
            'actual_cost' => 'nullable|numeric|min:0',
            'vendor_name' => 'nullable|string|max:255',
            'vendor_phone' => 'nullable|string|max:50',
            'invoice_number' => 'nullable|string|max:100',
            'work_performed' => 'nullable|string',
            'assigned_to' => ['nullable', Rule::exists('users', 'id')],
            'notes' => 'nullable|string',
        ]);

        // Verify room belongs to property if provided
        if ($validated['room_id']) {
            $room = Room::find($validated['room_id']);
            if ($room->property_id !== $maintenanceItem->property_id) {
                return back()->withErrors(['room_id' => 'The selected room does not belong to the property.']);
            }
        }

        // Auto-set completed_date when status changes to completed
        if ($validated['status'] === 'completed' && $maintenanceItem->status !== 'completed' && !$validated['completed_date']) {
            $validated['completed_date'] = now()->toDateString();
        }

        $maintenanceItem->update($validated);

        return redirect()->route('maintenance.show', $maintenanceItem)
            ->with('success', 'Maintenance item updated successfully.');
    }

    public function destroy(MaintenanceItem $maintenanceItem): RedirectResponse
    {
        $this->authorize('delete', $maintenanceItem);

        $propertyId = $maintenanceItem->property_id;
        $maintenanceItem->delete();

        return redirect()->route('maintenance.index', ['property_id' => $propertyId])
            ->with('success', 'Maintenance item deleted successfully.');
    }
}
