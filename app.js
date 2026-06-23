// Application Logic - My Mechanic Premium Car Service

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initBookingForm();
    initPackageSelector();
    initVideoModal();
    initGallery();
    initSmoothScrollAndActiveTabs();
    initFaqAccordion();
    initScrollReveal();
    initStatCounters();
});

/* ==========================================================================
   0. Scroll Reveal Animations
   ========================================================================== */
function initScrollReveal() {
    // Add reveal class to key elements
    const revealTargets = document.querySelectorAll(
        'section > div > h2, .precision-shadow, .service-bubble, .car-type-selector'
    );

    revealTargets.forEach((el, i) => {
        el.classList.add('reveal');
        // Stagger siblings
        const siblings = Array.from(el.parentElement?.children || []);
        const sibIndex = siblings.indexOf(el);
        if (sibIndex >= 0 && sibIndex <= 3) {
            el.classList.add(`reveal-delay-${sibIndex + 1}`);
        }
    });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Only animate once
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

/* ==========================================================================
   0b. Animated Stat Counters
   ========================================================================== */
function initStatCounters() {
    const statEls = document.querySelectorAll('h3.font-headline-xl');
    if (!statEls.length) return;

    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const text = el.textContent.trim();

            // Only animate number-like values like "4.8", "50,000+"
            const match = text.match(/[\d,\.]+/);
            if (!match) return;

            const rawNum = parseFloat(match[0].replace(/,/g, ''));
            const suffix = text.replace(match[0], '');
            const duration = 1800;
            const start = performance.now();

            const animate = (now) => {
                const elapsed = now - start;
                const progress = Math.min(elapsed / duration, 1);
                // Ease out cubic
                const eased = 1 - Math.pow(1 - progress, 3);
                const current = rawNum * eased;

                // Format number
                let display;
                if (rawNum >= 1000) {
                    display = Math.floor(current).toLocaleString('en-IN');
                } else {
                    display = current.toFixed(rawNum % 1 !== 0 ? 1 : 0);
                }
                el.textContent = display + suffix;

                if (progress < 1) {
                    requestAnimationFrame(animate);
                }
            };

            requestAnimationFrame(animate);
            counterObserver.unobserve(el);
        });
    }, { threshold: 0.5 });

    statEls.forEach(el => counterObserver.observe(el));
}

/* ==========================================================================
   1. Theme System — BRIGHT MODE ONLY (Dark mode disabled)
   ========================================================================== */
function initTheme() {
    // Always force light/bright mode
    document.documentElement.classList.remove('dark');
    localStorage.setItem('theme', 'light');

    // Hide the dark mode toggle button — bright theme always
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.style.display = 'none';
    }
}

function updateThemeToggleIcon(isDark) {
    // No-op — bright theme only
}

/* ==========================================================================
   2. Booking System
   ========================================================================== */
const MOCK_BOOKINGS_KEY = 'mymechanic_bookings';

function initBookingForm() {
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        // Find our specific booking form
        if (form.querySelector('button[type="submit"]')?.textContent.includes('Schedule') || form.querySelector('button[type="submit"]')?.textContent.includes('Book')) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                
                // Get elements
                const nameInput = form.querySelector('input[placeholder*="name"]');
                const phoneInput = form.querySelector('input[placeholder*="number"]');
                const modelInput = form.querySelector('input[placeholder*="Model"]');
                const serviceSelect = form.querySelector('select');
                
                if (!nameInput?.value.trim() || !phoneInput?.value.trim() || !modelInput?.value.trim()) {
                    showToast('Please fill out all fields.', 'error');
                    return;
                }

                // Generate ID
                const bookingId = 'MYMECH-' + Math.floor(1000 + Math.random() * 9000);
                const booking = {
                    id: bookingId,
                    name: nameInput.value.trim(),
                    phone: phoneInput.value.trim(),
                    model: modelInput.value.trim(),
                    service: serviceSelect ? serviceSelect.value : 'Car Service',
                    date: new Date().toLocaleDateString(),
                    status: 1, // Step 1: Booking Scheduled
                    timestamp: Date.now()
                };

                // Save to local storage
                const existingBookings = JSON.parse(localStorage.getItem(MOCK_BOOKINGS_KEY) || '[]');
                existingBookings.push(booking);
                localStorage.setItem(MOCK_BOOKINGS_KEY, JSON.stringify(existingBookings));

                // Open Confirmation Modal
                showBookingConfirmation(booking);

                // Reset form
                form.reset();
            });
        }
    });
}

