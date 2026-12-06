/* ==========================================================================
   Lógica específica de la vista: tlhombrecarrito.html
   Sincronizada con carrito.html y js/carrito.js mediante localStorage
   ========================================================================== */
const CART_PRIMARY_KEY = 'trebol_cart';
const CART_COMPAT_KEY = 'carrito';
const FAVORITES_KEY = 'trebol_favorites';

function loadCartFromStorage() {
  const raw =
    localStorage.getItem(CART_PRIMARY_KEY) ||
    localStorage.getItem(CART_COMPAT_KEY) ||
    '[]';
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

let cart = loadCartFromStorage();
let favorites = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
let toastTimeout = null;

/* ==========================================================================
   Utilidades (Formato moneda COP y respaldo de imágenes)
   ========================================================================== */
const copFormatter = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0
});

function formatCOP(amount) {
  return copFormatter.format(amount).replace(/\s/g, '');
}

function handleImgError(imgEl, productName) {
  imgEl.onerror = null;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="533" viewBox="0 0 400 533">
    <rect width="400" height="533" fill="#E6F4ED"/>
    <circle cx="200" cy="220" r="36" fill="#4EA77D" opacity="0.25"/>
    <text x="200" y="285" font-family="sans-serif" font-size="16" font-weight="600" fill="#18221D" text-anchor="middle">${productName}</text>
    <text x="200" y="310" font-family="sans-serif" font-size="12" fill="#4B6356" text-anchor="middle">Trébol · Línea Masculina</text>
  </svg>`;
  imgEl.src = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

/* ==========================================================================
   Notificaciones (Toast) y menú móvil
   ========================================================================== */
function showToast(message) {
  const toast = document.getElementById('toast-notification');
  const toastMsg = document.getElementById('toast-message');
  if (!toast || !toastMsg) return;

  toastMsg.textContent = message;
  toast.classList.remove('hidden');
  toast.classList.add('inline-flex', 'toast-visible');

  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.add('hidden');
    toast.classList.remove('inline-flex', 'toast-visible');
  }, 2600);
}

function showSectionNotice(msg) {
  showToast(msg);
}

function toggleMobileMenu(forceState) {
  const menu = document.getElementById('mobile-menu');
  const btn = document.getElementById('mobile-menu-btn');
  if (!menu) return;

  const isHidden = menu.classList.contains('hidden');
  const shouldOpen = typeof forceState === 'boolean' ? forceState : isHidden;

  menu.classList.toggle('hidden', !shouldOpen);
  menu.classList.toggle('flex', shouldOpen);
  if (btn) btn.setAttribute('aria-expanded', String(shouldOpen));
}

/* ==========================================================================
   Carrito de compras (Drawer + sincronización con carrito.html)
   ========================================================================== */
function toggleCart(open) {
  const drawer = document.getElementById('cart-drawer');
  const backdrop = document.getElementById('cart-backdrop');
  const toggleBtn = document.getElementById('cart-toggle');
  if (!drawer || !backdrop) return;

  if (open) {
    backdrop.classList.remove('hidden');
    drawer.classList.remove('translate-x-full');
    document.body.style.overflow = 'hidden';
  } else {
    backdrop.classList.add('hidden');
    drawer.classList.add('translate-x-full');
    document.body.style.overflow = '';
  }

  if (toggleBtn) toggleBtn.setAttribute('aria-expanded', String(open));
}

function addToCart(productId) {
  const card = document.querySelector(`article[data-id="${productId}"]`);
  if (!card) return;

  const name = card.dataset.name;
  const price = Number(card.dataset.price);
  const imgEl = card.querySelector('img');
  const image = imgEl ? imgEl.src : '';

  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.qty = (existing.qty || existing.cantidad || 1) + 1;
    existing.cantidad = existing.qty;
  } else {
    cart.push({
      id: productId,
      name,
      nombre: name,
      price,
      precio: price,
      image,
      imagen: image,
      qty: 1,
      cantidad: 1
    });
  }

  saveAndRenderCart();
  showToast(`"${name}" agregado al carrito`);
}

function updateQty(productId, delta) {
  const index = cart.findIndex(item => item.id === productId);
  if (index === -1) return;

  const nextQty = (cart[index].qty || cart[index].cantidad || 1) + delta;
  if (nextQty <= 0) {
    cart.splice(index, 1);
  } else {
    cart[index].qty = nextQty;
    cart[index].cantidad = nextQty;
  }
  saveAndRenderCart();
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveAndRenderCart();
}

function clearCart() {
  if (cart.length === 0) return;
  cart = [];
  saveAndRenderCart();
  showToast('Carrito vaciado');
}

function saveAndRenderCart() {
  const serialized = JSON.stringify(cart);
  localStorage.setItem(CART_PRIMARY_KEY, serialized);
  localStorage.setItem(CART_COMPAT_KEY, serialized);

  const totalCount = cart.reduce((acc, item) => acc + (item.qty || item.cantidad || 1), 0);
  const totalAmount = cart.reduce(
    (acc, item) => acc + (item.price || item.precio || 0) * (item.qty || item.cantidad || 1),
    0
  );

  const countEl = document.querySelector('#cart-count span');
  if (countEl) countEl.textContent = String(totalCount);

  const totalPriceEl = document.getElementById('cart-total-price');
  if (totalPriceEl) totalPriceEl.textContent = formatCOP(totalAmount);

  const container = document.getElementById('cart-items-container');
  const footer = document.getElementById('cart-footer');
  if (!container || !footer) return;

  if (cart.length === 0) {
    footer.classList.add('hidden');
    container.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center text-center py-12">
        <span class="material-symbols-outlined text-5xl text-light-secondary mb-3">shopping_bag</span>
        <p class="font-title text-title-md text-light-on-surface mb-1">Tu carrito está vacío</p>
        <p class="font-body text-body-md text-light-on-surface-variant mb-4">Agrega prendas de la colección masculina para verlas aquí.</p>
        <button type="button" onclick="toggleCart(false)" class="px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg">
          Explorar catálogo
        </button>
      </div>
    `;
    return;
  }

  footer.classList.remove('hidden');
  container.innerHTML = cart.map(item => {
    const itemName = item.name || item.nombre || 'Prenda';
    const itemPrice = item.price || item.precio || 0;
    const itemImage = item.image || item.imagen || '';
    const itemQty = item.qty || item.cantidad || 1;

    return `
      <div class="flex items-center gap-gutter-md p-gutter-sm rounded-md border border-light-outline bg-light-surface">
        <img src="${itemImage}" alt="${itemName}" class="w-16 h-20 object-cover rounded bg-light-surface-container flex-shrink-0">
        <div class="flex-1 min-w-0">
          <h3 class="font-title text-body-lg font-semibold text-light-on-surface truncate">${itemName}</h3>
          <p class="font-body text-body-md text-light-on-surface-variant tabular-nums">${formatCOP(itemPrice)}</p>
          <div class="mt-2 inline-flex items-center border border-light-outline rounded bg-light-surface-container">
            <button type="button" onclick="updateQty('${item.id}', -1)" aria-label="Disminuir cantidad" class="w-7 h-7 inline-flex items-center justify-center text-light-on-surface hover:text-light-primary">−</button>
            <span class="px-2.5 font-label text-label-sm tabular-nums">${itemQty}</span>
            <button type="button" onclick="updateQty('${item.id}', 1)" aria-label="Aumentar cantidad" class="w-7 h-7 inline-flex items-center justify-center text-light-on-surface hover:text-light-primary">+</button>
          </div>
        </div>
        <button type="button" onclick="removeFromCart('${item.id}')" aria-label="Eliminar ${itemName}" class="p-1.5 text-light-on-surface-variant hover:text-error transition-colors">
          <span class="material-symbols-outlined text-title-md">delete</span>
        </button>
      </div>
    `;
  }).join('');
}

