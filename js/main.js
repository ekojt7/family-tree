let treeData = null;

async function init() {
  const loader = document.getElementById('loader');
  const app    = document.getElementById('app');

  try {
    loader.style.display = 'flex';
    const raw  = await loadFamilyData();
    treeData   = buildTree(raw);
    renderTree(treeData);
    loader.style.display = 'none';
    app.style.display    = 'block';
    initPanZoom();
  } catch (e) {
    loader.innerHTML = `<div class="error-msg">
      <span>⚠️</span>
      <p>Gagal memuat data. Pastikan Google Sheets sudah dipublish ke web.</p>
      <small>${e.message}</small>
    </div>`;
    console.error(e);
  }
}

function initPanZoom() {
  const container = document.getElementById('tree-container');
  const inner     = document.getElementById('tree-inner');
  let scale = 1, panX = 0, panY = 0;
  let isDragging = false, startX = 0, startY = 0, lastPanX = 0, lastPanY = 0;

  function applyTransform() {
    inner.style.transform = `translate(${panX}px, ${panY}px) scale(${scale})`;
    inner.style.transformOrigin = '0 0';
  }

  // Mouse drag
  container.addEventListener('mousedown', e => {
    if (e.target.closest('.node-group')) return;
    isDragging = true;
    startX = e.clientX - lastPanX;
    startY = e.clientY - lastPanY;
    container.style.cursor = 'grabbing';
  });
  window.addEventListener('mousemove', e => {
    if (!isDragging) return;
    panX = e.clientX - startX;
    panY = e.clientY - startY;
    applyTransform();
  });
  window.addEventListener('mouseup', () => {
    isDragging = false;
    lastPanX = panX; lastPanY = panY;
    container.style.cursor = 'grab';
  });

  // Touch drag
  let touchStartX = 0, touchStartY = 0;
  container.addEventListener('touchstart', e => {
    if (e.touches.length === 1) {
      touchStartX = e.touches[0].clientX - lastPanX;
      touchStartY = e.touches[0].clientY - lastPanY;
    }
  }, { passive: true });
  container.addEventListener('touchmove', e => {
    if (e.touches.length === 1) {
      panX = e.touches[0].clientX - touchStartX;
      panY = e.touches[0].clientY - touchStartY;
      applyTransform();
    }
  }, { passive: true });
  container.addEventListener('touchend', () => { lastPanX = panX; lastPanY = panY; });

  // Scroll zoom
  container.addEventListener('wheel', e => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? 0.9 : 1.1;
    scale = Math.min(Math.max(scale * delta, 0.3), 2.5);
    applyTransform();
  }, { passive: false });

  // Zoom buttons
  document.getElementById('btn-zoom-in').addEventListener('click', () => {
    scale = Math.min(scale * 1.2, 2.5); applyTransform();
  });
  document.getElementById('btn-zoom-out').addEventListener('click', () => {
    scale = Math.max(scale * 0.8, 0.3); applyTransform();
  });
  document.getElementById('btn-reset').addEventListener('click', () => {
    scale = 1; panX = 0; panY = 0; lastPanX = 0; lastPanY = 0; applyTransform();
  });

  container.style.cursor = 'grab';
}

// Close modal on overlay click or ESC
document.getElementById('modal-overlay').addEventListener('click', closeModal);
document.getElementById('modal-close').addEventListener('click', closeModal);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

window.addEventListener('DOMContentLoaded', init);
