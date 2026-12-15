/*
 * layout.js
 * Dibuja la barra superior, el menú lateral y el pie de página de AdminLTE
 * en todas las pantallas, para no repetir ese HTML en cada archivo.
 * Debe cargarse antes que adminlte.min.js.
 */
(function () {
  let pagina = document.body.dataset.pagina;
  if (pagina === 'nueva' && new URLSearchParams(window.location.search).get('id')) pagina = 'proformas';

  const menu = [
    { id: 'panel', href: 'index.html', icono: 'fas fa-tachometer-alt', texto: 'Panel principal' },
    { id: 'nueva', href: 'proforma-form.html', icono: 'fas fa-plus-circle', texto: 'Nueva proforma' },
    { id: 'proformas', href: 'proformas.html', icono: 'fas fa-file-invoice-dollar', texto: 'Proformas' },
    { id: 'clientes', href: 'clientes.html', icono: 'fas fa-users', texto: 'Clientes' },
    { id: 'productos', href: 'productos.html', icono: 'fas fa-tools', texto: 'Productos y servicios' }
  ];

  const enlaces = menu.map((m) => `
      <li class="nav-item">
        <a href="${m.href}" class="nav-link${m.id === pagina ? ' active' : ''}">
          <i class="nav-icon ${m.icono}"></i>
          <p>${m.texto}</p>
        </a>
      </li>`).join('');

  const encabezado = `
  <nav class="main-header navbar navbar-expand navbar-white navbar-light">
    <ul class="navbar-nav">
      <li class="nav-item">
        <a class="nav-link" data-widget="pushmenu" href="#" role="button" aria-label="Mostrar u ocultar menú"><i class="fas fa-bars"></i></a>
      </li>
      <li class="nav-item d-none d-sm-inline-block">
        <a href="proforma-form.html" class="nav-link">Nueva proforma</a>
      </li>
    </ul>
    <ul class="navbar-nav ml-auto align-items-center">
      <li class="nav-item mr-2">
        <span class="badge badge-warning">DEMO</span>
      </li>
      <li class="nav-item">
        <button type="button" class="btn btn-sm btn-outline-secondary" id="btnReiniciar" title="Vuelve a cargar los datos de prueba">
          <i class="fas fa-undo"></i><span class="d-none d-md-inline"> Restablecer datos</span>
        </button>
      </li>
    </ul>
  </nav>

  <aside class="main-sidebar sidebar-dark-primary elevation-4">
    <a href="index.html" class="brand-link">
      <span class="brand-image img-circle elevation-3 marca-logo">JG</span>
      <span class="brand-text font-weight-light">J.G Proformas</span>
    </a>
    <div class="sidebar">
      <div class="user-panel mt-3 pb-3 mb-3 d-flex">
        <div class="image"><span class="img-circle elevation-2 avatar">P</span></div>
        <div class="info"><a href="#" class="d-block">Propietario (demo)</a></div>
      </div>
      <nav class="mt-2">
        <ul class="nav nav-pills nav-sidebar flex-column" data-widget="treeview" role="menu">
          ${enlaces}
        </ul>
      </nav>
    </div>
  </aside>`;

  const pie = `
  <footer class="main-footer">
    <div class="float-right d-none d-sm-inline">Datos de prueba guardados en este navegador</div>
    <strong>J.G Servicios y Reparaciones</strong> · Módulo de gestión de proformas
  </footer>`;

  const wrapper = document.querySelector('.wrapper');
  wrapper.insertAdjacentHTML('afterbegin', encabezado);
  wrapper.insertAdjacentHTML('beforeend', pie);

  document.getElementById('btnReiniciar').addEventListener('click', function () {
    confirmar('Se borrarán tus cambios y se cargarán otra vez los datos de prueba.', function () {
      BD.reiniciar();
      window.location.reload();
    }, 'Restablecer');
  });
})();
