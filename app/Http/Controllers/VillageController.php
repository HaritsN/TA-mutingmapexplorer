<?php

namespace App\Http\Controllers;

use App\Models\Poi;
use App\Models\Village;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class VillageController extends Controller
{
    private const EDU_TYPES    = ['sd', 'smp', 'sma'];
    private const HEALTH_TYPES = ['puskesmas', 'pustu', 'posyandu', 'kesehatan'];
    private const KECAMATAN    = ['Ulilin', 'Elikobel', 'Muting'];

    private function withPoiCounts()
    {
        return Village::select('villages.*')
            ->selectSub(
                Poi::whereIn('type', self::EDU_TYPES)
                    ->whereRaw('LOWER(pois.kampung) = LOWER(villages.nama_kampung)')
                    ->selectRaw('COUNT(*)'),
                'edu_count'
            )
            ->selectSub(
                Poi::whereIn('type', self::HEALTH_TYPES)
                    ->whereRaw('LOWER(pois.kampung) = LOWER(villages.nama_kampung)')
                    ->selectRaw('COUNT(*)'),
                'health_count'
            );
    }

    private function kecOrder(): string
    {
        return "CASE kecamatan WHEN 'Ulilin' THEN 1 WHEN 'Elikobel' THEN 2 WHEN 'Muting' THEN 3 ELSE 4 END";
    }

    private function toArray(Village $v): array
    {
        return [
            'id'               => $v->id,
            'nama_upt'         => $v->nama_upt,
            'nama_kampung'     => $v->nama_kampung,
            'kecamatan'        => $v->kecamatan,
            'tahun_penempatan' => $v->tahun_penempatan,
            'jumlah_awal_kk'   => $v->jumlah_awal_kk,
            'edu_count'        => (int) ($v->edu_count ?? 0),
            'health_count'     => (int) ($v->health_count ?? 0),
        ];
    }

    // ── Public page ───────────────────────────────────────────────────────────

    public function publicIndex(): Response
    {
        $villages = $this->withPoiCounts()
            ->orderByRaw($this->kecOrder())
            ->orderBy('tahun_penempatan')
            ->orderBy('nama_upt')
            ->get()
            ->map(fn ($v) => $this->toArray($v));

        return Inertia::render('Villages/Index', ['villages' => $villages]);
    }

    // ── Admin CRUD ────────────────────────────────────────────────────────────

    public function index(): Response
    {
        $villages = $this->withPoiCounts()
            ->orderByRaw($this->kecOrder())
            ->orderBy('tahun_penempatan')
            ->orderBy('nama_upt')
            ->paginate(30)
            ->through(fn ($v) => $this->toArray($v));

        return Inertia::render('Village/Index', [
            'villages'   => $villages,
            'kecamatan'  => self::KECAMATAN,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Village/Create', [
            'kecamatan' => self::KECAMATAN,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nama_upt'         => 'required|string|max:50',
            'nama_kampung'     => 'required|string|max:255',
            'kecamatan'        => 'required|string|max:100',
            'tahun_penempatan' => 'required|integer|min:1900|max:2100',
            'jumlah_awal_kk'   => 'required|integer|min:0',
        ]);

        $village = Village::create($validated);

        return redirect()->route('dashboard')
            ->with('success', 'Data kampung berhasil ditambahkan.');
    }

    public function show(Village $village): Response
    {
        $v = $this->withPoiCounts()->find($village->id);

        return Inertia::render('Village/Show', [
            'village' => $this->toArray($v),
        ]);
    }

    public function edit(Village $village): Response
    {
        return Inertia::render('Village/Edit', [
            'village'   => $village,
            'kecamatan' => self::KECAMATAN,
        ]);
    }

    public function update(Request $request, Village $village)
    {
        $validated = $request->validate([
            'nama_upt'         => 'required|string|max:50',
            'nama_kampung'     => 'required|string|max:255',
            'kecamatan'        => 'required|string|max:100',
            'tahun_penempatan' => 'required|integer|min:1900|max:2100',
            'jumlah_awal_kk'   => 'required|integer|min:0',
            'geometry'         => 'nullable|string',
        ]);

        $village->update($validated);

        return redirect()->route('dashboard')
            ->with('success', 'Data kampung berhasil diperbarui.');
    }

    public function destroy(Village $village)
    {
        $village->delete();

        return redirect()->route('dashboard')
            ->with('success', 'Data kampung berhasil dihapus.');
    }
}
