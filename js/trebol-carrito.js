(function () {
  const CART_KEY = 'novasys_trebol_cart_v1';
  const SALES_KEY = 'novasys_ventas_sedes_v1';
  const FREE_SHIPPING_MIN = 150000;
  const SHIPPING_FEE = 12000;

  const PROMOS = {
    TREBOL10: 0.10,
    VERDE15: 0.15
  };

  let activePromoCode = '';

  function formatCOP(amount) {
    return '$' + Math.round(amount).toLocaleString('es-CO');
  }

  function getCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartBadge();
  }

  function updateCartBadge() {
    const cart = getCart();
    const totalQty = cart.reduce((acc, item) => acc + (Number(item.cantidad) || 0), 0);
    const badge = document.getElementById('cart-count');
    if (badge) {
      const inner = badge.querySelector('span');
      if (inner) {
        inner.textContent = String(totalQty);
      } else {
        badge.textContent = String(totalQty);
      }
    }
  }

  function showToast(message, showCartLink) {
    const container = document.getElementById('trebol-toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'flex items-center gap-3 px-4 py-3 rounded-md bg-light-surface-container border border-emerald shadow-md text-light-on-surface text-sm';
    toast.innerHTML = `
      <span class="material-symbols-outlined text-light-primary text-lg">check_circle</span>
      <span class="font-medium">${message}</span>
      ${showCartLink ? '<a href="tre_carrito.html" class="ml-2 font-semibold text-light-primary underline">Ver carrito</a>' : ''}
    `;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 3000);
  }

  function parseProductFromCard(triggerEl, fallbackName) {
    let card = null;
    if (triggerEl && typeof triggerEl.closest === 'function') {
      card = triggerEl.closest('article');
    } else if (typeof event !== 'undefined' && event && event.target) {
      card = event.target.closest('article');
    }

    if (!card && typeof fallbackName === 'string') {
      const headings = document.querySelectorAll('article h2, article h3');
      for (const h of headings) {
        if (h.textContent.trim().toLowerCase() === fallbackName.trim().toLowerCase()) {
          card = h.closest('article');
          break;
        }
      }
    }

    if (!card) {
      return {
        id: (fallbackName || 'prenda-trebol').toLowerCase().replace(/\s+/g, '-'),
        nombre: fallbackName || 'Prenda Trébol',
        precio: 120000,
        imagen: '',
        talla: 'M',
        tallasDisponibles: ['S', 'M', 'L']
      };
    }

    const titleEl = card.querySelector('h2, h3');
    const metaEl = card.querySelector('header p');
    const imgEl = card.querySelector('img');

    const nombre = titleEl ? titleEl.textContent.trim() : (fallbackName || 'Prenda Trébol');
    const metaText = metaEl ? metaEl.textContent.trim() : '$120.000';

    const priceMatch = metaText.match(/\$\s*([\d.]+)/);
    const precio = priceMatch ? parseInt(priceMatch[1].replace(/\./g, ''), 10) : 120000;

    const isJeans = /6-12/i.test(metaText) || /jean/i.test(nombre);
    const tallasDisponibles = isJeans ? ['6', '8', '10', '12'] : ['S', 'M', 'L', 'XL'];

    return {
      id: nombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-'),
      nombre,
      precio,
      imagen: imgEl ? imgEl.src : '',
      talla: tallasDisponibles[1],
      tallasDisponibles
    };
  }

  window.addToCart = function (triggerOrName) {
    const fallbackName = typeof triggerOrName === 'string' ? triggerOrName : '';
    const product = parseProductFromCard(triggerOrName, fallbackName);
    const cart = getCart();

    const existingIndex = cart.findIndex(
      (item) => item.id === product.id && item.talla === product.talla
    );

    if (existingIndex >= 0) {
      cart[existingIndex].cantidad += 1;
    } else {
      cart.push({
        ...product,
        cantidad: 1
      });
    }

    saveCart(cart);
    showToast(`Agregado: ${product.nombre} (Talla ${product.talla})`, true);
  };

  function renderCartPage() {
    const itemsListEl = document.getElementById('cart-items-list');
    const emptyStateEl = document.getElementById('cart-empty-state');
    const filledLayoutEl = document.getElementById('cart-filled-layout');
    if (!itemsListEl || !emptyStateEl || !filledLayoutEl) return;

    const cart = getCart();

    if (cart.length === 0) {
      filledLayoutEl.classList.add('hidden');
      const successBox = document.getElementById('order-success-box');
      if (!successBox || successBox.classList.contains('hidden')) {
        emptyStateEl.classList.remove('hidden');
      }
      updateSummary(cart);
      return;
    }

    emptyStateEl.classList.add('hidden');
    filledLayoutEl.classList.remove('hidden');

    itemsListEl.innerHTML = cart
      .map((item, idx) => {
        const lineTotal = item.precio * item.cantidad;
        const sizes = item.tallasDisponibles || ['S', 'M', 'L', 'XL'];
        const sizeOptions = sizes
          .map((sz) => `<option value="${sz}" ${sz === item.talla ? 'selected' : ''}>Talla ${sz}</option>`)
          .join('');

        return `
          <article class="bg-light-surface-container border border-light-outline rounded-md p-gutter-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
            <div class="flex items-center gap-gutter-md">
              <img src="${item.imagen}" alt="${item.nombre}" class="w-20 h-24 object-cover rounded border border-light-outline bg-light-surface">
              <div class="flex flex-col gap-1">
                <h3 class="font-title text-title-md text-light-on-surface">${item.nombre}</h3>
                <span class="font-body text-body-md text-light-on-surface-variant tabular-nums">${formatCOP(item.precio)} c/u</span>
                <div class="mt-1">
                  <select data-cart-size="${idx}" aria-label="Seleccionar talla para ${item.nombre}" class="h-8 px-2 rounded border border-light-outline bg-light-surface text-xs font-medium text-light-on-surface">
                    ${sizeOptions}
                  </select>
                </div>
              </div>
            </div>

            <div class="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-gutter-lg">
              <div class="inline-flex items-center border border-light-outline rounded bg-light-surface">
                <button type="button" data-cart-dec="${idx}" aria-label="Disminuir cantidad" class="w-8 h-8 inline-flex items-center justify-center text-light-on-surface hover:text-light-primary font-bold">−</button>
                <span class="px-3 font-label text-label-lg tabular-nums">${item.cantidad}</span>
                <button type="button" data-cart-inc="${idx}" aria-label="Aumentar cantidad" class="w-8 h-8 inline-flex items-center justify-center text-light-on-surface hover:text-light-primary font-bold">+</button>
              </div>

              <span class="font-headline text-title-md text-light-on-surface tabular-nums min-w-[92px] text-right">${formatCOP(lineTotal)}</span>

              <button type="button" data-cart-del="${idx}" aria-label="Eliminar ${item.nombre}" class="p-1.5 rounded text-light-on-surface-variant hover:text-error transition-colors">
                <span class="material-symbols-outlined text-xl">delete</span>
              </button>
            </div>
          </article>
        `;
      })
      .join('');

    updateSummary(cart);
  }

  function updateSummary(cart) {
    const subtotalEl = document.getElementById('subtotal-val');
    const discountRowEl = document.getElementById('discount-row');
    const discountValEl = document.getElementById('discount-val');
    const shippingValEl = document.getElementById('shipping-val');
    const shippingProgressEl = document.getElementById('shipping-progress-text');
    const totalValEl = document.getElementById('total-val');
    if (!subtotalEl || !totalValEl) return;

    const subtotal = cart.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
    const rate = PROMOS[activePromoCode] || 0;
    const discount = Math.round(subtotal * rate);
    const netAmount = Math.max(0, subtotal - discount);

    const shipping = netAmount === 0 || netAmount >= FREE_SHIPPING_MIN ? 0 : SHIPPING_FEE;
    const total = netAmount + shipping;

    subtotalEl.textContent = formatCOP(subtotal);

    if (discountRowEl && discountValEl) {
      if (discount > 0) {
        discountRowEl.classList.remove('hidden');
        discountValEl.textContent = '-' + formatCOP(discount);
      } else {
        discountRowEl.classList.add('hidden');
      }
    }

    if (shippingValEl) {
      shippingValEl.textContent = shipping === 0 ? 'Gratis' : formatCOP(shipping);
    }

    if (shippingProgressEl) {
      if (netAmount >= FREE_SHIPPING_MIN) {
        shippingProgressEl.textContent = '¡Tienes envío nacional gratis!';
      } else if (netAmount > 0) {
        shippingProgressEl.textContent = `Agrega ${formatCOP(FREE_SHIPPING_MIN - netAmount)} más para obtener envío gratis.`;
      } else {
        shippingProgressEl.textContent = '';
      }
    }

    totalValEl.textContent = formatCOP(total);
    return { subtotal, discount, shipping, total };
  }

  function recordSaleForAdmin(customerName, paymentMethod, totalAmount) {
    let sales = [];
    try {
      const raw = localStorage.getItem(SALES_KEY);
      sales = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(sales)) sales = [];
    } catch (e) {
      sales = [];
    }

    const nextNum = 2042 + sales.length;
    const invoiceCode = `FAC-${nextNum}`;

    sales.unshift({
      ref: invoiceCode,
      sede: 'trebol',
      sedeLabel: 'Trébol',
      vendedor: `Tienda Online · ${customerName}`,
      pago: paymentMethod,
      total: totalAmount,
      fecha: new Date().toISOString()
    });

    localStorage.setItem(SALES_KEY, JSON.stringify(sales));
    return invoiceCode;
  }

  function bindCartEvents() {
    const itemsListEl = document.getElementById('cart-items-list');
    if (itemsListEl) {
      itemsListEl.addEventListener('click', (e) => {
        const incBtn = e.target.closest('[data-cart-inc]');
        const decBtn = e.target.closest('[data-cart-dec]');
        const delBtn = e.target.closest('[data-cart-del]');
        const cart = getCart();

        if (incBtn) {
          const idx = Number(incBtn.dataset.cartInc);
          if (cart[idx]) {
            cart[idx].cantidad += 1;
            saveCart(cart);
            renderCartPage();
          }
        } else if (decBtn) {
          const idx = Number(decBtn.dataset.cartDec);
          if (cart[idx]) {
            if (cart[idx].cantidad > 1) {
              cart[idx].cantidad -= 1;
            } else {
              cart.splice(idx, 1);
            }
            saveCart(cart);
            renderCartPage();
          }
        } else if (delBtn) {
          const idx = Number(delBtn.dataset.cartDel);
          if (cart[idx]) {
            const removedName = cart[idx].nombre;
            cart.splice(idx, 1);
            saveCart(cart);
            renderCartPage();
            showToast(`Eliminado: ${removedName}`, false);
          }
        }
      });

      itemsListEl.addEventListener('change', (e) => {
        const sizeSelect = e.target.closest('[data-cart-size]');
        if (!sizeSelect) return;
        const idx = Number(sizeSelect.dataset.cartSize);
        const cart = getCart();
        if (cart[idx]) {
          cart[idx].talla = sizeSelect.value;
          saveCart(cart);
          renderCartPage();
        }
      });
    }

    const clearBtn = document.getElementById('btn-clear-cart');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        saveCart([]);
        activePromoCode = '';
        renderCartPage();
        showToast('Carrito vaciado correctamente', false);
      });
    }

    const promoBtn = document.getElementById('btn-apply-promo');
    const promoInput = document.getElementById('promo-code-input');
    const promoFeedback = document.getElementById('promo-feedback');
    if (promoBtn && promoInput) {
      promoBtn.addEventListener('click', () => {
        const code = promoInput.value.trim().toUpperCase();
        if (PROMOS[code]) {
          activePromoCode = code;
          if (promoFeedback) {
            promoFeedback.textContent = `Cupón ${code} aplicado (${Math.round(PROMOS[code] * 100)}% de descuento).`;
          }
          renderCartPage();
        } else {
          activePromoCode = '';
          if (promoFeedback) {
            promoFeedback.textContent = 'Cupón no válido. Usa TREBOL10 o VERDE15.';
          }
          renderCartPage();
        }
      });
    }

    const checkoutForm = document.getElementById('trebol-checkout-form');
    if (checkoutForm) {
      const nombreInput = document.getElementById('chk-nombre');
      try {
        const sessionRaw = localStorage.getItem('novasys_active_user_v1');
        if (sessionRaw && nombreInput && !nombreInput.value) {
          const session = JSON.parse(sessionRaw);
          if (session && session.nombre) nombreInput.value = session.nombre;
        }
      } catch (e) {}

      checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const cart = getCart();
        if (cart.length === 0) return;

        const summary = updateSummary(cart);
        const customerName = document.getElementById('chk-nombre').value.trim() || 'Cliente Web';
        const paymentMethod = document.getElementById('chk-pago').value || 'Nequi';

        const invoiceCode = recordSaleForAdmin(customerName, paymentMethod, summary.total);

        saveCart([]);
        activePromoCode = '';

        const filledLayoutEl = document.getElementById('cart-filled-layout');
        const emptyStateEl = document.getElementById('cart-empty-state');
        const successBox = document.getElementById('order-success-box');
        const successCode = document.getElementById('order-success-code');
        const successTotal = document.getElementById('order-success-total');

        if (filledLayoutEl) filledLayoutEl.classList.add('hidden');
        if (emptyStateEl) emptyStateEl.classList.add('hidden');
        if (successCode) successCode.textContent = invoiceCode;
        if (successTotal) successTotal.textContent = formatCOP(summary.total);
        if (successBox) successBox.classList.remove('hidden');

        showToast(`Pedido ${invoiceCode} confirmado`, false);
      });
    }

    const favBtn = document.getElementById('favorites-toggle');
    if (favBtn) {
      favBtn.addEventListener('click', () => {
        showToast('Lista de deseos sincronizada con tu cuenta Trébol', false);
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    updateCartBadge();
    renderCartPage();
    bindCartEvents();
  });

  window.addEventListener('storage', (e) => {
    if (e.key === CART_KEY) {
      updateCartBadge();
      renderCartPage();
    }
  });
})();