// API Base URL

const API_BASE = 'http://localhost:3000/api';



// ==================== INJECT STYLES FOR ANIMATIONS ====================

const styleSheet = document.createElement("style");

styleSheet.textContent = `

    .reveal-element {

        opacity: 0;

        transform: translateY(30px);

        transition: all 0.8s cubic-bezier(0.5, 0, 0, 1);

    }

    .reveal-element.visible {

        opacity: 1;

        transform: translateY(0);

    }

    .back-to-top {

        position: fixed;

        bottom: 30px;

        left: 30px;

        z-index: 999;

        opacity: 0;

        visibility: hidden;

        transition: all 0.3s;

    }

    .back-to-top.show { opacity: 1; visibility: visible; }

    #visionMissionSection {

        display: none;

        opacity: 0;

        transform: translateY(20px);

        transition: all 0.8s ease;

    }

    #visionMissionSection.show {

        display: block;

        opacity: 1;

        transform: translateY(0);

    }

`;

document.head.appendChild(styleSheet);







// ==================== LOADING SCREEN ====================

window.addEventListener('load', function() {

    setTimeout(function() {

        document.getElementById('loader').classList.add('hidden');

    }, 500);

    loadAllData();

});



// ==================== SPLASH SCREEN FUNCTION ====================

function enterWebsite() {

    const visionMissionSection = document.getElementById('visionMissionSection');

    if (visionMissionSection) {

        visionMissionSection.classList.add('show');

    }

}



function continueToWebsite() {

    const splashScreen = document.getElementById('splashScreen');

    if (splashScreen) {

        splashScreen.classList.add('fade-out');

        setTimeout(() => {

            splashScreen.style.display = 'none';

        }, 800);

    }

}



// ==================== CAROUSEL NAVIGATION ====================

const carouselSections = ['about', 'members', 'activities', 'news', 'finance', 'poll', 'gallery'];

let currentCarouselIndex = 0;



function updateCarousel() {

    const container = document.getElementById('carouselContainer');

    if (container) {

        const translateX = -currentCarouselIndex * 100;

        container.style.transform = `translateX(${translateX}%)`;

        

        // Update nav buttons

        const prevBtn = document.getElementById('carouselPrev');

        const nextBtn = document.getElementById('carouselNext');

        if (prevBtn) prevBtn.disabled = currentCarouselIndex === 0;

        if (nextBtn) nextBtn.disabled = currentCarouselIndex === carouselSections.length - 1;

    }

}



function goToCarouselSection(index) {

    if (index >= 0 && index < carouselSections.length) {

        currentCarouselIndex = index;

        updateCarousel();

    }

}



// Initialize carousel and navigation after DOM is ready

document.addEventListener('DOMContentLoaded', () => {

    updateCarousel();

    

    // Carousel Styling (Box & Radius)

    const carouselContainer = document.getElementById('carouselContainer');

    if (carouselContainer && carouselContainer.parentElement) {

        const wrapper = carouselContainer.parentElement;

        wrapper.style.borderRadius = '20px';

        wrapper.style.backgroundColor = '#ffffff';

        wrapper.style.padding = '20px';

        wrapper.style.boxShadow = '0 10px 30px rgba(0,0,0,0.15)';

        wrapper.style.overflow = 'hidden';

    }



    // Carousel navigation buttons

    document.getElementById('carouselPrev')?.addEventListener('click', () => {

        if (currentCarouselIndex > 0) {

            currentCarouselIndex--;

            updateCarousel();

        }

    });



    document.getElementById('carouselNext')?.addEventListener('click', () => {

        if (currentCarouselIndex < carouselSections.length - 1) {

            currentCarouselIndex++;

            updateCarousel();

        }

    });



    // Navbar navigation

    document.querySelectorAll('a[href^="#"]').forEach(anchor => {

        anchor.addEventListener('click', function (e) {

            e.preventDefault();

            const href = this.getAttribute('href');

            const targetId = href.substring(1);

            

            // Contact opens modal now

            if (targetId === 'contact') {

                new bootstrap.Modal(document.getElementById('contactModal')).show();

                return;

            }

            

            // Contact dan home tetap smooth scroll

            if (targetId === 'home' || href === '#') {

                const target = document.querySelector(href);

                if (target) {

                    target.scrollIntoView({

                        behavior: 'smooth',

                        block: 'start'

                    });

                }

                return;

            }

            

            // Section lain menggunakan carousel

            const index = carouselSections.indexOf(targetId);

            if (index !== -1) {

                goToCarouselSection(index);

            }

        });

    });



    // Setup Contact Us FAB and Modal

    setupContactUs();

    

    // Setup Secret PINs (Hidden by default, triple click label to show)

    setupSecretPin('photoUploader', 'photoPIN');



    // Setup Back to Top

    setupBackToTop();



    // Setup Admin Panel Security (Voice/Password)

    setupAdminSecurity();



    // Setup ClickSpark Effect

    initClickSpark();

});



