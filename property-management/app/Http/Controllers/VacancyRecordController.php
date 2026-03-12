<?php

namespace App\Http\Controllers;

use App\Models\Property;
use App\Models\Room;
use App\Models\VacancyRecord;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class VacancyRecordController extends Controller
{
    public function index(Request $request): Response
    {
        $propertyId = $request->query('property_id');
        $roomId = $request->query('room_id');

        $query = VacancyRecord::with(['room.property', 'recordedByUser'])
            ->whereHas('room.property', function ($q) use ($request) {
                $q->where('user_id', $request->user()->id);
            });

        if ($propertyId) {
            $query->whereHas('room', function ($q) use ($propertyId) {
                $q->where('property_id', $propertyId);
            });
        }

        if ($roomId) {
            $query->where('room_id', $roomId);
        }

        $records = $query->latest()->paginate(15);

        $properties = Property::where('user_id', $request->user()->id)
            ->select('id', 'name')
            ->get();

        $rooms = [];
        if ($propertyId) {
            $rooms = Room::where('property_id', $propertyId)
                ->select('id', 'room_number', 'name')
                ->get();
        }

        return Inertia::render('VacancyRecords/Index', [
            'records' => $records,
            'properties' => $properties,
            'rooms' => $rooms,
            'selectedPropertyId' => $propertyId,
            'selectedRoomId' => $roomId,
        ]);
    }

    public function create(Request $request): Response
    {
        $properties = Property::where('user_id', $request->user()->id)
            ->select('id', 'name')
            ->get();

        $rooms = [];
        $selectedPropertyId = $request->query('property_id');
        $selectedRoomId = $request->query('room_id');

        if ($selectedPropertyId) {
            $rooms = Room::where('property_id', $selectedPropertyId)
                ->select('id', 'room_number', 'name', 'status', 'monthly_rent')
                ->get();
        }

        return Inertia::render('VacancyRecords/Create', [
            'properties' => $properties,
            'rooms' => $rooms,
            'selectedPropertyId' => $selectedPropertyId,
            'selectedRoomId' => $selectedRoomId,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'room_id' => ['required', Rule::exists('rooms', 'id')],
            'change_type' => ['required', Rule::in(['check_in', 'check_out', 'status_change'])],
            'new_status' => ['required', Rule::in(['available', 'occupied', 'maintenance', 'reserved'])],
            'tenant_name' => 'nullable|string|max:255',
            'tenant_phone' => 'nullable|string|max:50',
            'tenant_email' => 'nullable|email|max:255',
            'check_in_date' => 'nullable|date',
            'check_out_date' => 'nullable|date|after_or_equal:check_in_date',
            'rent_amount' => 'nullable|numeric|min:0',
            'notes' => 'nullable|string',
        ]);

        // Verify room belongs to user's property
        $room = Room::findOrFail($validated['room_id']);
        $this->authorize('update', $room);

        $validated['previous_status'] = $room->status;
        $validated['recorded_by'] = $request->user()->id;

        VacancyRecord::create($validated);

        // Update room status
        $room->status = $validated['new_status'];
        $room->save();

        return redirect()->route('vacancy-records.index', ['property_id' => $room->property_id])
            ->with('success', 'Vacancy record created successfully.');
    }

    public function show(VacancyRecord $vacancyRecord): Response
    {
        $this->authorize('view', $vacancyRecord);

        $vacancyRecord->load(['room.property', 'recordedByUser']);

        return Inertia::render('VacancyRecords/Show', [
            'record' => $vacancyRecord,
        ]);
    }
}
