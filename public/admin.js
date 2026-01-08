const API_BASE = 'http://localhost:3000/api';

// Navigation
document.querySelectorAll('.sidebar .nav-link').forEach(link => {
    link.addEventListener('click', function(e) {
        if (this.dataset.section) {
            e.preventDefault();
            document.querySelectorAll('.sidebar .nav-link').forEach(l => l.classList.remove('active'));
            document.querySelectorAll('.content-section').forEach(s => s.style.display = 'none');
            
            this.classList.add('active');
            document.getElementById(this.dataset.section + '-section').style.display = 'block';
            loadSection(this.dataset.section);
        }
    });
});

function loadSection(section) {
    switch(section) {
        case 'members':
            loadMembers();
            break;
        case 'activities':
            loadActivities();
            break;
        case 'news':
            loadNews();
            break;
        case 'finance':
            loadFinance();
            break;
        case 'gallery':
            loadGallery();
            break;
    }
}

// Load initial section
loadMembers();

// ==================== MEMBERS ====================
async function loadMembers() {
    try {
        const response = await fetch(`${API_BASE}/members`);
        const members = await response.json();
        
        const tbody = document.getElementById('membersTable');
        tbody.innerHTML = '';
        
        if (members.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" class="text-center">Belum ada anggota</td></tr>';
            return;
        }
        
        members.forEach(member => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>
                    ${member.photo ? 
                        `<img src="/uploads/${member.photo}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 50%;">` :
                        '<i class="fas fa-user fa-2x text-muted"></i>'
                    }
                </td>
                <td>${member.name}</td>
                <td>${member.position || '-'}</td>
                <td>${member.email || '-'}</td>
                <td>${member.phone || '-'}</td>
                <td><span class="badge bg-${member.status === 'active' ? 'success' : 'secondary'}">${member.status}</span></td>
                <td>
                    <button class="btn btn-sm btn-warning btn-action" onclick="editMember(${member.id})"><i class="fas fa-edit"></i></button>
                    <button class="btn btn-sm btn-danger btn-action" onclick="deleteMember(${member.id})"><i class="fas fa-trash"></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Error loading members:', error);
    }
}

function showAddMemberModal() {
    showMemberModal();
}

async function editMember(id) {
    try {
        const response = await fetch(`${API_BASE}/members/${id}`);
        const member = await response.json();
        showMemberModal(member);
    } catch (error) {
        console.error('Error loading member:', error);
    }
}

function showMemberModal(member = null) {
    const modal = createModal({
        id: 'memberModal',
        title: member ? 'Edit Anggota' : 'Tambah Anggota',
        body: `
            <form id="memberForm" enctype="multipart/form-data">
                <input type="hidden" id="memberId" value="${member ? member.id : ''}">
                <div class="mb-3">
                    <label class="form-label">Nama Lengkap *</label>
                    <input type="text" class="form-control" id="memberName" value="${member ? member.name : ''}" required>
                </div>
                <div class="mb-3">
                    <label class="form-label">PIN (Untuk Voting & Upload) *</label>
                    <input type="text" class="form-control" id="memberPin" value="${member ? member.pin || '' : ''}" placeholder="Contoh: 123456" pattern="[0-9]*" inputmode="numeric">
                    <small class="text-muted">Disarankan menggunakan angka (bebas berapa digit)</small>
                </div>
                <div class="mb-3">
                    <label class="form-label">Email</label>
                    <input type="email" class="form-control" id="memberEmail" value="${member ? member.email || '' : ''}">
                </div>
                <div class="mb-3">
                    <label class="form-label">Telepon</label>
                    <input type="text" class="form-control" id="memberPhone" value="${member ? member.phone || '' : ''}">
                </div>
                <div class="mb-3">
                    <label class="form-label">Alamat</label>
                    <textarea class="form-control" id="memberAddress" rows="2">${member ? member.address || '' : ''}</textarea>
                </div>
                <div class="mb-3">
                    <label class="form-label">Jabatan</label>
                    <input type="text" class="form-control" id="memberPosition" value="${member ? member.position || '' : ''}">
                </div>
                <div class="mb-3">
                    <label class="form-label">Tanggal Bergabung</label>
                    <input type="date" class="form-control" id="memberJoinDate" value="${member ? member.join_date || '' : ''}">
                </div>
                <div class="mb-3">
                    <label class="form-label">Foto</label>
                    <input type="file" class="form-control" id="memberPhoto" accept="image/*">
                </div>
                <div class="mb-3">
                    <label class="form-label">Status</label>
                    <select class="form-control" id="memberStatus">
                        <option value="active" ${member && member.status === 'active' ? 'selected' : ''}>Aktif</option>
                        <option value="inactive" ${member && member.status === 'inactive' ? 'selected' : ''}>Tidak Aktif</option>
                    </select>
                </div>
            </form>
        `,
        onSave: async () => {
            const formData = new FormData();
            const id = document.getElementById('memberId').value;
            formData.append('name', document.getElementById('memberName').value);
            formData.append('pin', document.getElementById('memberPin').value.trim());
            formData.append('email', document.getElementById('memberEmail').value);
            formData.append('phone', document.getElementById('memberPhone').value);
            formData.append('address', document.getElementById('memberAddress').value);
            formData.append('position', document.getElementById('memberPosition').value);
            formData.append('join_date', document.getElementById('memberJoinDate').value);
            formData.append('status', document.getElementById('memberStatus').value);
            
            const photoFile = document.getElementById('memberPhoto').files[0];
            if (photoFile) {
                formData.append('photo', photoFile);
            }
            
            try {
                const url = id ? `${API_BASE}/members/${id}` : `${API_BASE}/members`;
                const method = id ? 'PUT' : 'POST';
                
                const response = await fetch(url, {
                    method: method,
                    body: formData
                });
                
                if (response.ok) {
                    bootstrap.Modal.getInstance(document.getElementById('memberModal')).hide();
                    loadMembers();
                    alert('Anggota berhasil ' + (id ? 'diupdate' : 'ditambahkan'));
                } else {
                    try {
                        const errorData = await response.json();
                        alert('Error: ' + errorData.error);
                    } catch (e) {
                        alert('Gagal: Terjadi kesalahan server (Respon bukan JSON).');
                    }
                }
            } catch (error) {
                alert('Error: ' + error.message);
            }
        }
    });
    bootstrap.Modal.getOrCreateInstance(document.getElementById('memberModal')).show();
}

async function deleteMember(id) {
    if (!confirm('Yakin ingin menghapus anggota ini?')) return;
    
    try {
        const response = await fetch(`${API_BASE}/members/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            loadMembers();
            alert('Anggota berhasil dihapus');
        } else {
            alert('Error menghapus anggota');
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// ==================== ACTIVITIES ====================
async function loadActivities() {
    try {
        const response = await fetch(`${API_BASE}/activities`);
        const activities = await response.json();
        
        const tbody = document.getElementById('activitiesTable');
        tbody.innerHTML = '';
        
        if (activities.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">Belum ada kegiatan</td></tr>';
            return;
        }
        
        activities.forEach(activity => {
            const tr = document.createElement('tr');
            const date = activity.date ? new Date(activity.date).toLocaleDateString('id-ID') : '-';
            tr.innerHTML = `
                <td>
                    ${activity.image ? 
                        `<img src="/uploads/${activity.image}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px;">` :
                        '<i class="fas fa-image fa-2x text-muted"></i>'
                    }
                </td>
                <td>${activity.title}</td>
                <td>${date}</td>
                <td>${activity.location || '-'}</td>
                <td><span class="badge bg-${activity.status === 'upcoming' ? 'primary' : activity.status === 'ongoing' ? 'warning' : 'success'}">${activity.status}</span></td>
                <td>
                    <button class="btn btn-sm btn-warning btn-action" onclick="editActivity(${activity.id})"><i class="fas fa-edit"></i></button>
                    <button class="btn btn-sm btn-danger btn-action" onclick="deleteActivity(${activity.id})"><i class="fas fa-trash"></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Error loading activities:', error);
    }
}

function showAddActivityModal() {
    showActivityModal();
}

async function editActivity(id) {
    try {
        const response = await fetch(`${API_BASE}/activities/${id}`);
        const activity = await response.json();
        showActivityModal(activity);
    } catch (error) {
        console.error('Error loading activity:', error);
    }
}

function showActivityModal(activity = null) {
    const modal = createModal({
        id: 'activityModal',
        title: activity ? 'Edit Kegiatan' : 'Tambah Kegiatan',
        body: `
            <form id="activityForm">
                <input type="hidden" id="activityId" value="${activity ? activity.id : ''}">
                <div class="mb-3">
                    <label class="form-label">Judul *</label>
                    <input type="text" class="form-control" id="activityTitle" value="${activity ? activity.title : ''}" required>
                </div>
                <div class="mb-3">
                    <label class="form-label">Deskripsi</label>
                    <textarea class="form-control" id="activityDescription" rows="3">${activity ? activity.description || '' : ''}</textarea>
                </div>
                <div class="mb-3">
                    <label class="form-label">Tanggal</label>
                    <input type="date" class="form-control" id="activityDate" value="${activity ? activity.date || '' : ''}">
                </div>
                <div class="mb-3">
                    <label class="form-label">Lokasi</label>
                    <input type="text" class="form-control" id="activityLocation" value="${activity ? activity.location || '' : ''}">
                </div>
                <div class="mb-3">
                    <label class="form-label">Gambar</label>
                    <input type="file" class="form-control" id="activityImage" accept="image/*">
                </div>
                <div class="mb-3">
                    <label class="form-label">Status</label>
                    <select class="form-control" id="activityStatus">
                        <option value="upcoming" ${activity && activity.status === 'upcoming' ? 'selected' : ''}>Akan Datang</option>
                        <option value="ongoing" ${activity && activity.status === 'ongoing' ? 'selected' : ''}>Berlangsung</option>
                        <option value="completed" ${activity && activity.status === 'completed' ? 'selected' : ''}>Selesai</option>
                    </select>
                </div>
            </form>
        `,
        onSave: async () => {
            const formData = new FormData();
            const id = document.getElementById('activityId').value;
            formData.append('title', document.getElementById('activityTitle').value);
            formData.append('description', document.getElementById('activityDescription').value);
            formData.append('date', document.getElementById('activityDate').value);
            formData.append('location', document.getElementById('activityLocation').value);
            formData.append('status', document.getElementById('activityStatus').value);
            
            const imageFile = document.getElementById('activityImage').files[0];
            if (imageFile) {
                formData.append('image', imageFile);
            }
            
            try {
                const url = id ? `${API_BASE}/activities/${id}` : `${API_BASE}/activities`;
                const method = id ? 'PUT' : 'POST';
                
                const response = await fetch(url, {
                    method: method,
                    body: formData
                });
                
                if (response.ok) {
                    bootstrap.Modal.getInstance(document.getElementById('activityModal')).hide();
                    loadActivities();
                    alert('Kegiatan berhasil ' + (id ? 'diupdate' : 'ditambahkan'));
                } else {
                    try {
                        const errorData = await response.json();
                        alert('Error: ' + errorData.error);
                    } catch (e) {
                        alert('Gagal: Terjadi kesalahan server (Respon bukan JSON).');
                    }
                }
            } catch (error) {
                alert('Error: ' + error.message);
            }
        }
    });
    bootstrap.Modal.getOrCreateInstance(document.getElementById('activityModal')).show();
}

async function deleteActivity(id) {
    if (!confirm('Yakin ingin menghapus kegiatan ini?')) return;
    
    try {
        const response = await fetch(`${API_BASE}/activities/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            loadActivities();
            alert('Kegiatan berhasil dihapus');
        } else {
            alert('Error menghapus kegiatan');
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// ==================== NEWS ====================
async function loadNews() {
    try {
        const response = await fetch(`${API_BASE}/news`);
        const news = await response.json();
        
        const tbody = document.getElementById('newsTable');
        tbody.innerHTML = '';
        
        if (news.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center">Belum ada berita</td></tr>';
            return;
        }
        
        news.forEach(item => {
            const tr = document.createElement('tr');
            const date = new Date(item.published_at).toLocaleDateString('id-ID');
            tr.innerHTML = `
                <td>
                    ${item.image ? 
                        `<img src="/uploads/${item.image}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px;">` :
                        '<i class="fas fa-image fa-2x text-muted"></i>'
                    }
                </td>
                <td>${item.title}</td>
                <td>${item.author || '-'}</td>
                <td>${date}</td>
                <td>
                    <button class="btn btn-sm btn-warning btn-action" onclick="editNews(${item.id})"><i class="fas fa-edit"></i></button>
                    <button class="btn btn-sm btn-danger btn-action" onclick="deleteNews(${item.id})"><i class="fas fa-trash"></i></button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (error) {
        console.error('Error loading news:', error);
    }
}

function showAddNewsModal() {
    showNewsModal();
}

async function editNews(id) {
    try {
        const response = await fetch(`${API_BASE}/news/${id}`);
        const news = await response.json();
        showNewsModal(news);
    } catch (error) {
        console.error('Error loading news:', error);
    }
}

function showNewsModal(news = null) {
    const modal = createModal({
        id: 'newsModal',
        title: news ? 'Edit Berita' : 'Tambah Berita',
        body: `
            <form id="newsForm">
                <input type="hidden" id="newsId" value="${news ? news.id : ''}">
                <div class="mb-3">
                    <label class="form-label">Judul *</label>
                    <input type="text" class="form-control" id="newsTitle" value="${news ? news.title : ''}" required>
                </div>
                <div class="mb-3">
                    <label class="form-label">Konten</label>
                    <textarea class="form-control" id="newsContent" rows="5">${news ? news.content || '' : ''}</textarea>
                </div>
                <div class="mb-3">
                    <label class="form-label">Penulis</label>
                    <input type="text" class="form-control" id="newsAuthor" value="${news ? news.author || '' : ''}">
                </div>
                <div class="mb-3">
                    <label class="form-label">Gambar</label>
                    <input type="file" class="form-control" id="newsImage" accept="image/*">
                </div>
            </form>
        `,
        onSave: async () => {
            const formData = new FormData();
            const id = document.getElementById('newsId').value;
            formData.append('title', document.getElementById('newsTitle').value);
            formData.append('content', document.getElementById('newsContent').value);
            formData.append('author', document.getElementById('newsAuthor').value);
            
            const imageFile = document.getElementById('newsImage').files[0];
            if (imageFile) {
                formData.append('image', imageFile);
            }
            
            try {
                const url = id ? `${API_BASE}/news/${id}` : `${API_BASE}/news`;
                const method = id ? 'PUT' : 'POST';
                
                const response = await fetch(url, {
                    method: method,
                    body: formData
                });
                
                if (response.ok) {
                    bootstrap.Modal.getInstance(document.getElementById('newsModal')).hide();
                    loadNews();
                    alert('Berita berhasil ' + (id ? 'diupdate' : 'ditambahkan'));
                } else {
                    try {
                        const errorData = await response.json();
                        alert('Error: ' + errorData.error);
                    } catch (e) {
                        alert('Gagal: Terjadi kesalahan server (Respon bukan JSON).');
                    }
                }
            } catch (error) {
                alert('Error: ' + error.message);
            }
        }
    });
    bootstrap.Modal.getOrCreateInstance(document.getElementById('newsModal')).show();
}

async function deleteNews(id) {
    if (!confirm('Yakin ingin menghapus berita ini?')) return;
    
    try {
        const response = await fetch(`${API_BASE}/news/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            loadNews();
            alert('Berita berhasil dihapus');
        } else {
            alert('Error menghapus berita');
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// ==================== FINANCE ====================
async function loadFinance() {
    try {
        const response = await fetch(`${API_BASE}/finance`);
        const transactions = await response.json();
        
        const tbody = document.getElementById('financeTable');
        tbody.innerHTML = '';
        
        let income = 0;
        let expense = 0;

        if (transactions.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="text-center">Belum ada data transaksi</td></tr>';
        } else {
            // Sort by date descending
            transactions.sort((a, b) => new Date(b.date) - new Date(a.date));
            
            transactions.forEach(item => {
                const amount = parseFloat(item.amount);
                if (item.type === 'income') income += amount;
                else expense += amount;

                const tr = document.createElement('tr');
                const date = new Date(item.date).toLocaleDateString('id-ID');
                const formattedAmount = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(amount);
                
                tr.innerHTML = `
                    <td>${date}</td>
                    <td>${item.description}</td>
                    <td><span class="badge bg-${item.type === 'income' ? 'success' : 'danger'}">${item.type === 'income' ? 'Pemasukan' : 'Pengeluaran'}</span></td>
                    <td class="${item.type === 'income' ? 'text-success' : 'text-danger'} fw-bold">${formattedAmount}</td>
                    <td>
                        <button class="btn btn-sm btn-danger btn-action" onclick="deleteFinance(${item.id})"><i class="fas fa-trash"></i></button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }

        // Update Summary Cards
        document.getElementById('totalIncome').textContent = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(income);
        document.getElementById('totalExpense').textContent = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(expense);
        document.getElementById('currentBalance').textContent = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(income - expense);

    } catch (error) {
        console.error('Error loading finance:', error);
    }
}

function showAddFinanceModal() {
    const modal = createModal({
        id: 'financeModal',
        title: 'Catat Transaksi Baru',
        body: `
            <form id="financeForm">
                <div class="mb-3">
                    <label class="form-label">Jenis Transaksi</label>
                    <select class="form-control" id="financeType">
                        <option value="income">Pemasukan (Uang Masuk)</option>
                        <option value="expense">Pengeluaran (Uang Keluar)</option>
                    </select>
                </div>
                <div class="mb-3">
                    <label class="form-label">Keterangan</label>
                    <input type="text" class="form-control" id="financeDesc" placeholder="Contoh: Iuran Warga, Beli Konsumsi" required>
                </div>
                <div class="mb-3">
                    <label class="form-label">Nominal (Rp)</label>
                    <input type="number" class="form-control" id="financeAmount" placeholder="0" required>
                </div>
                <div class="mb-3">
                    <label class="form-label">Tanggal</label>
                    <input type="date" class="form-control" id="financeDate" value="${new Date().toISOString().split('T')[0]}" required>
                </div>
            </form>
        `,
        onSave: async () => {
            const formData = {
                type: document.getElementById('financeType').value,
                description: document.getElementById('financeDesc').value,
                amount: document.getElementById('financeAmount').value,
                date: document.getElementById('financeDate').value
            };
            
            try {
                const response = await fetch(`${API_BASE}/finance`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(formData)
                });
                
                if (response.ok) {
                    bootstrap.Modal.getInstance(document.getElementById('financeModal')).hide();
                    loadFinance();
                    alert('Transaksi berhasil dicatat');
                } else {
                    try {
                        const errorData = await response.json();
                        alert('Error: ' + errorData.error);
                    } catch (e) {
                        alert('Gagal: Rute API Keuangan belum dibuat di server.js');
                    }
                }
            } catch (error) {
                alert('Error: ' + error.message);
            }
        }
    });
    bootstrap.Modal.getOrCreateInstance(document.getElementById('financeModal')).show();
}

async function deleteFinance(id) {
    if (!confirm('Yakin ingin menghapus data transaksi ini?')) return;
    try {
        const response = await fetch(`${API_BASE}/finance/${id}`, { method: 'DELETE' });
        if (response.ok) {
            loadFinance();
            alert('Data berhasil dihapus');
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// ==================== GALLERY ====================
async function loadGallery() {
    try {
        const response = await fetch(`${API_BASE}/gallery`);
        const gallery = await response.json();
        
        const container = document.getElementById('galleryTable');
        container.innerHTML = '';
        
        if (gallery.length === 0) {
            container.innerHTML = '<div class="col-12 text-center py-5">Belum ada foto di galeri</div>';
            return;
        }
        
        gallery.forEach(item => {
            const col = document.createElement('div');
            col.className = 'col-md-3';
            col.innerHTML = `
                <div class="card">
                    <img src="/uploads/${item.filename}" class="card-img-top" style="height: 200px; object-fit: cover;">
                    <div class="card-body">
                        <h6 class="card-title">${item.title || 'Tanpa Judul'}</h6>
                        <p class="card-text small text-muted">${item.description || ''}</p>
                        <button class="btn btn-sm btn-danger w-100" onclick="deleteGallery(${item.id})"><i class="fas fa-trash"></i> Hapus</button>
                    </div>
                </div>
            `;
            container.appendChild(col);
        });
    } catch (error) {
        console.error('Error loading gallery:', error);
    }
}

async function deleteGallery(id) {
    if (!confirm('Yakin ingin menghapus foto ini?')) return;
    
    try {
        const response = await fetch(`${API_BASE}/gallery/${id}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            loadGallery();
            alert('Foto berhasil dihapus');
        } else {
            alert('Error menghapus foto');
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// ==================== MODAL HELPER ====================
function createModal({id, title, body, onSave}) {
    let modalElement = document.getElementById(id);
    if (modalElement) {
        modalElement.remove();
    }
    
    modalElement = document.createElement('div');
    modalElement.className = 'modal fade';
    modalElement.id = id;
    modalElement.innerHTML = `
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <div class="modal-header">
                    <h5 class="modal-title">${title}</h5>
                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                </div>
                <div class="modal-body">
                    ${body}
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Batal</button>
                    <button type="button" class="btn btn-primary" onclick="save${id.charAt(0).toUpperCase() + id.slice(1)}()">Simpan</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modalElement);
    
    window[`save${id.charAt(0).toUpperCase() + id.slice(1)}`] = onSave;
    
    return modalElement;
}