function showBookingConfirmation(booking) {
    // Create Modal Element if it doesn't exist
    let modal = document.getElementById('booking-confirm-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'booking-confirm-modal';
        modal.className = 'fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm hidden';
        document.body.appendChild(modal);
    }

    modal.innerHTML = `
        <div class="bg-white dark:bg-zinc-900 border border-surface-container-high dark:border-zinc-800 rounded-2xl max-w-lg w-full p-8 precision-shadow transform scale-95 opacity-0 transition-all duration-300 relative text-on-surface dark:text-white">
            <button class="absolute top-4 right-4 text-secondary hover:text-primary dark:hover:text-primary-fixed-dim" onclick="closeBookingModal()">
                <span class="material-symbols-outlined text-2xl">close</span>
            </button>
            <div class="text-center mb-6">
                <div class="w-16 h-16 bg-success-green/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span class="material-symbols-outlined text-success-green text-4xl" style="font-variation-settings: 'FILL' 1">check_circle</span>
                </div>
                <h3 class="font-headline-lg text-headline-lg text-success-green">Booking Confirmed!</h3>
                <p class="text-secondary dark:text-zinc-400 mt-1">We've scheduled your service slot.</p>
            </div>
            
            <div class="bg-surface dark:bg-zinc-800/50 p-4 rounded-xl mb-6 border border-surface-container dark:border-zinc-800 space-y-3 font-body-md">
                <div class="flex justify-between border-b border-surface-container-high dark:border-zinc-700 pb-2">
                    <span class="font-semibold text-secondary dark:text-zinc-400">Booking ID:</span>
                    <span class="font-bold text-primary dark:text-primary-fixed-dim">${booking.id}</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-secondary dark:text-zinc-400">Customer Name:</span>
                    <span class="font-medium">${booking.name}</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-secondary dark:text-zinc-400">Vehicle:</span>
                    <span class="font-medium">${booking.model}</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-secondary dark:text-zinc-400">Service Selected:</span>
                    <span class="font-medium">${booking.service}</span>
                </div>
            </div>

            <div class="text-center space-y-4">
                <p class="text-xs text-secondary dark:text-zinc-400 flex items-center justify-center gap-1">
                    <span class="material-symbols-outlined text-sm text-primary">notifications_active</span> Our service advisor will call you within 15 minutes.
                </p>
                <div class="flex flex-col gap-3">
                    <button class="w-full bg-primary text-white py-3 rounded-lg font-label-bold text-label-bold hover:bg-[#a10022] active:scale-95 transition-all shadow-md" onclick="closeBookingModal()">
                        Close
                    </button>
                </div>
            </div>
        </div>
    `;

    // Open transitions
    modal.classList.remove('hidden');
    setTimeout(() => {
        const dialog = modal.querySelector('div');
        dialog.classList.remove('scale-95', 'opacity-0');
        dialog.classList.add('scale-100', 'opacity-100');
    }, 10);
}

window.closeBookingModal = function() {
    const modal = document.getElementById('booking-confirm-modal');
    if (!modal) return;
    const dialog = modal.querySelector('div');
    dialog.classList.add('scale-95', 'opacity-0');
    dialog.classList.remove('scale-100', 'opacity-100');
    setTimeout(() => {
        modal.classList.add('hidden');
    }, 300);
};


/* ==========================================================================
   4. Service Packages Pricing & Selector
   ========================================================================== */