function setupContactUs() {

    // Create Floating Action Button

    const fab = document.createElement('div');

    fab.innerHTML = `

        <button id="contactFab" class="btn btn-primary rounded-circle shadow-lg d-flex align-items-center justify-content-center" style="position: fixed; bottom: 30px; right: 30px; width: 60px; height: 60px; z-index: 1000; border: none; background: linear-gradient(135deg, var(--primary-color, #2563eb), var(--secondary-color, #8b5cf6));">

            <i class="fas fa-comment-dots fa-2x text-white"></i>

        </button>

    `;

    document.body.appendChild(fab);



    // Create Modal Structure

    const modalHtml = `

    <div class="modal fade" id="contactModal" tabindex="-1">

        <div class="modal-dialog modal-dialog-centered">

            <div class="modal-content">

                <div class="modal-header">

                    <h5 class="modal-title">Hubungi Kami</h5>

                    <button type="button" class="btn-close" data-bs-dismiss="modal"></button>

                </div>

                <div class="modal-body" id="contactModalBody"></div>

            </div>

        </div>

    </div>`;

    document.body.insertAdjacentHTML('beforeend', modalHtml);



    // Move existing form to modal

    const form = document.getElementById('contactForm');

    if (form) {

        // Hide the original section container

        const section = form.closest('section') || document.getElementById('contact');

        if (section) section.style.display = 'none';

        document.getElementById('contactModalBody').appendChild(form);

    }



    // FAB Click Event

    document.getElementById('contactFab').addEventListener('click', () => {

        new bootstrap.Modal(document.getElementById('contactModal')).show();

    });

}



function setupSecretPin(triggerInputId, pinInputId) {

    const pinInput = document.getElementById(pinInputId);

    const triggerInput = document.getElementById(triggerInputId);

    

    if (pinInput && triggerInput) {

        const wrapper = pinInput.closest('.mb-3') || pinInput.parentElement;

        wrapper.style.display = 'none'; // Hide by default

        

        // Find label of trigger input to use as click target

        const triggerWrapper = triggerInput.closest('.mb-3') || triggerInput.parentElement;

        const label = triggerWrapper.querySelector('label');

        const target = label || triggerInput;

        

        if (target) {

            target.style.cursor = 'pointer';

            target.title = 'Klik 3x untuk akses admin';

            

            let clicks = 0;

            target.addEventListener('click', (e) => {

                if (target === label) e.preventDefault();

                clicks++;

                if (clicks === 3) { // Triple click to reveal

                    wrapper.style.display = 'block';

                    clicks = 0;

                }

                setTimeout(() => clicks = 0, 1000);

            });

        }

    }

}



// ==================== ANIMATION OBSERVER ====================

const scrollObserver = new IntersectionObserver((entries) => {

    entries.forEach(entry => {

        if (entry.isIntersecting) {

            entry.target.classList.add('visible');

            scrollObserver.unobserve(entry.target); // Only animate once

        }

    });

}, { threshold: 0.1 });



function observeElements(elements) {

    elements.forEach((el, index) => {

        // Add slight delay for staggered effect

        el.style.transitionDelay = `${index * 100}ms`;

        scrollObserver.observe(el);

    });

}



