/*
 * productos.js
 * Catálogo de servicios y repuestos (tabla productos).
 */
(function () {
  const cuerpo = document.getElementById('tablaProductos');
  const buscador = document.getElementById('buscar');
  const filtroTipo = document.getElementById('filtroTipo');
  const form = document.getElementById('formProducto');
  const campos = {
    id: document.getElementById('productoId'),
    nombre: document.getElementById('nombre'),
    tipo: document.getElementById('tipo'),
    precio: document.getElementById('precio'),
    iva: document.getElementById('iva')
  };

  function pintar() {
    const texto = buscador.value.trim().toLowerCase();
    const tipo = filtroTipo.value;
    const lista = BD.tabla('productos')
      .filter((p) => (!texto || p.nombre.toLowerCase().includes(texto)) && (!tipo || p.tipo === tipo))
      .sort((a, b) => a.tipo.localeCompare(b.tipo) || a.nombre.localeCompare(b.nombre));

    if (lista.length === 0) {
      cuerpo.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-4">No hay ítems que coincidan.</td></tr>';
    } else {
      cuerpo.innerHTML = lista.map((p) => `<tr>
        <td>${esc(p.nombre)}</td>
        <td><span class="badge badge-${p.tipo === 'Servicio' ? 'primary' : 'dark'}">${esc(p.tipo)}</span></td>
        <td class="text-monto">${dinero(p.precio)}</td>
        <td>${p.iva} %</td>
        <td class="text-right acciones">
          <button class="btn btn-sm btn-outline-secondary" data-editar="${p.id}" title="Editar"><i class="fas fa-pen"></i></button>
          <button class="btn btn-sm btn-outline-danger" data-eliminar="${p.id}" title="Eliminar"><i class="fas fa-trash"></i></button>
        </td>
      </tr>`).join('');
    }
    document.getElementById('conteo').textContent = `${lista.length} de ${BD.tabla('productos').length} ítems`;
  }

  function abrir(producto) {
    form.reset();
    Object.values(campos).forEach((c) => c.classList.remove('is-invalid'));
    document.getElementById('tituloModal').textContent = producto ? 'Editar ítem' : 'Nuevo producto o servicio';
    campos.id.value = producto ? producto.id : '';
    if (producto) {
      campos.nombre.value = producto.nombre;
      campos.tipo.value = producto.tipo;
      campos.precio.value = producto.precio.toFixed(2);
      campos.iva.value = String(producto.iva);
    }
    $('#modalProducto').modal('show');
  }

  function validar() {
    let ok = marcarCampo(campos.nombre, campos.nombre.value.trim().length < 3 ? 'Escribe un nombre.' : '');
    const precio = Number(campos.precio.value);
    ok = marcarCampo(campos.precio, campos.precio.value === '' || precio < 0 ? 'Ingresa un precio de 0 o más.' : '') && ok;
    return ok;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!validar()) return;
    const datos = {
      nombre: campos.nombre.value.trim(),
      tipo: campos.tipo.value,
      precio: redondear(campos.precio.value),
      iva: Number(campos.iva.value)
    };
    if (campos.id.value) {
      BD.actualizar('productos', campos.id.value, datos);
      avisar('Ítem actualizado.');
    } else {
      BD.insertar('productos', datos);
      avisar('Ítem registrado.');
    }
    $('#modalProducto').modal('hide');
    pintar();
  });

  cuerpo.addEventListener('click', function (e) {
    const editar = e.target.closest('[data-editar]');
    const eliminar = e.target.closest('[data-eliminar]');
    if (editar) abrir(BD.buscar('productos', editar.dataset.editar));
    if (eliminar) {
      const id = Number(eliminar.dataset.eliminar);
      const usos = BD.tabla('detalle_proformas').filter((d) => d.producto_id === id).length;
      if (usos > 0) {
        avisar(`No se puede eliminar: aparece en ${usos} línea(s) de proformas.`, 'warning');
        return;
      }
      confirmar('¿Eliminar este ítem del catálogo?', function () {
        BD.eliminar('productos', id);
        avisar('Ítem eliminado.');
        pintar();
      }, 'Eliminar');
    }
  });

  document.getElementById('btnNuevo').addEventListener('click', () => abrir(null));
  buscador.addEventListener('input', pintar);
  filtroTipo.addEventListener('change', pintar);

  pintar();
})();