const PACKAGE_PRICES = {
    hatchback: { basic: '₹1,999', standard: '₹3,499', premium: '₹5,999' },
    sedan: { basic: '₹2,499', standard: '₹4,499', premium: '₹7,499' },
    suv: { basic: '₹2,999', standard: '₹5,499', premium: '₹8,999' },
    luxury: { basic: '₹4,999', standard: '₹8,999', premium: '₹14,999' }
};

function initPackageSelector() {
    const carSelectors = document.querySelectorAll('.car-type-selector');
    if (carSelectors.length === 0) return;

    carSelectors.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active classes
            carSelectors.forEach(b => {
                b.classList.remove('bg-primary', 'text-white', 'scale-105');
                b.classList.add('bg-white', 'text-secondary', 'border', 'border-surface-container-high', 'dark:bg-zinc-800', 'dark:border-zinc-700', 'dark:text-zinc-300');
            });

            // Make active
            btn.classList.remove('bg-white', 'text-secondary', 'border', 'border-surface-container-high', 'dark:bg-zinc-800', 'dark:border-zinc-700', 'dark:text-zinc-300');
            btn.classList.add('bg-primary', 'text-white', 'scale-105');

            const carType = btn.getAttribute('data-car-type');
            updatePackagePrices(carType);
        });
    });
}

function updatePackagePrices(carType) {
    const prices = PACKAGE_PRICES[carType] || PACKAGE_PRICES.hatchback;
    
    const basicPriceEl = document.getElementById('price-basic');
    const standardPriceEl = document.getElementById('price-standard');
    const premiumPriceEl = document.getElementById('price-premium');

    if (basicPriceEl) {
        animateValueChange(basicPriceEl, prices.basic);
    }
    if (standardPriceEl) {
        animateValueChange(standardPriceEl, prices.standard);
    }
    if (premiumPriceEl) {
        animateValueChange(premiumPriceEl, prices.premium);
    }
}

function animateValueChange(element, newValue) {
    element.classList.add('opacity-0', 'scale-90');
    setTimeout(() => {
        element.textContent = newValue;
        element.classList.remove('opacity-0', 'scale-90');
    }, 150);
}

/* ==========================================================================
   5. Video Popup Modal
   ========================================================================== */
function initVideoModal() {
    const videoTrigger = document.querySelector('.aspect-video');
    if (!videoTrigger) return;

    videoTrigger.addEventListener('click', () => {
        let modal = document.getElementById('video-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'video-modal';
            modal.className = 'fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md hidden';
            document.body.appendChild(modal);
        }

        modal.innerHTML = `
            <div class="relative w-full max-w-4xl aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl transform scale-95 opacity-0 transition-all duration-300 border border-zinc-800">
                <button class="absolute top-4 right-4 z-50 bg-black/60 hover:bg-primary text-white w-10 h-10 rounded-full flex items-center justify-center transition-colors" onclick="closeVideoModal()">
                    <span class="material-symbols-outlined text-2xl">close</span>
                </button>
                <iframe class="w-full h-full" src="https://www.youtube.com/embed/l5921-6Dk7o?autoplay=1" title="My Mechanic Premium Car Service in Action" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>
            </div>
        `;

        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden'; // Lock scrolling
        
        setTimeout(() => {
            const container = modal.querySelector('div');
            container.classList.remove('scale-95', 'opacity-0');
            container.classList.add('scale-100', 'opacity-100');
        }, 10);
    });
}

window.closeVideoModal = function() {
    const modal = document.getElementById('video-modal');
    if (!modal) return;
    const container = modal.querySelector('div');
    container.classList.add('scale-95', 'opacity-0');
    container.classList.remove('scale-100', 'opacity-100');
    setTimeout(() => {
        modal.classList.add('hidden');
        modal.innerHTML = ''; // Clear iframe to stop video playing
        document.body.style.overflow = ''; // Unlock scrolling
    }, 300);
};

/* ==========================================================================
   6. Navigation Tabs Scroll & Highlights
   ========================================================================== */