function setupBackToTop() {

    const btn = document.createElement('button');

    btn.className = 'btn btn-secondary rounded-circle shadow back-to-top';

    btn.innerHTML = '<i class="fas fa-arrow-up"></i>';

    btn.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });

    document.body.appendChild(btn);



    window.addEventListener('scroll', () => {

        if (window.scrollY > 300) btn.classList.add('show');

        else btn.classList.remove('show');

    });

}



// ==================== EFFECT SCROLL NAVBAR ====================

window.addEventListener('scroll', function() {

    const navbar = document.querySelector('.navbar');

    if (navbar) {

        if (window.scrollY > 50) {

            navbar.style.padding = '10px 0';

            navbar.style.background = 'linear-gradient(135deg, rgba(37,99,235,0.95), rgba(139,92,246,0.95))';

        } else {

            navbar.style.padding = '15px 0';

            navbar.style.background = 'linear-gradient(135deg, var(--primary-color), var(--secondary-color))';

        }

    }

});



// ==================== LOAD ALL DATA ====================

async function loadAllData() {

    await Promise.all([

        loadMembers(),

        loadActivities(),

        loadNews(),

        loadGallery(),

        loadPollData(),

        loadFinanceData()

    ]);

    updateCounts();

}



function updateCounts() {

    const memberCount = document.querySelectorAll('#membersContainer .member-card').length;

    const activityCount = document.querySelectorAll('#activitiesContainer .activity-card').length;

    const galleryCount = document.querySelectorAll('#galleryContainer .gallery-item').length;

    

    document.getElementById('memberCount').textContent = memberCount;

    document.getElementById('activityCount').textContent = activityCount;

    document.getElementById('galleryCount').textContent = galleryCount;

}



// ==================== MEMBERS ====================

async function loadMembers() {

    try {

        const response = await fetch(`${API_BASE}/members`);

        const members = await response.json();

        

        const container = document.getElementById('membersContainer');

        const emptyState = document.getElementById('membersEmpty');

        

        if (members.length === 0) {

            container.style.display = 'none';

            emptyState.style.display = 'block';

            return;

        }

        

        container.style.display = 'flex';

        emptyState.style.display = 'none';

        container.innerHTML = '';

        

        members.forEach(member => {

            const card = document.createElement('div');

            card.className = 'col-md-6 col-lg-4 reveal-element';

            card.innerHTML = `

                <div class="card member-card">

                    ${member.photo ? 

                        `<img src="/uploads/${member.photo}" class="card-img-top" alt="${member.name}">` :

                        `<div class="bg-light d-flex align-items-center justify-content-center" style="height: 250px;">

                            <i class="fas fa-user fa-5x text-muted"></i>

                        </div>`

                    }

                    <div class="card-body">

                        <h5 class="card-title">${member.name}</h5>

                        ${member.position ? `<p class="text-primary mb-1"><strong>${member.position}</strong></p>` : ''}

                        ${member.attendance_status ? `<p class="mb-1"><span class="badge bg-${member.attendance_status === 'hadir' ? 'success' : member.attendance_status === 'izin' ? 'warning' : 'secondary'}">${member.attendance_status}</span></p>` : ''}

                        ${member.phone ? `<p class="text-muted mb-1"><i class="fas fa-phone"></i> ${member.phone}</p>` : ''}

                        ${member.email ? `<p class="text-muted mb-1"><i class="fas fa-envelope"></i> ${member.email}</p>` : ''}

                        <button class="btn btn-sm btn-outline-primary mt-2" onclick="showAttendanceModal(${member.id}, '${member.name.replace(/'/g, "\\'")}')">

                            <i class="fas fa-user-check"></i> Update Kehadiran

                        </button>

                    </div>

                </div>

            `;

            container.appendChild(card);

        });



        // Trigger animation

        observeElements(container.querySelectorAll('.reveal-element'));

    } catch (error) {

        console.error('Error loading members:', error);

    }

}



// ==================== ACTIVITIES ====================

