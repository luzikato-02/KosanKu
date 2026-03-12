<?php

namespace App\Http\Controllers;

use App\Models\Furniture;
use App\Models\Property;
use App\Models\Room;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class FurnitureController extends Controller
{
    public function index(Request $request): Response
    {
        $propertyId = $request->query('property_id');
        $roomId = $request->query('room_id');
        $status = $request->query('status');

        $query = Furniture::with(['property', 'room'])
            ->whereHas('property', function ($q) use ($request) {
                $q->where('user_id', $request->user()->id);
            });

        if ($propertyId) {
            $query->where('property_id', $propertyId);
        }

        if ($roomId) {
            $query->where('room_id', $roomId);
        }

        if ($status) {
            $query->where('status', $status);
        }

        $furniture = $query->latest()->paginate(15);

        $properties = Property::where('user_id', $request->user()->id)
            ->select('id', 'name')
            ->get();

        $rooms = [];
        if ($propertyId) {
            $rooms = Room::where('property_id', $propertyId)
                ->select('id', 'room_number', 'name')
                ->get();
        }

        return Inertia::render('Furniture/Index', [
            'furniture' => $furniture,
            'properties' => $properties,
            'rooms' => $rooms,
            'selectedPropertyId' => $propertyId,
            'selectedRoomId' => $roomId,
            'selectedStatus' => $status,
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

        return Inertia::render('Furniture/Create', [
            'properties' => $properties,
            'rooms' => $rooms,
            'selectedPropertyId' => $selectedPropertyId,
            'selectedRoomId' => $request->query('room_id'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'nullable|string|max:100|unique:furniture,code',
            'category' => ['required', Rule::in(['bed', 'desk', 'chair', 'wardrobe', 'table', 'sofa', 'appliance', 'electronics', 'lighting', 'storage', 'decoration', 'other'])],
            'description' => 'nullable|string',
            'brand' => 'nullable|string|max:255',
            'model' => 'nullable|string|max:255',
            'purchase_date' => 'nullable|date',
            'purchase_price' => 'nullable|numeric|min:0',
            'condition' => ['required', Rule::in(['new', 'good', 'fair', 'poor', 'damaged'])],
            'property_id' => ['required', Rule::exists('properties', 'id')->where('user_id', $request->user()->id)],
            'room_id' => ['nullable', Rule::exists('rooms', 'id')],
            'status' => ['required', Rule::in(['in_use', 'in_storage', 'disposed', 'transferred'])],
            'notes' => 'nullable|string',
        ]);

        // Verify room belongs to property if provided
        if ($validated['room_id']) {
            $room = Room::find($validated['room_id']);
            if ($room->property_id !== (int) $validated['property_id']) {
                return back()->withErrors(['room_id' => 'The selected room does not belong to the selected property.']);
            }
        }

        Furniture::create($validated);

        return redirect()->route('furniture.index', ['property_id' => $validated['property_id']])
            ->with('success', 'Furniture added successfully.');
    }

    public function show(Furniture $furniture): Response
    {
        $this->authorize('view', $furniture);

        $furniture->load(['property', 'room', 'transfers' => function ($query) {
            $query->with(['fromProperty', 'fromRoom', 'toProperty', 'toRoom', 'transferredByUser'])
                ->latest()
                ->take(10);
        }]);

        return Inertia::render('Furniture/Show', [
            'furniture' => $furniture,
        ]);
    }

    public function edit(Furniture $furniture): Response
    {
        $this->authorize('update', $furniture);

        $furniture->load(['property', 'room']);

        $properties = Property::where('user_id', request()->user()->id)
            ->select('id', 'name')
            ->get();

        $rooms = Room::where('property_id', $furniture->property_id)
            ->select('id', 'room_number', 'name')
            ->get();

        return Inertia::render('Furniture/Edit', [
            'furniture' => $furniture,
            'properties' => $properties,
            'rooms' => $rooms,
        ]);
    }

    public function update(Request $request, Furniture $furniture): RedirectResponse
    {
        $this->authorize('update', $furniture);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'code' => ['nullable', 'string', 'max:100', Rule::unique('furniture', 'code')->ignore($furniture->id)],
            'category' => ['required', Rule::in(['bed', 'desk', 'chair', 'wardrobe', 'table', 'sofa', 'appliance', 'electronics', 'lighting', 'storage', 'decoration', 'other'])],
            'description' => 'nullable|string',
            'brand' => 'nullable|string|max:255',
            'model' => 'nullable|string|max:255',
            'purchase_date' => 'nullable|date',
            'purchase_price' => 'nullable|numeric|min:0',
            'condition' => ['required', Rule::in(['new', 'good', 'fair', 'poor', 'damaged'])],
            'status' => ['required', Rule::in(['in_use', 'in_storage', 'disposed', 'transferred'])],
            'notes' => 'nullable|string',
        ]);

        $furniture->update($validated);

        return redirect()->route('furniture.show', $furniture)
            ->with('success', 'Furniture updated successfully.');
    }

    public function destroy(Furniture $furniture): RedirectResponse
    {
        $this->authorize('delete', $furniture);

        $propertyId = $furniture->property_id;
        $furniture->delete();

        return redirect()->route('furniture.index', ['property_id' => $propertyId])
            ->with('success', 'Furniture deleted successfully.');
    }

    public function transfer(Request $request, Furniture $furniture): Response
    {
        $this->authorize('update', $furniture);

        $furniture->load(['property', 'room']);

        $properties = Property::where('user_id', $request->user()->id)
            ->select('id', 'name')
            ->get();

        return Inertia::render('Furniture/Transfer', [
            'furniture' => $furniture,
            'properties' => $properties,
        ]);
    }

    public function processTransfer(Request $request, Furniture $furniture): RedirectResponse
    {
        $this->authorize('update', $furniture);

        $validated = $request->validate([
            'to_property_id' => ['required', Rule::exists('properties', 'id')->where('user_id', $request->user()->id)],
            'to_room_id' => ['nullable', Rule::exists('rooms', 'id')],
            'transfer_type' => ['required', Rule::in(['room_to_room', 'property_to_property', 'to_storage', 'from_storage'])],
            'reason' => 'nullable|string',
            'condition_after' => ['nullable', Rule::in(['new', 'good', 'fair', 'poor', 'damaged'])],
            'notes' => 'nullable|string',
        ]);

        // Verify room belongs to property if provided
        if ($validated['to_room_id']) {
            $room = Room::find($validated['to_room_id']);
            if ($room->property_id !== (int) $validated['to_property_id']) {
                return back()->withErrors(['to_room_id' => 'The selected room does not belong to the selected property.']);
            }
        }

        $furniture->transfer(
            $validated['to_property_id'],
            $validated['to_room_id'],
            $validated['transfer_type'],
            $request->user()->id,
            [
                'reason' => $validated['reason'] ?? null,
                'condition_after' => $validated['condition_after'] ?? $furniture->condition,
                'notes' => $validated['notes'] ?? null,
            ]
        );

        // Update condition if changed
        if (isset($validated['condition_after'])) {
            $furniture->condition = $validated['condition_after'];
            $furniture->save();
        }

        return redirect()->route('furniture.show', $furniture)
            ->with('success', 'Furniture transferred successfully.');
    }
}