function initSmoothScrollAndActiveTabs() {
    const tabs = document.querySelectorAll('section.sticky .whitespace-nowrap');
    const sections = [
        document.getElementById('services'),
        document.getElementById('packages'),
        document.getElementById('seasonal'),
        document.getElementById('gallery'),
        document.getElementById('how-it-works'),
        document.getElementById('reviews'),
        document.getElementById('faqs')
    ];

    // Smooth Scrolling
    tabs.forEach((tab, index) => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();
            const targetSection = sections[index];
            if (targetSection) {
                const headerHeight = 160; // Compensates for top nav sticky bar (80px) and tab bar (80px)
                const elementPosition = targetSection.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerHeight;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });

                // Set active tab class manually on click
                setActiveTab(tab);
            }
        });
    });

    // IntersectionObserver to highlight tabs dynamically during scroll
    const observerOptions = {
        root: null,
        rootMargin: '-180px 0px -40% 0px', // Compensate for sticky top bars
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const index = sections.indexOf(entry.target);
                if (index !== -1 && tabs[index]) {
                    setActiveTab(tabs[index]);
                }
            }
        });
    }, observerOptions);

    sections.forEach(section => {
        if (section) observer.observe(section);
    });

    function setActiveTab(activeTab) {
        tabs.forEach(t => {
            t.classList.remove('active-tab', 'text-primary');
            t.classList.add('text-secondary', 'dark:text-zinc-400');
        });
        activeTab.classList.add('active-tab', 'text-primary');
        activeTab.classList.remove('text-secondary', 'dark:text-zinc-400');
    }
}

/* ==========================================================================
   7. FAQ Accordions Handler
   ========================================================================== */
function initFaqAccordion() {
    const detailsElements = document.querySelectorAll('details');
    
    detailsElements.forEach(details => {
        const summary = details.querySelector('summary');
        const content = details.querySelector('div');
        
        // Required for height animation clipping
        details.style.overflow = 'hidden';
        
        summary.addEventListener('click', (e) => {
            // Prevent default browser toggle behavior so we can animate it
            e.preventDefault();
            
            const isOpen = details.hasAttribute('open');
            
            if (isOpen) {
                // Animate closing
                details.style.height = `${details.scrollHeight}px`;
                // Force repaint
                details.offsetHeight;
                details.style.height = `${summary.scrollHeight}px`;
                details.style.transition = 'height 0.35s cubic-bezier(0.4, 0, 0.2, 1)';
                
                setTimeout(() => {
                    details.removeAttribute('open');
                    details.style.height = '';
                    details.style.transition = '';
                }, 350);
            } else {
                // Close other open details for accordion effect
                detailsElements.forEach(other => {
                    if (other !== details && other.hasAttribute('open')) {
                        other.style.height = `${other.scrollHeight}px`;
                        other.offsetHeight;
                        other.style.height = `${other.querySelector('summary').scrollHeight}px`;
                        other.style.transition = 'height 0.35s cubic-bezier(0.4, 0, 0.2, 1)';
                        setTimeout(() => {
                            other.removeAttribute('open');
                            other.style.height = '';
                            other.style.transition = '';
                        }, 350);
                    }
                });

                // Open & animate height
                details.setAttribute('open', '');
                const targetHeight = summary.scrollHeight + content.scrollHeight;
                details.style.height = `${summary.scrollHeight}px`;
                // Force repaint
                details.offsetHeight;
                details.style.height = `${targetHeight}px`;
                details.style.transition = 'height 0.35s cubic-bezier(0.4, 0, 0.2, 1)';
                
                setTimeout(() => {
                    details.style.height = '';
                    details.style.transition = '';
                }, 350);
            }
        });
    });
}

/* ==========================================================================
   8. Utility Toast Notification System
   ========================================================================== */
