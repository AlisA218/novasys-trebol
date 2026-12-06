(function () {
  // 1. Drawer lateral responsivo (< 992px)
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebar-backdrop');
  const openBtn = document.getElementById('menu-toggle');
  const closeBtn = document.getElementById('sidebar-close');

  function setDrawer(open) {
    if (!sidebar || !backdrop) return;
    sidebar.classList.toggle('is-open', open);
    backdrop.classList.toggle('is-open', open);
    if (openBtn) openBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  if (openBtn) openBtn.addEventListener('click', function () { setDrawer(true); });
  if (closeBtn) closeBtn.addEventListener('click', function () { setDrawer(false); });
  if (backdrop) backdrop.addEventListener('click', function () { setDrawer(false); });

  // 2. Acordeón de módulos en la barra lateral
  const triggers = document.querySelectorAll('.nav-module-trigger');
  triggers.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const item = btn.closest('.nav-module-item');
      if (!item) return;
      const expanded = item.classList.toggle('is-expanded');
      btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    });
  });

  // 3. Control de estado Activo / Bloqueado en el directorio (RF06)
  const usuariosTbody = document.getElementById('usuarios-tbody');
  if (usuariosTbody) {
    usuariosTbody.addEventListener('click', function (event) {
      const target = event.target;
      if (!(target instanceof HTMLButtonElement)) return;

      const row = target.closest('tr');
      const statusPill = row ? row.querySelector('.status-pill') : null;
      if (!statusPill) return;

      if (target.classList.contains('btn-block')) {
        statusPill.textContent = 'Bloqueado';
        statusPill.className = 'status-pill status-blocked';
        target.textContent = 'Reactivar';
        target.className = 'btn-activate';
      } else if (target.classList.contains('btn-activate')) {
        statusPill.textContent = 'Activo';
        statusPill.className = 'status-pill status-active';
        target.textContent = 'Bloquear';
        target.className = 'btn-block';
      }
    });
  }
})();