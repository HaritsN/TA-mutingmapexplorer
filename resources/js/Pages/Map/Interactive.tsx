import { Head } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, GeoJSON, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import proj4 from 'proj4';
import 'leaflet/dist/leaflet.css';
import { Search, Layers, ChevronLeft, ChevronRight } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';

proj4.defs('EPSG:32754', '+proj=utm +zone=54 +south +datum=WGS84 +units=m +no_defs');

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const MUTING_CENTER: [number, number] = [-7.5, 140.5];

type PoiSource = { key: string; label: string; url: string };
type PoiFeatureItem = { id: string; name: string; category: string; categoryLabel: string; coordinates: [number, number]; properties: Record<string, any> };
type PoiSymbolStyle = { color: string; pictogram: string };

const FACILITY_LABEL_MAP: Record<string, string> = { sd: 'SD', smp: 'SMP', sma: 'SMA', posyandu: 'Posyandu', puskesmas: 'Puskesmas', pustu: 'Pustu', pasar: 'Pasar', kantor_kampung: 'Kantor Kampung', kantor_distrik: 'Kantor Distrik' };
const POI_SYMBOL_STYLE_MAP: Record<string, PoiSymbolStyle> = {
    kantor_distrik: { color: 'hsl(38,80%,42%)',  pictogram: '🏛️' },
    kantor_kampung: { color: 'hsl(216,70%,45%)', pictogram: '🏢' },
    pasar: { color: 'hsl(27,92%,52%)', pictogram: '🛒' },
    posyandu: { color: 'hsl(342,82%,52%)', pictogram: '👶' },
    puskesmas: { color: 'hsl(168,72%,34%)', pictogram: '🏥' },
    pustu: { color: 'hsl(176,66%,41%)', pictogram: '🚑' },
    sd: { color: 'hsl(44,92%,48%)', pictogram: '📘' },
    smp: { color: 'hsl(251,66%,54%)', pictogram: '📗' },
    sma: { color: 'hsl(272,58%,52%)', pictogram: '🎓' },
};
const DEFAULT_STYLE: PoiSymbolStyle = { color: 'hsl(215,16%,47%)', pictogram: '📍' };

function toTitleCase(value: string) {
    return value.split(/[_\s-]+/).filter(Boolean).map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
}

const POI_SOURCES: PoiSource[] = [
    'kantor_distrik', 'kantor_kampung', 'pasar', 'posyandu', 'puskesmas', 'pustu', 'sd', 'sma', 'smp',
].map(key => ({
    key,
    label: FACILITY_LABEL_MAP[key] ?? toTitleCase(key),
    url: `/poi-data/${key}`,
})).sort((a, b) => a.label.localeCompare(b.label));

function getStyle(category: string) { return POI_SYMBOL_STYLE_MAP[category] ?? DEFAULT_STYLE; }

function poiDisplayName(p: Record<string, any>, fallback: string): string {
    const name = String(p.Name ?? p.Nama ?? p.nama ?? p.ket ?? p.deskripsi ?? fallback);
    const kampung = String(p.Kampung ?? p.kampung ?? '');
    return (name + (kampung ? ' ' + kampung : '')).toUpperCase();
}

function createIcon(style: PoiSymbolStyle) {
    return L.divIcon({
        className: '',
        html: `<div style="width:24px;height:24px;border-radius:9999px;border:2px solid #fff;background:${style.color};font-size:13px;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 4px rgba(0,0,0,0.35)">${style.pictogram}</div>`,
        iconSize: [24, 24], iconAnchor: [12, 12], popupAnchor: [0, -12],
    });
}

const KEC_FILL: Record<string, string> = {
    ulilin:   'hsl(152,55%,38%)',
    eligobel: 'hsl(210,55%,38%)',
    elikobel: 'hsl(210,55%,38%)',
    muting:   'hsl(272,45%,42%)',
};
export const KEC_LEGEND = [
    { label: 'Distrik Ulilin',   color: 'hsl(152,55%,38%)' },
    { label: 'Distrik Elikobel', color: 'hsl(210,55%,38%)' },
    { label: 'Distrik Muting',   color: 'hsl(272,45%,42%)' },
];

