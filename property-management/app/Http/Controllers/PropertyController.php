<?php

namespace App\Http\Controllers;

use App\Models\Property;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PropertyController extends Controller
{
    public function index(Request $request): Response
    {
        $properties = Property::where('user_id', $request->user()->id)
            ->withCount(['rooms', 'rooms as available_rooms_count' => function ($query) {
                $query->where('status', 'available');
            }, 'rooms as occupied_rooms_count' => function ($query) {
                $query->where('status', 'occupied');
            }])
            ->latest()
            ->paginate(10);

        return Inertia::render('Properties/Index', [
            'properties' => $properties,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Properties/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'address' => 'required|string',
            'city' => 'required|string|max:255',
            'state' => 'nullable|string|max:255',
            'postal_code' => 'nullable|string|max:20',
            'country' => 'nullable|string|max:255',
            'type' => ['required', Rule::in(['apartment', 'house', 'commercial', 'kost', 'villa', 'other'])],
            'description' => 'nullable|string',
            'total_area' => 'nullable|numeric|min:0',
            'status' => ['required', Rule::in(['active', 'inactive', 'under_maintenance'])],
        ]);

        $validated['user_id'] = $request->user()->id;

        Property::create($validated);

        return redirect()->route('properties.index')
            ->with('success', 'Property created successfully.');
    }

    public function show(Property $property): Response
    {
        $this->authorize('view', $property);

        $property->load(['rooms' => function ($query) {
            $query->withCount('furniture')
                ->orderBy('floor')
                ->orderBy('room_number');
        }, 'furniture', 'maintenanceItems' => function ($query) {
            $query->where('status', '!=', 'completed')->latest()->take(5);
        }]);

        return Inertia::render('Properties/Show', [
            'property' => $property,
        ]);
    }

    public function edit(Property $property): Response
    {
        $this->authorize('update', $property);

        return Inertia::render('Properties/Edit', [
            'property' => $property,
        ]);
    }

    public function update(Request $request, Property $property): RedirectResponse
    {
        $this->authorize('update', $property);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'address' => 'required|string',
            'city' => 'required|string|max:255',
            'state' => 'nullable|string|max:255',
            'postal_code' => 'nullable|string|max:20',
            'country' => 'nullable|string|max:255',
            'type' => ['required', Rule::in(['apartment', 'house', 'commercial', 'kost', 'villa', 'other'])],
            'description' => 'nullable|string',
            'total_area' => 'nullable|numeric|min:0',
            'status' => ['required', Rule::in(['active', 'inactive', 'under_maintenance'])],
        ]);

        $property->update($validated);

        return redirect()->route('properties.show', $property)
            ->with('success', 'Property updated successfully.');
    }

    public function destroy(Property $property): RedirectResponse
    {
        $this->authorize('delete', $property);

        $property->delete();

        return redirect()->route('properties.index')
            ->with('success', 'Property deleted successfully.');
    }
}
