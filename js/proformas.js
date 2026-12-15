/*
 * proformas.js
 * Consulta y gestión de proformas: búsqueda, filtro por estado y eliminación.
 */
(function () {
  const cuerpo = document.getElementById('tablaProformas');
  const buscador = document.getElementById('buscar');
  const filtro = document.getElementById('filtroEstado');

  BD.tabla('estados_proforma').forEach((e) => {
    filtro.insertAdjacentHTML('beforeend', `<option value="${e.id}">${esc(e.nombre)}</option>`);
  });
  if (parametro('estado')) filtro.value = parametro('estado');

  function editable(p) {
    return p.estado_id === ESTADO.PENDIENTE || p.estado_id === ESTADO.ENVIADA;
  }

  function pintar() {
    const texto = buscador.value.trim().toLowerCase();
    const estado = Number(filtro.value) || null;
    const lista = BD.tabla('proformas')
      .map((p) => Object.assign({}, p, { cliente: BD.buscar('clientes', p.cliente_id) }))
      .filter((p) => !estado || p.estado_id === estado)
      .filter((p) => !texto
        || numeroProforma(p.numero).toLowerCase().includes(texto)
        || (p.cliente && p.cliente.nombre.toLowerCase().includes(texto)))
      .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id);

    if (lista.length === 0) {
      cuerpo.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">No hay proformas que coincidan.</td></tr>';
    } else {
      cuerpo.innerHTML = lista.map((p) => `<tr>
        <td><a href="proforma.html?id=${p.id}"><strong>${numeroProforma(p.numero)}</strong></a></td>
        <td>${fechaCorta(p.fecha)}</td>
        <td>${esc(p.cliente ? p.cliente.nombre : 'Cliente eliminado')}</td>
        <td class="text-monto">${dinero(totalDeProforma(p.id))}</td>
        <td>${badgeEstado(p.estado_id)}</td>
        <td class="text-right acciones">
          <a href="proforma.html?id=${p.id}" class="btn btn-sm btn-outline-primary" title="Ver y enviar"><i class="fas fa-eye"></i></a>
          ${editable(p) ? `<a href="proforma-form.html?id=${p.id}" class="btn btn-sm btn-outline-secondary" title="Modificar"><i class="fas fa-pen"></i></a>` : ''}
          <button class="btn btn-sm btn-outline-danger" data-eliminar="${p.id}" title="Eliminar"><i class="fas fa-trash"></i></button>
        </td>
      </tr>`).join('');
    }
    document.getElementById('conteo').textContent = `${lista.length} de ${BD.tabla('proformas').length} proformas`;
  }

  cuerpo.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-eliminar]');
    if (!btn) return;
    const p = BD.buscar('proformas', btn.dataset.eliminar);
    confirmar(`¿Eliminar la proforma ${numeroProforma(p.numero)} y su detalle?`, function () {
      BD.reemplazarLineas(p.id, []);
      BD.eliminar('proformas', p.id);
      avisar('Proforma eliminada.');
      pintar();
    }, 'Eliminar');
  });

  buscador.addEventListener('input', pintar);
  filtro.addEventListener('change', pintar);
  pintar();
})();