function kampungStyle(feature: any) {
    const kec = String(feature?.properties?.nmkec ?? '').toLowerCase();
    const color = KEC_FILL[kec] ?? 'hsl(215,25%,45%)';
    return { color, fillColor: color, weight: 1.5, opacity: 0.85, fillOpacity: 0.2 };
}

function bindKampungPopup(feature: any, layer: any) {
    const p = feature?.properties ?? {};
    layer.bindPopup(
        `<div style="min-width:160px;font-size:13px">` +
        `<p style="font-weight:600;margin:0 0 2px">${p.nmdesa ?? '-'}</p>` +
        `<p style="color:#666;margin:0 0 6px">${p.nmkec ?? ''}, ${p.nmkab ?? ''}</p>` +
        `<hr style="margin:0 0 6px;border:0;border-top:1px solid #e2e8f0"/>` +
        `<p style="margin:0 0 2px"><b>Provinsi:</b> ${p.nmprov ?? '-'}</p>` +
        `<p style="margin:0 0 2px"><b>ID Desa:</b> ${p.iddesa ?? '-'}</p>` +
        `<p style="margin:0"><b>Periode:</b> ${p.periode ?? '-'}</p>` +
        `</div>`
    );
}

function MapUpdater({ center }: { center: [number, number] | null }) {
    const map = useMap();
    useEffect(() => { if (center) map.flyTo(center, 14, { duration: 1.2 }); }, [center, map]);
    return null;
}

function FitToPoi({ features }: { features: PoiFeatureItem[] }) {
    const map = useMap();
    const fitted = useRef(false);
    useEffect(() => {
        if (fitted.current || features.length === 0) return;
        const latlngs = features.map(f => L.latLng(f.coordinates[1], f.coordinates[0]));
        const bounds = L.latLngBounds(latlngs);
        if (bounds.isValid()) {
            map.fitBounds(bounds, { padding: [40, 40], maxZoom: 13 });
            fitted.current = true;
        }
    }, [features, map]);
    return null;
}

