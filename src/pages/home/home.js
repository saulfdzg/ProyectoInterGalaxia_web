// Inicialización de la página Home

function initHome() {
  if (window.lucide) {
    lucide.createIcons();
  }
}

document.addEventListener('DOMContentLoaded', initHome);