async function loadActivities() {

    try {

        const response = await fetch(`${API_BASE}/activities`);

        const activities = await response.json();

        

        const container = document.getElementById('activitiesContainer');

        const emptyState = document.getElementById('activitiesEmpty');

        

        if (activities.length === 0) {

            container.style.display = 'none';

            emptyState.style.display = 'block';

            return;

        }

        

        container.style.display = 'flex';

        emptyState.style.display = 'none';

        container.innerHTML = '';

        

        activities.slice(0, 6).forEach(activity => {

            const card = document.createElement('div');

            card.className = 'col-md-6 col-lg-4 reveal-element';

            const date = activity.date ? new Date(activity.date).toLocaleDateString('id-ID', { 

                year: 'numeric', 

                month: 'long', 

                day: 'numeric' 

            }) : 'Tanggal belum ditentukan';

            

            card.innerHTML = `

                <div class="card activity-card">

                    ${activity.image ? 

                        `<img src="/uploads/${activity.image}" class="card-img-top" alt="${activity.title}">` :

                        `<div class="bg-light d-flex align-items-center justify-content-center" style="height: 200px;">

                            <i class="fas fa-calendar-alt fa-3x text-muted"></i>

                        </div>`

                    }

                    <div class="card-body">

                        <h5 class="card-title">${activity.title}</h5>

                        <p class="card-text">${activity.description || ''}</p>

                        ${activity.location ? `<p class="text-muted mb-2"><i class="fas fa-map-marker-alt"></i> ${activity.location}</p>` : ''}

                        <small class="text-muted"><i class="far fa-calendar"></i> ${date}</small>

                    </div>

                </div>

            `;

            container.appendChild(card);

        });



        // Trigger animation

        observeElements(container.querySelectorAll('.reveal-element'));

    } catch (error) {

        console.error('Error loading activities:', error);

    }

}



// ==================== NEWS ====================

async function loadNews() {

    try {

        const response = await fetch(`${API_BASE}/news`);

        const news = await response.json();

        

        const container = document.getElementById('newsContainer');

        const emptyState = document.getElementById('newsEmpty');

        

        if (news.length === 0) {

            container.style.display = 'none';

            emptyState.style.display = 'block';

            return;

        }

        

        container.style.display = 'flex';

        emptyState.style.display = 'none';

        container.innerHTML = '';

        

        news.slice(0, 2).forEach(item => {

            const card = document.createElement('div');

            card.className = 'col-lg-6 reveal-element';

            const date = new Date(item.published_at).toLocaleDateString('id-ID', { 

                year: 'numeric', 

                month: 'long', 

                day: 'numeric' 

            });

            

            card.innerHTML = `

                <div class="card news-card">

                    ${item.image ? 

                        `<img src="/uploads/${item.image}" class="card-img-top" alt="${item.title}">` :

                        `<div class="bg-light d-flex align-items-center justify-content-center" style="height: 200px;">

                            <i class="fas fa-newspaper fa-3x text-muted"></i>

                        </div>`

                    }

                    <div class="card-body">

                        <h5 class="card-title">${item.title}</h5>

                        <p class="card-text">${item.content ? item.content.substring(0, 150) + '...' : ''}</p>

                        <small class="text-muted"><i class="far fa-calendar"></i> ${date}</small>

                    </div>

                </div>

            `;

            container.appendChild(card);

        });



        // Trigger animation

        observeElements(container.querySelectorAll('.reveal-element'));

    } catch (error) {

        console.error('Error loading news:', error);

    }

}



// ==================== FINANCE ====================

async function loadFinanceData() {

    try {

        const response = await fetch(`${API_BASE}/finance`);

        const transactions = await response.json();

        

        let income = 0;

        let expense = 0;

        

        // Calculate totals

        transactions.forEach(item => {

            const amount = parseFloat(item.amount);

            if (item.type === 'income') income += amount;

            else expense += amount;

        });

        

        // Update Balance Display

        const balance = income - expense;

        const balanceEl = document.getElementById('publicBalance');

        if (balanceEl) {

            balanceEl.textContent = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(balance);

        }

        

        // Update Table (Show last 5 transactions)

        const tbody = document.getElementById('publicFinanceTable');

        if (tbody) {

            tbody.innerHTML = '';

            transactions.sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5).forEach(item => {

                const tr = document.createElement('tr');

                tr.innerHTML = `

                    <td>${new Date(item.date).toLocaleDateString('id-ID')}</td>

                    <td>${item.description}</td>

                    <td><span class="badge bg-${item.type === 'income' ? 'success' : 'danger'}">${item.type === 'income' ? 'Masuk' : 'Keluar'}</span></td>

                    <td class="text-end ${item.type === 'income' ? 'text-success' : 'text-danger'} fw-bold">${new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(item.amount)}</td>

                `;

                tbody.appendChild(tr);

            });

        }

    } catch (error) {

        console.error('Error loading finance data:', error);

    }

}



