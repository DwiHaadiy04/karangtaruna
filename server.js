const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const multer = require('multer');
const path = require('path');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

// Pastikan folder uploads ada
if (!fs.existsSync('uploads')) {
    fs.mkdirSync('uploads');
}

// Setup multer untuk upload file
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'uploads/');
    },
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB
    },
    fileFilter: function (req, file, cb) {
        const allowedTypes = /jpeg|jpg|png|gif|webp/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        
        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Hanya file gambar yang diizinkan (jpeg, jpg, png, gif, webp)'));
        }
    }
});

// Database setup
const db = new sqlite3.Database('karang_taruna.db', (err) => {
    if (err) {
        console.error('Error opening database:', err.message);
    } else {
        console.log('Connected to SQLite database');
        initializeDatabase();
    }
});

// PIN Configuration (default PIN, bisa diubah)
const UPLOAD_PIN = process.env.UPLOAD_PIN || '1234'; // PIN untuk upload gallery
const ADMIN_PIN = process.env.ADMIN_PIN || 'admin123'; // PIN untuk admin operations

// Initialize database tables
function initializeDatabase() {
    // Gallery table
    db.run(`CREATE TABLE IF NOT EXISTS gallery (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        filename TEXT NOT NULL,
        original_name TEXT,
        title TEXT,
        description TEXT,
        uploaded_by TEXT,
        uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
        if (err) console.error('Error creating gallery table:', err);
    });

    // Members table
    db.run(`CREATE TABLE IF NOT EXISTS members (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT,
        phone TEXT,
        address TEXT,
        position TEXT,
        join_date DATE,
        photo TEXT,
        status TEXT DEFAULT 'active',
        attendance_status TEXT DEFAULT 'hadir',
        last_attendance_date DATE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
        if (err) console.error('Error creating members table:', err);
        // Add column if table already exists
        db.run(`ALTER TABLE members ADD COLUMN attendance_status TEXT DEFAULT 'hadir'`, () => {});
        db.run(`ALTER TABLE members ADD COLUMN last_attendance_date DATE`, () => {});
    });

    // Activities table
    db.run(`CREATE TABLE IF NOT EXISTS activities (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT,
        date DATE,
        location TEXT,
        image TEXT,
        status TEXT DEFAULT 'upcoming',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
        if (err) console.error('Error creating activities table:', err);
    });

    // News table
    db.run(`CREATE TABLE IF NOT EXISTS news (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT,
        image TEXT,
        author TEXT,
        published_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
        if (err) console.error('Error creating news table:', err);
    });

    // Attendance table
    db.run(`CREATE TABLE IF NOT EXISTS attendance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        member_id INTEGER,
        member_name TEXT,
        date DATE DEFAULT CURRENT_DATE,
        status TEXT DEFAULT 'hadir',
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (member_id) REFERENCES members(id)
    )`, (err) => {
        if (err) console.error('Error creating attendance table:', err);
    });

    // Poll options table
    db.run(`CREATE TABLE IF NOT EXISTS poll_options (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        activity_id INTEGER,
        option_text TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (activity_id) REFERENCES activities(id)
    )`, (err) => {
        if (err) console.error('Error creating poll_options table:', err);
    });

    // Poll votes table (activity-specific)
    db.run(`CREATE TABLE IF NOT EXISTS poll_votes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        member_id INTEGER,
        member_name TEXT,
        activity_id INTEGER,
        option TEXT,
        voted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (member_id) REFERENCES members(id),
        FOREIGN KEY (activity_id) REFERENCES activities(id)
    )`, (err) => {
        if (err) console.error('Error creating poll_votes table:', err);
    });

    // Finance table
    db.run(`CREATE TABLE IF NOT EXISTS finance (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT NOT NULL,
        description TEXT,
        amount REAL,
        date DATE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`, (err) => {
        if (err) console.error('Error creating finance table:', err);
    });
}

