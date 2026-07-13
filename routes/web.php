<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\NewsController;
use App\Http\Controllers\PoiController;
use App\Http\Controllers\IsochroneController;
use App\Http\Controllers\BufferController;
use App\Http\Controllers\VillageController;
use App\Http\Controllers\VillageImportController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// ─── Public routes ────────────────────────────────────────────────────────────

Route::get('/', function () {
    $counts = \App\Models\Poi::selectRaw('type, count(*) as n')->groupBy('type')->pluck('n', 'type');
    $get    = fn(string ...$types) => collect($types)->sum(fn($t) => $counts[$t] ?? 0);
    return Inertia::render('Welcome', [
        'stats' => [
            'kampung'    => \App\Models\Village::count(),
            'pendidikan' => $get('sd', 'smp', 'sma'),
            'kesehatan'  => $get('posyandu', 'puskesmas', 'pustu', 'kesehatan'),
            'total_kk'   => (int) \App\Models\Village::sum('jumlah_awal_kk'),
        ],
    ]);
});

Route::get('/about', fn () => Inertia::render('About'));

Route::get('/peta', fn () => Inertia::render('Map/Combined'));

// Legacy redirects
Route::get('/map',      fn () => redirect('/peta'));
Route::get('/analysis', fn () => redirect('/peta?tab=analisis'));

Route::get('/villages', [VillageController::class, 'publicIndex'])->name('villages.index');

Route::get('/poi-data/{type}', [PoiController::class, 'geojson'])->name('poi.geojson');

Route::get('/berita', function () {
    $articles = \App\Models\News::where('is_published', true)
        ->orderBy('published_at', 'desc')
        ->get()
        ->map(fn ($n) => [
            'id'           => $n->id,
            'title'        => $n->title,
            'slug'         => $n->slug,
            'excerpt'      => mb_strimwidth(strip_tags($n->content), 0, 160, '…'),
            'category'     => $n->category,
            'image_url'    => $n->image_url,
            'published_at' => $n->published_at?->translatedFormat('j M Y'),
        ]);
    return Inertia::render('Berita/Index', ['articles' => $articles]);
});

Route::get('/berita/{slug}', function (string $slug) {
    $news = \App\Models\News::where('slug', $slug)
        ->where('is_published', true)
        ->firstOrFail();
    $news->increment('views');
    return Inertia::render('Berita/Show', [
        'news' => [
            'id'           => $news->id,
            'title'        => $news->title,
            'slug'         => $news->slug,
            'content'      => $news->content,
            'category'     => $news->category,
            'image_url'    => $news->image_url,
            'views'        => $news->views,
            'published_at' => $news->published_at?->translatedFormat('j F Y'),
        ],
    ]);
})->name('berita.show');


// ─── Authenticated routes ──────────────────────────────────────────────────────

Route::get('/dashboard', function () {
    $newsTotal     = \App\Models\News::count();
    $newsPublished = \App\Models\News::where('is_published', true)->count();

    $counts = \App\Models\Poi::selectRaw('type, count(*) as n')->groupBy('type')->pluck('n', 'type');
    $get    = fn(string ...$types) => collect($types)->sum(fn($t) => $counts[$t] ?? 0);

    $pois = \App\Models\Poi::orderBy('type')->orderBy('name')->get()->map(fn ($p) => [
        'id'          => $p->id,
        'name'        => $p->name,
        'type'        => $p->type,
        'kampung'     => $p->kampung,
        'latitude'    => (float) $p->latitude,
        'longitude'   => (float) $p->longitude,
        'description' => $p->description,
        'address'     => $p->address,
        'contact'     => $p->contact,
        'status'      => $p->status,
    ]);

    $villages = \App\Models\Village::orderBy('kecamatan')->orderBy('nama_upt')->get()->map(fn ($v) => [
        'id'               => $v->id,
        'nama_upt'         => $v->nama_upt,
        'nama_kampung'     => $v->nama_kampung,
        'kecamatan'        => $v->kecamatan,
        'tahun_penempatan' => $v->tahun_penempatan,
        'jumlah_awal_kk'   => $v->jumlah_awal_kk,
        'geometry'         => $v->geometry,
    ]);

    $newsList = \App\Models\News::orderBy('created_at', 'desc')->get()->map(fn ($n) => [
        'id'           => $n->id,
        'title'        => $n->title,
        'slug'         => $n->slug,
        'content'      => $n->content,
        'category'     => $n->category,
        'image_url'    => $n->image_url,
        'is_published' => $n->is_published,
        'published_at' => $n->published_at?->format('Y-m-d'),
        'views'        => $n->views,
    ]);

    return Inertia::render('Dashboard', [
        'newsStats' => [
            'total'     => $newsTotal,
            'published' => $newsPublished,
            'draft'     => $newsTotal - $newsPublished,
        ],
        'poiStats' => [
            'total'      => $counts->sum(),
            'kantor'     => $get('kantor_distrik', 'kantor_kampung'),
            'kantor_distrik' => $get('kantor_distrik'),
            'kantor_kampung' => $get('kantor_kampung'),
            'pendidikan' => $get('sd', 'smp', 'sma'),
            'sd'         => $get('sd'),
            'smp'        => $get('smp'),
            'sma'        => $get('sma'),
            'kesehatan'  => $get('posyandu', 'puskesmas', 'pustu', 'kesehatan'),
            'posyandu'   => $get('posyandu'),
            'puskesmas'  => $get('puskesmas'),
            'pustu'      => $get('pustu'),
        ],
        'pois'      => $pois,
        'villages'  => $villages,
        'newsList'  => $newsList,
    ]);
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    Route::resource('news', NewsController::class);
    Route::resource('poi', PoiController::class);
    // Isochrone and Buffer management routes disabled per request (files retained)
    // Route::resource('isochrone', IsochroneController::class);
    // Route::resource('buffer', BufferController::class);
    Route::resource('village', VillageController::class);

    // GeoJSON import for villages
    Route::get('village/import', [VillageImportController::class, 'create'])->name('village.import.create');
    Route::post('village/import', [VillageImportController::class, 'store'])->name('village.import.store');
});

require __DIR__ . '/auth.php';
# or for dev:
// npm run dev
