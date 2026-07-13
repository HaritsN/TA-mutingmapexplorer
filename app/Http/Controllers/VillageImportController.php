<?php

namespace App\Http\Controllers;

use App\Models\Village;
use Illuminate\Http\Request;
use Inertia\Inertia;

class VillageImportController extends Controller
{
    public function create()
    {
        return Inertia::render('Village/Import');
    }

    public function store(Request $request)
    {
        $request->validate([
            'file' => 'required|file',
        ]);

        $file = $request->file('file');
        $content = file_get_contents($file->getRealPath());
        $json = json_decode($content, true);

        if (!isset($json['features']) || !is_array($json['features'])) {
            return back()->with('error', 'Invalid GeoJSON: missing features');
        }

        $imported = 0;

        foreach ($json['features'] as $feature) {
            $props = $feature['properties'] ?? [];
            $geom = $feature['geometry'] ?? null;

            $name = $props['nmdesa'] ?? $props['nmdesa'] ?? null;
            $kecamatan = $props['nmkec'] ?? null;

            if (!$name) {
                continue;
            }

            Village::updateOrCreate(
                ['nama_kampung' => $name],
                [
                    'kecamatan' => $kecamatan,
                    'geojson' => $geom,
                ]
            );

            $imported++;
        }

        return redirect()->route('village.index')->with('success', "Imported {$imported} features.");
    }
}
