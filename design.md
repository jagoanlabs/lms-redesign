# DESIGN.md — Digital Agtech Indonesia

Dokumen ini dirangkum dari 5 screenshot https://digitalagtech.ub.ac.id/ (Home, Events, Detail Webinar, Self-Learning Program, Business Incubation).

> **Catatan akurasi**
> - **Warna**: diambil langsung dari piksel screenshot, jadi hex-nya akurat.
> - **Font, radius, spacing, ukuran**: estimasi visual dari screenshot (lebar 1920 px). Cek ulang lewat DevTools bila perlu angka persis.

---

## 1. Karakter Visual

- **Tema**: agritech, segar, kredibel, dan bersifat institusional (inisiatif ACIAR, Kementerian Pertanian, Universitas Brawijaya, Beanstalk).
- **Kesan**: bersih, banyak ruang putih, satu warna dominan hijau zaitun, dengan aksen hijau-limau yang energik.
- **Bentuk**: sudut membulat, tombol dan chip berbentuk pil (fully rounded), kartu radius sedang, bayangan sangat halus.
- **Tipografi**: sans-serif geometris modern, judul tebal dengan tracking rapat.
- **Foto**: dokumentasi kegiatan nyata (workshop, lahan, drone, peserta). Gambar kartu program diberi overlay gradasi gelap-hijau agar teks putih terbaca.

---

## 2. Palet Warna

### 2.1 Warna Inti

| Token | Hex | Peran |
|---|---|---|
| `--color-primary` | `#587B18` | Warna merek utama: hero banner halaman, footer, tombol utama, tab aktif, eyebrow/label, ikon |
| `--color-primary-dark` | `#1A4602` | Judul besar bergaya hijau tua ("Where is Your Startup Today?"), teks di atas lime, rundown/timeline |
| `--color-primary-darker` | `#081501` | Footer halaman Home (hampir hitam kehijauan) |
| `--color-accent-lime` | `#C9D829` | Tombol sekunder "View Event", tombol "Go", kotak ikon sosial di footer |
| `--color-accent-lime-vivid` | `#D4DC0A` | Tombol "View More" di kartu foto dan band statistik |
| `--color-accent-yellow` | `#FFE000` | Aksen kecil pada logo mitra (bukan warna UI) |

### 2.2 Tint Hijau (latar dan state)

| Token | Hex | Peran |
|---|---|---|
| `--color-tint-50` | `#F7FAF7` | Latar section Home (About, Gallery, News), kartu sidebar, panel rundown, input tab |
| `--color-tint-100` | `#F0F7E0` | Pill menu navigasi aktif ("Events") |
| `--color-tint-chip` | `#F4F7EA` | Latar chip kategori ("DISCOVER", "STARTUP ASSESSMENT") |
| `--color-tint-border` | `#DDEADD` | Garis tepi kartu dan panel |
| `--color-tint-border-2` | `#D6DFBD` | Garis tepi chip |
| `--color-disabled` | `#9FB57C` | Tombol nonaktif ("Registration Closed"), titik timeline yang belum aktif |

### 2.3 Netral

| Token | Hex | Peran |
|---|---|---|
| `--color-text` | `#1A1F1A` | Teks utama, judul section, nama pembicara |
| `--color-text-muted` | `#4A5A4A` | Paragraf deskripsi, teks sekunder |
| `--color-surface` | `#FFFFFF` | Latar halaman dan kartu |
| `--color-surface-warm` | `#F1F2EA` | Latar section "Toolkit" di Self-Learning |
| `--color-topbar` | `#F5F7F2` | Strip "Collaborative Initiative by…" di paling atas |
| `--color-beanstalk` | `#E8412C` (≈) | Hanya untuk logo mitra Beanstalk, jangan dipakai di UI |

### 2.4 Warna Ilustrasi (kartu toolkit)

| Token | Hex | Penggunaan |
|---|---|---|
| `--illus-green-light` | `#91D25A` | Cover Chapter 1–3 |
| `--illus-green-dark` | `#2D591C` | Cover Chapter 4 (Scaling & Growth) |
| `--illus-sage` | `#EDEAE3` | Latar poster/cover netral hangat |

### 2.5 Rasio Kontras (WCAG)

| Pasangan | Rasio | Hasil |
|---|---|---|
| Putih di atas `#587B18` | ≈ 4,9 : 1 | Lulus AA (teks normal) |
| `#587B18` di atas putih | ≈ 4,9 : 1 | Lulus AA |
| `#1A4602` di atas `#C9D829` | ≈ 7 : 1 | Lulus AAA |
| `#1A1F1A` di atas putih | ≈ 16 : 1 | Lulus AAA |
| Putih di atas `#9FB57C` | ≈ 2,3 : 1 | Tidak lulus. Boleh hanya untuk state disabled |

