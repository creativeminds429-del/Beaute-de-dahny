// Mobile Navigation Toggle
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('open');
});

navLinks.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
  });
});

// Category Filtering
const filterBtns = document.querySelectorAll('.filter-btn');
const menuCards = document.querySelectorAll('.menu-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const filter = btn.dataset.filter;
    menuCards.forEach(card => {
      card.style.display = (filter === 'all' || card.dataset.category === filter) ? 'block' : 'none';
    });
  });
});

// Multi-Select Cart Logic (Catalog "+" + Price Chips + Checkboxes)
const selectedServices = [];
const selectedListEl = document.getElementById('selectedList');
const selectedCountEl = document.getElementById('selectedCount');
const selectedTotalEl = document.getElementById('selectedTotal');
const clearCartBtn = document.getElementById('clearCart');
const serviceButtons = document.querySelectorAll('.book-service');
const serviceCheckboxes = document.querySelectorAll('#checkboxServices input[type="checkbox"]');

function extractPrice(serviceText) {
  const match = serviceText.match(/₦([\d,]+)/);
  return match ? parseInt(match[1].replace(/,/g, ''), 10) : 0;
}

function updateCartUI() {
  selectedCountEl.textContent = selectedServices.length;

  // Sync Catalog "+" and Price List chip buttons
  serviceButtons.forEach(btn => {
    const isSelected = selectedServices.includes(btn.dataset.service);
    btn.classList.toggle('selected', isSelected);
    if (btn.classList.contains('btn-plus')) {
      btn.textContent = isSelected ? '✓' : '+';
    }
  });

  // Sync checkboxes in booking form
  serviceCheckboxes.forEach(cb => {
    cb.checked = selectedServices.includes(cb.value);
  });

  if (selectedServices.length === 0) {
    selectedListEl.innerHTML = '<p class="empty-cart">No items selected yet. Tap "+" on catalog items, price chips, or tick boxes below.</p>';
    selectedTotalEl.textContent = '₦0';
    return;
  }

  let total = 0;
  selectedListEl.innerHTML = '';

  selectedServices.forEach((service, index) => {
    total += extractPrice(service);
    const row = document.createElement('div');
    row.className = 'selected-item-row';
    row.innerHTML = `
      <span>${service}</span>
      <button type="button" class="remove-item-btn" aria-label="Remove">×</button>
    `;
    row.querySelector('.remove-item-btn').addEventListener('click', () => {
      selectedServices.splice(index, 1);
      updateCartUI();
    });
    selectedListEl.appendChild(row);
  });

  selectedTotalEl.textContent = '₦' + total.toLocaleString();
}

// Toggle items from Catalog "+" and Price List chips
serviceButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const service = btn.dataset.service;
    const existingIndex = selectedServices.indexOf(service);

    if (existingIndex === -1) {
      selectedServices.push(service);
    } else {
      selectedServices.splice(existingIndex, 1);
    }
    updateCartUI();
  });
});

// Sync when user ticks/unticks a checkbox in the booking form
serviceCheckboxes.forEach(cb => {
  cb.addEventListener('change', () => {
    const val = cb.value;
    const existingIndex = selectedServices.indexOf(val);

    if (cb.checked && existingIndex === -1) {
      selectedServices.push(val);
    } else if (!cb.checked && existingIndex !== -1) {
      selectedServices.splice(existingIndex, 1);
    }
    updateCartUI();
  });
});

clearCartBtn.addEventListener('click', () => {
  selectedServices.length = 0;
  updateCartUI();
});

// Gallery Lightbox
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightboxImg');
const closeLightbox = document.getElementById('closeLightbox');

document.querySelectorAll('.gallery-img').forEach(img => {
  img.addEventListener('click', () => {
    lightboxImg.src = img.src;
    lightbox.classList.add('active');
  });
});

closeLightbox.addEventListener('click', () => {
  lightbox.classList.remove('active');
});

lightbox.addEventListener('click', (e) => {
  if (e.target === lightbox) {
    lightbox.classList.remove('active');
  }
});

// Booking Form -> WhatsApp Confirmation
const bookingForm = document.getElementById('bookingForm');
const formMessage = document.getElementById('formMessage');

document.getElementById('bookingDate').min = new Date().toISOString().split('T')[0];

bookingForm.addEventListener('submit', (e) => {
  e.preventDefault();

  if (selectedServices.length === 0) {
    formMessage.textContent = 'Please select at least one service from the catalog, price list, or checkboxes.';
    return;
  }

  const name = document.getElementById('clientName').value.trim();
  const phone = document.getElementById('clientPhone').value.trim();
  const date = document.getElementById('bookingDate').value;
  const notes = document.getElementById('notes').value.trim();

  const ref = 'BDD-' + Math.floor(1000 + Math.random() * 9000);
  const studioWhatsApp = '2349074256571';

  const total = selectedServices.reduce((sum, s) => sum + extractPrice(s), 0);
  const formattedServices = selectedServices.map(s => `• ${s}`).join('%0A');

  const text =
    `Hello Beaute-De-Dahny!%0A` +
    `Booking Ref: *${ref}*%0A` +
    `Name: ${name}%0A` +
    `Phone: ${phone}%0A` +
    `Preferred Date: ${date}%0A%0A` +
    `*Selected Services:*%0A${formattedServices}%0A` +
    `*Estimated Total:* ₦${total.toLocaleString()}` +
    (notes ? `%0A%0ANotes: ${notes}` : '');

  formMessage.textContent = `Booking ${ref} ready! Opening WhatsApp...`;
  window.open(`https://wa.me/${studioWhatsApp}?text=${text}`, '_blank');
});
// =========================================
// SCROLL-REVEAL ANIMATIONS
// =========================================
const revealTargets = document.querySelectorAll(
  '.section-header, .catalog-card, .menu-card, .gallery-item, .about-grid > div, .booking-form'
);

revealTargets.forEach((el, index) => {
  el.classList.add('reveal');
  // Slight stagger for sibling cards inside grids
  if (el.classList.contains('catalog-card') || el.classList.contains('gallery-item')) {
    el.style.transitionDelay = `${(index % 4) * 0.08}s`;
  }
});

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

revealTargets.forEach(el => revealObserver.observe(el));
