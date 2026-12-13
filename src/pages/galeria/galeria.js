import { API_ORIGIN } from '../../services/apiClient.js';
import { createGalleryItem, deleteGalleryItem, getGallery } from '../../services/galleryService.js';
import { escapeHtml, renderPagination, showToast } from '../../utils/uiHelpers.js';

const TYPE_MAP = {
  photo: 'PHOTO',
  video: 'VIDEO'
};

const PAGE_SIZE = 6;

const state = {
  filter: 'all',
  page: 0,
  itemsById: new Map(),
  selectedItem: null,
  itemToDelete: null
};

async function initGallery() {
  if (window.lucide) {
    lucide.createIcons();
  }

  setupFilters();
  setupMediaModal();
  setupGalleryFormModal();
  setupDeleteGalleryModal();

  try {
    await loadGallery(state.filter, state.page);
  } catch (error) {
    console.error('Error cargando la galería:', error);
    showToast(error.message || 'No se pudo cargar la galería', 'danger');
  }
}

function resolveMediaUrl(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  return `${API_ORIGIN}${path.startsWith('/') ? path : `/${path}`}`;
}

async function loadGallery(filter = state.filter, page = 0) {
  state.filter = filter;
  state.page = page;

  const tipo = TYPE_MAP[filter] || '';
  const pageData = await getGallery({ page, size: PAGE_SIZE, tipo });
  const items = pageData.content || [];
  state.itemsById = new Map(items.map((item) => [item.id, item]));

  renderGallery(items);

  const paginationEl = document.getElementById('gallery-pagination');
  renderPagination(paginationEl, pageData, (nextPage) => {
    loadGallery(state.filter, nextPage).catch((err) => {
      showToast(err.message || 'Error al cambiar de página', 'danger');
    });
  });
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
      const isVideo = item.typeValue === 'video' || item.type === 'VIDEO';
      const srcUrl = resolveMediaUrl(item.path);

      const thumbContent =
        !isVideo && srcUrl
          ? `<img src="${escapeHtml(srcUrl)}" alt="${escapeHtml(item.title)}" loading="lazy" />`
          : `<div class="thumb-placeholder d-flex flex-column align-items-center justify-content-center">
               ${
                 isVideo
                   ? `<span class="play-badge mb-2"><i data-lucide="play" width="26" height="26"></i></span>
                      <small class="text-muted">Vídeo del partido</small>`
                   : `<i data-lucide="camera" width="32" height="32" class="text-primary mb-2"></i>
                      <small class="text-muted">Ver fotografía</small>`
               }
             </div>`;

      return `
        <div class="col-md-6 col-lg-4 gallery-item" data-type="${isVideo ? 'video' : 'photo'}">
          <article class="card gallery-card h-100" role="button" data-item-id="${item.id}">
            <div class="gallery-thumb ratio ratio-16x9">
              ${thumbContent}
              <span class="badge ${isVideo ? 'text-bg-primary' : 'text-bg-secondary'} media-type-badge">
                <i data-lucide="${isVideo ? 'video' : 'image'}" width="14" height="14" class="me-1"></i>${isVideo ? 'Vídeo' : 'Foto'}
              </span>
              <button type="button" class="btn gallery-delete-btn" data-action="delete" data-item-id="${item.id}" title="Eliminar elemento" aria-label="Eliminar elemento">
                <i data-lucide="trash-2" width="14" height="14"></i>
              </button>
            </div>
            <div class="card-body">
              <h2 class="h6 fw-bold mb-1">${escapeHtml(item.title)}</h2>
              <p class="text-muted small mb-0">${escapeHtml(item.description)}</p>
            </div>
          </article>
        </div>
      `;
    })
    .join('');

  grid.querySelectorAll('.gallery-card').forEach((card) => {
    card.addEventListener('click', (event) => {
      const itemId = Number(card.dataset.itemId);
      const item = state.itemsById.get(itemId);
      if (!item) return;

      const deleteBtn = event.target.closest('button[data-action="delete"]');
      if (deleteBtn) {
        event.stopPropagation();
        openDeleteConfirm(item);
        return;
      }

      openMediaModal(item);
    });
  });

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

      try {
        await loadGallery(btn.dataset.filter, 0);
      } catch (error) {
        showToast(error.message || 'Error filtrando la galería', 'danger');
      }
    });
  });
}