/* ==========================================================================
   Favoritos y filtros por categoría
   ========================================================================== */
function toggleFavorite(productId) {
  const idx = favorites.indexOf(productId);
  if (idx === -1) {
    favorites.push(productId);
    showToast('Guardado en favoritos');
  } else {
    favorites.splice(idx, 1);
    showToast('Eliminado de favoritos');
  }
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  syncFavoritesUI();
}

function syncFavoritesUI() {
  const favCountEl = document.getElementById('fav-count');
  if (favCountEl) {
    favCountEl.textContent = String(favorites.length);
    favCountEl.classList.toggle('hidden', favorites.length === 0);
  }

  document.querySelectorAll('.product-card').forEach(card => {
    const id = card.dataset.id;
    const icon = card.querySelector('.fav-btn .material-symbols-outlined');
    const btn = card.querySelector('.fav-btn');
    const isFav = favorites.includes(id);

    if (icon) icon.classList.toggle('icon-filled', isFav);
    if (btn) {
      btn.classList.toggle('text-light-primary', isFav);
      btn.classList.toggle('border-emerald', isFav);
    }
  });
}

function filterProducts(category) {
  const cards = document.querySelectorAll('.product-card');
  const emptyState = document.getElementById('empty-filter-state');
  const countLabel = document.getElementById('visible-count');
  let visible = 0;

  document.querySelectorAll('.filter-pill').forEach(pill => {
    const active = pill.dataset.filter === category;
    pill.classList.toggle('bg-light-primary', active);
    pill.classList.toggle('text-light-on-primary', active);
    pill.classList.toggle('border-light-primary', active);
    pill.classList.toggle('bg-light-surface-container', !active);
    pill.classList.toggle('text-light-on-surface', !active);
    pill.classList.toggle('border-light-outline', !active);
  });

  cards.forEach(card => {
    const tag = card.dataset.tag;
    const id = card.dataset.id;
    const matches =
      category === 'todos' ||
      (category === 'favoritos' && favorites.includes(id)) ||
      tag === category;

    card.classList.toggle('hidden', !matches);
    if (matches) visible += 1;
  });

  if (countLabel) {
    countLabel.textContent = `${visible} prenda${visible === 1 ? '' : 's'} disponible${visible === 1 ? '' : 's'}`;
  }
  if (emptyState) {
    emptyState.classList.toggle('hidden', visible > 0);
    emptyState.classList.toggle('flex', visible === 0);
  }
}

/* ==========================================================================
   Eventos globales, sincronización entre pestañas e inicialización
   ========================================================================== */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') toggleCart(false);
});

window.addEventListener('storage', (e) => {
  if (e.key === CART_PRIMARY_KEY || e.key === CART_COMPAT_KEY) {
    cart = loadCartFromStorage();
    saveAndRenderCart();
  }
  if (e.key === FAVORITES_KEY) {
    favorites = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
    syncFavoritesUI();
  }
});

document.addEventListener('DOMContentLoaded', () => {
  saveAndRenderCart();
  syncFavoritesUI();
});