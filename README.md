# Website Karang Taruna RT 02 RW 06

Website profesional full stack untuk organisasi Karang Taruna dengan fitur manajemen anggota, kegiatan, berita, dan galeri.

## Fitur Utama

✅ **Manajemen Anggota** - Kelola data anggota karang taruna
✅ **Manajemen Kegiatan** - Tambah, edit, dan hapus kegiatan
✅ **Manajemen Berita** - Publikasi berita organisasi
✅ **Galeri Interaktif** - Upload dan lihat foto kegiatan (bisa diisi siapapun)
✅ **Polling** - Polling untuk kegiatan
✅ **Admin Panel** - Panel admin untuk mengelola semua konten
✅ **Responsive Design** - Tampilan yang optimal di semua device

## Teknologi yang Digunakan

- **Backend**: Node.js + Express
- **Database**: SQLite
- **Frontend**: HTML, CSS, JavaScript, Bootstrap 5
- **File Upload**: Multer

## Instalasi

### 1. Pastikan Node.js sudah terinstall
Download dan install Node.js dari [nodejs.org](https://nodejs.org/) (versi 14 atau lebih baru)

### 2. Install Dependencies
Buka terminal/command prompt di folder project, lalu jalankan:

```bash
npm install
```

### 3. Jalankan Server
```bash
npm start
```

Atau untuk development mode dengan auto-reload:
```bash
npm run dev
```

Server akan berjalan di: `http://localhost:3000`

## Struktur Project

```
WebsiteKatar/
├── server.js              # Backend server (Express + SQLite)
├── package.json           # Dependencies dan scripts
├── karang_taruna.db      # Database SQLite (akan dibuat otomatis)
├── uploads/               # Folder untuk file upload (akan dibuat otomatis)
├── public/
│   ├── index.html        # Halaman utama website
│   ├── admin.html        # Halaman admin panel
│   ├── app.js            # JavaScript untuk frontend
│   └── admin.js          # JavaScript untuk admin panel
└── README.md             # Dokumentasi ini
```

## Penggunaan

### Website Utama
Akses `http://localhost:3000` untuk melihat website utama.

**Fitur:**
- Lihat anggota karang taruna
- Update status kehadiran (anggota bisa update sendiri)
- Lihat kegiatan terbaru
- Lihat berita
- Upload foto ke galeri (memerlukan PIN anggota, default: 1234)
- Lihat galeri foto
- Polling kegiatan dengan tracking (memerlukan PIN anggota)
- Status bar polling menampilkan jumlah anggota yang sudah vote
- Navigasi carousel untuk section (kecuali kontak & footer)

### Admin Panel
Akses `http://localhost:3000/admin.html` untuk mengelola konten.

**Fitur Admin:**
- **Manajemen Anggota**: Tambah, edit, hapus anggota
- **Manajemen Kegiatan**: Tambah, edit, hapus kegiatan
- **Manajemen Berita**: Tambah, edit, hapus berita
- **Manajemen Galeri**: Hapus foto dari galeri

## API Endpoints

### Gallery
- `GET /api/gallery` - Get all gallery images
- `POST /api/gallery` - Upload image (multipart/form-data)
- `DELETE /api/gallery/:id` - Delete image

### Members
- `GET /api/members` - Get all members
- `GET /api/members/:id` - Get single member
- `POST /api/members` - Add member (multipart/form-data)
- `PUT /api/members/:id` - Update member (multipart/form-data)
- `DELETE /api/members/:id` - Delete member

### Activities
- `GET /api/activities` - Get all activities
- `GET /api/activities/:id` - Get single activity
- `POST /api/activities` - Add activity (multipart/form-data)
- `PUT /api/activities/:id` - Update activity (multipart/form-data)
- `DELETE /api/activities/:id` - Delete activity

### News
- `GET /api/news` - Get all news
- `GET /api/news/:id` - Get single news
- `POST /api/news` - Add news (multipart/form-data)
- `PUT /api/news/:id` - Update news (multipart/form-data)
- `DELETE /api/news/:id` - Delete news

## Catatan Penting

1. **Database**: Database SQLite akan dibuat otomatis saat pertama kali server dijalankan
2. **Upload Folder**: Folder `uploads/` akan dibuat otomatis untuk menyimpan file gambar
3. **File Upload**: Maksimal ukuran file 5MB, format yang didukung: JPG, PNG, GIF, WebP
4. **CORS**: Backend sudah dikonfigurasi untuk menerima request dari frontend

## Development

Untuk development dengan auto-reload saat ada perubahan file:
```bash
npm run dev
```

Pastikan sudah install nodemon secara global atau sebagai dev dependency:
```bash
npm install -g nodemon
```

## Troubleshooting

### Port sudah digunakan
Jika port 3000 sudah digunakan, ubah di `server.js`:
```javascript
const PORT = process.env.PORT || 3001; // Ganti dengan port lain
```

### Error saat install dependencies
Pastikan Node.js versi terbaru sudah terinstall. Hapus folder `node_modules` dan file `package-lock.json`, lalu jalankan `npm install` lagi.

### Database error
Hapus file `karang_taruna.db` dan restart server untuk membuat database baru.

## Lisensi

ISC

## Kontak

Karang Taruna RT 02 RW 06
Email: karangtaruna05@email.com
Phone: 0812-3456-7890

