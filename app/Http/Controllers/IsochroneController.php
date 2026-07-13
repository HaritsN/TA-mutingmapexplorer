<?php

namespace App\Http\Controllers;

use App\Models\Isochrone;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class IsochroneController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Isochrone/Index', [
            'isochrones' => Isochrone::with('user')
                ->paginate(20)
                ->through(fn ($i) => [
                    'id' => $i->id,
                    'poi_type' => $i->poi_type,
                    'time_minutes' => $i->time_minutes,
                    'transportation_type' => $i->transportation_type,
                    'description' => $i->description,
                    'is_active' => $i->is_active,
                    'user' => $i->user ? ['id' => $i->user->id, 'name' => $i->user->name] : null,
                ]),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Isochrone/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'poi_type' => 'required|string|max:100',
            'time_minutes' => 'required|integer|min:1|max:1440',
            'transportation_type' => 'required|in:cycling,walking,driving',
            'geojson_geometry' => 'required|string',
            'description' => 'nullable|string',
            'is_active' => 'boolean',
        ]);

        $validated['user_id'] = auth()->id();

        $isochrone = Isochrone::create($validated);

        return redirect()->route('isochrone.show', $isochrone)->with('message', 'Isochrone created successfully.');
    }

    public function show(Isochrone $isochrone): Response
    {
        $isochrone->load('user');

        return Inertia::render('Isochrone/Show', [
            'isochrone' => [
                'id' => $isochrone->id,
                'poi_type' => $isochrone->poi_type,
                'time_minutes' => $isochrone->time_minutes,
                'transportation_type' => $isochrone->transportation_type,
                'geojson_geometry' => $isochrone->geojson_geometry,
                'description' => $isochrone->description,
                'is_active' => $isochrone->is_active,
                'user' => $isochrone->user ? ['id' => $isochrone->user->id, 'name' => $isochrone->user->name] : null,
                'created_at' => $isochrone->created_at->format('Y-m-d H:i'),
            ],
        ]);
    }

    public function edit(Isochrone $isochrone): Response
    {
        return Inertia::render('Isochrone/Edit', [
            'isochrone' => $isochrone,
        ]);
    }

    public function update(Request $request, Isochrone $isochrone)
    {
        $this->authorize('update', $isochrone);

        $validated = $request->validate([
            'poi_type' => 'required|string|max:100',
            'time_minutes' => 'required|integer|min:1|max:1440',
            'transportation_type' => 'required|in:cycling,walking,driving',
            'geojson_geometry' => 'required|string',
            'description' => 'nullable|string',
            'is_active' => 'boolean',
        ]);

        $isochrone->update($validated);

        return redirect()->route('isochrone.show', $isochrone)->with('message', 'Isochrone updated successfully.');
    }

    public function destroy(Isochrone $isochrone)
    {
        $this->authorize('delete', $isochrone);

        $isochrone->delete();

        return redirect()->route('isochrone.index')->with('message', 'Isochrone deleted successfully.');
    }
}
