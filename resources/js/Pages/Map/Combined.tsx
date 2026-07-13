import { useState } from 'react';
import { Head } from '@inertiajs/react';
import { Layers, Sliders } from 'lucide-react';
import PublicLayout from '@/Layouts/PublicLayout';
import { InteractiveMapCore } from './Interactive';
import { AnalysisMapCore } from './Analysis';

type Tab = 'interaktif' | 'analisis';
const TAB_H = '2.5rem';   // 40px tab bar
const MAP_H = `calc(100vh - 4rem - ${TAB_H})`;

export default function CombinedMap() {
    const [tab, setTab] = useState<Tab>('interaktif');
    // Lazy-mount: once a tab is visited it stays mounted (Leaflet needs live DOM)
    const [mounted, setMounted] = useState<Set<Tab>>(new Set(['interaktif']));

    function switchTab(t: Tab) {
        setTab(t);
        setMounted(prev => new Set([...prev, t]));
    }

    return (
        <PublicLayout noFooter>
            <Head title="Peta" />

            {/* Tab bar */}
            <div className="flex border-b border-border bg-card" style={{ height: TAB_H }}>
                <button
                    onClick={() => switchTab('interaktif')}
                    className={`flex items-center gap-2 px-5 h-full text-sm font-medium border-b-2 transition-colors -mb-px ${
                        tab === 'interaktif'
                            ? 'border-primary text-primary'
                            : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                >
                    <Layers className="h-4 w-4" />
                    Sebaran Fasilitas
                </button>
                <button
                    onClick={() => switchTab('analisis')}
                    className={`flex items-center gap-2 px-5 h-full text-sm font-medium border-b-2 transition-colors -mb-px ${
                        tab === 'analisis'
                            ? 'border-primary text-primary'
                            : 'border-transparent text-muted-foreground hover:text-foreground'
                    }`}
                >
                    <Sliders className="h-4 w-4" />
                    Analisis Aksesibilitas
                </button>
            </div>

            {/* Map panels — both stay mounted after first visit; visibility switch avoids Leaflet resize bugs */}
            <div style={{ height: MAP_H, position: 'relative', overflow: 'hidden' }}>
                {mounted.has('interaktif') && (
                    <div
                        style={{
                            position: 'absolute', inset: 0,
                            visibility: tab === 'interaktif' ? 'visible' : 'hidden',
                            pointerEvents: tab === 'interaktif' ? 'auto' : 'none',
                        }}
                    >
                        <InteractiveMapCore mapHeight={MAP_H} />
                    </div>
                )}
                {mounted.has('analisis') && (
                    <div
                        style={{
                            position: 'absolute', inset: 0,
                            visibility: tab === 'analisis' ? 'visible' : 'hidden',
                            pointerEvents: tab === 'analisis' ? 'auto' : 'none',
                        }}
                    >
                        <AnalysisMapCore mapHeight={MAP_H} />
                    </div>
                )}
            </div>
        </PublicLayout>
    );
}
