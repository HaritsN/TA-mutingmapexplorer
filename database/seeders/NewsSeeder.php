<?php

namespace Database\Seeders;

use App\Models\News;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class NewsSeeder extends Seeder
{
    public function run(): void
    {
        News::truncate();

        $admin = User::where('email', 'admin@example.com')->first();

        $articles = [
            [
                'title'        => 'Puskesmas Ulilin Tingkatkan Layanan Kesehatan Ibu dan Anak',
                'category'     => 'Kesehatan',
                'is_published' => true,
                'published_at' => '2026-04-10 08:00:00',
                'content'      => <<<EOT
Puskesmas Ulilin yang berlokasi di Kampung Kumaaf, Distrik Ulilin, Kabupaten Merauke, kembali memperkuat layanan kesehatan bagi masyarakat kawasan transmigrasi. Sejak awal tahun 2026, puskesmas ini resmi membuka poli KIA (Kesehatan Ibu dan Anak) setiap hari Senin hingga Sabtu.

Kepala Puskesmas Ulilin, dr. Sari Wulandari, menjelaskan bahwa peningkatan ini merupakan respons terhadap tingginya kebutuhan layanan antenatal di wilayah Bupul dan Muting. "Kami melayani lebih dari 24 kampung eks-transmigrasi. Dengan tenaga bidan tambahan, target kunjungan ibu hamil minimal empat kali dapat kami kejar," ujarnya.

Program imunisasi dasar lengkap juga diperluas ke posyandu-posyandu di Kampung Bel Beland, Kandrakai, dan Kirely yang sebelumnya sulit dijangkau karena kondisi jalan. Puskesmas bekerja sama dengan tenaga kesehatan Pustu di masing-masing kampung untuk memastikan vaksin tetap dalam rantai dingin yang baik.

Masyarakat disambut antusias dengan jadwal baru ini. Seorang warga Kampung Nggayu, Yohana Tabuni, mengaku senang karena tidak perlu lagi menempuh jarak jauh ke Merauke Kota untuk memeriksakan kandungannya.
EOT,
            ],
            [
                'title'        => 'SD Negeri di Kawasan Bupul Terima Bantuan Buku dan Alat Tulis',
                'category'     => 'Pendidikan',
                'is_published' => true,
                'published_at' => '2026-04-18 09:30:00',
                'content'      => <<<EOT
Sebanyak 12 Sekolah Dasar Negeri yang tersebar di kawasan transmigrasi Bupul, Distrik Elikobel, menerima bantuan buku pelajaran dan alat tulis dari Dinas Pendidikan Kabupaten Merauke. Bantuan diserahkan secara simbolis di halaman SD Negeri Sipias, Bupul I, pada Jumat, 18 April 2026.

Kepala Dinas Pendidikan, Bapak Hendrikus Korain, menyatakan bahwa distribusi buku ini merupakan bagian dari program pemerataan pendidikan di daerah 3T (Terdepan, Terluar, Tertinggal). "Kami berkomitmen agar anak-anak di kawasan transmigrasi mendapat akses buku yang sama dengan siswa di perkotaan," tegasnya.

Setiap sekolah menerima rata-rata 150 eksemplar buku untuk kelas I–VI, mencakup mata pelajaran Bahasa Indonesia, Matematika, IPA, IPS, dan Pendidikan Pancasila. Selain buku, tiap siswa mendapat satu paket alat tulis berisi pena, pensil, penggaris, dan buku tulis.

Kepala Sekolah SD Negeri Metaat Makmur, Bupul II, Ibu Margaretha Daud, berharap bantuan ini dapat meningkatkan motivasi belajar siswa yang selama ini harus bergantian menggunakan buku. Saat ini, SD tersebut memiliki 78 siswa dengan enam rombongan belajar.
EOT,
            ],
            [
                'title'        => 'Posyandu Aktif Turunkan Angka Stunting di Distrik Muting',
                'category'     => 'Kesehatan',
                'is_published' => true,
                'published_at' => '2026-04-25 10:00:00',
                'content'      => <<<EOT
Gerakan revitalisasi posyandu yang digalakkan sejak pertengahan 2025 mulai menampakkan hasil nyata di Distrik Muting. Data terbaru Dinas Kesehatan Merauke mencatat penurunan prevalensi stunting sebesar 3,2 persen di enam kampung eks-transmigrasi Muting VI hingga Muting XI dibandingkan periode yang sama tahun lalu.

Program ini mengandalkan kader posyandu lokal yang dilatih selama dua hari oleh tim Puskesmas Muting. Mereka bertanggung jawab menimbang balita setiap bulan, mencatat perkembangan berat badan, dan memberikan edukasi gizi kepada ibu-ibu. Posyandu Kampung Muting VIII bahkan mencatat rekor kehadiran tertinggi dengan 94 persen balita terdaftar hadir pada bulan Maret.

Bidan desa setempat, Nurul Hasanah, mengatakan kunci keberhasilan terletak pada kepercayaan masyarakat kepada kader lokal. "Mereka bukan orang luar, mereka tetangga sendiri. Jadi ibu-ibu lebih terbuka untuk sharing masalah gizi anak," katanya.

Ke depan, program ini akan diperluas ke distrik Ulilin dan Elikobel dengan target seluruh 24 kampung eks-transmigrasi memiliki posyandu aktif yang rutin beroperasi minimal dua kali sebulan.
EOT,
            ],
            [
                'title'        => 'Pasar Muting Hidupkan Ekonomi Warga Kawasan Transmigrasi',
                'category'     => 'Ekonomi',
                'is_published' => true,
                'published_at' => '2026-05-02 07:00:00',
                'content'      => <<<EOT
Pasar Muting yang terletak di kawasan Bupul XII menjadi urat nadi perekonomian warga kawasan transmigrasi Muting. Setiap hari Rabu dan Sabtu, pasar ini ramai dipenuhi pedagang dan pembeli dari berbagai penjuru distrik—mulai dari Ulilin, Elikobel, hingga Muting.

Komoditas utama yang diperdagangkan meliputi hasil kebun seperti pisang, singkong, dan sayuran lokal, serta ikan segar dari Sungai Muting. Beberapa pedagang juga menjual kebutuhan pokok seperti beras, minyak goreng, dan bumbu masak yang didatangkan dari Merauke Kota.

Agus Santoso, pedagang sayur asal Kampung Rawahayu yang sudah berjualan sejak pasar ini dibuka, mengaku omzetnya meningkat signifikan dalam dua tahun terakhir. "Dulu pembeli sedikit karena jalan rusak. Sekarang setelah jalan diperbaiki, orang dari Bupul VIII juga ikut ke sini," ujarnya.

Pemerintah Kabupaten Merauke berencana merenovasi kios-kios pasar dan menambah fasilitas toilet umum serta tempat parkir pada anggaran 2026. Renovasi ini diharapkan selesai sebelum akhir tahun dan akan meningkatkan kapasitas pedagang dari sekitar 45 menjadi 70 lapak.
EOT,
            ],
            [
                'title'        => 'SMKN 1 Elikobel Buka Program Keahlian Agribisnis Tanaman Pangan',
                'category'     => 'Pendidikan',
                'is_published' => true,
                'published_at' => '2026-05-12 08:30:00',
                'content'      => <<<EOT
SMKN 1 Elikobel resmi membuka program keahlian baru Agribisnis Tanaman Pangan dan Hortikultura (ATPH) pada tahun ajaran 2026/2027. Program ini dirancang untuk menyiapkan lulusan yang siap bekerja di sektor pertanian, yang menjadi tulang punggung ekonomi kawasan transmigrasi Bupul.

Kepala sekolah, Bapak Dominikus Gebze, menjelaskan bahwa program ini lahir dari kebutuhan nyata masyarakat. "Mayoritas orang tua siswa kami adalah petani. Kami ingin lulusan bisa langsung berkontribusi di kebun keluarga dengan ilmu modern, bukan sekadar coba-coba," paparnya.

Kurikulum ATPH mencakup teknik budidaya padi, jagung, dan sayuran, pengelolaan pupuk organik, serta dasar-dasar kewirausahaan pertanian. Sekolah sudah menyiapkan lahan praktik seluas dua hektar di belakang kompleks sekolah yang akan dijadikan kebun percontohan.

Pendaftaran siswa baru untuk program ATPH dibuka mulai 1 Juni 2026. Calon siswa dari seluruh kampung eks-transmigrasi di Elikobel, Ulilin, dan Muting dipersilakan mendaftar. Tersedia beasiswa penuh bagi lima siswa berprestasi dari keluarga kurang mampu.
EOT,
            ],
            [
                'title'        => 'Perbaikan Jalan Penghubung Bupul VI–Bupul XII Selesai Lebih Cepat',
                'category'     => 'Infrastruktur',
                'is_published' => true,
                'published_at' => '2026-05-20 09:00:00',
                'content'      => <<<EOT
Proyek perbaikan jalan penghubung antara Kampung Bel Beland (Bupul VI) dan Baidup (Bupul XII) di Distrik Ulilin dinyatakan selesai pada 19 Mei 2026, lebih cepat dua minggu dari jadwal awal. Jalan sepanjang 14,5 kilometer ini kini diaspal hotmix dan dilengkapi dengan drainase di kedua sisi.

Kepala Dinas PUPR Merauke, Ir. Bonifasius Ndiken, menyatakan rampungnya proyek ini merupakan pencapaian penting karena menghubungkan sembilan kampung di Ulilin bagian barat dengan pusat distrik. "Sebelumnya musim hujan selalu memutus akses. Kini kendaraan roda dua dan roda empat bisa melintas sepanjang tahun," katanya.

Warga Kampung Kandrakai yang selama ini harus berputar jauh merasakan manfaat langsung. Perjalanan dari Kandrakai ke Pasar Muting yang sebelumnya memakan waktu dua jam kini dapat ditempuh dalam 45 menit.

Proyek ini menggunakan dana DAK (Dana Alokasi Khusus) Infrastruktur sebesar Rp 8,7 miliar dan melibatkan tenaga kerja lokal dari kampung-kampung sekitar sebagai bentuk pemberdayaan masyarakat setempat.
EOT,
            ],
            [
                'title'        => 'Profil Lengkap 24 Kampung Eks-Transmigrasi Kawasan Muting',
                'category'     => 'Profil Wilayah',
                'is_published' => false,
                'published_at' => null,
                'content'      => <<<EOT
[DRAFT — Belum diterbitkan]

Kawasan transmigrasi Muting di Kabupaten Merauke, Provinsi Papua Selatan, terdiri dari 24 kampung yang tersebar di tiga distrik: Ulilin (9 kampung), Elikobel (9 kampung), dan Muting (6 kampung). Kawasan ini merupakan salah satu kawasan transmigrasi terbesar di Papua yang mulai dibuka secara bertahap sejak tahun 1989.

Distrik Ulilin menaungi kampung-kampung Bupul VI, Bupul XI, Bupul XII, Bupul XIII, Muting I, Muting II, Muting III, Muting IV, dan Muting V. Distrik Elikobel memiliki Bupul I hingga Bupul V serta Bupul VII hingga Bupul X. Sedangkan Distrik Muting terdiri dari Muting VI hingga Muting XI.

Setiap kampung dipimpin oleh kepala kampung dan memiliki kantor kampung sendiri. Fasilitas dasar seperti Sekolah Dasar dan Pustu (Puskesmas Pembantu) tersedia hampir di setiap kampung, sementara fasilitas sekunder seperti SMP, SMA, dan Puskesmas induk melayani wilayah yang lebih luas.

[Perlu dilengkapi: data demografi terbaru, foto-foto kampung, dan wawancara kepala kampung]
EOT,
            ],
            [
                'title'        => 'Rencana Pengembangan Jaringan Air Bersih di Distrik Elikobel 2026',
                'category'     => 'Infrastruktur',
                'is_published' => false,
                'published_at' => null,
                'content'      => <<<EOT
[DRAFT — Menunggu konfirmasi anggaran]

Dinas Perumahan dan Kawasan Permukiman Kabupaten Merauke sedang menyusun rencana pengembangan jaringan air bersih untuk sembilan kampung di Distrik Elikobel. Program ini merupakan kelanjutan dari program SPAM (Sistem Penyediaan Air Minum) yang telah berhasil di Distrik Ulilin pada 2024.

Berdasarkan survei awal, empat kampung prioritas adalah Bupul III, Bupul VII, Bupul IX, dan Bupul X yang saat ini masih mengandalkan air sumur dan sungai sebagai sumber air utama. Rencana teknis mencakup pembangunan sumur bor dalam, menara air, dan jaringan pipa distribusi ke tiap rumah tangga.

Estimasi anggaran yang dibutuhkan berkisar antara Rp 12–15 miliar, sebagian akan diusulkan melalui dana APBN dan sebagian melalui kemitraan dengan BUMN terkait. Konsultasi publik dengan warga kampung dijadwalkan pada Juli 2026.

[Perlu: foto kondisi eksisting sumber air, peta rencana jaringan pipa]
EOT,
            ],
        ];

        foreach ($articles as $data) {
            News::create([
                'title'        => $data['title'],
                'slug'         => Str::slug($data['title']),
                'content'      => $data['content'],
                'category'     => $data['category'],
                'image_url'    => null,
                'views'        => rand(0, 120),
                'is_published' => $data['is_published'],
                'published_at' => $data['published_at'],
                'user_id'      => $admin->id,
            ]);
        }

        $this->command->info('Seeded news: ' . count($articles) . ' articles (' .
            collect($articles)->where('is_published', true)->count() . ' published, ' .
            collect($articles)->where('is_published', false)->count() . ' draft).');
    }
}
