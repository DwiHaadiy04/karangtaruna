# Changelog - Update Website Karang Taruna

## Fitur Baru yang Ditambahkan

### 1. Sistem Autentikasi PIN ✅
- **Upload PIN**: Default `1234` (untuk upload gallery)
- **Admin PIN**: Default `admin123` (untuk admin operations)
- Upload gallery sekarang memerlukan PIN anggota
- Bisa diubah via environment variable: `UPLOAD_PIN` dan `ADMIN_PIN`

### 2. Fitur Kehadiran Anggota ✅
- Anggota bisa update status kehadiran sendiri
- Database tabel `attendance` untuk tracking
- Field `attendance_status` dan `last_attendance_date` di tabel members

### 3. Polling dengan Tracking ✅
- Polling sekarang memerlukan PIN dan nama anggota
- Tracking siapa yang sudah vote
- Status bar menampilkan:
  - Total anggota aktif
  - Jumlah yang sudah vote
  - Progress bar persentase voting
- Data tersimpan di database (tabel `poll_votes`)

### 4. Warna Baru ✅
- Primary: `#2563eb` (Blue)
- Secondary: `#10b981` (Green)
- Accent: `#f59e0b` (Amber)
- Gradient: Blue to Purple
- Warna lebih modern dan profesional

### 5. Carousel Navigation (Coming Soon)
- Section akan ditampilkan sebagai carousel
- Kecuali section Contact dan Footer tetap scroll biasa

## Cara Menggunakan

### PIN Default
- **Upload PIN**: `1234`
- **Admin PIN**: `admin123`

### Mengubah PIN
Set environment variable sebelum menjalankan server:
```bash
# Windows
set UPLOAD_PIN=1234
set ADMIN_PIN=admin123
npm start

# Linux/Mac
export UPLOAD_PIN=1234
export ADMIN_PIN=admin123
npm start
```

### Upload Gallery
1. Klik area upload atau drag & drop gambar
2. Isi form (judul, deskripsi, nama)
3. **Masukkan PIN anggota** (wajib)
4. Upload

### Polling
1. Masukkan PIN anggota
2. Masukkan nama anggota
3. Pilih opsi voting
4. Klik "Kirim Vote"
5. Status bar akan update otomatis

### Update Kehadiran (Anggota)
- Endpoint: `PUT /api/members/:id`
- Body: `{ attendance_status: "hadir/izin/sakit", attendance_status_only: "true" }`
- Tidak perlu PIN untuk self-update attendance

## Database Schema Baru

### Tabel `attendance`
- id
- member_id
- member_name
- date
- status
- notes
- created_at

### Tabel `poll_votes`
- id
- member_id
- member_name
- option
- voted_at

### Tabel `members` (updated)
- attendance_status (baru)
- last_attendance_date (baru)