// ========== GALLERY ROUTES ==========
// Get all gallery images
app.get('/api/gallery', (req, res) => {
    db.all('SELECT * FROM gallery ORDER BY uploaded_at DESC', (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// Verify PIN
app.post('/api/verify-pin', (req, res) => {
    const { pin, type } = req.body;
    if (type === 'upload' && pin === UPLOAD_PIN) {
        res.json({ success: true, message: 'PIN valid' });
    } else if (type === 'admin' && pin === ADMIN_PIN) {
        res.json({ success: true, message: 'PIN valid' });
    } else {
        res.status(401).json({ success: false, error: 'PIN tidak valid' });
    }
});

// Upload gallery image (requires PIN)
app.post('/api/gallery', upload.single('image'), (req, res) => {
    const { pin } = req.body;
    
    if (pin !== UPLOAD_PIN) {
        return res.status(401).json({ error: 'PIN tidak valid. Hanya anggota yang dapat upload.' });
    }
    
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }

    const { title, description, uploaded_by } = req.body;
    
    db.run(
        'INSERT INTO gallery (filename, original_name, title, description, uploaded_by) VALUES (?, ?, ?, ?, ?)',
        [req.file.filename, req.file.originalname, title || 'Untitled', description || '', uploaded_by || 'Anonymous'],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({
                id: this.lastID,
                filename: req.file.filename,
                message: 'Gambar berhasil diupload'
            });
        }
    );
});

// Delete gallery image
app.delete('/api/gallery/:id', (req, res) => {
    const id = req.params.id;
    
    // Get filename first
    db.get('SELECT filename FROM gallery WHERE id = ?', [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        if (!row) {
            return res.status(404).json({ error: 'Image not found' });
        }
        
        // Delete from database
        db.run('DELETE FROM gallery WHERE id = ?', [id], (err) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            
            // Delete file
            const filePath = path.join(__dirname, 'uploads', row.filename);
            fs.unlink(filePath, (err) => {
                if (err && err.code !== 'ENOENT') {
                    console.error('Error deleting file:', err);
                }
            });
            
            res.json({ message: 'Gambar berhasil dihapus' });
        });
    });
});

// ========== MEMBERS ROUTES ==========
// Get all members
app.get('/api/members', (req, res) => {
    db.all('SELECT * FROM members ORDER BY name ASC', (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// Get single member
app.get('/api/members/:id', (req, res) => {
    const id = req.params.id;
    db.get('SELECT * FROM members WHERE id = ?', [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!row) {
            return res.status(404).json({ error: 'Member not found' });
        }
        res.json(row);
    });
});

// Add member
app.post('/api/members', upload.single('photo'), (req, res) => {
    const { name, email, phone, address, position, join_date, status } = req.body;
    const photo = req.file ? req.file.filename : null;
    
    db.run(
        'INSERT INTO members (name, email, phone, address, position, join_date, photo, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [name, email, phone, address, position, join_date, photo, status || 'active'],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({
                id: this.lastID,
                message: 'Anggota berhasil ditambahkan'
            });
        }
    );
});

// Update member (self-update for attendance, or admin update)
app.put('/api/members/:id', upload.single('photo'), (req, res) => {
    const id = req.params.id;
    const { name, email, phone, address, position, join_date, status, attendance_status, pin } = req.body;
    
    // If updating attendance_status only (self-update), allow without PIN
    // If updating other fields, require PIN for security
    const isSelfUpdate = req.body.attendance_status_only === 'true';
    
    if (!isSelfUpdate && pin && pin !== UPLOAD_PIN && pin !== ADMIN_PIN) {
        return res.status(401).json({ error: 'PIN tidak valid' });
    }
    
    // Get old photo
    db.get('SELECT photo FROM members WHERE id = ?', [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        let photo = row ? row.photo : null;
        if (req.file) {
            // Delete old photo if exists
            if (photo) {
                const oldPath = path.join(__dirname, 'uploads', photo);
                fs.unlink(oldPath, (err) => {
                    if (err && err.code !== 'ENOENT') console.error('Error deleting old photo:', err);
                });
            }
            photo = req.file.filename;
        }
        
        // Build update query based on what's being updated
        if (isSelfUpdate && attendance_status) {
            // Self-update attendance only
            db.run(
                'UPDATE members SET attendance_status = ?, last_attendance_date = DATE("now") WHERE id = ?',
                [attendance_status, id],
                function(err) {
                    if (err) {
                        res.status(500).json({ error: err.message });
                        return;
                    }
                    // Record in attendance table
                    db.get('SELECT name FROM members WHERE id = ?', [id], (err, memberRow) => {
                        if (!err && memberRow) {
                            db.run(
                                'INSERT INTO attendance (member_id, member_name, status, date) VALUES (?, ?, ?, DATE("now"))',
                                [id, memberRow.name, attendance_status]
                            );
                        }
                    });
                    res.json({ message: 'Status kehadiran berhasil diupdate' });
                }
            );
        } else {
            // Full update
            db.run(
                'UPDATE members SET name = ?, email = ?, phone = ?, address = ?, position = ?, join_date = ?, photo = ?, status = ?, attendance_status = COALESCE(?, attendance_status) WHERE id = ?',
                [name, email, phone, address, position, join_date, photo, status, attendance_status, id],
                function(err) {
                    if (err) {
                        res.status(500).json({ error: err.message });
                        return;
                    }
                    res.json({ message: 'Anggota berhasil diupdate' });
                }
            );
        }
    });
});

// Delete member
app.delete('/api/members/:id', (req, res) => {
    const id = req.params.id;
    
    db.get('SELECT photo FROM members WHERE id = ?', [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        db.run('DELETE FROM members WHERE id = ?', [id], (err) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            
            // Delete photo if exists
            if (row && row.photo) {
                const filePath = path.join(__dirname, 'uploads', row.photo);
                fs.unlink(filePath, (err) => {
                    if (err && err.code !== 'ENOENT') console.error('Error deleting photo:', err);
                });
            }
            
            res.json({ message: 'Anggota berhasil dihapus' });
        });
    });
});

