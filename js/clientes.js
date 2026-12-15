/*
 * clientes.js
 * Listado, búsqueda, registro, edición y eliminación de clientes.
 */
(function () {
  const cuerpo = document.getElementById('tablaClientes');
  const buscador = document.getElementById('buscar');
  const form = document.getElementById('formCliente');
  const campos = {
    id: document.getElementById('clienteId'),
    tipo: document.getElementById('tipo'),
    identificacion: document.getElementById('identificacion'),
    nombre: document.getElementById('nombre'),
    telefono: document.getElementById('telefono'),
    correo: document.getElementById('correo'),
    direccion: document.getElementById('direccion')
  };

  function pintar() {
    const texto = buscador.value.trim().toLowerCase();
    const lista = BD.tabla('clientes')
      .filter((c) => !texto || c.nombre.toLowerCase().includes(texto) || c.identificacion.includes(texto))
      .sort((a, b) => a.nombre.localeCompare(b.nombre));

    if (lista.length === 0) {
      cuerpo.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-4">No hay clientes que coincidan.</td></tr>';
    } else {
      cuerpo.innerHTML = lista.map((c) => `<tr>
        <td><span class="badge badge-light border">${esc(c.tipo_identificacion)}</span> ${esc(c.identificacion)}</td>
        <td>${esc(c.nombre)}</td>
        <td>${c.telefono ? esc(c.telefono) : '<span class="text-muted">-</span>'}</td>
        <td>${c.correo ? esc(c.correo) : '<span class="text-muted">-</span>'}</td>
        <td>${esc(c.direccion)}</td>
        <td class="text-right acciones">
          <a href="proforma-form.html?cliente=${c.id}" class="btn btn-sm btn-outline-primary" title="Nueva proforma para este cliente"><i class="fas fa-file-medical"></i></a>
          <button class="btn btn-sm btn-outline-secondary" data-editar="${c.id}" title="Editar"><i class="fas fa-pen"></i></button>
          <button class="btn btn-sm btn-outline-danger" data-eliminar="${c.id}" title="Eliminar"><i class="fas fa-trash"></i></button>
        </td>
      </tr>`).join('');
    }
    document.getElementById('conteo').textContent = `${lista.length} de ${BD.tabla('clientes').length} clientes`;
  }

  function abrir(cliente) {
    form.reset();
    Object.values(campos).forEach((c) => c.classList.remove('is-invalid'));
    document.getElementById('tituloModal').textContent = cliente ? 'Editar cliente' : 'Nuevo cliente';
    campos.id.value = cliente ? cliente.id : '';
    if (cliente) {
      campos.tipo.value = cliente.tipo_identificacion;
      campos.identificacion.value = cliente.identificacion;
      campos.nombre.value = cliente.nombre;
      campos.telefono.value = cliente.telefono;
      campos.correo.value = cliente.correo;
      campos.direccion.value = cliente.direccion;
    }
    ajustarPlaceholder();
    $('#modalCliente').modal('show');
  }

  function ajustarPlaceholder() {
    campos.identificacion.placeholder = campos.tipo.value === 'RUC' ? '13 dígitos, termina en 001' : '10 dígitos';
  }

  function validar() {
    const id = Number(campos.id.value) || null;
    const ident = campos.identificacion.value.trim();
    let ok = true;

    let error = '';
    if (campos.tipo.value === 'Cédula' && !validarCedula(ident)) error = 'La cédula no es válida.';
    if (campos.tipo.value === 'RUC' && !validarRuc(ident)) error = 'El RUC no es válido.';
    if (!error && BD.tabla('clientes').some((c) => c.identificacion === ident && c.id !== id)) error = 'Ya existe un cliente con este número.';
    ok = marcarCampo(campos.identificacion, error) && ok;

    ok = marcarCampo(campos.nombre, campos.nombre.value.trim().length < 3 ? 'Escribe el nombre completo.' : '') && ok;

    const tel = campos.telefono.value.trim();
    ok = marcarCampo(campos.telefono, tel && !validarTelefono(tel) ? 'Usa 10 dígitos que empiecen con 09.' : '') && ok;

    const correo = campos.correo.value.trim();
    ok = marcarCampo(campos.correo, correo && !validarCorreo(correo) ? 'El correo no es válido.' : '') && ok;

    ok = marcarCampo(campos.direccion, campos.direccion.value.trim() ? '' : 'La dirección es obligatoria.') && ok;
    return ok;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validar()) return;
    const datos = {
      tipo_identificacion: campos.tipo.value,
      identificacion: campos.identificacion.value.trim(),
      nombre: campos.nombre.value.trim(),
      telefono: campos.telefono.value.trim(),
      correo: campos.correo.value.trim(),
      direccion: campos.direccion.value.trim()
    };
    if (campos.id.value) {
      BD.actualizar('clientes', campos.id.value, datos);
      avisar('Cliente actualizado.');
    } else {
      BD.insertar('clientes', datos);
      avisar('Cliente registrado.');
    }
    $('#modalCliente').modal('hide');
    pintar();
  });

  cuerpo.addEventListener('click', function (e) {
    const editar = e.target.closest('[data-editar]');
    const eliminar = e.target.closest('[data-eliminar]');
    if (editar) abrir(BD.buscar('clientes', editar.dataset.editar));
    if (eliminar) {
      const id = Number(eliminar.dataset.eliminar);
      const usadas = BD.tabla('proformas').filter((p) => p.cliente_id === id).length;
      if (usadas > 0) {
        avisar(`No se puede eliminar: el cliente tiene ${usadas} proforma(s).`, 'warning');
        return;
      }
      confirmar('¿Eliminar este cliente?', function () {
        BD.eliminar('clientes', id);
        avisar('Cliente eliminado.');
        pintar();
      }, 'Eliminar');
    }
  });

  campos.tipo.addEventListener('change', ajustarPlaceholder);
  document.getElementById('btnNuevo').addEventListener('click', () => abrir(null));
  buscador.addEventListener('input', pintar);

  pintar();
  if (parametro('nuevo') === '1') abrir(null);
})();