// ==================== GALLERY ====================

let selectedFiles = [];

let uploadModal;



async function loadGallery() {

    try {

        const response = await fetch(`${API_BASE}/gallery`);

        const gallery = await response.json();

        

        const container = document.getElementById('galleryContainer');

        const emptyState = document.getElementById('galleryEmpty');

        

        if (gallery.length === 0) {

            container.style.display = 'none';

            emptyState.style.display = 'block';

            return;

        }

        

        container.style.display = 'flex';

        emptyState.style.display = 'none';

        container.innerHTML = '';

        

        gallery.forEach(item => {

            const galleryItem = document.createElement('div');

            galleryItem.className = 'col-md-4 gallery-item reveal-element';

            galleryItem.innerHTML = `

                <img src="/uploads/${item.filename}" alt="${item.title || 'Gallery'}">

                <div class="gallery-overlay">

                    <div>

                        <h5 class="text-white">${item.title || 'Tanpa Judul'}</h5>

                        ${item.description ? `<p class="text-white-50 mb-0">${item.description}</p>` : ''}

                        ${item.uploaded_by ? `<small class="text-white-50"><i class="fas fa-user"></i> ${item.uploaded_by}</small>` : ''}

                    </div>

                </div>

            `;

            

            galleryItem.addEventListener('click', function() {

                showLightbox(item);

            });

            

            container.appendChild(galleryItem);

        });



        // Trigger animation

        observeElements(container.querySelectorAll('.reveal-element'));

    } catch (error) {

        console.error('Error loading gallery:', error);

    }

}



function showLightbox(item) {

    const overlay = document.createElement('div');

    overlay.style.cssText = `

        position: fixed;

        top: 0;

        left: 0;

        width: 100%;

        height: 100%;

        background: rgba(0,0,0,0.9);

        display: flex;

        justify-content: center;

        align-items: center;

        z-index: 9999;

        cursor: pointer;

    `;

    

    const img = document.createElement('img');

    img.src = `/uploads/${item.filename}`;

    img.style.cssText = `

        max-width: 90%;

        max-height: 90%;

        border-radius: 10px;

        box-shadow: 0 0 30px rgba(255,255,255,0.3);

    `;

    

    overlay.appendChild(img);

    document.body.appendChild(overlay);

    

    overlay.addEventListener('click', function() {

        this.remove();

    });

}



// Upload Gallery

const uploadArea = document.getElementById('uploadArea');

const fileInput = document.getElementById('galleryUpload');

const uploadModalElement = document.getElementById('uploadModal');



if (uploadArea && fileInput) {

    uploadArea.addEventListener('click', () => fileInput.click());

    uploadArea.addEventListener('dragover', (e) => {

        e.preventDefault();

        uploadArea.classList.add('dragover');

    });

    uploadArea.addEventListener('dragleave', () => {

        uploadArea.classList.remove('dragover');

    });

    uploadArea.addEventListener('drop', (e) => {

        e.preventDefault();

        uploadArea.classList.remove('dragover');

        handleFiles(e.dataTransfer.files);

    });



    fileInput.addEventListener('change', (e) => {

        handleFiles(e.target.files);

    });

}



function handleFiles(files) {

    selectedFiles = Array.from(files).filter(file => file.type.startsWith('image/'));

    if (selectedFiles.length > 0) {

        uploadModal = new bootstrap.Modal(uploadModalElement);

        uploadModal.show();

    }

}