window.showToast = function showToast(message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'fixed bottom-24 right-6 z-[250] space-y-2 pointer-events-none max-w-sm w-full';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = 'p-4 rounded-xl shadow-lg border text-sm font-semibold flex items-center gap-2 transform translate-y-2 opacity-0 transition-all duration-300 pointer-events-auto bg-white dark:bg-zinc-800 text-on-surface dark:text-white border-surface-container-high dark:border-zinc-700';
    
    let icon = 'check_circle';
    let iconClass = 'text-success-green';
    
    if (type === 'error') {
        icon = 'error';
        iconClass = 'text-[#ba1a1a]';
    } else if (type === 'info') {
        icon = 'info';
        iconClass = 'text-[#1A73E8]';
    }

    toast.innerHTML = `
        <span class="material-symbols-outlined ${iconClass}">${icon}</span>
        <span>${message}</span>
    `;

    container.appendChild(toast);

    // Fade in
    setTimeout(() => {
        toast.classList.remove('translate-y-2', 'opacity-0');
    }, 10);

    // Fade out and remove
    setTimeout(() => {
        toast.classList.add('opacity-0', 'translate-y-[-10px]');
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3500);
};

/* ==========================================================================
   9. Interactive Gallery & Lightbox Modal
   ========================================================================== */
const GALLERY_IMAGES = [
    {
        src: 'gallery/APNQkAEmIw5c6Con881oKn1Y0I4zdrckthcqFFc-DGgX2YFhp_rDPPjUxu964hTsTNq4DDuV2DADK2VqJEU1AYqca4txtlapIl3XWPIofpLJL79vEyoZiVuYZ8eR_gB4_cHagm5cjZY=s813-k-no.jpeg',
        category: 'mechanical',
        badge: 'Suspension Repair',
        title: 'Audi Front Suspension Overhaul',
        desc: 'Our technician performing a precision front wheel suspension rebuild on an Audi sedan.'
    },
    {
        src: 'gallery/APNQkAEt3NSyI3MgagiwVvv2A6HUgi5M-W5_Fho6MXnrL5pZsxY8NbTCY0hJr7fGk6I1CSSiDIg4BZJFGQrJM93KZ8TnHlmjdG-TDzYt4dA-7vRhoV34aIsiwP4bKfSviOP7oIwb36yiTA=s812-k-no.jpeg',
        category: 'mechanical',
        badge: 'Workshop',
        title: 'Multi-Bay Periodic Service',
        desc: 'Our diagnostics team conducting full multi-point vehicle checks at our Sector 18 service facility.'
    },
    {
        src: 'gallery/APNQkAF8ycxpfnyGKvYnco87s5v9GQ0kt9P3kyH4J9NK-PEYdsskLIY1r-yD-LoEJVqJ6zeXN9oLuf9kvhFx4gpK0NrpG6NPIcIEJMPoiZ5-ACjUnQafvDEVfR0h_gCxSBYn6F8qWOFe=s813-k-no.jpeg',
        category: 'detailing',
        badge: 'Ceramic Coating',
        title: 'Volkswagen Paint Correction',
        desc: 'Multi-stage rubbing, polishing, and 9H nanotech ceramic glass shield application on a red Volkswagen.'
    },
    {
        src: 'gallery/APNQkAGIc0L9RQLo5w2sKvUlpLqu9BdvvO9QGKYirphhVg0ifbu2looHDd7Ar5BJEBhwtkqhHeOFSVT6rTnyajh9vL_NfKXragGcQFmtT11o-22w2CGs0KXkNqquZDK6_3i7EC3iZ9cBJQ=w203-h338-k-no.jpeg',
        category: 'mechanical',
        badge: 'Underbody Treatment',
        title: 'Chassis Protective Coating',
        desc: 'Inspection and anti-rust chassis coating applied under hydraulic lift to ensure long-term durability.'
    },
    {
        src: 'gallery/APNQkAGdziiFjpV16FMGacCGjgo7kRtMnLWxpeOrIqurBUO4vpt3mrusiGm34v56yVdLAzRDFJZv8_axCxrvdz0eUFOYtGvzXa2nQSWKQLtVARSkn7xBxPRSjhsqYM82A_mJ20jNYkhD5Q=w203-h455-k-no.jpeg',
        category: 'detailing',
        badge: '9H Ceramic Shield',
        title: 'Jaguar Mirror-Finish Polish',
        desc: 'A breathtaking mirror finish attained after our professional paint restoration on a black Jaguar sedan.'
    },
    {
        src: 'gallery/APNQkAGobic6ALW7YPi-Ua-7RrGKvlxTIYAMgmIdmLlMP4sgDBP8uKXKr7Bl-jbKy_OLFmVZpERE57NFgjA2FBdZ1LEN5c_wsVLPakdTlxFNUMQDLKsB5682Hl5kePUjCBS0EgYzWzbOsIKssuM=s635-k-no.jpeg',
        category: 'wash',
        badge: 'Detailing Prep',
        title: 'Toyota Fortuner Pre-Wash',
        desc: 'Complete exterior decontamination wash and deep tire clean on a Toyota Fortuner SUV in our wet bay.'
    },
    {
        src: 'gallery/APNQkAGpV8UhaVqm3e0dndD07_gltepu03PyEOZNivpV_KVW73SjWOBU6JVs3jShBG4PfJcuws50NI5JkJ02kJHBwJon-XbmsVc0vUhgzK7qdUVNbu79o84gjswNHUpvgCIRcgfaiOM6SQ=w224-h100-k-no.jpeg',
        category: 'mechanical',
        badge: 'Wheel Alignment',
        title: 'Precision 3D Wheel Alignment',
        desc: 'Digital computerized wheel alignment and steering sensor calibration for a white Audi sedan.'
    },
    {
        src: 'gallery/APNQkAH2hXxoRzP_59YEXL1DDb3jDk-MOiI_h6HupNH_h8X1_cwuEA3LRBtjauLIetOGN-WztjiUvuUdA5UCuQNhiVI4XF0pImlOvCUT8Ml75Jeh2xb4z30_32i2y5A0ncnow72D44lcHqTWnI69=w203-h270-k-no.jpeg',
        category: 'wash',
        badge: 'Foam Wash',
        title: 'Thick Snow Foam Spa Treatment',
        desc: 'High-density active foam dissolving surface grime and protecting the clearcoat before deep wash.'
    }
];

let currentFilteredImages = [...GALLERY_IMAGES];
let activeLightboxIndex = 0;

function initGallery() {
    const grid = document.getElementById('gallery-grid');
    const filtersContainer = document.getElementById('gallery-filters');
    if (!grid || !filtersContainer) return;

    // Render all images initially
    renderGalleryItems(GALLERY_IMAGES);

    // Setup filter listeners
    const filterBtns = filtersContainer.querySelectorAll('.gallery-filter-btn');
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active states
            filterBtns.forEach(b => {
                b.classList.remove('bg-primary', 'text-white', 'scale-105', 'active');
                b.classList.add('bg-white', 'text-secondary', 'border', 'border-surface-container-high', 'dark:bg-zinc-800', 'dark:border-zinc-700', 'dark:text-zinc-300');
            });
            btn.classList.remove('bg-white', 'text-secondary', 'border', 'border-surface-container-high', 'dark:bg-zinc-800', 'dark:border-zinc-700', 'dark:text-zinc-300');
            btn.classList.add('bg-primary', 'text-white', 'scale-105', 'active');

            const category = btn.getAttribute('data-filter');
            if (category === 'all') {
                currentFilteredImages = [...GALLERY_IMAGES];
            } else {
                currentFilteredImages = GALLERY_IMAGES.filter(img => img.category === category);
            }

            // Animate grid items change
            grid.classList.add('opacity-0', 'translate-y-4');
            setTimeout(() => {
                renderGalleryItems(currentFilteredImages);
                grid.classList.remove('opacity-0', 'translate-y-4');
            }, 200);
        });
    });

    // Keyboard listener for Lightbox navigation
    document.addEventListener('keydown', (e) => {
        const lightbox = document.getElementById('gallery-lightbox');
        if (lightbox && !lightbox.classList.contains('hidden')) {
            if (e.key === 'ArrowRight') {
                nextLightboxImage();
            } else if (e.key === 'ArrowLeft') {
                prevLightboxImage();
            } else if (e.key === 'Escape') {
                closeLightbox();
            }
        }
    });
}

