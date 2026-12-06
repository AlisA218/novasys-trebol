(function () {
  const SESSION_KEY = 'novasys_active_user_v1';
  const USERS_KEY = 'novasys_demo_users_v1';
  const modal = document.getElementById('auth-modal');
  const openTriggers = document.querySelectorAll('[data-open-auth-modal]');
  const closeTriggers = document.querySelectorAll('[data-close-auth-modal]');
  const sedeSelect = document.getElementById('auth-sede');
  const usuarioInput = document.getElementById('auth-usuario');
  const passwordInput = document.getElementById('auth-password');
  const authForm = document.getElementById('auth-form');
  const authFlash = document.getElementById('auth-flash');
  const registerTrigger = document.getElementById('toggle-register-mode');
  const submitButton = document.getElementById('auth-submit-btn');
  const activeSession = document.getElementById('auth-active-session');

  let registerMode = false;

  function getUsers() {
    try {
      const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
      return Array.isArray(users) ? users : [];
    } catch (error) {
      return [];
    }
  }

  function getSession() {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
    } catch (error) {
      return null;
    }
  }

  function setSession(session) {
    if (session) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
    updateSessionUi();
  }

  function showFlash(message, isError) {
    if (!authFlash) return;
    authFlash.textContent = message;
    authFlash.hidden = false;
    authFlash.classList.toggle('auth-flash-error', Boolean(isError));
  }

  function openAuthModal() {
    if (!modal) return;
    modal.classList.add('is-open');
    document.body.classList.add('modal-open');
    if (usuarioInput) usuarioInput.focus();
  }

  function closeAuthModal() {
    if (!modal) return;
    modal.classList.remove('is-open');
    document.body.classList.remove('modal-open');
  }

  function updateSessionUi() {
    const session = getSession();
    const labels = document.querySelectorAll('[data-auth-user-label]');
    labels.forEach(function (label) {
      label.textContent = session ? session.nombre : 'Ingresar';
    });

    if (!activeSession) return;
    if (!session) {
      activeSession.hidden = true;
      activeSession.innerHTML = '';
      return;
    }

    activeSession.hidden = false;
    activeSession.replaceChildren();

    const name = document.createElement('strong');
    name.textContent = session.nombre;
    const details = document.createElement('span');
    details.textContent = session.usuario + ' · ' + session.sedeLabel;
    const dashboardLink = document.createElement('a');
    dashboardLink.className = 'auth-dashboard-link';
    dashboardLink.href = 'administrativo.html';
    dashboardLink.textContent = 'Ir al dashboard';
    const logoutButton = document.createElement('button');
    logoutButton.type = 'button';
    logoutButton.textContent = 'Cerrar sesión';
    logoutButton.addEventListener('click', function () {
      setSession(null);
      if (authFlash) authFlash.hidden = true;
    });

    activeSession.append(name, details, dashboardLink, logoutButton);
  }

  openTriggers.forEach(function (btn) {
    btn.addEventListener('click', function (event) {
      event.preventDefault();
      openAuthModal();
    });
  });

  closeTriggers.forEach(function (btn) {
    btn.addEventListener('click', closeAuthModal);
  });

  if (modal) {
    modal.addEventListener('click', function (event) {
      if (event.target === modal) closeAuthModal();
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && modal && modal.classList.contains('is-open')) {
      closeAuthModal();
    }
  });

  if (sedeSelect && modal) {
    sedeSelect.addEventListener('change', function () {
      modal.setAttribute('data-sede', sedeSelect.value);
    });
  }

  if (registerTrigger) {
    registerTrigger.addEventListener('click', function () {
      registerMode = !registerMode;
      registerTrigger.textContent = registerMode ? 'Ya tengo una cuenta' : 'Crear cuenta cliente';
      if (submitButton) submitButton.textContent = registerMode ? 'Crear cuenta' : 'Ingresar';
      if (authFlash) authFlash.hidden = true;
    });
  }

  if (authForm) {
    authForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const usuario = usuarioInput ? usuarioInput.value.trim().toLowerCase() : '';
      const password = passwordInput ? passwordInput.value : '';
      const sede = sedeSelect ? sedeSelect.value : 'core';

      if (!usuario || !password) {
        showFlash('Por favor ingresa tu usuario y contraseña.', true);
        return;
      }

      const sedeLabels = { core: 'NovaSys Core', trebol: 'Sede Trébol', white: 'Sede WHITE*' };

      if (registerMode) {
        const users = getUsers();
        if (users.some(function (user) { return user.usuario.toLowerCase() === usuario; })) {
          showFlash('Ya existe una cuenta con ese correo o usuario.', true);
          return;
        }
        const nombre = usuario.includes('@') ? usuario.split('@')[0].replace(/[._-]+/g, ' ') : usuario;
        const user = { usuario: usuario, password: password, nombre: nombre, sede: sede };
        users.push(user);
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
        setSession({ usuario: usuario, nombre: nombre, sede: sede, sedeLabel: sedeLabels[sede] });
        showFlash('Cuenta creada e inicio de sesión completado.', false);
      } else {
        const users = getUsers();
        const demoAdmin = usuario === 'carlos.mendoza@novasys.co' && password === 'NovaSys123';
        const storedUser = users.find(function (user) {
          return user.usuario.toLowerCase() === usuario && user.password === password;
        });

        if (!demoAdmin && !storedUser) {
          showFlash('Usuario o contraseña incorrectos.', true);
          return;
        }

        const account = storedUser || {
          usuario: 'carlos.mendoza@novasys.co',
          nombre: 'Carlos Mendoza',
          sede: sede
        };
        setSession({
          usuario: account.usuario,
          nombre: account.nombre,
          sede: sede,
          sedeLabel: sedeLabels[sede]
        });
        showFlash('Inicio de sesión completado.', false);
      }

    });
  }

  updateSessionUi();
})();
