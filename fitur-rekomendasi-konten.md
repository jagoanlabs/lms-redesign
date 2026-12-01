# 📚 Dokumentasi API - Fitur Rekomendasi Kursus

> Dokumentasi lengkap endpoint rekomendasi kursus berbasis **Content-Based Filtering (CBF)** untuk integrasi frontend pada LMS Jagoan Academy.

---

## Daftar Isi

- [Ringkasan Fitur](#ringkasan-fitur)
- [Endpoint API](#endpoint-api)
- [Request](#request)
- [Response](#response)
- [Contoh Response Lengkap](#contoh-response-lengkap)
- [Skenario Khusus](#skenario-khusus)
- [Panduan Integrasi Frontend](#panduan-integrasi-frontend)
- [Alur Algoritma CBF](#alur-algoritma-cbf)

---

## Ringkasan Fitur

Fitur rekomendasi kursus memberikan saran pembelajaran yang personal bagi peserta (participant) berdasarkan riwayat kursus yang pernah diikuti. Sistem menggunakan algoritma **Content-Based Filtering (CBF)** dengan weighted attribute matching.

### Syarat & Ketentuan

| Syarat | Keterangan |
|---|---|
| **Role** | Hanya bisa diakses oleh user dengan role `participant` |
| **Autentikasi** | Wajib login (JWT Token) |
| **Minimal Riwayat** | Peserta harus sudah mengikuti **minimal 1 kursus** (enrollment berstatus `approved`) |
| **Filter Otomatis** | Kursus yang sedang/sudah diikuti **tidak** akan direkomendasikan ulang |
| **Status Kursus** | Hanya kursus yang berstatus `is_published = true` yang menjadi kandidat |

---

## Endpoint API

```
GET /api/courses/recommendations
```

### Detail Endpoint

| Properti | Nilai |
|---|---|
| **Method** | `GET` |
| **URL** | `/api/courses/recommendations` |
| **Auth Required** | ✅ Ya (JWT Token) |
| **Role Required** | `participant` |
| **Middleware** | `jwtAuth`, `role:participant` |

---

## Request

### Headers (Wajib)

| Header | Nilai | Keterangan |
|---|---|---|
| `Authorization` | `Bearer {token}` | JWT token yang didapat setelah login |
| `Accept` | `application/json` | Format response yang diinginkan |

### Query Parameters (Opsional)

| Parameter | Tipe | Default | Keterangan |
|---|---|---|---|
| `limit` | `integer` | `5` | Jumlah Top-N rekomendasi yang ingin ditampilkan |

### Contoh Request

```http
GET /api/courses/recommendations?limit=5
Authorization: Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...
Accept: application/json
```

#### Contoh dengan Axios (Frontend)

```javascript
import axios from 'axios';

const getRecommendations = async (limit = 5) => {
  try {
    const response = await axios.get('/api/courses/recommendations', {
      params: { limit },
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching recommendations:', error);
    throw error;
  }
};
```

---

## Response

### Response Sukses (200 OK)

#### Struktur Utama

```json
{
  "message": "Rekomendasi kursus berhasil ditampilkan",
  "data": [ ... ]
}
```

#### Detail Field `data[]` (Array of Course Recommendation)

Setiap item dalam array `data` berisi field berikut:

| Field | Tipe | Nullable | Keterangan |
|---|---|---|---|
| `id` | `string` (UUID) | ❌ | ID unik kursus |
| `title` | `string` | ✅ | Judul kursus |
| `description` | `string` | ✅ | Deskripsi kursus |
| `created_by` | `string` | ✅ | Nama mentor/pembuat kursus |
| `price` | `number \| "Free"` | ✅ | Harga kursus (tampil `"Free"` jika gratis / `0`) |
| `original_price` | `number` | ✅ | Harga asli sebelum diskon |
| `discount` | `number` | ✅ | Persentase diskon |
| `level` | `string` | ✅ | Tingkat kesulitan (`beginner`, `intermediate`, `advanced`, `all`) |
| `language` | `string` | ✅ | Bahasa kursus (nama, bukan ID) |
| `thumbnail` | `string` | ✅ | Path/URL gambar thumbnail kursus |
| `category_id` | `string` (UUID) | ✅ | ID kategori kursus |
| `category` | `string` | ✅ | Nama kategori kursus |
| `sub_category_id` | `string` (UUID) | ✅ | ID sub-kategori kursus |
| `sub_category` | `string` | ✅ | Nama sub-kategori kursus |
| `is_published` | `boolean` | ✅ | Status publikasi (selalu `true` untuk rekomendasi) |
| `total_enrollments` | `integer` | ✅ | Total peserta yang terdaftar |
| `rating` | `float` | ✅ | Rata-rata rating (skala 1-5, 1 desimal) |
| `total_reviews` | `integer` | ✅ | Jumlah review |
| `duration` | `string` | ✅ | Durasi kursus |
| `requirements` | `array` | ✅ | Daftar prasyarat kursus |
| `course_objectives` | `array` | ✅ | Daftar tujuan pembelajaran |
| `similarity_score` | `float` | ✅ | **Skor kemiripan CBF** (range `0.0` - `1.0`) |
| `matched_attributes` | `object` | ✅ | **Detail atribut yang cocok** |

#### Detail Field `matched_attributes`

| Field | Tipe | Keterangan |
|---|---|---|
| `category` | `boolean` | `true` jika kategori cocok dengan preferensi user |
| `sub_category` | `boolean` | `true` jika sub-kategori cocok dengan preferensi user |
| `level` | `boolean` | `true` jika level cocok (atau kursus ber-level `all`) |
| `language` | `boolean` | `true` jika bahasa cocok dengan preferensi user |

---

## Contoh Response Lengkap

### ✅ Sukses — Peserta Memiliki Riwayat Kursus

```json
{
  "message": "Rekomendasi kursus berhasil ditampilkan",
  "data": [
    {
      "id": "9f3a1b2c-4d5e-6f7a-8b9c-0d1e2f3a4b5c",
      "title": "Laravel Advanced: API Development",
      "description": "Pelajari cara membuat RESTful API profesional dengan Laravel",
      "created_by": "John Doe",
      "price": 150000,
      "original_price": 200000,
      "discount": 25,
      "level": "advanced",
      "language": "Bahasa Indonesia",
      "thumbnail": "courses/thumbnails/laravel-api.jpg",
      "category_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "category": "Web Development",
      "sub_category_id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
      "sub_category": "Backend Development",
      "is_published": true,
      "total_enrollments": 45,
      "rating": 4.5,
      "total_reviews": 12,
      "duration": "12 jam",
      "requirements": ["Dasar PHP", "Dasar Laravel"],
      "course_objectives": ["Membangun REST API", "Implementasi Authentication"],
      "similarity_score": 0.9,
      "matched_attributes": {
        "category": true,
        "sub_category": true,
        "level": true,
        "language": false
      }
    },
    {
      "id": "1a2b3c4d-5e6f-7a8b-9c0d-1e2f3a4b5c6d",
      "title": "React.js untuk Pemula",
      "description": "Belajar React.js dari nol hingga mahir",
      "created_by": "Jane Smith",
      "price": "Free",
      "original_price": 0,
      "discount": null,
      "level": "beginner",
      "language": "Bahasa Indonesia",
      "thumbnail": "courses/thumbnails/react-pemula.jpg",
      "category_id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "category": "Web Development",
      "sub_category_id": "c3d4e5f6-a7b8-9012-cdef-123456789012",
      "sub_category": "Frontend Development",
      "is_published": true,
      "total_enrollments": 120,
      "rating": 4.8,
      "total_reviews": 35,
      "duration": "8 jam",
      "requirements": ["Dasar HTML", "Dasar JavaScript"],
      "course_objectives": ["Memahami Component", "State Management"],
      "similarity_score": 0.5,
      "matched_attributes": {
        "category": true,
        "sub_category": false,
        "level": false,
        "language": true
      }
    }
  ]
}
```

### ✅ Sukses — Peserta Belum Punya Riwayat Kursus (Array Kosong)

```json
{
  "message": "Rekomendasi kursus berhasil ditampilkan",
  "data": []
}
```

### ❌ Error — Data Peserta Tidak Ditemukan (404)

```json
{
  "message": "Data peserta tidak ditemukan"
}
```

### ❌ Error — Tidak Terautentikasi (401)

```json
{
  "message": "Unauthenticated."
}
```

### ❌ Error — Role Bukan Participant (403)

```json
{
  "message": "Unauthorized."
}
```

---

## Skenario Khusus

### 1. Peserta Belum Pernah Mengikuti Kursus

- API tetap merespon **200 OK** dengan `data: []` (array kosong)
- Frontend sebaiknya menampilkan state kosong / pesan ajakan untuk mengikuti kursus pertama

### 2. Semua Kursus Sudah Diikuti

- API tetap merespon **200 OK** dengan `data: []`
- Tidak ada kandidat yang tersisa untuk direkomendasikan

### 3. Kursus Dengan Level `all`

- Kursus ber-level `all` dianggap **cocok** dengan preferensi level apapun milik user
- Ini meningkatkan peluang kursus tersebut mendapat skor lebih tinggi

### 4. Skor Sama (Tie-Breaking)

- Jika dua atau lebih kursus memiliki `similarity_score` yang sama, kursus yang **dipublikasikan lebih awal** (`created_at` ascending) akan diprioritaskan

### 5. Peserta Mengikuti Lebih dari 1 Kursus (Atribut Dominan)

- Jika peserta memiliki riwayat lebih dari 1 kursus, sistem menghitung frekuensi kemunculan setiap nilai atribut (**Kategori**, **Subkategori**, **Level**, **Bahasa**).
- Nilai atribut yang paling sering muncul (**paling dominan**) secara otomatis ditetapkan sebagai profil preferensi pengguna.

---

## Panduan Integrasi Frontend

### Yang Dibutuhkan Frontend

| Kebutuhan | Keterangan |
|---|---|
| **JWT Token** | Token autentikasi dari proses login |
| **Axios / Fetch** | HTTP client untuk memanggil API |
| **State Management** | Untuk menyimpan data rekomendasi (useState, Redux, dll.) |
| **Error Handling** | Penanganan error 401, 403, 404 |
| **Loading State** | Indikator loading saat menunggu response |
| **Empty State** | UI khusus ketika `data` kosong (array kosong) |

### Yang Didapatkan Frontend

| Data | Kegunaan di UI |
|---|---|
| `id` | Navigasi ke halaman detail kursus |
| `title` | Judul yang ditampilkan pada kartu kursus |
| `description` | Deskripsi singkat pada kartu kursus |
| `created_by` | Menampilkan nama mentor |
| `price` / `original_price` / `discount` | Menampilkan harga, coret harga asli, dan badge diskon |
| `level` | Badge level kesulitan (Beginner / Intermediate / Advanced / All) |
| `language` | Info bahasa kursus |
| `thumbnail` | Gambar kartu kursus |
| `category` / `sub_category` | Label kategori & filter tambahan |
| `total_enrollments` | Social proof (jumlah peserta) |
| `rating` / `total_reviews` | Rating bintang & jumlah review |
| `duration` | Estimasi waktu belajar |
| `requirements` | Prasyarat yang diperlukan (opsional ditampilkan) |
| `course_objectives` | Tujuan pembelajaran (opsional ditampilkan) |
| `similarity_score` | **Skor kecocokan** — bisa ditampilkan sebagai persentase (misal: `0.9` → `90% Match`) |
| `matched_attributes` | **Detail kecocokan** — bisa digunakan untuk menampilkan tag/badge alasan rekomendasi |

### Contoh Penggunaan `matched_attributes` di UI

`matched_attributes` bisa dimanfaatkan untuk menampilkan **alasan** mengapa kursus direkomendasikan:

```jsx
// Contoh komponen React
const MatchBadges = ({ matchedAttributes }) => {
  const labels = {
    category: '📂 Kategori Serupa',
    sub_category: '🏷️ Sub-Kategori Serupa',
    level: '📊 Level Sesuai',
    language: '🌐 Bahasa Sama',
  };

  return (
    <div className="match-badges">
      {Object.entries(matchedAttributes).map(([key, isMatch]) =>
        isMatch ? (
          <span key={key} className="badge badge-match">
            {labels[key]}
          </span>
        ) : null
      )}
    </div>
  );
};
```

### Contoh Penggunaan `similarity_score` di UI

```jsx
const SimilarityBadge = ({ score }) => {
  const percentage = Math.round(score * 100);
  
  let color = 'gray';
  if (percentage >= 80) color = 'green';
  else if (percentage >= 50) color = 'yellow';
  else if (percentage >= 30) color = 'orange';

  return (
    <span className={`similarity-badge ${color}`}>
      {percentage}% Cocok
    </span>
  );
};
```

### Posisi di Halaman

Rekomendasi ditampilkan sebagai **kartu kursus (card)** pada halaman **eksplorasi kursus**, tepat di bawah bilah pencarian manual.

### Kapan Memanggil API

| Situasi | Aksi |
|---|---|
| Pertama kali buka halaman eksplorasi | Panggil API rekomendasi |
| User login sebagai participant | Panggil API rekomendasi |
| User baru enroll kursus | Refresh rekomendasi (preferensi bisa berubah) |
| User bukan participant / belum login | **Jangan** panggil API, sembunyikan section rekomendasi |

---

## Alur Algoritma CBF

Berikut alur perhitungan rekomendasi yang dilakukan oleh backend:

```
┌─────────────────────────────────────────────────────────┐
│  1. AMBIL RIWAYAT KURSUS PARTICIPANT                    │
│     → Enrollment status: "approved"                     │
│     → Jika kosong → return []                           │
└─────────────────────┬───────────────────────────────────┘
                      ▼
┌─────────────────────────────────────────────────────────┐
│  2. BANGUN PROFIL PREFERENSI                            │
│     → Hitung frekuensi: category, sub_category,        │
│       level, language                                   │
│     → Ambil nilai paling dominan per atribut            │
└─────────────────────┬───────────────────────────────────┘
                      ▼
┌─────────────────────────────────────────────────────────┐
│  3. AMBIL KURSUS KANDIDAT                               │
│     → is_published = true                               │
│     → Exclude kursus yang sudah di-enroll               │
└─────────────────────┬───────────────────────────────────┘
                      ▼
┌─────────────────────────────────────────────────────────┐
│  4. HITUNG SIMILARITY SCORE                             │
│     → Bandingkan profil user vs setiap kandidat         │
│     → Matriks biner: cocok=1, tidak=0                   │
│     → Skor = (Kat×0.4)+(SubKat×0.3)+(Lv×0.2)+(Lang×0.1)│
└─────────────────────┬───────────────────────────────────┘
                      ▼
┌─────────────────────────────────────────────────────────┐
│  5. RANKING & TIE-BREAKING                              │
│     → Urutkan DESC by similarity_score                  │
│     → Tie-break: ASC by created_at                      │
└─────────────────────┬───────────────────────────────────┘
                      ▼
┌─────────────────────────────────────────────────────────┐
│  6. AMBIL TOP-N                                         │
│     → Default: 5 kursus teratas                         │
│     → Bisa diubah via query param `limit`               │
└─────────────────────────────────────────────────────────┘
```

### Bobot Atribut

| Atribut | Bobot | Persentase |
|---|---|---|
| Kategori | `0.4` | 40% |
| Sub-Kategori | `0.3` | 30% |
| Level | `0.2` | 20% |
| Bahasa | `0.1` | 10% |
| **Total** | **`1.0`** | **100%** |

### Range Skor

| Skor | Arti |
|---|---|
| `1.0` | Semua 4 atribut cocok (100% match) |
| `0.9` | Kategori + Sub-Kategori + Level cocok (tanpa Bahasa) |
| `0.7` | Kategori + Sub-Kategori cocok (tanpa Level & Bahasa) |
| `0.4` | Hanya Kategori yang cocok |
| `0.0` | Tidak ada atribut yang cocok |

### Mekanisme Profil Preferensi Dominan (Siswa dengan > 1 Kursus)

Jika siswa/pengguna telah mengikuti **lebih dari 1 kursus**, sistem menentukan profil preferensi dengan mekanisme **perhitungan frekuensi atribut (nilai paling dominan)**:

#### 1. Pembentukan Profil Berdasarkan Atribut Dominan
Sistem mengumpulkan seluruh atribut dari semua kursus yang ada di dalam riwayat siswa, lalu menghitung frekuensi kemunculan masing-masing nilai atribut. Nilai atribut yang paling sering muncul (paling dominan) pada tiap kategori atribut secara otomatis ditetapkan sebagai **Profil Preferensi Pengguna**.

Atribut yang dihitung meliputi: **Kategori**, **Subkategori**, **Level**, dan **Bahasa**.

#### Contoh Simulasi (dari proposal [120–123])
Jika seorang siswa memiliki riwayat **5 kursus** dengan rincian frekuensi sebagai berikut:

| Atribut | Riwayat Frekuensi Kemunculan | Nilai Dominan (Profil Preferensi) |
|---|---|---|
| **Kategori** | Web Development (4 kali), Design (1 kali) | **Web Development** |
| **Subkategori** | Frontend (3 kali), Tools (1 kali), UI (1 kali) | **Frontend** |
| **Level** | Beginner (5 kali) | **Beginner** |
| **Bahasa** | Indonesia (5 kali) | **Indonesia** |

> 📌 **Hasil Profil Preferensi Pengguna:**  
> `[ Kategori: Web Development | Subkategori: Frontend | Level: Beginner | Bahasa: Indonesia ]`

#### 2. Penyaringan Otomatis (Filtering)
Seluruh kursus yang pernah atau sedang diikuti oleh siswa otomatis disaring (dieliminasi) dari daftar kandidat. Hal ini memastikan sistem hanya merekomendasikan kursus-kursus baru yang belum pernah diambil.

#### 3. Perhitungan Skor & Pemeringkatan
Profil preferensi dominan yang terbentuk kemudian dicocokkan dengan kandidat kursus lain menggunakan rumus bobot atribut yang sama (`Kategori 0,4`, `Subkategori 0,3`, `Level 0,2`, `Bahasa 0,1`) untuk menghasilkan urutan Top-N rekomendasi.

---

## Referensi File Backend

| File | Keterangan |
|---|---|
| `routes/api.php` | Definisi route endpoint |
| `app/Http/Controllers/Api/CourseController.php` | Method `recommendations()` |
| `app/Services/RecommendationServiceImpl.php` | Logika algoritma CBF |
| `app/Interfaces/Services/RecommendationService.php` | Interface service |
| `app/Http/Resources/CourseRecommendationResource.php` | Transformer response JSON |
| `app/Models/Course.php` | Model kursus |
| `app/Models/Enrollment.php` | Model enrollment |
| `app/Helper/ApiResponse.php` | Helper format response API |

