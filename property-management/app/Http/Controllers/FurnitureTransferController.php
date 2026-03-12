<?php

namespace App\Http\Controllers;

use App\Models\FurnitureTransfer;
use App\Models\Property;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class FurnitureTransferController extends Controller
{
    public function index(Request $request): Response
    {
        $propertyId = $request->query('property_id');
        $furnitureId = $request->query('furniture_id');

        $query = FurnitureTransfer::with([
            'furniture',
            'fromProperty',
            'fromRoom',
            'toProperty',
            'toRoom',
            'transferredByUser',
        ])->whereHas('furniture.property', function ($q) use ($request) {
            $q->where('user_id', $request->user()->id);
        });

        if ($furnitureId) {
            $query->where('furniture_id', $furnitureId);
        }

        if ($propertyId) {
            $query->where(function ($q) use ($propertyId) {
                $q->where('from_property_id', $propertyId)
                    ->orWhere('to_property_id', $propertyId);
            });
        }

        $transfers = $query->latest()->paginate(15);

        $properties = Property::where('user_id', $request->user()->id)
            ->select('id', 'name')
            ->get();

        return Inertia::render('FurnitureTransfers/Index', [
            'transfers' => $transfers,
            'properties' => $properties,
            'selectedPropertyId' => $propertyId,
            'selectedFurnitureId' => $furnitureId,
        ]);
    }

    public function show(FurnitureTransfer $furnitureTransfer): Response
    {
        $this->authorize('view', $furnitureTransfer);

        $furnitureTransfer->load([
            'furniture',
            'fromProperty',
            'fromRoom',
            'toProperty',
            'toRoom',
            'transferredByUser',
        ]);

        return Inertia::render('FurnitureTransfers/Show', [
            'transfer' => $furnitureTransfer,
        ]);
    }
}
