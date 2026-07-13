<?php

namespace Database\Seeders;

use App\Models\Village;
use Illuminate\Database\Seeder;

class VillageSeeder extends Seeder
{
    public function run(): void
    {
        Village::truncate();

        $rows = [
            ['Bupul I',     'Sipias',         'Elikobel', 1992, 300],
            ['Bupul II',    'Metaat Makmur',   'Elikobel', 1993, 350],
            ['Bupul III',   'Enggal Jaya',     'Elikobel', 1994, 350],
            ['Bupul IV',    'Gerisar',         'Elikobel', 1994, 450],
            ['Bupul V',     'Bupul Indah',     'Elikobel', 1995, 500],
            ['Bupul VI',    'Bel Beland',      'Ulilin',   1995, 400],
            ['Bupul VII',   'Tof Tof',         'Elikobel', 1997, 500],
            ['Bupul VIII',  'Bunggay',         'Elikobel', 1997, 300],
            ['Bupul IX',    'Bouwer',          'Elikobel', 1997, 500],
            ['Bupul X',     'Bumun',           'Elikobel', 1997, 350],
            ['Bupul XI',    'Kandrakai',       'Ulilin',   1998, 347],
            ['Bupul XII',   'Baidup',          'Ulilin',   1998, 200],
            ['Bupul XIII',  'Kirely',          'Ulilin',   1999, 225],
            ['Muting I',    'Nggayu',          'Ulilin',   1989, 226],
            ['Muting II',   'Kumaaf',          'Ulilin',   1989, 374],
            ['Muting III',  'Kafyamke',        'Ulilin',   1991, 530],
            ['Muting IV',   'Mandekman',       'Ulilin',   1993, 350],
            ['Muting V',    'Rawahayu',        'Ulilin',   1994, 350],
            ['Muting VI',   'Sigabel Jaya',    'Muting',   1995, 450],
            ['Muting VII',  'Seed Agung',      'Muting',   1997, 400],
            ['Muting VIII', 'Enggal Jaya',     'Muting',   1997, 500],
            ['Muting IX',   'Andaito',         'Muting',   1997, 499],
            ['Muting X',    'Afkab Makmur',    'Muting',   1998, 400],
            ['Muting XI',   'Man Way Bob',     'Muting',   1999, 481],
        ];

        // Load geometry from GeoJSON
        $geometryMap = $this->loadGeometryMap();

        $now = now();
        $inserted = 0;
        foreach ($rows as $r) {
            $geomKey = $this->geomKey($r[0], $r[1], $r[2]);
            Village::insert([
                'nama_upt'         => $r[0],
                'nama_kampung'     => $r[1],
                'kecamatan'        => $r[2],
                'tahun_penempatan' => $r[3],
                'jumlah_awal_kk'   => $r[4],
                'geometry'         => $geometryMap[$geomKey] ?? null,
                'created_at'       => $now,
                'updated_at'       => $now,
            ]);
            $inserted++;
        }

        $matched = count(array_filter(array_map(
            fn ($r) => $geometryMap[$this->geomKey($r[0], $r[1], $r[2])] ?? null,
            $rows
        )));
        $this->command->info("Seeded villages: {$inserted} records, {$matched} with geometry.");
    }

    private function geomKey(string $upt, string $kampung, string $kec): string
    {
        return strtolower($upt) . '|' . strtolower($kec);
    }

    private function loadGeometryMap(): array
    {
        $path = public_path('data/batas_admin/kampung_eks_trans.geojson');
        if (! file_exists($path)) return [];

        $collection = json_decode(file_get_contents($path), true);
        $features   = $collection['features'] ?? [];

        // kecamatan code → our label
        $kecMap = ['ulilin' => 'ulilin', 'eligobel' => 'elikobel', 'muting' => 'muting'];

        // explicit UPT overrides: [upt_lower|kec_lower => GeoJSON nmdesa (normalized)]
        $overrides = [
            'bupul xii|ulilin'   => 'baidub',       // Baidup → Baidub in GeoJSON
            'bupul vi|ulilin'    => 'belbeland',     // Bel Beland → Belbeland
            'bupul xiii|ulilin'  => 'kirely',        // Kirely → Kir Ely → normalize same
            'muting viii|muting' => 'elnggoljaya',   // Enggal Jaya (Muting) → Elnggol Jaya
        ];

        // Build: normalized_nmdesa|normalized_nmkec → geometry JSON string
        $byName = [];
        foreach ($features as $feat) {
            $p      = $feat['properties'] ?? [];
            $nmdesa = strtolower(preg_replace('/[\s\-_]+/', '', $p['nmdesa'] ?? ''));
            $nmkec  = strtolower(preg_replace('/[\s\-_]+/', '', $p['nmkec']  ?? ''));
            $kec    = $kecMap[$nmkec] ?? $nmkec;
            $byName["{$nmdesa}|{$kec}"] = json_encode($feat['geometry']);
        }

        // Build final map: upt|kec → geometry
        $map = [];
        $rows = [
            ['Bupul I',     'Sipias',         'Elikobel'],
            ['Bupul II',    'Metaat Makmur',   'Elikobel'],
            ['Bupul III',   'Enggal Jaya',     'Elikobel'],
            ['Bupul IV',    'Gerisar',         'Elikobel'],
            ['Bupul V',     'Bupul Indah',     'Elikobel'],
            ['Bupul VI',    'Bel Beland',      'Ulilin'],
            ['Bupul VII',   'Tof Tof',         'Elikobel'],
            ['Bupul VIII',  'Bunggay',         'Elikobel'],
            ['Bupul IX',    'Bouwer',          'Elikobel'],
            ['Bupul X',     'Bumun',           'Elikobel'],
            ['Bupul XI',    'Kandrakai',       'Ulilin'],
            ['Bupul XII',   'Baidup',          'Ulilin'],
            ['Bupul XIII',  'Kirely',          'Ulilin'],
            ['Muting I',    'Nggayu',          'Ulilin'],
            ['Muting II',   'Kumaaf',          'Ulilin'],
            ['Muting III',  'Kafyamke',        'Ulilin'],
            ['Muting IV',   'Mandekman',       'Ulilin'],
            ['Muting V',    'Rawahayu',        'Ulilin'],
            ['Muting VI',   'Sigabel Jaya',    'Muting'],
            ['Muting VII',  'Seed Agung',      'Muting'],
            ['Muting VIII', 'Enggal Jaya',     'Muting'],
            ['Muting IX',   'Andaito',         'Muting'],
            ['Muting X',    'Afkab Makmur',    'Muting'],
            ['Muting XI',   'Man Way Bob',     'Muting'],
        ];

        foreach ($rows as [$upt, $kampung, $kec]) {
            $geomKey    = strtolower($upt) . '|' . strtolower($kec);
            $overrideId = $overrides[$geomKey] ?? null;

            if ($overrideId) {
                $lookupKey = "{$overrideId}|" . strtolower($kec);
            } else {
                $norm      = strtolower(preg_replace('/[\s\-_]+/', '', $kampung));
                $lookupKey = "{$norm}|" . strtolower($kec);
            }

            $map[$geomKey] = $byName[$lookupKey] ?? null;
        }

        return $map;
    }
}
