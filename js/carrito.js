/* ==========================================================================
   Sincronización compartida del carrito (carrito.html <-> tre_hombre.html)
   ========================================================================== */
const CART_PRIMARY_KEY = 'trebol_cart';
const CART_COMPAT_KEY = 'carrito';

const DEFAULT_DEMO_ITEMS = [
  {
    id: 'prod-demo-1',
    name: 'Chaqueta Peluche',
    nombre: 'Chaqueta Peluche',
    variant: 'Talla M · Color Marfil',
    price: 160000,
    precio: 160000,
    image: 'https://lh3.googleusercontent.com/aida/ALJJyrDgICKMcwck1yiHvAlGftcbf51gvAAxXGcUvf1NGXWkimbP2MYMVhRlT8pbgJMM2oyrXg2qACyq2-NdxuXccPakT2xI0179SZCHA6GbPtOi49oWSyVsrcWv_VumMSPsP9XeyMRwe4gsnvCIV4AqTNO15R32ULHbHux0Jqujt9MbVw-9GvKIyXTtzhZZgaIOtAWY9QBdSEEjqwX20Vf5z6wD6XLy7GbB4ppdugl9CP1aLDPh_l1W2dltmtFI8MbdYQ',
    imagen: 'https://lh3.googleusercontent.com/aida/ALJJyrDgICKMcwck1yiHvAlGftcbf51gvAAxXGcUvf1NGXWkimbP2MYMVhRlT8pbgJMM2oyrXg2qACyq2-NdxuXccPakT2xI0179SZCHA6GbPtOi49oWSyVsrcWv_VumMSPsP9XeyMRwe4gsnvCIV4AqTNO15R32ULHbHux0Jqujt9MbVw-9GvKIyXTtzhZZgaIOtAWY9QBdSEEjqwX20Vf5z6wD6XLy7GbB4ppdugl9CP1aLDPh_l1W2dltmtFI8MbdYQ',
    qty: 1,
    cantidad: 1
  },
  {
    id: 'prod-4',
    name: 'Hoodie Hombre',
    nombre: 'Hoodie Hombre',
    variant: 'Talla L · Gris Pizarra',
    price: 70000,
    precio: 70000,
    image: 'https://lh3.googleusercontent.com/aida/ALJJyrBa0IO9IBgh9zeSkuJkqtqzV3FRKfUYBZ_OlWiFnfhMP1h8z7Zjw4vcm4-yKPz18uP3pNYbvZCx_7KirdeU4hCRtatRqsYunPDbWJYQlDsn-OXCl_7wcEdKTXvlw9BLtrv33XKLGXQp_ViMnIYwh6TccVouHjSdb0NsZeiA_K5BPB9t2QuGBR0qgie02bpmZ1Xp2QfJ1fJzwiSigTE8UDN9l_W8H3WEhCsOT7Me8fRnGD4KWpHsgsRSS3KLaA',
    imagen: 'https://lh3.googleusercontent.com/aida/ALJJyrBa0IO9IBgh9zeSkuJkqtqzV3FRKfUYBZ_OlWiFnfhMP1h8z7Zjw4vcm4-yKPz18uP3pNYbvZCx_7KirdeU4hCRtatRqsYunPDbWJYQlDsn-OXCl_7wcEdKTXvlw9BLtrv33XKLGXQp_ViMnIYwh6TccVouHjSdb0NsZeiA_K5BPB9t2QuGBR0qgie02bpmZ1Xp2QfJ1fJzwiSigTE8UDN9l_W8H3WEhCsOT7Me8fRnGD4KWpHsgsRSS3KLaA',
    qty: 1,
    cantidad: 1
  }
];

function formatCOP(n) {
  return '$' + Number(n || 0).toLocaleString('es-CO');
}