const confirmUploadBtn = document.getElementById('confirmUpload');

if (confirmUploadBtn) {

    confirmUploadBtn.addEventListener('click', async () => {

        if (selectedFiles.length === 0) return;

        

        const pin = document.getElementById('photoPIN').value.trim();

        if (!pin) {

            alert('Mohon masukkan PIN anggota untuk upload foto');

            return;

        }

        

        const title = document.getElementById('photoTitle').value;

        const description = document.getElementById('photoDescription').value;

        const uploader = document.getElementById('photoUploader').value;

        

        for (const file of selectedFiles) {

            const formData = new FormData();

            formData.append('image', file);

            formData.append('title', title);

            formData.append('description', description);

            formData.append('uploaded_by', uploader);

            formData.append('pin', pin);

            

            try {

                const response = await fetch(`${API_BASE}/gallery`, {

                    method: 'POST',

                    body: formData

                });

                

                if (response.ok) {

                    const result = await response.json();

                    console.log('Uploaded:', result);

                } else {

                    const error = await response.json();

                    alert('Error: ' + (error.error || 'PIN tidak valid atau ada kesalahan'));

                    return;

                }

            } catch (error) {

                console.error('Error uploading:', error);

                alert('Error uploading file: ' + file.name);

                return;

            }

        }

        

        uploadModal.hide();

        document.getElementById('uploadForm').reset();

        selectedFiles = [];

        fileInput.value = '';

        

        setTimeout(() => {

            loadGallery();

            updateCounts();

        }, 500);

    });

}



// ==================== ATTENDANCE ====================

function showAttendanceModal(memberId, memberName) {

    document.getElementById('attendanceMemberId').value = memberId;

    document.getElementById('attendanceMemberName').value = memberName;

    const modal = new bootstrap.Modal(document.getElementById('attendanceModal'));

    modal.show();

}



const confirmAttendanceBtn = document.getElementById('confirmAttendance');

if (confirmAttendanceBtn) {

    confirmAttendanceBtn.addEventListener('click', async function() {

        const memberId = document.getElementById('attendanceMemberId').value;

        const status = document.getElementById('attendanceStatus').value;

        

        try {

            const response = await fetch(`${API_BASE}/members/${memberId}`, {

                method: 'PUT',

                headers: { 'Content-Type': 'application/json' },

                body: JSON.stringify({

                    attendance_status: status,

                    attendance_status_only: 'true'

                })

            });

            

            if (response.ok) {

                bootstrap.Modal.getInstance(document.getElementById('attendanceModal')).hide();

                loadMembers();

                alert('Status kehadiran berhasil diupdate!');

            } else {

                const error = await response.json();

                alert('Error: ' + (error.error || 'Gagal update kehadiran'));

            }

        } catch (error) {

            console.error('Error updating attendance:', error);

            alert('Error: ' + error.message);

        }

    });

}



// ==================== CONTACT FORM ====================

const contactForm = document.getElementById('contactForm');

if (contactForm) {

    contactForm.addEventListener('submit', function(e) {

        e.preventDefault();

        

        const successMsg = document.createElement('div');

        successMsg.className = 'alert alert-success mt-3';

        successMsg.innerHTML = '<i class="fas fa-check-circle"></i> Pesan Anda berhasil dikirim! Kami akan segera menghubungi Anda.';

        

        this.appendChild(successMsg);

        this.reset();

        

        setTimeout(() => {

            successMsg.remove();

        }, 5000);

    });

}



// ==================== POLLING ====================

async function loadPollData() {

    try {

        const response = await fetch(`${API_BASE}/activities`);

        const activities = await response.json();

        updatePollDisplay(activities);

    } catch (error) {

        console.error('Error loading poll data:', error);

    }

}



