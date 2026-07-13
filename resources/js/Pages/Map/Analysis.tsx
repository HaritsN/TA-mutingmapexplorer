import { Head } from '@inertiajs/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, TileLayer, Circle, Marker, Popup, GeoJSON, useMap } from 'react-leaflet';
import L from 'leaflet';
import proj4 from 'proj4';
import 'leaflet/dist/leaflet.css';
import { Sliders, CircleDot, Clock } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const MUTING_CENTER: [number, number] = [-7.5, 140.5];

type IsochroneDataset = { key: string; facility: string; mode: string; minutes: number; url: string };
type PoiFeatureItem = { id: string; category: string; categoryLabel: string; coordinates: [number, number]; properties: Record<string, any> };
type PoiSymbolStyle = { color: string; pictogram: string };

const RAW_ISOCHRONE_FILES = import.meta.glob('../../data/kesenjangan/Isochrone/**/*.geojson', { query: '?url', import: 'default', eager: true }) as Record<string, string>;

const FACILITY_LABEL_MAP: Record<string, string> = { sd: 'SD', smp: 'SMP', sma: 'SMA', posyandu: 'Posyandu', puskesmas: 'Puskesmas', pustu: 'Pustu', pasar: 'Pasar', kantor_kampung: 'Kantor Kampung', kantor_distrik: 'Kantor Distrik' };
const MODE_LABEL_MAP: Record<string, string> = { cycling: 'Bersepeda', walking: 'Berjalan', driving: 'Berkendara' };
const DEFAULT_MODE: Record<string, string> = { posyandu: 'cycling' };
const POI_SYMBOL_STYLE_MAP: Record<string, PoiSymbolStyle> = {
    kantor_distrik: { color: 'hsl(38,80%,42%)',  pictogram: '🏛️' },
    kantor_kampung: { color: 'hsl(216,70%,45%)', pictogram: '🏢' },
    kesehatan: { color: 'hsl(8,74%,52%)', pictogram: '🩺' },
    pasar: { color: 'hsl(27,92%,52%)', pictogram: '🛒' },
    posyandu: { color: 'hsl(342,82%,52%)', pictogram: '👶' },
    puskesmas: { color: 'hsl(168,72%,34%)', pictogram: '🏥' },
    pustu: { color: 'hsl(176,66%,41%)', pictogram: '🚑' },
    sd: { color: 'hsl(44,92%,48%)', pictogram: '📘' },
    smp: { color: 'hsl(251,66%,54%)', pictogram: '📗' },
    sma: { color: 'hsl(272,58%,52%)', pictogram: '🎓' },
};
const DEFAULT_POI_STYLE: PoiSymbolStyle = { color: 'hsl(215,16%,47%)', pictogram: '📍' };

const BUFFER_COLORS = [
    'hsl(122,25%,68%)',   // small  → green
    'hsl(56,70%,72%)',    // medium → yellow
    'hsl(8,70%,74%)',     // large  → red/orange
];

// Per-facility buffer radius options in metres
const BUFFER_RADII_BY_FACILITY: Record<string, number[]> = {
    kantor_distrik: [3000, 6000, 9000],
    kantor_kampung: [500, 1500, 3000],
    pasar:          [3000, 6000, 9000],
    posyandu:       [500, 1500, 3000],
    puskesmas:      [1500, 3000, 5000],
    pustu:          [500, 1500, 3000],
    sd:             [500, 1000, 3000],
    smp:            [1000, 3000, 6000],
    sma:            [3000, 6000, 9000],
    all:            [3000, 6000, 9000],
};

function fmtRadius(m: number): string {
    return m < 1000 ? `${m} m` : `${(m / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} km`;
}


const ISO_TIME_CLASSES = [
    { minute: 3, label: '3 Menit', color: 'hsl(122,25%,68%)' },
    { minute: 9, label: '9 Menit', color: 'hsl(60,68%,74%)' },
    { minute: 12, label: '12 Menit', color: 'hsl(8,70%,74%)' },
];

