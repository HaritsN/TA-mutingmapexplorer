import { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, GeoJSON } from 'react-leaflet';
import L from 'leaflet';
import proj4 from 'proj4';
import 'leaflet/dist/leaflet.css';
import { Link } from '@inertiajs/react';
import { Maximize2 } from 'lucide-react';

proj4.defs('EPSG:32754', '+proj=utm +zone=54 +south +datum=WGS84 +units=m +no_defs');

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl:       'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl:     'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const MUTING_CENTER: [number, number] = [-7.45, 140.72];

export const POI_SOURCES = [
    'kantor_distrik', 'kantor_kampung', 'pasar', 'posyandu', 'puskesmas', 'pustu', 'sd', 'sma', 'smp',
];

export const SYMBOL_MAP: Record<string, { color: string; icon: string; label: string }> = {
    kantor_distrik: { color: 'hsl(38,80%,42%)',  icon: '🏛️', label: 'Kantor Distrik'  },
    kantor_kampung: { color: 'hsl(216,70%,45%)', icon: '🏢', label: 'Kantor Kampung' },
    pasar:          { color: 'hsl(27,92%,52%)',  icon: '🛒', label: 'Pasar'          },
    posyandu:       { color: 'hsl(342,82%,52%)', icon: '👶', label: 'Posyandu'       },
    puskesmas:      { color: 'hsl(168,72%,34%)', icon: '🏥', label: 'Puskesmas'      },
    pustu:          { color: 'hsl(176,66%,41%)', icon: '🚑', label: 'Pustu'          },
    sd:             { color: 'hsl(44,92%,48%)',  icon: '📘', label: 'SD'             },
    smp:            { color: 'hsl(251,66%,54%)', icon: '📗', label: 'SMP'            },
    sma:            { color: 'hsl(272,58%,52%)', icon: '🎓', label: 'SMA'            },
};

export const KEC_COLOR: Record<string, string> = {
    ulilin:   'hsl(152,55%,38%)',
    eligobel: 'hsl(210,55%,38%)',
    elikobel: 'hsl(210,55%,38%)',
    muting:   'hsl(272,45%,42%)',
};

export function makePoiIcon(type: string) {
    const s = SYMBOL_MAP[type] ?? { color: 'hsl(215,16%,47%)', icon: '📍', label: type };
    return L.divIcon({
        className: '',
        html: `<div style="width:22px;height:22px;border-radius:50%;border:2px solid #fff;background:${s.color};font-size:11px;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 4px rgba(0,0,0,.3)">${s.icon}</div>`,
        iconSize: [22, 22], iconAnchor: [11, 11], popupAnchor: [0, -11],
    });
}

function kampungStyle(feature: any) {
    const kec = String(feature?.properties?.nmkec ?? '').toLowerCase();
    const fill = KEC_COLOR[kec] ?? 'hsl(215,25%,45%)';
    return { color: fill, fillColor: fill, weight: 1.5, opacity: 0.9, fillOpacity: 0.25 };
}

function onEachKampung(feature: any, layer: any) {
    const p = feature?.properties ?? {};
    layer.bindPopup(
        `<b style="font-size:13px">${p.nmdesa ?? '-'}</b>` +
        `<br><span style="color:#666;font-size:12px">${p.nmkec ?? ''}</span>`
    );
}

type PoiItem = { id: string; type: string; lat: number; lng: number; name: string };

