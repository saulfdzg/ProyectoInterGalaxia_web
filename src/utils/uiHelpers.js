/**
 * Muestra una notificación flotante (Bootstrap Toast) en la esquina inferior derecha.
 */
export function showToast(message, type = 'success') {
  let container = document.getElementById('ig-toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'ig-toast-container';
    container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
    container.style.zIndex = '1090';
    document.body.appendChild(container);
  }

  const isError = type === 'danger' || type === 'error';
  const bgClass = isError ? 'text-bg-danger' : type === 'warning' ? 'text-bg-warning' : 'text-bg-success';

  const toastEl = document.createElement('div');
  toastEl.className = `toast align-items-center ${bgClass} border-0`;
  toastEl.setAttribute('role', 'alert');
  toastEl.setAttribute('aria-live', 'assertive');
  toastEl.setAttribute('aria-atomic', 'true');

  toastEl.innerHTML = `
    <div class="d-flex">
      <div class="toast-body">${escapeHtml(message)}</div>
      <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Cerrar"></button>
    </div>
  `;

  container.appendChild(toastEl);

  if (window.bootstrap?.Toast) {
    const toast = new window.bootstrap.Toast(toastEl, { delay: 3800 });
    toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
    toast.show();
  } else {
    setTimeout(() => toastEl.remove(), 4000);
  }
}

/**
 * Renderiza controles de paginación de Bootstrap a partir de un PageResponse.
 */
export function renderPagination(container, pageData, onPageChange) {
  if (!container) return;

  const totalPages = pageData?.totalPages ?? 1;
  const currentPage = pageData?.page ?? 0;

  if (totalPages <= 1) {
    container.innerHTML = '';
    return;
  }

  const pagesHtml = Array.from({ length: totalPages }, (_, idx) => {
    const active = idx === currentPage ? 'active' : '';
    return `
      <li class="page-item ${active}">
        <button type="button" class="page-link" data-page="${idx}">${idx + 1}</button>
      </li>
    `;
  }).join('');

  container.innerHTML = `
    <nav aria-label="Paginación">
      <ul class="pagination pagination-sm justify-content-center mb-0 ig-pagination">
        <li class="page-item ${pageData.first ? 'disabled' : ''}">
          <button type="button" class="page-link" data-page="${currentPage - 1}" ${pageData.first ? 'disabled' : ''}>
            Anterior
          </button>
        </li>
        ${pagesHtml}
        <li class="page-item ${pageData.last ? 'disabled' : ''}">
          <button type="button" class="page-link" data-page="${currentPage + 1}" ${pageData.last ? 'disabled' : ''}>
            Siguiente
          </button>
        </li>
      </ul>
    </nav>
  `;

  container.querySelectorAll('button[data-page]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetPage = Number(btn.dataset.page);
      if (!Number.isNaN(targetPage) && targetPage >= 0 && targetPage < totalPages && targetPage !== currentPage) {
        onPageChange(targetPage);
      }
    });
  });
}

/**
 * Escapa caracteres HTML para evitar inyección en plantillas.
 */
export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
