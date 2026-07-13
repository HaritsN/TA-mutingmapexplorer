import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/Card';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import DangerButton from '@/Components/DangerButton';
import { MapPin, Plus, Eye, Edit2, Trash2, GraduationCap, HeartPulse } from 'lucide-react';

interface Village {
    id: number; nama_upt: string; nama_kampung: string; kecamatan: string;
    tahun_penempatan: number; jumlah_awal_kk: number; edu_count: number; health_count: number;
}
interface Paginated { data: Village[]; current_page: number; last_page: number; prev_page_url: string | null; next_page_url: string | null; }

function CountBadge({ value, type }: { value: number; type: 'edu' | 'health' }) {
    const base = 'inline-flex items-center justify-center min-w-[1.5rem] rounded-full px-2 py-0.5 text-xs font-semibold';
    if (value === 0) return <span className={`${base} bg-gray-100 text-gray-400`}>0</span>;
    return type === 'edu'
        ? <span className={`${base} bg-blue-100 text-blue-700`}>{value}</span>
        : <span className={`${base} bg-red-100 text-red-700`}>{value}</span>;
}

export default function VillageIndex({ villages }: { villages: Paginated }) {
    function destroy(id: number) {
        if (confirm('Hapus data kampung ini?')) router.delete(route('village.destroy', id));
    }

    // Group by kecamatan
    const grouped = new Map<string, Village[]>();
    for (const v of villages.data) {
        if (!grouped.has(v.kecamatan)) grouped.set(v.kecamatan, []);
        grouped.get(v.kecamatan)!.push(v);
    }

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Manajemen Data Kampung</h2>}>
            <Head title="Manajemen Kampung" />
            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8 space-y-6">

                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold">Data Kampung Eks. Transmigrasi</h1>
                            <p className="text-sm text-muted-foreground mt-1">{villages.data.length} kampung ditampilkan</p>
                        </div>
                        <Link href={route('village.create')}>
                            <PrimaryButton><Plus className="h-4 w-4 mr-1" />Tambah Kampung</PrimaryButton>
                        </Link>
                    </div>

                    {/* Summary */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {[
                            { label: 'Total Kampung',    value: villages.data.length,                                             color: 'bg-primary/10 text-primary' },
                            { label: 'Total KK Awal',    value: villages.data.reduce((s, v) => s + v.jumlah_awal_kk, 0).toLocaleString(), color: 'bg-amber-50 text-amber-700' },
                            { label: 'Fasilitas Pendidikan', value: villages.data.reduce((s, v) => s + v.edu_count, 0),           color: 'bg-blue-50 text-blue-700' },
                            { label: 'Fasilitas Kesehatan',  value: villages.data.reduce((s, v) => s + v.health_count, 0),         color: 'bg-red-50 text-red-700' },
                        ].map(c => (
                            <div key={c.label} className={`rounded-xl p-4 ${c.color}`}>
                                <p className="text-2xl font-bold">{c.value}</p>
                                <p className="text-xs font-medium mt-0.5 opacity-80">{c.label}</p>
                            </div>
                        ))}
                    </div>

                    {/* Table grouped by kecamatan */}
                    <Card>
                        <CardContent className="p-0">
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-border text-sm">
                                    <thead className="bg-muted">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Nama UPT</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Kampung/Desa</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-muted-foreground">Kecamatan</th>
                                            <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tahun</th>
                                            <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">KK Awal</th>
                                            <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-blue-600">
                                                <span className="flex items-center justify-center gap-1"><GraduationCap className="h-3 w-3" />Edu</span>
                                            </th>
                                            <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-red-600">
                                                <span className="flex items-center justify-center gap-1"><HeartPulse className="h-3 w-3" />Kes</span>
                                            </th>
                                            <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-muted-foreground">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {Array.from(grouped.entries()).map(([kec, rows]) => (
                                            <>
                                                <tr key={`g-${kec}`} className="bg-muted/60">
                                                    <td colSpan={8} className="px-4 py-2">
                                                        <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                                                            <MapPin className="h-3 w-3 text-primary" />Kecamatan {kec}
                                                            <span className="ml-auto font-normal normal-case tracking-normal">{rows.length} kampung</span>
                                                        </span>
                                                    </td>
                                                </tr>
                                                {rows.map(v => (
                                                    <tr key={v.id} className="hover:bg-muted/40 transition-colors">
                                                        <td className="px-4 py-3 font-semibold">{v.nama_upt}</td>
                                                        <td className="px-4 py-3">{v.nama_kampung}</td>
                                                        <td className="px-4 py-3 text-muted-foreground">{v.kecamatan}</td>
                                                        <td className="px-4 py-3 text-center tabular-nums">{v.tahun_penempatan}</td>
                                                        <td className="px-4 py-3 text-center tabular-nums font-medium">{v.jumlah_awal_kk.toLocaleString()}</td>
                                                        <td className="px-4 py-3 text-center"><CountBadge value={v.edu_count} type="edu" /></td>
                                                        <td className="px-4 py-3 text-center"><CountBadge value={v.health_count} type="health" /></td>
                                                        <td className="px-4 py-3">
                                                            <div className="flex items-center justify-center gap-1">
                                                                <Link href={route('village.show', v.id)}>
                                                                    <SecondaryButton className="py-1 px-2 text-xs"><Eye className="h-3 w-3" /></SecondaryButton>
                                                                </Link>
                                                                <Link href={route('village.edit', v.id)}>
                                                                    <SecondaryButton className="py-1 px-2 text-xs"><Edit2 className="h-3 w-3" /></SecondaryButton>
                                                                </Link>
                                                                <button onClick={() => destroy(v.id)}>
                                                                    <DangerButton className="py-1 px-2 text-xs"><Trash2 className="h-3 w-3" /></DangerButton>
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </>
                                        ))}
                                    </tbody>
                                    <tfoot className="border-t-2 border-border bg-muted font-semibold text-sm">
                                        <tr>
                                            <td colSpan={4} className="px-4 py-3">Total</td>
                                            <td className="px-4 py-3 text-center tabular-nums">
                                                {villages.data.reduce((s, v) => s + v.jumlah_awal_kk, 0).toLocaleString()}
                                            </td>
                                            <td className="px-4 py-3 text-center text-blue-700">
                                                {villages.data.reduce((s, v) => s + v.edu_count, 0)}
                                            </td>
                                            <td className="px-4 py-3 text-center text-red-700">
                                                {villages.data.reduce((s, v) => s + v.health_count, 0)}
                                            </td>
                                            <td />
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Pagination */}
                    {(villages.prev_page_url || villages.next_page_url) && (
                        <div className="flex items-center justify-between">
                            {villages.prev_page_url
                                ? <Link href={villages.prev_page_url}><SecondaryButton>← Sebelumnya</SecondaryButton></Link>
                                : <span />}
                            <span className="text-sm text-muted-foreground">Halaman {villages.current_page} / {villages.last_page}</span>
                            {villages.next_page_url
                                ? <Link href={villages.next_page_url}><SecondaryButton>Berikutnya →</SecondaryButton></Link>
                                : <span />}
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
