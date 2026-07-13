import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, GeoJSON, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';
// @ts-ignore
import 'leaflet-draw';
import { KEC_COLOR } from '@/Components/DashboardMap';

const MUTING_CENTER: [number, number] = [-7.45, 140.72];

interface Props {
    initialGeometry: string | null;
    onSave: (geojson: string) => void;
    onCancel: () => void;
    kampungName: string;
}

function DrawControl({ initialGeometry, onSave }: { initialGeometry: string | null; onSave: (g: string) => void }) {
    const map = useMap();
    const drawnRef = useRef<L.FeatureGroup | null>(null);

    useEffect(() => {
        const drawnItems = new L.FeatureGroup();
        drawnRef.current = drawnItems;
        map.addLayer(drawnItems);

        let hasExisting = false;

        if (initialGeometry) {
            try {
                const geom = JSON.parse(initialGeometry);
                const feature = geom.type === 'Feature' ? geom : { type: 'Feature', geometry: geom, properties: {} };
                const layer = L.geoJSON(feature, {
                    style: { color: '#3b82f6', fillColor: '#3b82f6', weight: 2, opacity: 1, fillOpacity: 0.25 },
                });
                layer.eachLayer(l => drawnItems.addLayer(l));
                const bounds = layer.getBounds();
                if (bounds.isValid()) {
                    map.fitBounds(bounds, { padding: [60, 60] });
                }
                hasExisting = true;
            } catch { /* ignore bad geometry */ }
        }

        // @ts-ignore
        const drawControl = new L.Control.Draw({
            position: 'topleft',
            edit: {
                featureGroup: drawnItems,
                remove: true,
            },
            draw: {
                polygon: {
                    allowIntersection: false,
                    showArea: true,
                    shapeOptions: { color: '#3b82f6', weight: 2 },
                },
                polyline: false, circle: false, circlemarker: false,
                marker: false, rectangle: false,
            },
        });
        map.addControl(drawControl);

        // If existing geometry, auto-open edit mode so user can drag vertices immediately
        if (hasExisting) {
            // Small delay to let the map settle
            setTimeout(() => {
                // @ts-ignore
                const editBtn = document.querySelector('.leaflet-draw-edit-edit') as HTMLElement | null;
                editBtn?.click();
            }, 400);
        }

        map.on(L.Draw.Event.CREATED, (e: any) => {
            drawnItems.clearLayers();
            drawnItems.addLayer(e.layer);
        });

        // @ts-ignore
        map.on(L.Draw.Event.EDITED, () => { /* geometry edited in place */ });

        const handleSave = () => {
            const geo = drawnItems.toGeoJSON() as any;
            const features = geo.features ?? [];
            if (features.length > 0) {
                onSave(JSON.stringify(features[0].geometry));
            }
        };
        (window as any).__geoSave = handleSave;

        return () => {
            map.removeControl(drawControl);
            map.removeLayer(drawnItems);
            delete (window as any).__geoSave;
        };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return null;
}

function KampungBaseLayer() {
    const [geo, setGeo] = useState<any>(null);
    useEffect(() => {
        fetch('/data/batas_admin/kampung_eks_trans.geojson').then(r => r.json()).then(setGeo).catch(() => {});
    }, []);
    if (!geo) return null;
    const style = (f: any) => {
        const kec = String(f?.properties?.nmkec ?? '').toLowerCase();
        const fill = KEC_COLOR[kec] ?? '#94a3b8';
        return { color: fill, fillColor: fill, weight: 1, opacity: 0.5, fillOpacity: 0.1, dashArray: '4' };
    };
    return <GeoJSON key="base" data={geo} style={style} />;
}

export default function GeometryEditor({ initialGeometry, onSave, onCancel, kampungName }: Props) {
    return (
        <div className="fixed inset-0 z-[2000] flex flex-col bg-background">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card shadow-sm shrink-0">
                <div>
                    <p className="font-semibold">Edit Geometri — {kampungName}</p>
                    <p className="text-xs text-muted-foreground">
                        {initialGeometry
                            ? 'Mode edit aktif — klik vertex (titik biru) untuk menggeser, atau gambar ulang dengan toolbar kiri atas.'
                            : 'Gunakan toolbar polygon di kiri atas untuk mendigitasi batas kampung.'}
                    </p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={onCancel}
                        className="px-3 py-1.5 text-sm rounded-md border border-border hover:bg-muted transition-colors"
                    >
                        Batal
                    </button>
                    <button
                        onClick={() => {
                            // @ts-ignore
                            const saveBtn = document.querySelector('.leaflet-draw-edit-save') as HTMLElement | null;
                            saveBtn?.click();
                            setTimeout(() => (window as any).__geoSave?.(), 150);
                        }}
                        className="px-3 py-1.5 text-sm rounded-md bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                    >
                        Simpan Geometri
                    </button>
                </div>
            </div>
            <div className="flex-1">
                <MapContainer center={MUTING_CENTER} zoom={10} style={{ height: '100%', width: '100%' }}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
                    <KampungBaseLayer />
                    <DrawControl initialGeometry={initialGeometry} onSave={onSave} />
                </MapContainer>
            </div>
        </div>
    );
}
