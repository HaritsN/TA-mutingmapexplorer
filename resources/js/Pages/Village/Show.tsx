import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/Components/Card';
import PrimaryButton from '@/Components/PrimaryButton';
import SecondaryButton from '@/Components/SecondaryButton';
import DangerButton from '@/Components/DangerButton';
import { Edit2, MapPin, Users, GraduationCap, HeartPulse, Calendar, Trash2 } from 'lucide-react';

interface Village {
    id: number; nama_upt: string; nama_kampung: string; kecamatan: string;
    tahun_penempatan: number; jumlah_awal_kk: number; edu_count: number; health_count: number;
}

function StatBox({ icon: Icon, label, value, color }: { icon: any; label: string; value: string | number; color: string }) {
    return (
        <div className={`rounded-xl p-4 ${color}`}>
            <div className="flex items-center gap-2 mb-1">
                <Icon className="h-4 w-4 opacity-70" />
                <p className="text-xs font-medium opacity-70">{label}</p>
            </div>
            <p className="text-2xl font-bold">{value}</p>
        </div>
    );
}

export default function VillageShow({ village }: { village: Village }) {
    function destroy() {
        if (confirm('Hapus data kampung ini? Tindakan tidak dapat dibatalkan.')) {
            router.delete(route('village.destroy', village.id));
        }
    }

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-semibold leading-tight text-gray-800">Detail Kampung</h2>}>
            <Head title={`${village.nama_upt} — ${village.nama_kampung}`} />
            <div className="py-12">
                <div className="mx-auto max-w-3xl sm:px-6 lg:px-8 space-y-6">

                    <Card>
                        <CardHeader>
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                                        <MapPin className="h-6 w-6 text-primary" />
                                    </div>
                                    <div>
                                        <CardTitle className="text-2xl">{village.nama_upt}</CardTitle>
                                        <p className="text-muted-foreground">{village.nama_kampung} &mdash; Kec. {village.kecamatan}</p>
                                    </div>
                                </div>
                                <Link href={route('village.edit', village.id)}>
                                    <PrimaryButton><Edit2 className="h-4 w-4 mr-1" />Edit</PrimaryButton>
                                </Link>
                            </div>
                        </CardHeader>

                        <CardContent className="space-y-6">
                            {/* Stats grid */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                <StatBox icon={Calendar}       label="Tahun Penempatan" value={village.tahun_penempatan}              color="bg-muted" />
                                <StatBox icon={Users}          label="KK Awal"          value={village.jumlah_awal_kk.toLocaleString()} color="bg-amber-50 text-amber-800" />
                                <StatBox icon={GraduationCap}  label="Fasilitas Pendidikan" value={village.edu_count}                 color="bg-blue-50 text-blue-800" />
                                <StatBox icon={HeartPulse}     label="Fasilitas Kesehatan"  value={village.health_count}              color="bg-red-50 text-red-800" />
                            </div>

                            {/* Detail rows */}
                            <div className="rounded-lg border border-border divide-y divide-border text-sm">
                                {[
                                    { label: 'Nama UPT',            value: village.nama_upt },
                                    { label: 'Nama Kampung/Desa',   value: village.nama_kampung },
                                    { label: 'Kecamatan',           value: village.kecamatan },
                                    { label: 'Tahun Penempatan',    value: village.tahun_penempatan },
                                    { label: 'Jumlah Awal KK',      value: village.jumlah_awal_kk.toLocaleString() },
                                ].map(row => (
                                    <div key={row.label} className="flex px-4 py-3 gap-4">
                                        <span className="w-48 text-muted-foreground shrink-0">{row.label}</span>
                                        <span className="font-medium">{row.value}</span>
                                    </div>
                                ))}
                            </div>

                            {/* Actions */}
                            <div className="flex gap-3 pt-2 border-t">
                                <Link href={route('village.edit', village.id)}>
                                    <SecondaryButton><Edit2 className="h-4 w-4 mr-1" />Edit Data</SecondaryButton>
                                </Link>
                                <Link href={route('village.index')}>
                                    <SecondaryButton>Kembali ke Daftar</SecondaryButton>
                                </Link>
                                <button onClick={destroy} className="ml-auto">
                                    <DangerButton><Trash2 className="h-4 w-4 mr-1" />Hapus</DangerButton>
                                </button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
