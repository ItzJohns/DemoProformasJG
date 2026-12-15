/*
 * panel.js
 * Indicadores del mes y resumen de proformas en el panel principal.
 */
(function () {
  const proformas = BD.tabla('proformas');
  const mesActual = fechaLocalISO(new Date()).slice(0, 7);
  const delMes = proformas.filter((p) => p.fecha.slice(0, 7) === mesActual);
  const aceptadasMes = delMes.filter((p) => p.estado_id === ESTADO.ACEPTADA);
  const enEspera = proformas.filter((p) => p.estado_id === ESTADO.ENVIADA);

  document.getElementById('kpiMes').textContent = delMes.length;
  document.getElementById('kpiEspera').textContent = enEspera.length;
  document.getElementById('kpiAceptadas').textContent = aceptadasMes.length;

  const ultimas = proformas.slice().sort((a, b) => b.fecha.localeCompare(a.fecha) || b.id - a.id).slice(0, 6);
  const cuerpo = document.getElementById('tablaUltimas');
  if (ultimas.length === 0) {
    cuerpo.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-4">Todavía no hay proformas.</td></tr>';
  } else {
    cuerpo.innerHTML = ultimas.map((p) => {
      const cliente = BD.buscar('clientes', p.cliente_id);
      return `<tr>
        <td><a href="proforma.html?id=${p.id}">${numeroProforma(p.numero)}</a></td>
        <td>${fechaCorta(p.fecha)}</td>
        <td>${esc(cliente ? cliente.nombre : 'Cliente eliminado')}</td>
        <td class="text-monto">${dinero(totalDeProforma(p.id))}</td>
        <td>${badgeEstado(p.estado_id)}</td>
      </tr>`;
    }).join('');
  }

  const total = proformas.length || 1;
  document.getElementById('resumenEstados').innerHTML = BD.tabla('estados_proforma').map((e) => {
    const cantidad = proformas.filter((p) => p.estado_id === e.id).length;
    const porcentaje = Math.round((cantidad / total) * 100);
    return `<div class="mb-3">
      <div class="d-flex justify-content-between"><span>${esc(e.nombre)}</span><strong>${cantidad}</strong></div>
      <div class="progress progress-sm"><div class="progress-bar bg-${ESTADO_COLOR[e.id]}" style="width:${porcentaje}%"></div></div>
    </div>`;
  }).join('');
})();