function renderGalleryItems(images) {
    const grid = document.getElementById('gallery-grid');
    if (!grid) return;

    grid.innerHTML = '';
    images.forEach((img, idx) => {
        const card = document.createElement('div');
        card.className = 'gallery-card cursor-pointer reveal';
        card.innerHTML = `
            <div class="gallery-img-container">
                <img class="gallery-img" src="${img.src}" alt="${img.title}" loading="lazy">
                <div class="gallery-overlay">
                    <span class="badge-primary inline-block w-max mb-2">${img.badge}</span>
                    <h4 class="font-headline-md text-sm font-bold leading-tight mb-1 text-white">${img.title}</h4>
                    <p class="text-[11px] opacity-90 line-clamp-2">${img.desc}</p>
                </div>
            </div>
        `;
        card.addEventListener('click', () => {
            openLightbox(idx);
        });
        grid.appendChild(card);
    });

    // Re-initialize scroll reveal triggers for new grid elements
    const revealTargets = grid.querySelectorAll('.reveal');
    revealTargets.forEach((el, i) => {
        el.classList.add('reveal');
        if (i <= 3) {
            el.classList.add(`reveal-delay-${i + 1}`);
        }
        if (window.IntersectionObserver) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.1 });
            observer.observe(el);
        } else {
            el.classList.add('visible');
        }
    });
}