function toTitleCase(v: string) { return v.split(/[_\s-]+/).filter(Boolean).map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' '); }
function getFacilityLabel(f: string) { return FACILITY_LABEL_MAP[f] ?? toTitleCase(f); }
function getModeLabel(m: string) { return MODE_LABEL_MAP[m] ?? toTitleCase(m); }
function getPoiStyle(cat: string) { return POI_SYMBOL_STYLE_MAP[cat] ?? DEFAULT_POI_STYLE; }

function poiDisplayName(p: Record<string, any>, fallback: string): string {
    const name = String(p.Name ?? p.Nama ?? p.nama ?? p.ket ?? p.deskripsi ?? fallback);
    const kampung = String(p.Kampung ?? p.kampung ?? '');
    return (name + (kampung ? ' ' + kampung : '')).toUpperCase();
}

function createPoiIcon(style: PoiSymbolStyle) {
    return L.divIcon({
        className: '',
        html: `<div style="width:24px;height:24px;border-radius:9999px;border:2px solid #fff;background:${style.color};font-size:13px;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 4px rgba(0,0,0,.35)">${style.pictogram}</div>`,
        iconSize: [24, 24], iconAnchor: [12, 12], popupAnchor: [0, -12],
    });
}

function parseIsochrone(path: string, url: string): IsochroneDataset | null {
    const segs = path.split('/');
    const facility = segs[segs.length - 2]?.toLowerCase();
    const fileName = segs[segs.length - 1]?.replace('.geojson', '');
    if (!facility || !fileName) return null;
    const parts = fileName.split('_');
    const minutes = Number(parts[0]);
    if (isNaN(minutes)) return null;
    const mode = (parts[2] || DEFAULT_MODE[facility] || 'unknown').toLowerCase();
    return { key: `${facility}|${mode}|${minutes}`, facility, mode, minutes, url };
}

const ISO_DATASETS: IsochroneDataset[] = Object.entries(RAW_ISOCHRONE_FILES)
    .map(([p, u]) => parseIsochrone(p, u)).filter((d): d is IsochroneDataset => d !== null)
    .sort((a, b) => a.facility.localeCompare(b.facility) || a.mode.localeCompare(b.mode) || a.minutes - b.minutes);

const ISO_COMBOS = Array.from(new Map(ISO_DATASETS.map((d) => {
    const key = `${d.facility}|${d.mode}`;
    return [key, { key, facility: d.facility, mode: d.mode, label: `${getModeLabel(d.mode)} - ${getFacilityLabel(d.facility)}` }];
})).values());

const ISO_DATASETS_BY_COMBO = ISO_DATASETS.reduce((groups, dataset) => {
    const comboKey = `${dataset.facility}|${dataset.mode}`;
    const existing = groups.get(comboKey) ?? [];
    existing.push(dataset);
    groups.set(comboKey, existing);
    return groups;
}, new Map<string, IsochroneDataset[]>());

const POI_CATEGORIES = [
    'kantor_distrik', 'kantor_kampung', 'pasar', 'posyandu', 'puskesmas', 'pustu', 'sd', 'sma', 'smp',
].map(key => ({ key, label: getFacilityLabel(key), url: `/poi-data/${key}` }))
 .sort((a, b) => a.label.localeCompare(b.label));

proj4.defs('EPSG:32754', '+proj=utm +zone=54 +south +datum=WGS84 +units=m +no_defs');

function convertCoords(coords: any, crs: 'EPSG:32754' | 'EPSG:4326'): any {
    if (!Array.isArray(coords)) return coords;
    if (coords.length >= 2 && typeof coords[0] === 'number' && typeof coords[1] === 'number') {
        if (crs === 'EPSG:4326') return [coords[0], coords[1]];
        const [lng, lat] = proj4('EPSG:32754', 'EPSG:4326', [coords[0], coords[1]]);
        return [lng, lat];
    }
    return coords.map((c) => convertCoords(c, crs));
}

function transformGeojson(raw: any) {
    if (!raw?.type || !Array.isArray(raw.features)) return null;
    const crsName = String(raw?.crs?.properties?.name || '').toLowerCase();
    const srcCrs: 'EPSG:32754' | 'EPSG:4326' = crsName.includes('32754') ? 'EPSG:32754' : 'EPSG:4326';
    return { ...raw, crs: undefined, features: raw.features.map((f: any) => f?.geometry?.coordinates ? { ...f, geometry: { ...f.geometry, coordinates: convertCoords(f.geometry.coordinates, srcCrs) } } : f) };
}