function openMediaModal(item) {
  const modalEl = document.getElementById('mediaModal');
  if (!modalEl) return;

  state.selectedItem = item;
  const titleEl = document.getElementById('mediaModalTitle');
  const metaEl = document.getElementById('mediaModalMeta');
  const bodyEl = document.getElementById('mediaModalBody');

  const isVideo = item.typeValue === 'video' || item.type === 'VIDEO';
  const src = resolveMediaUrl(item.path);

  titleEl.textContent = item.title || 'Multimedia';
  metaEl.textContent = item.subtitle || '';

  if (src && isVideo) {
    bodyEl.innerHTML = `
      <div class="ratio ratio-16x9 bg-black">
        <video src="${escapeHtml(src)}" controls autoplay class="w-100 h-100"></video>
      </div>
    `;
  } else if (src && !isVideo) {
    bodyEl.innerHTML = `<img src="${escapeHtml(src)}" alt="${escapeHtml(item.title)}" class="img-fluid w-100" />`;
  } else {
    const label = isVideo ? 'vídeo' : 'fotografía';
    bodyEl.innerHTML = `
      <div class="p-5 text-center text-muted">
        <p class="mb-1 fw-semibold text-light">Archivo aún no asignado</p>
        <small>Añade la ruta del ${label} en el recurso de la galería.</small>
      </div>
    `;
  }

  window.bootstrap?.Modal.getOrCreateInstance(modalEl).show();
}

function setupMediaModal() {
  const modalEl = document.getElementById('mediaModal');
  const bodyEl = document.getElementById('mediaModalBody');
  const deleteBtn = document.getElementById('modal-delete-gallery-btn');

  deleteBtn?.addEventListener('click', () => {
    if (!state.selectedItem) return;
    window.bootstrap?.Modal.getInstance(modalEl)?.hide();
    openDeleteConfirm(state.selectedItem);
  });

  modalEl?.addEventListener('hidden.bs.modal', () => {
    if (bodyEl) bodyEl.innerHTML = '';
  });
}

function setupGalleryFormModal() {
  const addBtn = document.getElementById('add-gallery-btn');
  const form = document.getElementById('gallery-form');
  const modalEl = document.getElementById('galleryFormModal');

  addBtn?.addEventListener('click', () => {
    form?.reset();
    if (modalEl) window.bootstrap?.Modal.getOrCreateInstance(modalEl).show();
  });

  form?.addEventListener('submit', async (event) => {
    event.preventDefault();

    const payload = {
      type: document.getElementById('gallery-type').value,
      title: document.getElementById('gallery-title').value.trim(),
      subtitle: document.getElementById('gallery-subtitle').value.trim(),
      description: document.getElementById('gallery-description').value.trim(),
      path: document.getElementById('gallery-path').value.trim()
    };

    try {
      await createGalleryItem(payload);
      window.bootstrap?.Modal.getInstance(modalEl)?.hide();
      state.page = 0;
      showToast('Elemento añadido a la galería');
      await loadGallery(state.filter, 0);
    } catch (error) {
      showToast(error.message || 'No se pudo añadir el elemento', 'danger');
    }
  });
}

function openDeleteConfirm(item) {
  state.itemToDelete = item;
  const modalEl = document.getElementById('deleteGalleryModal');
  const titleEl = document.getElementById('delete-gallery-title');
  if (titleEl) titleEl.textContent = item.title || `#${item.id}`;
  if (modalEl) window.bootstrap?.Modal.getOrCreateInstance(modalEl).show();
}

function setupDeleteGalleryModal() {
  const confirmBtn = document.getElementById('confirm-delete-gallery-btn');
  const modalEl = document.getElementById('deleteGalleryModal');

  confirmBtn?.addEventListener('click', async () => {
    if (!state.itemToDelete) return;

    try {
      await deleteGalleryItem(state.itemToDelete.id);
      window.bootstrap?.Modal.getInstance(modalEl)?.hide();
      showToast('Elemento eliminado de la galería');

      if (state.itemsById.size <= 1 && state.page > 0) {
        state.page -= 1;
      }

      state.itemToDelete = null;
      await loadGallery(state.filter, state.page);
    } catch (error) {
      showToast(error.message || 'No se pudo eliminar el elemento', 'danger');
    }
  });
}

document.addEventListener('DOMContentLoaded', initGallery);
