import { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';
import { LayoutDashboard, Building2, MapPin, Newspaper } from 'lucide-react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import OverviewTab from './Dashboard/OverviewTab';
import FasilitasTab, { type PoiItem } from './Dashboard/FasilitasTab';
import KampungTab, { type VillageItem } from './Dashboard/KampungTab';
import BeritaTab, { type NewsItem } from './Dashboard/BeritaTab';

interface NewsStats { total: number; published: number; draft: number; }
interface PoiStats  { total: number; kantor: number; pendidikan: number; sd: number; smp: number; sma: number; kesehatan: number; posyandu: number; puskesmas: number; pustu: number; }

type Tab = 'overview' | 'fasilitas' | 'kampung' | 'berita';

const TABS: { id: Tab; label: string; icon: React.ElementType }[] = [
    { id: 'overview',  label: 'Dashboard',         icon: LayoutDashboard },
    { id: 'fasilitas', label: 'Kelola Fasilitas',  icon: Building2       },
    { id: 'kampung',   label: 'Kampung',            icon: MapPin          },
    { id: 'berita',    label: 'Berita',             icon: Newspaper       },
];

interface Props {
    newsStats: NewsStats;
    poiStats:  PoiStats;
    pois:      PoiItem[];
    villages:  VillageItem[];
    newsList:  NewsItem[];
}

export default function Dashboard({ newsStats, poiStats, pois, villages, newsList }: Props) {
    const [tab, setTab] = useState<Tab>(() => {
        if (typeof window === 'undefined') {
            return 'overview';
        }

        const savedTab = window.localStorage.getItem('dashboard-tab');
        return (savedTab && TABS.some(({ id }) => id === savedTab)) ? savedTab as Tab : 'overview';
    });

    useEffect(() => {
        window.localStorage.setItem('dashboard-tab', tab);
    }, [tab]);

    return (
        <AuthenticatedLayout>
            <Head title="Dashboard" />

            {/* Full-height admin panel */}
            <div className="flex flex-col" style={{ height: 'calc(100vh - 4rem)' }}>

                {/* Tab bar */}
                <div className="shrink-0 flex items-center gap-1 px-4 border-b border-border bg-card">
                    {TABS.map(({ id, label, icon: Icon }) => (
                        <button
                            key={id}
                            onClick={() => setTab(id)}
                            className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors -mb-px ${
                                tab === id
                                    ? 'border-primary text-primary'
                                    : 'border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground'
                            }`}
                        >
                            <Icon className="h-4 w-4" />
                            {label}
                        </button>
                    ))}
                </div>

                {/* Tab content */}
                <div className="flex-1 overflow-hidden">
                    {tab === 'overview'  && <OverviewTab  newsStats={newsStats} poiStats={poiStats} onTabChange={(t) => setTab(t as Tab)} />}
                    {tab === 'fasilitas' && <FasilitasTab pois={pois} />}
                    {tab === 'kampung'   && <KampungTab   villages={villages} />}
                    {tab === 'berita'    && <BeritaTab    newsList={newsList} />}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