const KEC_FILL: Record<string, string> = {
    ulilin:   'hsl(152,55%,38%)',
    eligobel: 'hsl(210,55%,38%)',
    elikobel: 'hsl(210,55%,38%)',
    muting:   'hsl(272,45%,42%)',
};
const KEC_LEGEND = [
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

function MapAutoFit({ analysisType, poiFeatures, isochroneGeojson, bufferRadius }: { analysisType: string; poiFeatures: PoiFeatureItem[]; isochroneGeojson: any; bufferRadius: number }) {
    const map = useMap();
    useEffect(() => {
        let bounds: L.LatLngBounds | null = null;
        const latLngs = poiFeatures.map((p) => L.latLng(p.coordinates[1], p.coordinates[0]));
        if (analysisType === 'buffer') {
            if (!latLngs.length) return;
            bounds = L.latLngBounds(latLngs);
            latLngs.forEach((ll) => { const b = ll.toBounds(bufferRadius * 2); bounds!.extend(b.getSouthWest()); bounds!.extend(b.getNorthEast()); });
        } else {
            if (isochroneGeojson) { const ib = L.geoJSON(isochroneGeojson).getBounds(); if (ib.isValid()) bounds = ib; }
            if (latLngs.length) { const pb = L.latLngBounds(latLngs); bounds = bounds ? bounds.extend(pb) : pb; }
        }
        if (bounds?.isValid()) map.fitBounds(bounds, { padding: [40, 40], maxZoom: 16, animate: true });
    }, [analysisType, bufferRadius, isochroneGeojson, map, poiFeatures]);
    return null;
}

export function AnalysisMapCore({ mapHeight = 'calc(100vh - 4rem)' }: { mapHeight?: string }) {
    const [analysisType, setAnalysisType] = useState<'buffer' | 'isochrone'>('buffer');
    const [selectedPoiCategory, setSelectedPoiCategory] = useState('puskesmas');

    // Derive radii options from selected facility; reset radius when facility changes
    const availableRadii = BUFFER_RADII_BY_FACILITY[selectedPoiCategory] ?? BUFFER_RADII_BY_FACILITY.all;
    const [bufferRadius, setBufferRadius] = useState(availableRadii[0]);

    function handlePoiCategoryChange(cat: string) {
        setSelectedPoiCategory(cat);
        const radii = BUFFER_RADII_BY_FACILITY[cat] ?? BUFFER_RADII_BY_FACILITY.all;
        setBufferRadius(radii[0]);
    }
    const [selectedIsoCombo, setSelectedIsoCombo] = useState(ISO_COMBOS[0]?.key ?? '');
    const [selectedIsoMinutes, setSelectedIsoMinutes] = useState('');
    const [isochroneGeojson, setIsochroneGeojson] = useState<any>(null);
    const [isochroneLoading, setIsochroneLoading] = useState(false);
    const [isochroneError, setIsochroneError] = useState<string | null>(null);
    const [poiFeatures, setPoiFeatures] = useState<PoiFeatureItem[]>([]);
    const [poiLoading, setPoiLoading] = useState(false);
    const [poiError, setPoiError] = useState<string | null>(null);
    const [kampungGeojson, setKampungGeojson] = useState<any>(null);
    const [showKampungLayer, setShowKampungLayer] = useState(true);
    const latestIsoRef = useRef(0);
    const latestPoiRef = useRef(0);

    const poiIcons = useMemo(() => {
        const m = new Map<string, L.DivIcon>();
        POI_CATEGORIES.forEach((c) => m.set(c.key, createPoiIcon(getPoiStyle(c.key))));
        return m;
    }, []);

    const selectedCombination = useMemo(() => ISO_COMBOS.find((c) => c.key === selectedIsoCombo), [selectedIsoCombo]);
    const availableIsoOptions = useMemo(() => ISO_DATASETS.filter((d) => `${d.facility}|${d.mode}` === selectedIsoCombo), [selectedIsoCombo]);
    const activeIsoDataset = useMemo(() => availableIsoOptions.find((d) => String(d.minutes) === selectedIsoMinutes), [availableIsoOptions, selectedIsoMinutes]);
    const activeIsoTimeClass = useMemo(() => {
        const m = activeIsoDataset?.minutes;
        if (!m) return ISO_TIME_CLASSES[0];
        return ISO_TIME_CLASSES.reduce((best, cur) => Math.abs(m - cur.minute) < Math.abs(m - best.minute) ? cur : best);
    }, [activeIsoDataset]);
    const activeBufferColor = useMemo(() => {
        const idx = availableRadii.indexOf(bufferRadius);
        return BUFFER_COLORS[idx >= 0 ? idx : availableRadii.length - 1];
    }, [availableRadii, bufferRadius]);

    const activePoiSources = useMemo(() => {
        if (analysisType === 'isochrone') return selectedCombination ? POI_CATEGORIES.filter((c) => c.key === selectedCombination.facility) : [];
        return selectedPoiCategory === 'all' ? POI_CATEGORIES : POI_CATEGORIES.filter((c) => c.key === selectedPoiCategory);
    }, [analysisType, selectedCombination, selectedPoiCategory]);

    const handleIsoComboChange = (key: string) => {
        const options = ISO_DATASETS_BY_COMBO.get(key) ?? [];
        const matchedCurrentMinute = options.find((option) => String(option.minutes) === selectedIsoMinutes);
        const nextMinutes = String((matchedCurrentMinute ?? options[0])?.minutes ?? '');

        setSelectedIsoCombo(key);
        setSelectedIsoMinutes(nextMinutes);
        setIsochroneGeojson(null);
        setIsochroneError(null);
    };

    useEffect(() => {
        const firstOption = availableIsoOptions[0];

        if (!firstOption) {
            setSelectedIsoMinutes('');
            return;
        }

        if (!availableIsoOptions.some((option) => String(option.minutes) === selectedIsoMinutes)) {
            setSelectedIsoMinutes(String(firstOption.minutes));
        }
    }, [availableIsoOptions, selectedIsoMinutes]);

    // Load Kampung Boundary
    useEffect(() => {
        fetch('/data/batas_admin/kampung_eks_trans.geojson')
            .then((r) => r.json())
            .then(setKampungGeojson)
            .catch(() => {});
    }, []);

    // Load POI
    useEffect(() => {
        if (!activePoiSources.length) { setPoiFeatures([]); return; }
        const id = ++latestPoiRef.current;
        const ctrl = new AbortController();
        setPoiLoading(true); setPoiError(null);
        Promise.all(activePoiSources.map(async (src) => {
            const res = await fetch(src.url, { signal: ctrl.signal });
            const geojson = await res.json();
            const crsName = String(geojson?.crs?.properties?.name ?? '').toLowerCase();
            const isUtm = crsName.includes('32754');
            return (geojson.features ?? []).filter((f: any) => f?.geometry?.type === 'Point').map((f: any, idx: number) => {
                let [x, y] = f.geometry.coordinates ?? [];
                if (isUtm && isFinite(x) && isFinite(y)) {
                    [x, y] = proj4('EPSG:32754', 'EPSG:4326', [x, y]);
                }
                const p = f.properties ?? {};
                return { id: `${src.key}-${idx}`, category: src.key, categoryLabel: src.label, coordinates: [x, y] as [number, number], properties: p };
            }).filter((i: PoiFeatureItem) => isFinite(i.coordinates[0]) && isFinite(i.coordinates[1]));
        }))
            .then((ds) => { if (id === latestPoiRef.current) setPoiFeatures(ds.flat()); })
            .catch(() => { if (id === latestPoiRef.current) setPoiError('Gagal memuat fasilitas.'); })
            .finally(() => { if (id === latestPoiRef.current) setPoiLoading(false); });
        return () => ctrl.abort();
    }, [activePoiSources]);

    // Load Isochrone
    useEffect(() => {
        if (analysisType !== 'isochrone') {
            return;
        }

        if (!activeIsoDataset?.url) {
            setIsochroneGeojson(null);
            setIsochroneError('Data isochrone tidak tersedia untuk pilihan ini.');
            setIsochroneLoading(false);
            return;
        }

        const controller = new AbortController();
        let mounted = true;
        const requestId = ++latestIsoRef.current;

        const loadIsochrone = async () => {
            setIsochroneLoading(true);
            setIsochroneError(null);
            setIsochroneGeojson(null);

            try {
                const response = await fetch(activeIsoDataset.url, { signal: controller.signal });

                if (!response.ok) {
                    throw new Error(`Gagal memuat data isochrone (${response.status})`);
                }

                const rawGeojson = await response.json();
                const transformedGeojson = transformGeojson(rawGeojson);

                if (!mounted || requestId !== latestIsoRef.current) {
                    return;
                }

                if (!transformedGeojson) {
                    throw new Error('Format GeoJSON tidak valid.');
                }

                setIsochroneGeojson(transformedGeojson);
            } catch (error) {
                if (!mounted || controller.signal.aborted || requestId !== latestIsoRef.current) {
                    return;
                }

                setIsochroneGeojson(null);
                const message = error instanceof Error ? error.message : 'Terjadi kesalahan tidak dikenal.';
                setIsochroneError(`Gagal memuat data isochrone GeoJSON: ${message}`);
            } finally {
                if (mounted && requestId === latestIsoRef.current) {
                    setIsochroneLoading(false);
                }
            }
        };

        loadIsochrone();

        return () => {
            mounted = false;
            controller.abort();
        };
    }, [activeIsoDataset?.url, analysisType]);

    return (
        <div style={{ height: mapHeight }} className="flex">
                {/* Control Panel */}
                <div className="w-72 flex-shrink-0 border-r border-border bg-card overflow-auto p-4 space-y-5">
                    <div>
                        <h2 className="font-heading font-semibold flex items-center gap-2">
                            <Sliders className="h-5 w-5 text-primary" /> Analisis Aksesibilitas
                        </h2>
                        <p className="text-xs text-muted-foreground mt-1">Pilih jenis analisis dan parameter.</p>
                    </div>

                    {/* Analysis type tabs */}
                    <div className="flex rounded-lg border border-border overflow-hidden">
                        <button onClick={() => setAnalysisType('buffer')} className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold transition-colors ${analysisType === 'buffer' ? 'bg-primary text-white' : 'hover:bg-muted'}`}>
                            <CircleDot className="h-3.5 w-3.5" /> Buffer
                        </button>
                        <button onClick={() => setAnalysisType('isochrone')} className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold transition-colors ${analysisType === 'isochrone' ? 'bg-primary text-white' : 'hover:bg-muted'}`}>
                            <Clock className="h-3.5 w-3.5" /> Isochrone
                        </button>
                    </div>

                    {analysisType === 'buffer' && (
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Kategori Fasilitas</label>
                                <select className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" value={selectedPoiCategory} onChange={(e) => handlePoiCategoryChange(e.target.value)}>
                                    <option value="all">Semua Fasilitas</option>
                                    {POI_CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
                                </select>
                            </div>
                            <div className="space-y-3">
                                <label className="text-sm font-medium">Radius</label>
                                <div className="space-y-2">
                                    {availableRadii.map((radius, idx) => (
                                        <label key={radius} className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm cursor-pointer hover:bg-muted/60">
                                            <input
                                                type="radio"
                                                name="buffer_radius"
                                                value={radius}
                                                checked={bufferRadius === radius}
                                                onChange={() => setBufferRadius(radius)}
                                                className="accent-primary"
                                            />
                                            <span className="inline-block h-3 w-3 rounded-full mr-1 shrink-0" style={{ background: BUFFER_COLORS[idx] }} />
                                            <span className="font-medium">{fmtRadius(radius)}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {analysisType === 'isochrone' && (
                        <div className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Pilih jenis isochrone</label>
                                <select className="w-full rounded-md border border-border bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring" value={selectedIsoCombo} onChange={(e) => handleIsoComboChange(e.target.value)}>
                                    {ISO_COMBOS.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
                                </select>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Pilih area isochrone</label>
                                <div className="space-y-2">
                                    {availableIsoOptions.map((opt) => (
                                        <label key={opt.key} className="flex items-center gap-3 rounded-lg border border-border p-3 text-sm cursor-pointer hover:bg-muted/60">
                                            <input type="radio" name="iso_minutes" value={String(opt.minutes)} checked={selectedIsoMinutes === String(opt.minutes)} onChange={() => setSelectedIsoMinutes(String(opt.minutes))} className="accent-primary" />
                                            <div>
                                                <span className="font-medium">{opt.minutes} menit</span>
                                                <span className="block text-xs text-muted-foreground">Area isochrone {opt.minutes} menit.</span>
                                            </div>
                                        </label>
                                    ))}
                                    {availableIsoOptions.length === 0 && <p className="text-xs text-muted-foreground">Tidak ada waktu tempuh untuk pilihan ini.</p>}
                                </div>
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium">Waktu Tempuh</label>
                                {ISO_TIME_CLASSES.map((cls) => (
                                    <div key={cls.minute} className="flex items-center gap-3 text-sm">
                                        <span className="inline-block h-6 w-12 rounded-sm border" style={{ background: cls.color }} />
                                        <span>{cls.label}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Status */}
                    <div className="rounded-lg bg-muted p-4 text-sm space-y-1">
                        <p className="font-semibold">Hasil Analisis</p>
                        <p className="text-muted-foreground">
                            {analysisType === 'buffer'
                                ? `Buffer ${(bufferRadius / 1000).toFixed(1)} km — ${poiFeatures.length} titik`
                                : `Isochrone ${selectedCombination?.label ?? '-'} ${activeIsoDataset?.minutes ?? '-'} menit`}
                        </p>
                        {poiLoading && <p className="text-muted-foreground">Memuat fasilitas...</p>}
                        {poiError && <p className="text-destructive">{poiError}</p>}
                        {isochroneLoading && <p className="text-muted-foreground">Memuat isochrone...</p>}
                        {isochroneError && <p className="text-destructive">{isochroneError}</p>}
                    </div>

                    {/* Base Layers */}
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Layer Dasar</label>
                        <label className="flex items-center gap-2 cursor-pointer text-sm">
                            <input type="checkbox" className="rounded border-gray-300" checked={showKampungLayer} onChange={(e) => setShowKampungLayer(e.target.checked)} />
                            <span>Batas Kampung Eks. Trans.</span>
                        </label>
                    </div>

                </div>

                {/* Map */}
                <div className="flex-1 relative" style={{ minHeight: 0 }}>
                    <MapContainer center={MUTING_CENTER} zoom={10} style={{ height: '100%', width: '100%' }}>
                        <MapAutoFit analysisType={analysisType} poiFeatures={poiFeatures} isochroneGeojson={isochroneGeojson} bufferRadius={bufferRadius} />
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
                        {showKampungLayer && kampungGeojson && (
                            <GeoJSON key="kampung" data={kampungGeojson} style={kampungStyle} onEachFeature={bindKampungPopup} />
                        )}

                        {analysisType === 'buffer' && (
                            <>
                                {poiFeatures.map((poi) => (
                                    <Circle key={`buf-${poi.id}`} center={[poi.coordinates[1], poi.coordinates[0]]} radius={bufferRadius} pathOptions={{ color: activeBufferColor, fillColor: activeBufferColor, fillOpacity: 0.15, weight: 2 }} />
                                ))}
                                {poiFeatures.map((poi) => (
                                    <Marker key={`m-${poi.id}`} position={[poi.coordinates[1], poi.coordinates[0]]} icon={poiIcons.get(poi.category) ?? createPoiIcon(DEFAULT_POI_STYLE)}>
                                        <Popup>
                                            <div style={{ minWidth: 140 }}>
                                                <p className="font-semibold text-sm">{poiDisplayName(poi.properties, poi.categoryLabel)}</p>
                                                <p className="text-xs text-muted-foreground">{poi.categoryLabel}</p>
                                            </div>
                                        </Popup>
                                    </Marker>
                                ))}
                            </>
                        )}

                        {analysisType === 'isochrone' && isochroneGeojson && (
                            <GeoJSON key={activeIsoDataset?.key ?? 'iso'} data={isochroneGeojson} style={{ color: activeIsoTimeClass.color, fillColor: activeIsoTimeClass.color, fillOpacity: 0.3, weight: 2 }} />
                        )}
                        {analysisType === 'isochrone' && poiFeatures.map((poi) => (
                            <Marker key={`ip-${poi.id}`} position={[poi.coordinates[1], poi.coordinates[0]]} icon={poiIcons.get(poi.category) ?? createPoiIcon(DEFAULT_POI_STYLE)}>
                                <Popup>
                                    <div style={{ minWidth: 140 }}>
                                        <p className="font-semibold text-sm">{poiDisplayName(poi.properties, poi.categoryLabel)}</p>
                                        <p className="text-xs text-muted-foreground">{poi.categoryLabel}</p>
                                    </div>
                                </Popup>
                            </Marker>
                        ))}
                    </MapContainer>

                    {/* In-map legend overlay */}
                    <div className="absolute bottom-6 right-3 z-[1000] bg-white/95 rounded-lg shadow-md border border-border p-2.5 space-y-2 text-xs" style={{ maxHeight: '50vh', overflowY: 'auto' }}>
                        {analysisType === 'buffer' && (
                            <div>
                                <p className="font-semibold text-[10px] uppercase tracking-wide text-muted-foreground mb-1.5">Legenda Radius</p>
                                {availableRadii.map((radius, idx) => (
                                    <div key={radius} className="flex items-center gap-2 mb-1">
                                        <span className="inline-block h-3 w-7 rounded-sm border flex-shrink-0" style={{ background: BUFFER_COLORS[idx] }} />
                                        <span className="text-[10px]">{fmtRadius(radius)}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                        {analysisType === 'isochrone' && (
                            <div>
                                <p className="font-semibold text-[10px] uppercase tracking-wide text-muted-foreground mb-1.5">Isochrone</p>
                                {[{ label: 'Dekat (3 mnt)', color: 'hsl(122,25%,68%)' }, { label: 'Sedang (9 mnt)', color: 'hsl(60,68%,74%)' }, { label: 'Jauh (12 mnt)', color: 'hsl(8,70%,74%)' }].map(r => (
                                    <div key={r.label} className="flex items-center gap-2 mb-1">
                                        <span className="inline-block h-3 w-7 rounded-sm border flex-shrink-0" style={{ background: r.color }} />
                                        <span className="text-[10px]">{r.label}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                        <div className="border-t border-border pt-2">
                            <p className="font-semibold text-[10px] uppercase tracking-wide text-muted-foreground mb-1.5">Fasilitas</p>
                            {POI_CATEGORIES.map(c => {
                                const s = getPoiStyle(c.key);
                                return (
                                    <div key={c.key} className="flex items-center gap-1.5 mb-1">
                                        <span className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-white text-[9px] shadow flex-shrink-0" style={{ background: s.color }}>{s.pictogram}</span>
                                        <span className="text-[10px]">{c.label}</span>
                                    </div>
                                );
                            })}
                        </div>
                        <div className="border-t border-border pt-2">
                            <p className="font-semibold text-[10px] uppercase tracking-wide text-muted-foreground mb-1.5">Batas Wilayah</p>
                            {KEC_LEGEND.map(k => (
                                <div key={k.label} className="flex items-center gap-1.5 mb-1">
                                    <span className="inline-block h-3 w-5 rounded-sm border flex-shrink-0" style={{ background: k.color, opacity: 0.6, borderColor: k.color }} />
                                    <span className="text-[10px]">{k.label}</span>
                                </div>
                            ))}
                            <div className="flex items-center gap-1.5 mt-1">
                                <span className="inline-block h-3 w-5 rounded-sm border border-dashed border-gray-400 flex-shrink-0" style={{ background: 'transparent' }} />
                                <span className="text-[10px] text-muted-foreground">Batas Kampung</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
    );
}

export default function AnalysisMap() {
    return (
        <PublicLayout noFooter>
            <Head title="Peta Analisis" />
            <AnalysisMapCore />
        </PublicLayout>
    );
}
