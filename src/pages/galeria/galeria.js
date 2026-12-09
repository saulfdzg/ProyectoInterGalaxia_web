import { API_ORIGIN } from '../../services/apiClient.js';
import { getGallery } from '../../services/galleryService.js';

const TYPE_MAP = {
  photo: 'PHOTO',
  video: 'VIDEO'
};

async function initGallery() {
  if (window.lucide) {
    lucide.createIcons();
  }

  setupFilters();
  setupMediaModal();

  try {
    await loadGallery('all');
  } catch (error) {
    console.error('Error cargando la galería:', error);
  }
}

async function loadGallery(filter) {
  const tipo = TYPE_MAP[filter] || '';
  const pageData = await getGallery({ page: 0, size: 12, tipo });
  renderGallery(pageData.content);
}

function renderGallery(items) {
  const grid = document.getElementById('gallery-grid');
  if (!grid) return;

  if (items.length === 0) {
    grid.innerHTML = `
      <div class="col-12">
        <div class="card p-5 text-center text-muted">No hay elementos multimedia para este filtro.</div>
      </div>
    `;
    return;
  }

  grid.innerHTML = items
    .map((item) => {
      const isVideo = item.typeValue === 'video';
      const srcUrl = item.path ? `${API_ORIGIN}${item.path}` : '';

      return `
        <div class="col-md-6 col-lg-4 gallery-item" data-type="${item.typeValue}">
          <article class="card gallery-card h-100" role="button" data-bs-toggle="modal"
            data-bs-target="#mediaModal"
            data-media-type="${item.typeValue}"
            data-title="${item.title}"
            data-meta="${item.subtitle}"
            data-src="${srcUrl}">
            <div class="gallery-thumb ratio ratio-16x9">
              <div class="thumb-placeholder d-flex flex-column align-items-center justify-content-center">
                ${
                  isVideo
                    ? `<span class="play-badge mb-2"><i data-lucide="play" width="26" height="26"></i></span>
                       <small class="text-muted">Vídeo del partido</small>`
                    : `<i data-lucide="camera" width="32" height="32" class="text-primary mb-2"></i>
                       <small class="text-muted">Ver fotografía</small>`
                }
              </div>
              <span class="badge ${isVideo ? 'text-bg-primary' : 'text-bg-secondary'} media-type-badge">
                <i data-lucide="${isVideo ? 'video' : 'image'}" width="14" height="14" class="me-1"></i>${isVideo ? 'Vídeo' : 'Foto'}
              </span>
            </div>
            <div class="card-body">
              <h2 class="h6 fw-bold mb-1">${item.title}</h2>
              <p class="text-muted small mb-0">${item.description}</p>
            </div>
          </article>
        </div>
      `;
    })
    .join('');

  if (window.lucide) {
    lucide.createIcons({ root: grid });
  }

  animateGalleryItems();
}

function animateGalleryItems() {
  if (!window.gsap) return;

  const visibleItems = document.querySelectorAll('.gallery-item');
  gsap.fromTo(
    visibleItems,
    { y: 18, opacity: 0 },
    { y: 0, opacity: 1, duration: 0.45, stagger: 0.06, ease: 'power2.out' }
  );
}

function setupFilters() {
  const filterButtons = document.querySelectorAll('.gallery-filters button[data-filter]');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      filterButtons.forEach((b) => {
        b.classList.remove('btn-primary', 'active');
        b.classList.add('btn-outline-secondary');
      });
      btn.classList.remove('btn-outline-secondary');
      btn.classList.add('btn-primary', 'active');

      await loadGallery(btn.dataset.filter);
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
          <small>Añade la ruta del ${label} en el recurso de la galería.</small>
        </div>
      `;
    }
  });

  modalEl.addEventListener('hidden.bs.modal', () => {
    bodyEl.innerHTML = '';
  });
}

document.addEventListener('DOMContentLoaded', initGallery);
