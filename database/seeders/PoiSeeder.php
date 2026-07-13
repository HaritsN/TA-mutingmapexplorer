<?php

namespace Database\Seeders;

use App\Models\Poi;
use Illuminate\Database\Seeder;

class PoiSeeder extends Seeder
{
    public function run(): void
    {
        Poi::truncate();

        $files = [
            'kantor_distrik' => public_path('data/POI/kantor_distrik.geojson'),
            'kantor_kampung' => public_path('data/POI/kantor_kampung.geojson'),
            'kesehatan'      => public_path('data/POI/kesehatan.geojson'),
            'pasar'          => public_path('data/POI/pasar.geojson'),
            'posyandu'       => public_path('data/POI/posyandu.geojson'),
            'puskesmas'      => public_path('data/POI/puskesmas.geojson'),
            'pustu'          => public_path('data/POI/pustu.geojson'),
            'sd'             => public_path('data/POI/sd.geojson'),
            'sma'            => public_path('data/POI/sma.geojson'),
            'smp'            => public_path('data/POI/smp.geojson'),
        ];

        foreach ($files as $type => $path) {
            if (! file_exists($path)) {
                $this->command->warn("Skipping $type: file not found.");
                continue;
            }

            $collection = json_decode(file_get_contents($path), true);
            $features   = $collection['features'] ?? [];
            $crsName    = strtolower($collection['crs']['properties']['name'] ?? '');
            $isUtm      = str_contains($crsName, '32754');

            $rows = [];
            foreach ($features as $feature) {
                $geom  = $feature['geometry'] ?? null;
                $props = $feature['properties'] ?? [];

                if (! $geom || $geom['type'] !== 'Point') continue;
                [$x, $y] = $geom['coordinates'];

                if ($isUtm) {
                    [$lng, $lat] = self::utmToWgs84((float) $x, (float) $y);
                } else {
                    [$lng, $lat] = [(float) $x, (float) $y];
                }

                if (! is_finite($lat) || ! is_finite($lng)) continue;

                $name    = (string) ($props['Name'] ?? $props['nama'] ?? $props['ket'] ?? $props['deskripsi'] ?? '');
                $kampung = (string) ($props['Kampung'] ?? $props['kampung'] ?? '');

                $rows[] = [
                    'name'       => $name ?: strtoupper($type),
                    'type'       => $type,
                    'kampung'    => $kampung ?: null,
                    'latitude'   => round($lat, 8),
                    'longitude'  => round($lng, 8),
                    'status'     => 'active',
                    'user_id'    => null,
                    'created_at' => now(),
                    'updated_at' => now(),
                ];
            }

            Poi::insert($rows);
            $this->command->info("Seeded $type: " . count($rows) . ' records.');
        }
    }

    /**
     * Convert UTM EPSG:32754 (zone 54 south, WGS84) to [longitude, latitude].
     */
    private static function utmToWgs84(float $easting, float $northing, int $zone = 54): array
    {
        $k0 = 0.9996;
        $a  = 6378137.0;
        $e  = 0.0818191908426;
        $e2 = $e * $e;
        $e4 = $e2 * $e2;
        $e6 = $e4 * $e2;
        $ep2 = $e2 / (1 - $e2);

        $x = $easting - 500000.0;
        $y = $northing - 10000000.0; // southern hemisphere

        $lonOrigin = ($zone - 1) * 6 - 180 + 3;

        $M   = $y / $k0;
        $mu  = $M / ($a * (1 - $e2 / 4 - 3 * $e4 / 64 - 5 * $e6 / 256));

        $e1  = (1 - sqrt(1 - $e2)) / (1 + sqrt(1 - $e2));
        $phi1 = $mu
            + (3 * $e1 / 2 - 27 * $e1 ** 3 / 32)          * sin(2 * $mu)
            + (21 * $e1 ** 2 / 16 - 55 * $e1 ** 4 / 32)   * sin(4 * $mu)
            + (151 * $e1 ** 3 / 96)                         * sin(6 * $mu)
            + (1097 * $e1 ** 4 / 512)                       * sin(8 * $mu);

        $sinPhi1 = sin($phi1);
        $cosPhi1 = cos($phi1);
        $tanPhi1 = tan($phi1);

        $N1 = $a / sqrt(1 - $e2 * $sinPhi1 * $sinPhi1);
        $T1 = $tanPhi1 * $tanPhi1;
        $C1 = $ep2 * $cosPhi1 * $cosPhi1;
        $R1 = $a * (1 - $e2) / (1 - $e2 * $sinPhi1 * $sinPhi1) ** 1.5;
        $D  = $x / ($N1 * $k0);

        $lat = $phi1 - ($N1 * $tanPhi1 / $R1) * (
            $D ** 2 / 2
            - (5 + 3 * $T1 + 10 * $C1 - 4 * $C1 ** 2 - 9 * $ep2)            * $D ** 4 / 24
            + (61 + 90 * $T1 + 298 * $C1 + 45 * $T1 ** 2 - 252 * $ep2 - 3 * $C1 ** 2) * $D ** 6 / 720
        );

        $lon = ($D
            - (1 + 2 * $T1 + $C1)                                               * $D ** 3 / 6
            + (5 - 2 * $C1 + 28 * $T1 - 3 * $C1 ** 2 + 8 * $ep2 + 24 * $T1 ** 2) * $D ** 5 / 120
        ) / $cosPhi1;

        return [rad2deg($lon) + $lonOrigin, rad2deg($lat)];
    }
}