export default function DashboardMap() {
    const [kampungGeo, setKampungGeo] = useState<any>(null);
    const [pois, setPois]             = useState<PoiItem[]>([]);
    const [loading, setLoading]       = useState(true);

    useEffect(() => {
        fetch('/data/batas_admin/kampung_eks_trans.geojson')
            .then(r => r.json()).then(setKampungGeo).catch(() => {});
    }, []);

    useEffect(() => {
        const ctrl = new AbortController();
        Promise.all(
            POI_SOURCES.map(async (type) => {
                const res = await fetch(`/poi-data/${type}`, { signal: ctrl.signal });
                const geo = await res.json();
                const crs = String(geo?.crs?.properties?.name ?? '').toLowerCase();
                const isUtm = crs.includes('32754');
                return (geo.features ?? [])
                    .filter((f: any) => f?.geometry?.type === 'Point')
                    .map((f: any, i: number): PoiItem => {
                        let [x, y] = f.geometry.coordinates;
                        if (isUtm) [x, y] = proj4('EPSG:32754', 'EPSG:4326', [x, y]);
                        const p = f.properties ?? {};
                        const name = String(p.Name ?? p.Nama ?? p.nama ?? p.ket ?? p.deskripsi ?? (SYMBOL_MAP[type]?.label ?? type));
                        return { id: `${type}-${i}`, type, lat: y, lng: x, name: name.toUpperCase() };
                    })
                    .filter((item: PoiItem) => isFinite(item.lat) && isFinite(item.lng));
            })
        )
            .then(all => setPois(all.flat()))
            .catch(() => {})
            .finally(() => setLoading(false));
        return () => ctrl.abort();
    }, []);

    const icons = useMemo(() => {
        const m = new Map<string, L.DivIcon>();
        POI_SOURCES.forEach(t => m.set(t, makePoiIcon(t)));
        return m;
    }, []);

    return (
        <div className="relative w-full h-full">
            <MapContainer
                center={MUTING_CENTER}
                zoom={10}
                style={{ height: '100%', width: '100%' }}
                zoomControl
                scrollWheelZoom={false}
            >
                <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
                {kampungGeo && (
                    <GeoJSON key="kampung" data={kampungGeo} style={kampungStyle} onEachFeature={onEachKampung} />
                )}
                {pois.map(poi => (
                    <Marker key={poi.id} position={[poi.lat, poi.lng]} icon={icons.get(poi.type) ?? makePoiIcon(poi.type)}>
                        <Popup>
                            <p className="font-semibold text-sm m-0">{poi.name}</p>
                            <p className="text-xs text-gray-500 m-0">{SYMBOL_MAP[poi.type]?.label ?? poi.type}</p>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>

            {loading && (
                <div className="absolute inset-0 flex items-center justify-center bg-background/50 z-[1000] pointer-events-none">
                    <p className="text-sm text-muted-foreground">Memuat data peta…</p>
                </div>
            )}

            {/* Legend — POI types */}
            <div className="absolute bottom-3 left-3 z-[1000] bg-white/95 rounded-lg shadow-md p-2 text-xs space-y-1 border border-border" style={{ maxHeight: 220, overflowY: 'auto' }}>
                <p className="font-semibold text-[10px] uppercase tracking-wide text-muted-foreground mb-1.5">Legenda Fasilitas</p>
                {Object.entries(SYMBOL_MAP).map(([type, s]) => (
                    <div key={type} className="flex items-center gap-1.5">
                        <span className="inline-flex h-4 w-4 items-center justify-center rounded-full text-[9px] shrink-0" style={{ background: s.color }}>{s.icon}</span>
                        <span className="text-[10px] text-gray-700">{s.label}</span>
                    </div>
                ))}
                <div className="border-t border-border pt-1.5 mt-1.5">
                    <p className="font-semibold text-[10px] uppercase tracking-wide text-muted-foreground mb-1">Batas Distrik</p>
                    {[['Ulilin','hsl(152,55%,38%)'],['Elikobel','hsl(210,55%,38%)'],['Muting','hsl(272,45%,42%)']].map(([label,color]) => (
                        <div key={label} className="flex items-center gap-1.5">
                            <span className="inline-block h-3 w-3 rounded-sm border shrink-0" style={{ background: color, opacity: 0.4, borderColor: color }}></span>
                            <span className="text-[10px] text-gray-700">{label}</span>
                        </div>
                    ))}
                </div>
            </div>

            <Link
                href="/map"
                className="absolute top-3 right-3 z-[1000] flex items-center gap-1.5 rounded-md bg-white/95 px-3 py-1.5 text-xs font-semibold shadow-sm hover:bg-white transition-colors border border-border"
            >
                <Maximize2 className="h-3.5 w-3.5" />
                Buka Peta Penuh
            </Link>
        </div>
    );
}
