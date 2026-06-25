import multer from 'multer';
import path from 'path';
import fs from 'fs';

const ensureDir = (dirPath) => {
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
    }
};

// 1. Storage Umum
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dest = 'uploads/';
        ensureDir(dest);
        cb(null, dest);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

// 2. Storage Admin Profiles
const adminProfileStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dest = 'uploads/adminprofiles';
        ensureDir(dest);
        cb(null, dest);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, 'admin-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// ─── FILTER TERPISAH ────────────────────────────────────────────────────────

// Filter umum (Gambar + Video) - VERSI REVISI AMAN HP
const generalFileFilter = (req, file, cb) => {
    // 1. Definisikan ekstensi file yang diizinkan
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.jfif', '.mp4', '.mkv', '.mov', '.3gp'];
    
    // 2. Ambil ekstensi dari file asli (misal: .jpg)
    const fileExt = path.extname(file.originalname).toLowerCase();

    // 3. Cek apakah Mimetype diawali 'image/' / 'video/' ATAU ekstensinya terdaftar
    const isMimeValid = file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/');
    const isExtValid = allowedExtensions.includes(fileExt);

    if (isMimeValid || isExtValid) {
        cb(null, true); // Lolos validasi, aman!
    } else {
        cb(new Error('Format file tidak didukung! Hanya Gambar & Video.'), false);
    }
};

// Filter khusus foto profil (Hanya Gambar)
const imageOnlyFilter = (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        // Gunakan pesan error yang spesifik
        cb(new Error('Format foto tidak didukung! Hanya diperbolehkan JPG, JPEG, atau PNG.'), false);
    }
};

// ─── EXPORT AREA ─────────────────────────────────────────────────────────────

export const upload = multer({ 
    storage: storage,
    fileFilter: generalFileFilter,
    limits: { fileSize: 20 * 1024 * 1024 } // 20MB
});

export const uploadAdminPhoto = multer({
    storage: adminProfileStorage,
    fileFilter: imageOnlyFilter,
    limits: { fileSize: 5 * 1024 * 1024 }
}).single('photo'); // <── Diubah dari 'photo_profile' menjadi 'photo'