Aturan penting: **teks di atas lime selalu hijau tua (`#1A4602`), bukan putih.**

### 2.6 CSS Variables

```css
:root {
  /* Brand */
  --color-primary: #587B18;
  --color-primary-dark: #1A4602;
  --color-primary-darker: #081501;
  --color-accent-lime: #C9D829;
  --color-accent-lime-vivid: #D4DC0A;

  /* Tints */
  --color-tint-50: #F7FAF7;
  --color-tint-100: #F0F7E0;
  --color-tint-chip: #F4F7EA;
  --color-tint-border: #DDEADD;
  --color-disabled: #9FB57C;

  /* Neutral */
  --color-text: #1A1F1A;
  --color-text-muted: #4A5A4A;
  --color-surface: #FFFFFF;
  --color-surface-warm: #F1F2EA;
  --color-topbar: #F5F7F2;

  /* Footer text on primary */
  --color-on-primary: #FFFFFF;
  --color-on-primary-muted: rgba(255, 255, 255, 0.72);
}
```

### 2.7 Tailwind (opsional)

```js
// tailwind.config.js
theme: {
  extend: {
    colors: {
      brand: {
        DEFAULT: '#587B18',
        dark: '#1A4602',
        darker: '#081501',
        50: '#F7FAF7',
        100: '#F0F7E0',
        disabled: '#9FB57C',
      },
      lime: { DEFAULT: '#C9D829', vivid: '#D4DC0A' },
      ink: { DEFAULT: '#1A1F1A', muted: '#4A5A4A' },
    },
  },
}
```

---

## 3. Tipografi

**Keluarga font (dugaan)**: geometris sans-serif seperti *Plus Jakarta Sans* atau *Outfit* untuk judul dan body. Gunakan satu keluarga saja dengan variasi weight.

```css
--font-sans: "Plus Jakarta Sans", "Outfit", system-ui, -apple-system, "Segoe UI", sans-serif;
```

| Peran | Ukuran (desktop) | Weight | Line-height | Catatan |
|---|---|---|---|---|
| Display / hero page title | 56–64 px | 700 | 1.1 | Putih di banner hijau, tracking rapat (−0.02em) |
| Hero Home | 48–56 px | 600 | 1.1 | Teks "Be the Next Agritech Changemaker." |
| H2 section | 36–40 px | 700 | 1.2 | "Discover Events for Your Big Ideas" |
| H2 hijau tua (feature) | 48 px | 800 | 1.1 | "Where is Your Startup Today?", warna `#1A4602` |
| H3 kartu | 24–28 px | 600 | 1.3 | Judul event |
| Body besar | 18 px | 400 | 1.7 | Paragraf pembuka |
| Body | 16 px | 400 | 1.6 | Deskripsi, warna `--color-text-muted` |
| Metadata | 15–16 px | 400 | 1.5 | Tanggal, jam, lokasi (dengan ikon) |
| Eyebrow / label | 12–13 px | 600–700 | 1.2 | UPPERCASE, letter-spacing 0,08–0,12em, warna primary |
| Tombol | 15–16 px | 600 | 1 | |
| Footer link | 15 px | 400 | 1.8 | Putih dengan opasitas ±72% |
| Angka statistik | 48–56 px | 600 | 1 | Putih di band hijau-limau ("320+") |

---

## 4. Layout dan Spacing

- **Container**: lebar maks ±1360 px dan terpusat. Pada layar 1920 px margin kiri-kanan ±250 px. Banner hijau punya inset ±58 px dari tepi layar dan terlihat seperti panel penuh.
- **Grid**: 12 kolom.
  - Daftar event dan kartu pembicara: 2–4 kolom.
  - Detail event: konten utama ±2/3 dan sidebar ±1/3 (sticky).
  - Kartu toolkit: 3 kolom.
- **Skala spacing (basis 4 px)**: `4, 8, 12, 16, 24, 32, 48, 64, 96`.
- **Jarak antar-section**: 80–120 px vertikal.
- **Padding kartu**: 24–32 px.
- **Gap grid kartu**: 24–32 px.
- **Banner halaman dalam**: tinggi ±220–260 px, breadcrumb di atas, judul besar di bawahnya, rata kiri.

### Breakpoint yang disarankan

| Nama | Lebar |
|---|---|
| sm | 640 px |
| md | 768 px |
| lg | 1024 px |
| xl | 1280 px |
| 2xl | 1536 px |

---

## 5. Bentuk, Radius, dan Bayangan