function updatePollDisplay(activities) {
    const pollContainer = document.getElementById('pollContainer');
    if (!pollContainer) return;

    pollContainer.innerHTML = '';

    activities.forEach(activity => {
        if (activity.poll_question) {
            const pollCard = document.createElement('div');
            pollCard.className = 'card mb-3';
            pollCard.innerHTML = `
                <div class="card-body">
                    <h5 class="card-title">${activity.poll_question}</h5>
                    <div class="poll-options">
                        ${activity.poll_options ? activity.poll_options.map((option, index) =>
                            `<button class="btn btn-outline-primary me-2 mb-2" onclick="votePoll(${activity.id}, ${index})">${option}</button>`
                        ).join('') : ''}
                    </div>
                </div>
            `;
            pollContainer.appendChild(pollCard);
        }
    });
}

function votePoll(activityId, optionIndex) {
    // Implement voting logic here
    console.log(`Voted for activity ${activityId}, option ${optionIndex}`);
}

// ==================== ADMIN SECURITY ====================

function setupAdminSecurity() {
    // 1. Cari Footer (jika tidak ada, buat baru)
    let footer = document.querySelector('footer');
    if (!footer) {
        footer = document.createElement('footer');
        footer.className = 'bg-dark text-white text-center py-3 mt-5';
        footer.innerHTML = '<p>&copy; 2024 Website Katar. All rights reserved.</p>';
        document.body.appendChild(footer);
    }

    // 2. Tambahkan link tersembunyi di footer
    const adminLink = document.createElement('a');
    adminLink.href = '/admin.html';
    adminLink.style.cssText = `
        position: absolute;
        bottom: 10px;
        right: 10px;
        font-size: 10px;
        color: transparent;
        text-decoration: none;
        cursor: pointer;
    `;
    adminLink.textContent = 'Admin';
    adminLink.title = 'Klik untuk masuk admin';

    // Buat footer relative positioned
    footer.style.position = 'relative';
    footer.appendChild(adminLink);

    // 3. Setup voice recognition untuk akses admin
    let recognition;
    let isListening = false;

    function startVoiceRecognition() {
        if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
            console.log('Voice recognition not supported');
            return;
        }

        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'id-ID'; // Indonesian language

        recognition.onstart = function() {
            isListening = true;
            console.log('Voice recognition started');
        };

        recognition.onresult = function(event) {
            const transcript = event.results[0][0].transcript.toLowerCase();
            console.log('Voice input:', transcript);

            // Check for admin access phrases
            if (transcript.includes('buka admin') || transcript.includes('admin panel') || transcript.includes('akses admin')) {
                window.location.href = '/admin.html';
            }
        };

        recognition.onerror = function(event) {
            console.error('Voice recognition error:', event.error);
        };

        recognition.onend = function() {
            isListening = false;
            console.log('Voice recognition ended');
        };

        recognition.start();
    }

    // 4. Setup keyboard shortcut (Ctrl+Shift+A)
    document.addEventListener('keydown', function(e) {
        if (e.ctrlKey && e.shiftKey && e.key === 'A') {
            e.preventDefault();
            window.location.href = '/admin.html';
        }
    });

    // 5. Setup triple click on footer untuk voice recognition
    let footerClicks = 0;
    footer.addEventListener('click', function(e) {
        // Only count clicks on the footer itself, not on links
        if (e.target === footer || e.target === footer.querySelector('p')) {
            footerClicks++;
            if (footerClicks === 3) {
                startVoiceRecognition();
                footerClicks = 0;
            }
            setTimeout(() => footerClicks = 0, 2000);
        }
    });

    // 6. Setup password prompt sebagai fallback
    adminLink.addEventListener('click', function(e) {
        e.preventDefault();
        const password = prompt('Masukkan password admin:');
        if (password === 'admin123') { // Simple password check
            window.location.href = '/admin.html';
        } else if (password !== null) {
            alert('Password salah!');
        }
    });
}

// ==================== CLICK SPARK EFFECT ====================

let clickSparkInstance;

function initClickSpark() {
    clickSparkInstance = new ClickSpark({
        particleCount: 7,
        particleSize: 12,
        speed: 8,
        sizeVariation: 5,
        directionVariation: 0.5,
        color: 'random',
        duration: 400,
        easing: 'ease-out',
        particleType: 'circle'
    });

    // Add click event to document
    document.addEventListener('click', function(e) {
        if (clickSparkInstance) {
            clickSparkInstance.createParticles(e);
        }
    });
}