window.openLightbox = function(index) {
    activeLightboxIndex = index;
    const imgData = currentFilteredImages[index];
    if (!imgData) return;

    const lightbox = document.getElementById('gallery-lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxBadge = document.getElementById('lightbox-badge');
    const lightboxTitle = document.getElementById('lightbox-title');
    const lightboxDesc = document.getElementById('lightbox-desc');

    if (!lightbox || !lightboxImg) return;

    // Lock body scrolling
    document.body.style.overflow = 'hidden';

    // Populate data
    lightboxImg.src = imgData.src;
    lightboxImg.alt = imgData.title;
    if (lightboxBadge) {
        lightboxBadge.textContent = imgData.badge;
    }
    if (lightboxTitle) lightboxTitle.textContent = imgData.title;
    if (lightboxDesc) lightboxDesc.textContent = imgData.desc;

    // Show lightbox
    lightbox.classList.remove('hidden');

    // Smooth image transition in
    setTimeout(() => {
        lightboxImg.classList.add('active');
    }, 50);
};

window.closeLightbox = function() {
    const lightbox = document.getElementById('gallery-lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    if (!lightbox || !lightboxImg) return;

    // Unlock body scrolling
    document.body.style.overflow = '';

    // Fade out image first
    lightboxImg.classList.remove('active');
    
    // Hide lightbox
    setTimeout(() => {
        lightbox.classList.add('hidden');
        lightboxImg.src = '';
    }, 250);
};

window.nextLightboxImage = function() {
    let nextIdx = activeLightboxIndex + 1;
    if (nextIdx >= currentFilteredImages.length) {
        nextIdx = 0;
    }
    
    const lightboxImg = document.getElementById('lightbox-img');
    if (lightboxImg) {
        lightboxImg.classList.remove('active');
        setTimeout(() => {
            openLightbox(nextIdx);
        }, 150);
    }
};

window.prevLightboxImage = function() {
    let prevIdx = activeLightboxIndex - 1;
    if (prevIdx < 0) {
        prevIdx = currentFilteredImages.length - 1;
    }
    
    const lightboxImg = document.getElementById('lightbox-img');
    if (lightboxImg) {
        lightboxImg.classList.remove('active');
        setTimeout(() => {
            openLightbox(prevIdx);
        }, 150);
    }
};
