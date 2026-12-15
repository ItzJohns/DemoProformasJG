/*
 * proforma-ver.js
 * Muestra una proforma, la envía por WhatsApp o correo y registra la respuesta del cliente.
 */
(function () {
  const proforma = BD.buscar('proformas', parametro('id'));
  const contenido = document.getElementById('contenido');

  if (!proforma) {
    contenido.innerHTML = '<div class="alert alert-warning">No se encontró la proforma. <a href="proformas.html">Volver al listado</a>.</div>';
    return;
  }

  const numero = numeroProforma(proforma.numero);
  document.title = numero + ' | J.G Proformas';
  document.getElementById('titulo').textContent = 'Proforma ' + numero;

  function pintarDocumento() {
    const cliente = BD.buscar('clientes', proforma.cliente_id) || {};
    const lineas = BD.lineasDe(proforma.id);
    const t = calcularTotales(lineas);
    const notas = [];
    if (proforma.condicion_pago) notas.push(`<strong>Condición de pago:</strong> ${esc(proforma.condicion_pago)}`);
    if (proforma.condicion_entrega) notas.push(`<strong>Condición de entrega:</strong> ${esc(proforma.condicion_entrega)}`);
    if (proforma.observaciones) notas.push(`<strong>Observaciones:</strong> ${esc(proforma.observaciones)}`);

    document.getElementById('documento').innerHTML = `
      <div class="row encabezado-proforma">
        <div class="col-sm-7">
          <h4 class="mb-1">${esc(NEGOCIO.nombre)}</h4>
          <div class="text-muted small">${esc(NEGOCIO.actividad)}<br>Tel. ${esc(NEGOCIO.telefono)} · ${esc(NEGOCIO.correo)}<br>${esc(NEGOCIO.ciudad)}</div>
        </div>
        <div class="col-sm-5 text-sm-right mt-3 mt-sm-0">
          <div class="text-uppercase text-muted small">Proforma</div>
          <div class="proforma-numero">${numero}</div>
          <div class="small">Fecha: ${fechaCorta(proforma.fecha)}<br>Válida hasta: ${fechaCorta(sumarDias(proforma.fecha, proforma.plazo_dias))}</div>
        </div>
      </div>
      <div class="row mb-3">
        <div class="col-sm-8">
          <strong>Cliente</strong><br>
          ${esc(cliente.nombre || 'Cliente eliminado')}<br>
          ${esc(cliente.tipo_identificacion || '')}: ${esc(cliente.identificacion || '')}<br>
          Dirección del trabajo: ${esc(proforma.direccion)}
          ${cliente.telefono ? '<br>Teléfono: ' + esc(cliente.telefono) : ''}
          ${cliente.correo ? '<br>Correo: ' + esc(cliente.correo) : ''}
        </div>
      </div>
      <div class="table-responsive">
        <table class="table table-sm table-striped">
          <thead><tr><th class="text-center">Cant.</th><th>Concepto</th><th class="text-right">P. unitario</th><th class="text-center">IVA</th><th class="text-right">Subtotal</th></tr></thead>
          <tbody>
            ${lineas.map((l) => `<tr>
              <td class="text-center">${l.cantidad}</td>
              <td>${esc(l.concepto)}</td>
              <td class="text-monto">${dinero(l.precio_unitario)}</td>
              <td class="text-center">${l.iva} %</td>
              <td class="text-monto">${dinero(calcularLinea(l).subtotal)}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
      <div class="row">
        <div class="col-md-7 small">${notas.join('<br>')}${notas.length ? '<br>' : ''}<span class="text-muted">Proforma válida por ${proforma.plazo_dias} días. Precios en dólares de los Estados Unidos.</span></div>
        <div class="col-md-5 mt-3 mt-md-0">
          <table class="table table-sm totales mb-0">
            <tr><th>Subtotal 15 %</th><td class="text-monto">${dinero(t.subtotalIva)}</td></tr>
            <tr><th>Subtotal 0 %</th><td class="text-monto">${dinero(t.subtotalCero)}</td></tr>
            <tr><th>IVA</th><td class="text-monto">${dinero(t.iva)}</td></tr>
            <tr><th>Total</th><td class="text-monto">${dinero(t.total)}</td></tr>
          </table>
        </div>
      </div>`;
  }

  function pintarEstado() {
    document.getElementById('estadoActual').innerHTML = badgeEstado(proforma.estado_id);
    const editable = proforma.estado_id === ESTADO.PENDIENTE || proforma.estado_id === ESTADO.ENVIADA;
    const btnEditar = document.getElementById('btnEditar');
    btnEditar.classList.toggle('d-none', !editable);
    btnEditar.href = 'proforma-form.html?id=' + proforma.id;
    document.getElementById('btnAceptada').disabled = proforma.estado_id === ESTADO.ACEPTADA;
    document.getElementById('btnRechazada').disabled = proforma.estado_id === ESTADO.RECHAZADA;
  }

  function cambiarEstado(estadoId, mensaje) {
    BD.actualizar('proformas', proforma.id, { estado_id: estadoId });
    proforma.estado_id = estadoId;
    pintarEstado();
    if (mensaje) avisar(mensaje);
  }

  function enviar(enlace) {
    try {
      generarPDF(proforma);
    } catch (e) {
      avisar('No se pudo generar el PDF en este navegador.', 'danger');
    }
    if (enlace.startsWith('mailto:')) window.location.href = enlace;
    else window.open(enlace, '_blank', 'noopener');
    if (proforma.estado_id === ESTADO.PENDIENTE) cambiarEstado(ESTADO.ENVIADA, 'Proforma marcada como enviada.');
  }

  /* Botones de envío según los datos del cliente */
  const wa = enlaceWhatsapp(proforma);
  const correo = enlaceCorreo(proforma);
  const btnWa = document.getElementById('btnWhatsapp');
  const btnCorreo = document.getElementById('btnCorreo');
  btnWa.disabled = !wa;
  btnCorreo.disabled = !correo;
  if (!wa) btnWa.title = 'El cliente no tiene teléfono registrado';
  if (!correo) btnCorreo.title = 'El cliente no tiene correo registrado';

  btnWa.addEventListener('click', () => enviar(wa));
  btnCorreo.addEventListener('click', () => enviar(correo));
  document.getElementById('btnPdf').addEventListener('click', () => {
    try { generarPDF(proforma); } catch (e) { avisar('No se pudo generar el PDF en este navegador.', 'danger'); }
  });
  document.getElementById('btnAceptada').addEventListener('click', () => cambiarEstado(ESTADO.ACEPTADA, 'El cliente aceptó la proforma.'));
  document.getElementById('btnRechazada').addEventListener('click', () => cambiarEstado(ESTADO.RECHAZADA, 'El cliente rechazó la proforma.'));

  pintarDocumento();
  pintarEstado();
  if (parametro('guardada') === '1') avisar('Proforma guardada.');
})();
