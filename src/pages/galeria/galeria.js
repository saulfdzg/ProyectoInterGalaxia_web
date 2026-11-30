// Lógica de la página Galería

function initGallery() {
  if (window.lucide) {
    lucide.createIcons();
  }

  setupFilters();
  setupMediaModal();
  animateGalleryItems();
}

function animateGalleryItems() {
  if (!window.gsap) return;

  const visibleItems = document.querySelectorAll('.gallery-item:not(.d-none)');
  gsap.fromTo(
    visibleItems,
    { y: 18, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.45, stagger: 0.06, ease: 'power2.out' }
  );
}

function setupFilters() {
  const filterButtons = document.querySelectorAll('.gallery-filters button[data-filter]');
  const items = document.querySelectorAll('.gallery-item');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      filterButtons.forEach((b) => {
        b.classList.remove('btn-primary', 'active');
        b.classList.add('btn-outline-secondary');
      });
      btn.classList.remove('btn-outline-secondary');
      btn.classList.add('btn-primary', 'active');

      items.forEach((item) => {
        const matches = filter === 'all' || item.dataset.type === filter;
        item.classList.toggle('d-none', !matches);
      });

      animateGalleryItems();
    });
  });
}

function setupMediaModal() {
  const modalEl = document.getElementById('mediaModal');
  if (!modalEl) return;

  const titleEl = document.getElementById('mediaModalTitle');
  const metaEl = document.getElementById('mediaModalMeta');
  const bodyEl = document.getElementById('mediaModalBody');

  modalEl.addEventListener('show.bs.modal', (event) => {
    const trigger = event.relatedTarget;
    if (!trigger) return;

    const { mediaType, title, meta, src } = trigger.dataset;
    titleEl.textContent = title || 'Multimedia';
    metaEl.textContent = meta || '';

    if (src && mediaType === 'video') {
      bodyEl.innerHTML = `
        <div class="ratio ratio-16x9 bg-black">
          <video src="${src}" controls autoplay class="w-100 h-100"></video>
        </div>
      `;
    } else if (src && mediaType === 'photo') {
      bodyEl.innerHTML = `<img src="${src}" alt="${title}" class="img-fluid w-100" />`;
    } else {
      const label = mediaType === 'video' ? 'vídeo' : 'fotografía';
      bodyEl.innerHTML = `
        <div class="p-5 text-center text-muted">
          <p class="mb-1 fw-semibold text-light">Archivo aún no asignado</p>
          <small>Añade la ruta del ${label} en el atributo <code>data-src</code> de esta tarjeta.</small>
        </div>
      `;
    }
  });

  // Detener el vídeo al cerrar el modal
  modalEl.addEventListener('hidden.bs.modal', () => {
    bodyEl.innerHTML = '';
  });
}

document.addEventListener('DOMContentLoaded', initGallery);