| Token | Nilai | Dipakai pada |
|---|---|---|
| `--radius-pill` | `9999px` | Tombol, tab, chip, nav aktif, input newsletter |
| `--radius-lg` | `20–24px` | Kartu event, kartu foto program, kartu assessment |
| `--radius-md` | `12–16px` | Kartu pembicara, panel rundown, tombol "Detail Event" |
| `--radius-sm` | `8px` | Ikon sosial dalam kotak (footer), kotak statistik kecil |
| `--shadow-card` | `0 4px 20px rgba(26,70,2,0.06)` | Kartu event (sangat halus) |
| `--shadow-float` | `0 12px 40px rgba(26,70,2,0.10)` | Kartu "Assessment Preview" |
| `--border-card` | `1px solid #DDEADD` | Hampir semua kartu |

---

## 6. Komponen

### 6.1 Top Bar (Collaborative Initiative)
- Latar `#F5F7F2`, tinggi ±40–60 px, konten terpusat.
- Teks "Collaborative Initiative by" kecil berwarna abu, lalu empat logo mitra berderet: ACIAR, Kementerian Pertanian, Universitas Brawijaya, Beanstalk.

### 6.2 Navbar
- Latar putih, tinggi ±88 px, logo teks "Digital Agtech Indonesia" 3 baris di kiri.
- Menu: Home, About, Events, Gallery, News, Program, Learning. Teks 16 px, `--color-text`.
- **Menu aktif**: pill `#F0F7E0` dengan teks hijau primary dan weight lebih tebal.
- Kanan: tombol bahasa **ID** (outline pill kecil), **Login** (outline pill, border hijau, teks hijau), **Register** (pill solid `#587B18`, teks putih).

### 6.3 Page Banner
- Latar solid `#587B18`, teks putih.
- Breadcrumb: "Home > Events", item terakhir tebal dan item sebelumnya putih agak transparan.
- Judul 56–64 px tebal.

### 6.4 Tombol

| Varian | Latar | Teks | Border | Radius | Contoh |
|---|---|---|---|---|---|
| Primary | `#587B18` | Putih | — | pill (atau 12 px untuk "Detail Event") | Register, Detail Event →, Take the Assessment → |
| Secondary (lime) | `#C9D829` / `#D4DC0A` | `#1A4602` | — | pill | View Event →, View More →, Go |
| Outline | Transparan/putih | `#587B18` | 1.5px `#587B18` | pill | Login, Download PDF →, View All Speakers → |
| Disabled | `#9FB57C` | Putih | — | 12 px | Registration Closed |

- Tinggi: 44–52 px, padding horizontal 24–32 px.
- Tombol aksi memakai panah (→) di akhir label.
- Hover (saran): primary menjadi `#4A6A12`, lime menjadi `#B8C720`, outline terisi `#F0F7E0`.

### 6.5 Tab / Segmented Control
- Wadah pill dengan latar `#F7FAF7` dan border tipis. Item aktif: pill `#587B18` dengan teks putih. Item tidak aktif: teks `--color-text-muted`.
- Dipakai pada Upcoming/Past Events, All/Discover/Build/Scale, All/Webinar/Workshop, serta Self-Learning/Business Incubation.

### 6.6 Chip / Eyebrow
- **Eyebrow section**: teks kecil uppercase hijau primary dengan letter-spacing lebar (contoh: `PROGRAM`, `TOOLKIT`, `CURRENT EVENT`, `OUR SPEAKERS`).
- **Chip kategori**: pill kecil dengan latar `#F4F7EA`, border `#D6DFBD`, teks uppercase hijau tua (`DISCOVER`, `BUILD`, `SCALE`), dan titik hijau kecil untuk status ("STARTUP ASSESSMENT").

### 6.7 Kartu Event
- Latar putih, border 1px `#DDEADD`, radius ±20 px, shadow halus.
- Poster di atas (rasio ±4:3, rounded atas).
- Isi: label kategori uppercase hijau (WORKSHOP/WEBINAR), judul 24–28 px, tiga baris metadata beriringan ikon garis (kalender, jam, lokasi), lalu tombol primary lebar penuh "Detail Event →".

### 6.8 Kartu Pembicara
- Foto potret berlatar putih, nama tebal 16–18 px, jabatan kecil abu, ikon LinkedIn/Instagram dalam kotak kecil bergaris.
- Radius ±16 px, border `#DDEADD`.

### 6.9 Kartu Toolkit (Self-Learning)
- Cover berwarna (hijau muda/tua) dengan judul chapter dan ilustrasi, tombol play putih bulat di tengah.
- Isi: chip kategori, judul 18 px tebal, deskripsi 14 px, tiga baris meta ikon (Tools, Activities, Hours), lalu tombol outline lebar penuh "Download PDF →".

### 6.10 Kartu Program Foto (Business Incubation)
- Foto penuh dengan overlay gradasi hijau gelap di bawah, judul putih 28 px tebal, lalu tombol lime lebar penuh "View More →". Radius ±20 px.

