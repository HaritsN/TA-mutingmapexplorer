<?php

namespace App\Http\Controllers;

use App\Models\Poi;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PoiController extends Controller
{
    private function facilityLabel(string $type): string
    {
        return match ($type) {
            'kantor_distrik', 'kantor_kampung' => 'data kantor',
            'sd', 'smp', 'sma' => 'data pendidikan',
            'puskesmas', 'pustu', 'posyandu', 'kesehatan' => 'data kesehatan',
            'pasar' => 'data pasar',
            default => 'data fasilitas',
        };
    }

    public function geojson(string $type): JsonResponse
    {
        $features = Poi::where('type', $type)
            ->where('status', 'active')
            ->get()
            ->map(fn ($p) => [
                'type'       => 'Feature',
                'properties' => [
                    'id'      => $p->id,
                    'Name'    => $p->name,
                    'Kampung' => $p->kampung,
                ],
                'geometry' => [
                    'type'        => 'Point',
                    'coordinates' => [(float) $p->longitude, (float) $p->latitude],
                ],
            ]);

        return response()->json([
            'type'     => 'FeatureCollection',
            'features' => $features,
        ])->header('Cache-Control', 'public, max-age=300');
    }

    public function index(): Response
    {
        return Inertia::render('Poi/Index', [
            'pois' => Poi::with('user')
                ->paginate(20)
                ->through(fn ($p) => [
                    'id' => $p->id,
                    'name' => $p->name,
                    'type' => $p->type,
                    'kampung' => $p->kampung,
                    'latitude' => (float) $p->latitude,
                    'longitude' => (float) $p->longitude,
                    'description' => $p->description,
                    'address' => $p->address,
                    'contact' => $p->contact,
                    'status' => $p->status,
                    'user' => $p->user ? ['id' => $p->user->id, 'name' => $p->user->name] : null,
                ]),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Poi/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'type' => 'required|string|max:100',
            'kampung' => 'nullable|string|max:255',
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'description' => 'nullable|string',
            'address' => 'nullable|string',
            'contact' => 'nullable|string',
            'status' => 'in:active,inactive',
        ]);

        $validated['user_id'] = auth()->id();

        $poi = Poi::create($validated);

        $facilityLabel = $this->facilityLabel($validated['type']);

        return redirect()->route('dashboard')->with('success', ucfirst($facilityLabel) . ' berhasil ditambahkan.');
    }

    public function show(Poi $poi): Response
    {
        $poi->load('user');

        return Inertia::render('Poi/Show', [
            'poi' => [
                'id' => $poi->id,
                'name' => $poi->name,
                'type' => $poi->type,
                'kampung' => $poi->kampung,
                'latitude' => (float) $poi->latitude,
                'longitude' => (float) $poi->longitude,
                'description' => $poi->description,
                'address' => $poi->address,
                'contact' => $poi->contact,
                'status' => $poi->status,
                'user' => $poi->user ? ['id' => $poi->user->id, 'name' => $poi->user->name] : null,
                'created_at' => $poi->created_at->format('Y-m-d H:i'),
            ],
        ]);
    }

    public function edit(Poi $poi): Response
    {
        return Inertia::render('Poi/Edit', [
            'poi' => $poi,
        ]);
    }

    public function update(Request $request, Poi $poi)
    {
        $this->authorize('update', $poi);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'type' => 'required|string|max:100',
            'kampung' => 'nullable|string|max:255',
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
            'description' => 'nullable|string',
            'address' => 'nullable|string',
            'contact' => 'nullable|string',
            'status' => 'in:active,inactive',
        ]);

        $poi->update($validated);

        $facilityLabel = $this->facilityLabel($validated['type']);

        return redirect()->route('dashboard')->with('success', ucfirst($facilityLabel) . ' berhasil diubah.');
    }

    public function destroy(Poi $poi)
    {
        $this->authorize('delete', $poi);

        $poi->delete();

        $facilityLabel = $this->facilityLabel($poi->type);

        return redirect()->route('dashboard')->with('success', ucfirst($facilityLabel) . ' berhasil dihapus.');
    }
}
