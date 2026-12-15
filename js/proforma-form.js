/*
 * proforma-form.js
 * Elaboración y modificación de proformas.
 * Cada línea puede venir del catálogo o ser un concepto libre; el IVA se guarda por línea.
 */
(function () {
  const idEditar = parametro('id');
  const proforma = idEditar ? BD.buscar('proformas', idEditar) : null;

  const form = document.getElementById('formProforma');
  const selCliente = document.getElementById('cliente');
  const inFecha = document.getElementById('fecha');
  const inPlazo = document.getElementById('plazo');
  const inDireccion = document.getElementById('direccion');
  const inPago = document.getElementById('pago');
  const inEntrega = document.getElementById('entrega');
  const inObs = document.getElementById('observaciones');
  const cuerpoLineas = document.getElementById('lineas');
  const plantilla = document.getElementById('plantillaLinea');

  const productos = BD.tabla('productos').slice().sort((a, b) => a.tipo.localeCompare(b.tipo) || a.nombre.localeCompare(b.nombre));
  const opcionesProducto = '<option value="">Concepto libre</option>'
    + ['Servicio', 'Repuesto'].map((tipo) => `<optgroup label="${tipo}s">`
      + productos.filter((p) => p.tipo === tipo).map((p) => `<option value="${p.id}">${esc(p.nombre)}</option>`).join('')
      + '</optgroup>').join('');

  /* Clientes en el combo */
  BD.tabla('clientes').slice().sort((a, b) => a.nombre.localeCompare(b.nombre)).forEach((c) => {
    selCliente.insertAdjacentHTML('beforeend', `<option value="${c.id}">${esc(c.nombre)} · ${esc(c.identificacion)}</option>`);
  });

  function mostrarInfoCliente() {
    const c = BD.buscar('clientes', selCliente.value);
    const info = document.getElementById('infoCliente');
    if (!c) { info.textContent = ''; return; }
    const medios = [];
    if (c.telefono) medios.push('WhatsApp ' + c.telefono);
    if (c.correo) medios.push(c.correo);
    info.textContent = medios.length ? 'Se puede enviar por: ' + medios.join(' · ') : 'Este cliente no tiene teléfono ni correo registrados.';
  }

  selCliente.addEventListener('change', function () {
    const c = BD.buscar('clientes', selCliente.value);
    if (c && (!inDireccion.value.trim() || inDireccion.dataset.auto === '1')) {
      inDireccion.value = c.direccion;
      inDireccion.dataset.auto = '1';
    }
    mostrarInfoCliente();
  });
  inDireccion.addEventListener('input', () => { inDireccion.dataset.auto = '0'; });

  /* Líneas */
  function leerLinea(tr) {
    return {
      producto_id: Number(tr.querySelector('.sel-producto').value) || null,
      concepto: tr.querySelector('.in-concepto').value.trim(),
      cantidad: Number(tr.querySelector('.in-cantidad').value) || 0,
      precio_unitario: Number(tr.querySelector('.in-precio').value) || 0,
      iva: Number(tr.querySelector('.sel-iva').value)
    };
  }

  function recalcular() {
    const filas = Array.from(cuerpoLineas.querySelectorAll('tr'));
    const lineas = filas.map(leerLinea);
    filas.forEach((tr, i) => {
      tr.querySelector('.out-subtotal').textContent = dinero(calcularLinea(lineas[i]).subtotal);
    });
    const t = calcularTotales(lineas);
    document.getElementById('tSub15').textContent = dinero(t.subtotalIva);
    document.getElementById('tSub0').textContent = dinero(t.subtotalCero);
    document.getElementById('tIva').textContent = dinero(t.iva);
    document.getElementById('tTotal').textContent = dinero(t.total);
  }

  function agregarLinea(datos) {
    const tr = plantilla.content.firstElementChild.cloneNode(true);
    tr.querySelector('.sel-producto').innerHTML = opcionesProducto;
    if (datos) {
      tr.querySelector('.sel-producto').value = datos.producto_id || '';
      tr.querySelector('.in-concepto').value = datos.concepto;
      tr.querySelector('.in-cantidad').value = datos.cantidad;
      tr.querySelector('.in-precio').value = Number(datos.precio_unitario).toFixed(2);
      tr.querySelector('.sel-iva').value = String(datos.iva);
    }
    cuerpoLineas.appendChild(tr);
    recalcular();
    return tr;
  }

  cuerpoLineas.addEventListener('change', function (e) {
    if (e.target.classList.contains('sel-producto')) {
      const tr = e.target.closest('tr');
      const p = BD.buscar('productos', e.target.value);
      if (p) {
        tr.querySelector('.in-concepto').value = p.nombre;
        tr.querySelector('.in-precio').value = p.precio.toFixed(2);
        tr.querySelector('.sel-iva').value = String(p.iva);
      }
    }
    recalcular();
  });
  cuerpoLineas.addEventListener('input', recalcular);
  cuerpoLineas.addEventListener('click', function (e) {
    const quitar = e.target.closest('.btn-quitar');
    if (quitar) {
      quitar.closest('tr').remove();
      if (!cuerpoLineas.children.length) agregarLinea();
      recalcular();
    }
  });
  document.getElementById('btnAgregar').addEventListener('click', () => {
    agregarLinea().querySelector('.sel-producto').focus();
  });

  /* Carga inicial: nueva o en modificación */
  if (proforma) {
    document.getElementById('titulo').textContent = 'Modificar proforma ' + numeroProforma(proforma.numero);
    document.title = 'Modificar ' + numeroProforma(proforma.numero) + ' | J.G Proformas';
    selCliente.value = proforma.cliente_id;
    inFecha.value = proforma.fecha;
    inPlazo.value = proforma.plazo_dias;
    inDireccion.value = proforma.direccion;
    inDireccion.dataset.auto = '0';
    inPago.value = proforma.condicion_pago;
    inEntrega.value = proforma.condicion_entrega;
    inObs.value = proforma.observaciones;
    BD.lineasDe(proforma.id).forEach(agregarLinea);
  } else {
    inFecha.value = fechaLocalISO(new Date());
    const clienteInicial = parametro('cliente');
    if (clienteInicial) {
      selCliente.value = clienteInicial;
      selCliente.dispatchEvent(new Event('change'));
    }
    agregarLinea();
  }
  mostrarInfoCliente();
  if (idEditar && !proforma) {
    avisar('No se encontró la proforma.', 'danger');
  }

  /* Guardar */
  function validar(lineas) {
    let ok = marcarCampo(selCliente, selCliente.value ? '' : 'Selecciona un cliente.');
    ok = marcarCampo(inFecha, inFecha.value ? '' : 'Indica la fecha.') && ok;
    const plazo = Number(inPlazo.value);
    ok = marcarCampo(inPlazo, plazo >= 1 && plazo <= 90 ? '' : 'Entre 1 y 90 días.') && ok;
    ok = marcarCampo(inDireccion, inDireccion.value.trim() ? '' : 'Indica la dirección.') && ok;

    const lineasOk = lineas.length > 0 && lineas.every((l) => l.concepto && l.cantidad > 0 && l.precio_unitario >= 0);
    document.getElementById('errorLineas').classList.toggle('d-none', lineasOk);
    return ok && lineasOk;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const lineas = Array.from(cuerpoLineas.querySelectorAll('tr'))
      .map(leerLinea)
      .filter((l) => l.concepto || l.precio_unitario > 0);
    if (!validar(lineas)) {
      avisar('Revisa los campos marcados.', 'danger');
      return;
    }

    const datos = {
      cliente_id: Number(selCliente.value),
      fecha: inFecha.value,
      plazo_dias: Number(inPlazo.value),
      direccion: inDireccion.value.trim(),
      condicion_pago: inPago.value.trim(),
      condicion_entrega: inEntrega.value.trim(),
      observaciones: inObs.value.trim()
    };

    let guardada;
    if (proforma) {
      guardada = BD.actualizar('proformas', proforma.id, datos);
    } else {
      const siguienteNumero = BD.tabla('proformas').reduce((max, p) => Math.max(max, p.numero), 0) + 1;
      guardada = BD.insertar('proformas', Object.assign(datos, { numero: siguienteNumero, estado_id: ESTADO.PENDIENTE }));
    }
    BD.reemplazarLineas(guardada.id, lineas.map((l) => Object.assign(l, { precio_unitario: redondear(l.precio_unitario) })));
    window.location.href = 'proforma.html?id=' + guardada.id + '&guardada=1';
  });
})();