function getCartItems() {
  const rawPrimary = localStorage.getItem(CART_PRIMARY_KEY);
  const rawCompat = localStorage.getItem(CART_COMPAT_KEY);

  // Si aún nunca se ha inicializado el carrito en el navegador, cargamos los 2 artículos demo
  if (rawPrimary === null && rawCompat === null) {
    saveCartItems(DEFAULT_DEMO_ITEMS);
    return [...DEFAULT_DEMO_ITEMS];
  }

  try {
    const parsed = JSON.parse(rawPrimary || rawCompat || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCartItems(items) {
  const serialized = JSON.stringify(items);
  localStorage.setItem(CART_PRIMARY_KEY, serialized);
  localStorage.setItem(CART_COMPAT_KEY, serialized);
}

let cartItems = getCartItems();

function handleCartImgError(imgEl, productName) {
  imgEl.onerror = null;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="240" viewBox="0 0 200 240">
    <rect width="200" height="240" fill="#E6F4ED"/>
    <text x="100" y="125" font-family="sans-serif" font-size="12" font-weight="600" fill="#18221D" text-anchor="middle">${productName}</text>
  </svg>`;
  imgEl.src = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
}

function updateQty(idx, delta) {
  if (!cartItems[idx]) return;
  const currentQty = cartItems[idx].qty || cartItems[idx].cantidad || 1;
  const nextQty = currentQty + delta;

  if (nextQty <= 0) {
    cartItems.splice(idx, 1);
  } else {
    cartItems[idx].qty = nextQty;
    cartItems[idx].cantidad = nextQty;
  }

  saveCartItems(cartItems);
  renderCartPage();
}

function removeItem(idx) {
  cartItems.splice(idx, 1);
  saveCartItems(cartItems);
  renderCartPage();
}

function vaciarCarrito() {
  cartItems = [];
  saveCartItems(cartItems);
  renderCartPage();
}

function realizarCompra() {
  if (cartItems.length === 0) return;

  const totalQty = cartItems.reduce((acc, item) => acc + (item.qty || item.cantidad || 1), 0);
  const totalPrice = cartItems.reduce(
    (acc, item) => acc + (item.price || item.precio || 0) * (item.qty || item.cantidad || 1),
    0
  );

  // Guardar historial de pedidos para el panel administrativo
  const orders = JSON.parse(localStorage.getItem('trebol_orders') || '[]');
  orders.unshift({
    id: 'PED-' + Date.now().toString().slice(-5),
    date: new Date().toLocaleDateString('es-CO'),
    itemsCount: totalQty,
    total: totalPrice,
    status: 'Confirmado'
  });
  localStorage.setItem('trebol_orders', JSON.stringify(orders));

  cartItems = [];
  saveCartItems(cartItems);
  renderCartPage();

  const feedback = document.getElementById('order-feedback');
  const feedbackText = document.getElementById('order-feedback-text');
  if (feedback && feedbackText) {
    feedbackText.textContent = `¡Pedido confirmado por ${formatCOP(totalPrice)} (${totalQty} prenda${totalQty === 1 ? '' : 's'})!`;
    feedback.classList.remove('hidden');
    feedback.classList.add('flex');
  }
}

function renderCartPage() {
  const listEl = document.getElementById('cart-list');
  const subtotalEl = document.getElementById('subtotal-val');
  const totalEl = document.getElementById('total-val');
  const badgeEl = document.querySelector('#cart-count span');
  const qtySummaryEl = document.getElementById('items-total-qty');
  const checkoutBtn = document.getElementById('checkout-btn');

  if (!listEl) return;

  const totalCount = cartItems.reduce((acc, item) => acc + (item.qty || item.cantidad || 1), 0);
  const sum = cartItems.reduce(
    (acc, item) => acc + (item.price || item.precio || 0) * (item.qty || item.cantidad || 1),
    0
  );

  if (subtotalEl) subtotalEl.textContent = formatCOP(sum);
  if (totalEl) totalEl.textContent = formatCOP(sum);
  if (badgeEl) badgeEl.textContent = String(totalCount);
  if (qtySummaryEl) qtySummaryEl.textContent = String(totalCount);

  if (checkoutBtn) {
    checkoutBtn.disabled = cartItems.length === 0;
    checkoutBtn.classList.toggle('opacity-50', cartItems.length === 0);
    checkoutBtn.classList.toggle('cursor-not-allowed', cartItems.length === 0);
  }

  if (cartItems.length === 0) {
    listEl.innerHTML = `
      <div class="bg-light-surface-container border border-light-outline rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
        <span class="material-symbols-outlined text-4xl text-light-secondary">shopping_bag</span>
        <h2 class="font-title text-title-md text-light-on-surface">No hay prendas en tu carrito</h2>
        <p class="font-body text-body-md text-light-on-surface-variant mb-2">Explora la colección masculina y selecciona tus prendas favoritas.</p>
        <a href="tre_hombre.html" class="px-gutter-lg py-gutter-sm rounded bg-light-primary text-light-on-primary font-label text-label-lg">
          Ir a Productos de Hombre
        </a>
      </div>
    `;
    return;
  }

  listEl.innerHTML = cartItems.map((item, idx) => {
    const name = item.name || item.nombre || 'Prenda Trébol';
    const variant = item.variant || 'Sede Trébol · Línea Masculina';
    const price = item.price || item.precio || 0;
    const image = item.image || item.imagen || '';
    const qty = item.qty || item.cantidad || 1;

    return `
      <article class="flex flex-col sm:flex-row sm:items-center gap-gutter-md sm:gap-gutter-lg bg-light-surface-container border border-light-outline rounded-md p-gutter-md">
        <img src="${image}" alt="${name}" onerror="handleCartImgError(this, '${name}')" class="w-24 h-28 object-cover rounded bg-light-surface shrink-0">
        <div class="flex-1 flex flex-col gap-gutter-xs">
          <h2 class="font-title text-title-md text-light-on-surface" data-design-text-token="title-md">${name}</h2>
          <p class="font-body text-body-md text-light-on-surface-variant" data-design-text-token="body-md">${variant}</p>
          <p class="font-label text-label-lg text-light-primary tabular-nums" data-design-text-token="label-lg">${formatCOP(price)}</p>
        </div>
        <div class="flex items-center justify-between sm:justify-end gap-gutter-sm">
          <div class="flex items-center gap-gutter-sm">
            <button type="button" onclick="updateQty(${idx}, -1)" aria-label="Disminuir cantidad" class="w-8 h-8 rounded border border-light-outline bg-light-surface text-light-on-surface font-label text-label-lg hover:border-emerald">-</button>
            <span id="qty-${idx}" class="w-6 text-center font-label text-label-lg tabular-nums" data-design-text-token="label-lg">${qty}</span>
            <button type="button" onclick="updateQty(${idx}, 1)" aria-label="Aumentar cantidad" class="w-8 h-8 rounded border border-light-outline bg-light-surface text-light-on-surface font-label text-label-lg hover:border-emerald">+</button>
          </div>
          <button type="button" onclick="removeItem(${idx})" aria-label="Eliminar ${name}" class="p-2 text-light-on-surface-variant hover:text-error transition-colors">
            <span class="material-symbols-outlined text-title-md">delete</span>
          </button>
        </div>
      </article>
    `;
  }).join('');
}

window.addEventListener('storage', (e) => {
  if (e.key === CART_PRIMARY_KEY || e.key === CART_COMPAT_KEY) {
    cartItems = getCartItems();
    renderCartPage();
  }
});

document.addEventListener('DOMContentLoaded', () => {
  renderCartPage();
});