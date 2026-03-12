<?php

namespace App\Http\Controllers;

use App\Models\Property;
use App\Models\Room;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class RoomController extends Controller
{
    public function index(Request $request): Response
    {
        $propertyId = $request->query('property_id');
        
        $query = Room::with('property')
            ->whereHas('property', function ($q) use ($request) {
                $q->where('user_id', $request->user()->id);
            });

        if ($propertyId) {
            $query->where('property_id', $propertyId);
        }

        $rooms = $query->latest()->paginate(15);

        $properties = Property::where('user_id', $request->user()->id)
            ->select('id', 'name')
            ->get();

        return Inertia::render('Rooms/Index', [
            'rooms' => $rooms,
            'properties' => $properties,
            'selectedPropertyId' => $propertyId,
        ]);
    }

    public function create(Request $request): Response
    {
        $properties = Property::where('user_id', $request->user()->id)
            ->select('id', 'name')
            ->get();

        return Inertia::render('Rooms/Create', [
            'properties' => $properties,
            'selectedPropertyId' => $request->query('property_id'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'property_id' => ['required', Rule::exists('properties', 'id')->where('user_id', $request->user()->id)],
            'room_number' => 'required|string|max:50',
            'name' => 'nullable|string|max:255',
            'type' => ['required', Rule::in(['single', 'double', 'suite', 'studio', 'master', 'other'])],
            'floor' => 'required|integer|min:0',
            'area' => 'nullable|numeric|min:0',
            'monthly_rent' => 'required|numeric|min:0',
            'description' => 'nullable|string',
            'amenities' => 'nullable|array',
            'status' => ['required', Rule::in(['available', 'occupied', 'maintenance', 'reserved'])],
        ]);

        // Check for duplicate room number in the same property
        $exists = Room::where('property_id', $validated['property_id'])
            ->where('room_number', $validated['room_number'])
            ->exists();

        if ($exists) {
            return back()->withErrors(['room_number' => 'This room number already exists in the property.']);
        }

        $room = Room::create($validated);

        // Update property room count
        $room->property->updateTotalRooms();

        return redirect()->route('rooms.index', ['property_id' => $validated['property_id']])
            ->with('success', 'Room created successfully.');
    }

    public function show(Room $room): Response
    {
        $this->authorize('view', $room);

        $room->load([
            'property',
            'furniture',
            'vacancyRecords' => function ($query) {
                $query->with('recordedByUser')->latest()->take(10);
            },
            'maintenanceItems' => function ($query) {
                $query->latest()->take(5);
            },
        ]);

        return Inertia::render('Rooms/Show', [
            'room' => $room,
        ]);
    }

    public function edit(Room $room): Response
    {
        $this->authorize('update', $room);

        $room->load('property');

        $properties = Property::where('user_id', request()->user()->id)
            ->select('id', 'name')
            ->get();

        return Inertia::render('Rooms/Edit', [
            'room' => $room,
            'properties' => $properties,
        ]);
    }

    public function update(Request $request, Room $room): RedirectResponse
    {
        $this->authorize('update', $room);

        $validated = $request->validate([
            'room_number' => 'required|string|max:50',
            'name' => 'nullable|string|max:255',
            'type' => ['required', Rule::in(['single', 'double', 'suite', 'studio', 'master', 'other'])],
            'floor' => 'required|integer|min:0',
            'area' => 'nullable|numeric|min:0',
            'monthly_rent' => 'required|numeric|min:0',
            'description' => 'nullable|string',
            'amenities' => 'nullable|array',
            'status' => ['required', Rule::in(['available', 'occupied', 'maintenance', 'reserved'])],
        ]);

        // Check for duplicate room number (excluding current room)
        $exists = Room::where('property_id', $room->property_id)
            ->where('room_number', $validated['room_number'])
            ->where('id', '!=', $room->id)
            ->exists();

        if ($exists) {
            return back()->withErrors(['room_number' => 'This room number already exists in the property.']);
        }

        $room->update($validated);

        return redirect()->route('rooms.show', $room)
            ->with('success', 'Room updated successfully.');
    }

    public function destroy(Room $room): RedirectResponse
    {
        $this->authorize('delete', $room);

        $property = $room->property;
        $room->delete();
        $property->updateTotalRooms();

        return redirect()->route('rooms.index', ['property_id' => $property->id])
            ->with('success', 'Room deleted successfully.');
    }
}