export function InteractiveMapCore({ mapHeight = 'calc(100vh - 4rem)' }: { mapHeight?: string }) {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [mapCenter, setMapCenter] = useState<[number, number] | null>(null);
    const [poiFeatures, setPoiFeatures] = useState<PoiFeatureItem[]>([]);
    const [poiLoading, setPoiLoading] = useState(false);
    const [poiError, setPoiError] = useState<string | null>(null);
    const [visibleCategories, setVisibleCategories] = useState<Record<string, boolean>>(
        () => Object.fromEntries(POI_SOURCES.map((s) => [s.key, true]))
    );
    const [kampungGeojson, setKampungGeojson] = useState<any>(null);
    const [showKampungLayer, setShowKampungLayer] = useState(true);

    useEffect(() => {
        fetch('/data/batas_admin/kampung_eks_trans.geojson')
            .then((r) => r.json())
            .then(setKampungGeojson)
            .catch(() => {});
    }, []);

    useEffect(() => {
        let mounted = true;
        const controller = new AbortController();
        setPoiLoading(true);
        setPoiError(null);

        Promise.all(
            POI_SOURCES.map(async (source) => {
                const res = await fetch(source.url, { signal: controller.signal });
                if (!res.ok) throw new Error(`Failed ${res.status}`);
                const geojson = await res.json();
                const crsName = String(geojson?.crs?.properties?.name ?? '').toLowerCase();
                const isUtm = crsName.includes('32754');
                return (geojson.features ?? [])
                    .filter((f: any) => f?.geometry?.type === 'Point')
                    .map((f: any, idx: number) => {
                        let [x, y] = f.geometry.coordinates ?? [];
                        if (isUtm && isFinite(x) && isFinite(y)) {
                            [x, y] = proj4('EPSG:32754', 'EPSG:4326', [x, y]);
                        }
                        const p = f.properties ?? {};
                        return {
                            id: `${source.key}-${idx}`,
                            name: poiDisplayName(p, source.label),
                            category: source.key, categoryLabel: source.label,
                            coordinates: [x, y] as [number, number],
                            properties: p,
                        };
                    })
                    .filter((i: PoiFeatureItem) => isFinite(i.coordinates[0]) && isFinite(i.coordinates[1]));
            })
        )
            .then((datasets) => { if (mounted) setPoiFeatures(datasets.flat()); })
            .catch(() => { if (mounted) setPoiError('Gagal memuat data POI.'); })
            .finally(() => { if (mounted) setPoiLoading(false); });

        return () => { mounted = false; controller.abort(); };
    }, []);

    const icons = useMemo(() => {
        const m = new Map<string, L.DivIcon>();
        POI_SOURCES.forEach((s) => m.set(s.key, createIcon(getStyle(s.key))));
        return m;
    }, []);

    const visiblePoi = useMemo(() => poiFeatures.filter((p) => visibleCategories[p.category]), [poiFeatures, visibleCategories]);
    const searchResults = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return [];
        return visiblePoi.filter((p) => p.name.toLowerCase().includes(q) || p.categoryLabel.toLowerCase().includes(q)).slice(0, 30);
    }, [searchQuery, visiblePoi]);

    return (
        <div style={{ height: mapHeight }} className="flex relative">
                {/* Sidebar — w-72 matches Dashboard sidebar */}
                <div className={`${sidebarOpen ? 'w-72' : 'w-0'} transition-all duration-300 overflow-hidden border-r border-border bg-card flex-shrink-0 relative z-10`}>
                    <div className="w-72 h-full flex flex-col">
                        <div className="p-4 border-b border-border space-y-3">
                            <div className="flex items-center gap-2">
                                <Layers className="h-5 w-5 text-primary" />
                                <h2 className="font-heading font-semibold">Layer & Filter</h2>
                            </div>
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <input
                                    type="text"
                                    placeholder="Cari fasilitas..."
                                    className="w-full rounded-md border border-border bg-white pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="flex-1 overflow-auto p-4 space-y-6">
                            <div className="space-y-3">
                                <h3 className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">Fasilitas</h3>
                                <div className="space-y-2">
                                    {POI_SOURCES.map((source) => {
                                        const style = getStyle(source.key);
                                        return (
                                            <label key={source.key} className="flex items-center gap-2 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    className="rounded border-gray-300"
                                                    checked={visibleCategories[source.key] ?? true}
                                                    onChange={(e) => setVisibleCategories((prev) => ({ ...prev, [source.key]: e.target.checked }))}
                                                />
                                                <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border-2 border-white text-xs shadow flex-shrink-0" style={{ background: style.color }}>
                                                    {style.pictogram}
                                                </span>
                                                <span className="text-sm">{source.label}</span>
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>

                            {/* Boundary layer — at bottom of layer list */}
                            <div className="space-y-2 border-t border-border pt-3">
                                <h3 className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">Batas Wilayah</h3>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        className="rounded border-gray-300"
                                        checked={showKampungLayer}
                                        onChange={(e) => setShowKampungLayer(e.target.checked)}
                                    />
                                    {/* Mini kecamatan colour swatches — matches legend */}
                                    <span className="flex gap-0.5 flex-shrink-0">
                                        {KEC_LEGEND.map(k => (
                                            <span key={k.label} className="inline-block h-4 w-2.5 rounded-sm border" style={{ background: k.color, opacity: 0.7, borderColor: k.color }} />
                                        ))}
                                    </span>
                                    <span className="text-sm">Batas Kampung Eks. Trans.</span>
                                </label>
                            </div>

                            {searchQuery && (
                                <div className="space-y-2">
                                    <h3 className="text-xs font-semibold uppercase text-muted-foreground tracking-wider">Hasil Pencarian</h3>
                                    {searchResults.length === 0 && <p className="text-sm text-muted-foreground">Tidak ditemukan.</p>}
                                    {searchResults.map((poi) => (
                                        <button key={poi.id} className="w-full text-left px-3 py-2 rounded-md hover:bg-muted text-sm transition-colors" onClick={() => setMapCenter([poi.coordinates[1], poi.coordinates[0]])}>
                                            <span className="font-medium">{poi.name}</span>
                                            <span className="block text-xs text-muted-foreground">{poi.categoryLabel}</span>
                                        </button>
                                    ))}
                                </div>
                            )}

                            <p className="text-xs text-muted-foreground">Total fasilitas aktif: {visiblePoi.length}</p>

                            {(poiLoading || poiError) && (
                                <div className="rounded-md border border-border bg-muted/50 p-3 text-sm">
                                    {poiLoading && <p className="text-muted-foreground">Memuat data fasilitas...</p>}
                                    {poiError && <p className="text-destructive">{poiError}</p>}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Toggle sidebar — offset from left edge so it clears the sidebar cleanly */}
                <button
                    className="absolute top-4 z-20 bg-card border border-border rounded-md p-1.5 shadow-sm hover:bg-muted transition-colors"
                    style={{ left: sidebarOpen ? 'calc(18rem + 0.5rem)' : '0.5rem' }}
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                >
                    {sidebarOpen ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </button>

                {/* Map — zoom moved to topright to avoid overlap with collapse button */}
                <div className="flex-1 relative" style={{ minHeight: 0 }}>
                    <MapContainer center={MUTING_CENTER} zoom={10} style={{ height: '100%', width: '100%' }} zoomControl={false}>
                        <ZoomControl position="topright" />
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
                        <MapUpdater center={mapCenter} />
                        <FitToPoi features={poiFeatures} />
                        {showKampungLayer && kampungGeojson && (
                            <GeoJSON key="kampung" data={kampungGeojson} style={kampungStyle} onEachFeature={bindKampungPopup} />
                        )}
                        {visiblePoi.map((poi) => (
                            <Marker key={poi.id} position={[poi.coordinates[1], poi.coordinates[0]]} icon={icons.get(poi.category) ?? createIcon(DEFAULT_STYLE)}>
                                <Popup>
                                    <div style={{ minWidth: 140 }}>
                                        <p className="font-semibold text-sm">{poi.name}</p>
                                        <p className="text-xs text-muted-foreground">{poi.categoryLabel}</p>
                                    </div>
                                </Popup>
                            </Marker>
                        ))}
                    </MapContainer>

                    {/* In-map legend overlay */}
                    <div className="absolute bottom-6 right-3 z-[1000] bg-white/95 rounded-lg shadow-md border border-border p-2.5 space-y-1.5" style={{ maxHeight: '55vh', overflowY: 'auto' }}>
                        <p className="font-semibold text-[10px] uppercase tracking-wide text-muted-foreground">Legenda ({visiblePoi.length} Fasilitas)</p>
                        {POI_SOURCES.filter(s => visibleCategories[s.key]).map(s => {
                            const style = getStyle(s.key);
                            const count = visiblePoi.filter(p => p.category === s.key).length;
                            return (
                                <div key={s.key} className="flex items-center gap-1.5">
                                    <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-white text-[9px] shadow flex-shrink-0" style={{ background: style.color }}>{style.pictogram}</span>
                                    <span className="text-[10px] text-gray-700">{s.label} ({count})</span>
                                </div>
                            );
                        })}
                        {showKampungLayer && (
                            <div className="border-t border-border pt-1.5 mt-1 space-y-1">
                                <p className="font-semibold text-[10px] uppercase tracking-wide text-muted-foreground">Batas Wilayah</p>
                                {KEC_LEGEND.map(k => (
                                    <div key={k.label} className="flex items-center gap-1.5">
                                        <span className="inline-block h-3 w-5 rounded-sm border flex-shrink-0" style={{ background: k.color, opacity: 0.55, borderColor: k.color }} />
                                        <span className="text-[10px] text-gray-700">{k.label}</span>
                                    </div>
                                ))}
                                <div className="flex items-center gap-1.5">
                                    <span className="inline-block h-3 w-5 rounded-sm border border-dashed border-gray-400 flex-shrink-0" style={{ background: 'transparent' }} />
                                    <span className="text-[10px] text-gray-500">Batas Kampung</span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
    );
}

export default function InteractiveMap() {
    return (
        <PublicLayout noFooter>
            <Head title="Peta Interaktif" />
            <InteractiveMapCore />
        </PublicLayout>
    );
}