// ========== ACTIVITIES ROUTES ==========
// Get all activities
app.get('/api/activities', (req, res) => {
    db.all('SELECT * FROM activities ORDER BY date DESC, created_at DESC', (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// Get single activity
app.get('/api/activities/:id', (req, res) => {
    const id = req.params.id;
    db.get('SELECT * FROM activities WHERE id = ?', [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!row) {
            return res.status(404).json({ error: 'Activity not found' });
        }
        res.json(row);
    });
});

// Add activity
app.post('/api/activities', upload.single('image'), (req, res) => {
    const { title, description, date, location, status } = req.body;
    const image = req.file ? req.file.filename : null;
    
    db.run(
        'INSERT INTO activities (title, description, date, location, image, status) VALUES (?, ?, ?, ?, ?, ?)',
        [title, description, date, location, image, status || 'upcoming'],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({
                id: this.lastID,
                message: 'Kegiatan berhasil ditambahkan'
            });
        }
    );
});

// Update activity
app.put('/api/activities/:id', upload.single('image'), (req, res) => {
    const id = req.params.id;
    const { title, description, date, location, status } = req.body;
    
    db.get('SELECT image FROM activities WHERE id = ?', [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        let image = row ? row.image : null;
        if (req.file) {
            if (image) {
                const oldPath = path.join(__dirname, 'uploads', image);
                fs.unlink(oldPath, (err) => {
                    if (err && err.code !== 'ENOENT') console.error('Error deleting old image:', err);
                });
            }
            image = req.file.filename;
        }
        
        db.run(
            'UPDATE activities SET title = ?, description = ?, date = ?, location = ?, image = ?, status = ? WHERE id = ?',
            [title, description, date, location, image, status, id],
            function(err) {
                if (err) {
                    res.status(500).json({ error: err.message });
                    return;
                }
                res.json({ message: 'Kegiatan berhasil diupdate' });
            }
        );
    });
});

// Delete activity
app.delete('/api/activities/:id', (req, res) => {
    const id = req.params.id;
    
    db.get('SELECT image FROM activities WHERE id = ?', [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        db.run('DELETE FROM activities WHERE id = ?', [id], (err) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            
            if (row && row.image) {
                const filePath = path.join(__dirname, 'uploads', row.image);
                fs.unlink(filePath, (err) => {
                    if (err && err.code !== 'ENOENT') console.error('Error deleting image:', err);
                });
            }
            
            res.json({ message: 'Kegiatan berhasil dihapus' });
        });
    });
});

// ========== NEWS ROUTES ==========
// Get all news
app.get('/api/news', (req, res) => {
    db.all('SELECT * FROM news ORDER BY published_at DESC', (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// Get single news
app.get('/api/news/:id', (req, res) => {
    const id = req.params.id;
    db.get('SELECT * FROM news WHERE id = ?', [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        if (!row) {
            return res.status(404).json({ error: 'News not found' });
        }
        res.json(row);
    });
});

// Add news
app.post('/api/news', upload.single('image'), (req, res) => {
    const { title, content, author } = req.body;
    const image = req.file ? req.file.filename : null;
    
    db.run(
        'INSERT INTO news (title, content, image, author) VALUES (?, ?, ?, ?)',
        [title, content, image, author || 'Admin'],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({
                id: this.lastID,
                message: 'Berita berhasil ditambahkan'
            });
        }
    );
});

// Update news
app.put('/api/news/:id', upload.single('image'), (req, res) => {
    const id = req.params.id;
    const { title, content, author } = req.body;
    
    db.get('SELECT image FROM news WHERE id = ?', [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        let image = row ? row.image : null;
        if (req.file) {
            if (image) {
                const oldPath = path.join(__dirname, 'uploads', image);
                fs.unlink(oldPath, (err) => {
                    if (err && err.code !== 'ENOENT') console.error('Error deleting old image:', err);
                });
            }
            image = req.file.filename;
        }
        
        db.run(
            'UPDATE news SET title = ?, content = ?, image = ?, author = ? WHERE id = ?',
            [title, content, image, author, id],
            function(err) {
                if (err) {
                    res.status(500).json({ error: err.message });
                    return;
                }
                res.json({ message: 'Berita berhasil diupdate' });
            }
        );
    });
});

// Delete news
app.delete('/api/news/:id', (req, res) => {
    const id = req.params.id;
    
    db.get('SELECT image FROM news WHERE id = ?', [id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        db.run('DELETE FROM news WHERE id = ?', [id], (err) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            
            if (row && row.image) {
                const filePath = path.join(__dirname, 'uploads', row.image);
                fs.unlink(filePath, (err) => {
                    if (err && err.code !== 'ENOENT') console.error('Error deleting image:', err);
                });
            }
            
            res.json({ message: 'Berita berhasil dihapus' });
        });
    });
});

// ========== ATTENDANCE ROUTES ==========
// Get attendance records
app.get('/api/attendance', (req, res) => {
    db.all('SELECT * FROM attendance ORDER BY date DESC, created_at DESC', (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// Get attendance by member
app.get('/api/attendance/member/:id', (req, res) => {
    const id = req.params.id;
    db.all('SELECT * FROM attendance WHERE member_id = ? ORDER BY date DESC', [id], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// ========== FINANCE ROUTES ==========
// Get all finance transactions
app.get('/api/finance', (req, res) => {
    db.all('SELECT * FROM finance ORDER BY date DESC, created_at DESC', (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// Add transaction
app.post('/api/finance', (req, res) => {
    const { type, description, amount, date } = req.body;
    
    if (!type || !description || !amount || !date) {
        return res.status(400).json({ error: 'Semua field harus diisi' });
    }

    db.run(
        'INSERT INTO finance (type, description, amount, date) VALUES (?, ?, ?, ?)',
        [type, description, amount, date],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({
                id: this.lastID,
                message: 'Transaksi berhasil dicatat'
            });
        }
    );
});

// Delete transaction
app.delete('/api/finance/:id', (req, res) => {
    const id = req.params.id;
    
    db.run('DELETE FROM finance WHERE id = ?', [id], (err) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ message: 'Transaksi berhasil dihapus' });
    });
});

// ========== POLLING ROUTES ==========
// Get poll options for an activity
app.get('/api/poll/options/:activity_id', (req, res) => {
    const activityId = req.params.activity_id;
    db.all('SELECT * FROM poll_options WHERE activity_id = ? ORDER BY created_at ASC', [activityId], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json(rows);
    });
});

// Add poll option for an activity (admin only)
app.post('/api/poll/options', (req, res) => {
    const { activity_id, option_text, pin } = req.body;
    
    if (pin !== ADMIN_PIN) {
        return res.status(401).json({ error: 'PIN admin tidak valid' });
    }
    
    db.run(
        'INSERT INTO poll_options (activity_id, option_text) VALUES (?, ?)',
        [activity_id, option_text],
        function(err) {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({
                id: this.lastID,
                message: 'Opsi polling berhasil ditambahkan'
            });
        }
    );
});

// Get poll results for a specific activity
app.get('/api/poll/results/:activity_id', (req, res) => {
    const activityId = req.params.activity_id;
    db.all(`
        SELECT option, COUNT(*) as count 
        FROM poll_votes 
        WHERE activity_id = ?
        GROUP BY option
    `, [activityId], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        // Convert to object format
        const results = {};
        rows.forEach(row => {
            results[row.option] = row.count;
        });
        res.json(results);
    });
});

// Get total votes and members who voted for a specific activity
app.get('/api/poll/stats/:activity_id', (req, res) => {
    const activityId = req.params.activity_id;
    db.get('SELECT COUNT(DISTINCT member_id) as total_voters, COUNT(*) as total_votes FROM poll_votes WHERE activity_id = ?', [activityId], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        db.get('SELECT COUNT(*) as total_members FROM members WHERE status = "active"', (err, memberRow) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({
                total_voters: row.total_voters || 0,
                total_votes: row.total_votes || 0,
                total_members: memberRow.total_members || 0
            });
        });
    });
});

// Submit vote for a specific activity (requires PIN)
app.post('/api/poll/vote', (req, res) => {
    const { member_id, member_name, activity_id, option, pin } = req.body;

    // Check if member exists first
    db.get('SELECT * FROM members WHERE id = ? AND name = ?', [member_id, member_name], (err, member) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (!member) {
            return res.status(404).json({ error: 'Anggota tidak ditemukan. Pastikan nama sesuai dengan data anggota.' });
        }

        // For voting, use the same PIN as upload/gallery (member PIN)
        if (pin !== UPLOAD_PIN) {
            return res.status(401).json({ error: 'PIN tidak valid. PIN anggota adalah: 1234' });
        }

        // Check if member already voted for this activity
        db.get('SELECT id FROM poll_votes WHERE member_id = ? AND activity_id = ?', [member_id, activity_id], (err, row) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            
            if (row) {
                // Update existing vote
                db.run(
                    'UPDATE poll_votes SET option = ?, voted_at = CURRENT_TIMESTAMP WHERE member_id = ? AND activity_id = ?',
                    [option, member_id, activity_id],
                    function(err) {
                        if (err) {
                            res.status(500).json({ error: err.message });
                            return;
                        }
                        res.json({ message: 'Vote berhasil diupdate' });
                    }
                );
            } else {
                // Insert new vote
                db.run(
                    'INSERT INTO poll_votes (member_id, member_name, activity_id, option) VALUES (?, ?, ?, ?)',
                    [member_id, member_name, activity_id, option],
                    function(err) {
                        if (err) {
                            res.status(500).json({ error: err.message });
                            return;
                        }
                        res.json({ message: 'Vote berhasil dikirim' });
                    }
                );
            }
        });
    });
});

// Check if member has voted for a specific activity
app.get('/api/poll/check/:member_id/:activity_id', (req, res) => {
    const memberId = req.params.member_id;
    const activityId = req.params.activity_id;
    db.get('SELECT option FROM poll_votes WHERE member_id = ? AND activity_id = ?', [memberId, activityId], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ voted: !!row, option: row ? row.option : null });
    });
});

// ========== POLLING ROUTES (LEGACY - DEPRECATED) ==========
// Get poll results
app.get('/api/poll/results', (req, res) => {
    db.all(`
        SELECT option, COUNT(*) as count 
        FROM poll_votes 
        GROUP BY option
    `, (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        const results = {
            olahraga: 0,
            seni: 0,
            lingkungan: 0,
            pendidikan: 0
        };
        rows.forEach(row => {
            if (results.hasOwnProperty(row.option)) {
                results[row.option] = row.count;
            }
        });
        res.json(results);
    });
});

// Get total votes and members who voted
app.get('/api/poll/stats', (req, res) => {
    db.get('SELECT COUNT(DISTINCT member_id) as total_voters, COUNT(*) as total_votes FROM poll_votes', (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        db.get('SELECT COUNT(*) as total_members FROM members WHERE status = "active"', (err, memberRow) => {
            if (err) {
                res.status(500).json({ error: err.message });
                return;
            }
            res.json({
                total_voters: row.total_voters || 0,
                total_votes: row.total_votes || 0,
                total_members: memberRow.total_members || 0
            });
        });
    });
});

// Submit vote (requires PIN)
app.post('/api/poll/vote', (req, res) => {
    const { member_id, member_name, option, pin } = req.body;

    // Check if member exists first
    db.get('SELECT * FROM members WHERE id = ? AND name = ?', [member_id, member_name], (err, member) => {
        if (err) {
            return res.status(500).json({ error: err.message });
        }

        if (!member) {
            return res.status(404).json({ error: 'Anggota tidak ditemukan. Pastikan nama sesuai dengan data anggota.' });
        }

        // For voting, use the same PIN as upload/gallery (member PIN)
        if (pin !== UPLOAD_PIN) {
            return res.status(401).json({ error: 'PIN tidak valid. PIN anggota adalah: 1234' });
        }

        // Check if member already voted
    db.get('SELECT id FROM poll_votes WHERE member_id = ?', [member_id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        if (row) {
            // Update existing vote
            db.run(
                'UPDATE poll_votes SET option = ?, voted_at = CURRENT_TIMESTAMP WHERE member_id = ?',
                [option, member_id],
                function(err) {
                    if (err) {
                        res.status(500).json({ error: err.message });
                        return;
                    }
                    res.json({ message: 'Vote berhasil diupdate' });
                }
            );
        } else {
            // Insert new vote
            db.run(
                'INSERT INTO poll_votes (member_id, member_name, option) VALUES (?, ?, ?)',
                [member_id, member_name, option],
                function(err) {
                    if (err) {
                        res.status(500).json({ error: err.message });
                        return;
                    }
                    res.json({ message: 'Vote berhasil dikirim' });
                }
            );
        }
    });
    });
});

// Check if member has voted
app.get('/api/poll/check/:member_id', (req, res) => {
    const member_id = req.params.member_id;
    db.get('SELECT option FROM poll_votes WHERE member_id = ?', [member_id], (err, row) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        res.json({ voted: !!row, option: row ? row.option : null });
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Upload PIN: ${UPLOAD_PIN} (default: 1234)`);
    console.log(`Admin PIN: ${ADMIN_PIN} (default: admin123)`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error(err.message);
        }
        console.log('Database connection closed');
        process.exit(0);
    });
});