### 6.11 Band Statistik
- Latar foto lahan dengan overlay gradasi hijau-limau (`#D4DC0A` → `#587B18` transparan).
- Empat kolom dipisah garis vertikal tipis, masing-masing berisi ikon, angka besar putih ("320+"), dan label.
- Di Home, statistik berupa kotak 2×2 bergantian: kotak hijau primary berteks putih dan kotak putih berteks gelap.

### 6.12 Timeline / Rundown
- Panel `#F7FAF7`, radius ±16 px. Garis vertikal tipis dengan titik hijau bundar di sisi kiri.
- Kolom waktu di kiri (teks `#4A5A4A`), kolom agenda di kanan. Titik terakhir/pertama dapat lebih pudar (`#9FB57C`).

### 6.13 Sidebar Info Event
- Kartu `#F7FAF7` dengan border `#DDEADD`, radius ±20 px. Label jenis event uppercase, tiga baris metadata bergaris-ikon, dan tombol di bawah (aktif = primary, tutup = disabled).

### 6.14 Assessment Preview (Radar)
- Kartu putih besar dengan shadow, berisi radar chart. Area terisi hijau transparan `rgba(88,123,24,0.4)` dengan garis `#587B18`, grid putus-putus tipis hijau. Badge "Live Result" berupa pill hijau muda.

### 6.15 Footer
- Latar `#587B18` (halaman dalam) atau `#081501` (Home), teks putih.
- 4 kolom: brand + deskripsi + ikon sosial (kotak lime `#C9D829` dengan ikon hijau tua), Events, About, dan Stay Updated.
- Stay Updated berisi input putih pill dan tombol "Go" lime. Di bawahnya blok Contact.
- Baris bawah dipisah garis tipis, berisi hak cipta di kiri serta tautan Terms · Privacy · Cookies di kanan.
- Judul kolom uppercase tebal. Tautan putih dengan opasitas ±72%.

---

## 7. Ikonografi

- Gaya **outline/stroke tipis** (±1.5 px), sudut membulat, seperti Lucide atau Feather.
- Ikon yang muncul: kalender, jam, pin lokasi, panah kanan, orang/grup, pensil, gedung, jangkar, LinkedIn, Instagram, X, YouTube, play.
- Warna ikon: hijau primary di konten, putih di atas hijau, hijau tua di atas lime.

---

## 8. Citra dan Ilustrasi

- Foto asli kegiatan (hangat, natural), crop 4:3 atau 16:9, sudut membulat.
- Foto lahan hijau/drone untuk latar band statistik dan hero.
- Hero Home: foto peserta dengan overlay putih transparan dari kiri sehingga teks hitam terbaca.
- Poster event memuat deretan logo mitra di bagian atas.
- Ilustrasi flat bertema pertanian (tunas, kurva pertumbuhan, rumah) pada cover chapter.

---

## 9. Pola Halaman

| Halaman | Struktur |
|---|---|
| **Home** | Hero slider → Current Event + jadwal → Pembicara → About + statistik → Upcoming Events → Gallery → Partners → News → Footer |
| **Events** | Banner → toggle Upcoming/Past → grid kartu 2 kolom → Footer |
| **Detail Event** | Banner → (poster + deskripsi + Rundown + Speakers) di kiri, sidebar info di kanan → Footer |
| **Self-Learning** | Banner → tab program → intro + 3 foto → Assessment → Toolkit (filter + grid 3 kolom) → Footer |
| **Business Incubation** | Banner → tab program → intro → 2 kartu foto → band statistik → detail per program dengan galeri 3 foto |

Ritme latar: **putih → `#F7FAF7` (atau `#F1F2EA`) → putih**, dengan banner hijau di atas dan footer hijau di bawah.

---

## 10. Aksesibilitas dan Catatan Implementasi

- Pastikan teks kecil (≤14 px) di atas `#587B18` tetap putih penuh (jangan lebih pudar dari 72% pada ukuran kecil).
- Tombol disabled `#9FB57C` dengan teks putih tidak memenuhi kontras. Tambahkan `aria-disabled` dan pertimbangkan teks lebih gelap (`#1A4602` ±70%).
- Fokus keyboard: beri outline 2 px `#C9D829` dengan offset 2 px pada elemen interaktif.
- Gunakan **lime hanya untuk aksi sekunder dan aksen**, maksimal satu elemen lime menonjol per area pandang.
- Jangan campur hijau primary dengan biru atau oranye kecuali pada logo mitra.

### Yang masih perlu dikonfirmasi lewat DevTools
- Nama font persis dan skala ukurannya
- Nilai radius dan bayangan eksak
- Warna hover/active dan transisi
- Lebar container dan breakpoint yang dipakai