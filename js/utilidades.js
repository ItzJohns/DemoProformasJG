/*
 * utilidades.js
 * Funciones compartidas: datos del negocio, formato de dinero y fechas,
 * cálculo de totales, validaciones y avisos en pantalla.
 */

/* Datos del negocio que salen en la proforma. Cámbialos aquí. */
const NEGOCIO = {
  nombre: 'J.G Servicios y Reparaciones',
  actividad: 'Servicio técnico y venta de repuestos',
  telefono: '099 000 0000',
  correo: 'jgservicios@ejemplo.com',
  ciudad: 'Guayaquil, Ecuador'
};

const ESTADO_COLOR = { 1: 'secondary', 2: 'info', 3: 'success', 4: 'danger' };
const ESTADO = { PENDIENTE: 1, ENVIADA: 2, ACEPTADA: 3, RECHAZADA: 4 };

function redondear(valor) {
  return Math.round((Number(valor) + Number.EPSILON) * 100) / 100;
}

function dinero(valor) {
  const n = Number(valor) || 0;
  return '$ ' + n.toLocaleString('es-EC', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function fechaCorta(iso) {
  if (!iso) return '';
  const [a, m, d] = iso.slice(0, 10).split('-');
  return `${d}/${m}/${a}`;
}

function sumarDias(iso, dias) {
  const [a, m, d] = iso.split('-').map(Number);
  const f = new Date(a, m - 1, d);
  f.setDate(f.getDate() + Number(dias || 0));
  return fechaLocalISO(f);
}

function numeroProforma(n) {
  return 'PF-' + String(n).padStart(4, '0');
}

function esc(texto) {
  return String(texto == null ? '' : texto)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function parametro(nombre) {
  return new URLSearchParams(window.location.search).get(nombre);
}

function nombreEstado(id) {
  const e = BD.buscar('estados_proforma', id);
  return e ? e.nombre : '';
}

function badgeEstado(id) {
  return `<span class="badge badge-${ESTADO_COLOR[id] || 'secondary'}">${esc(nombreEstado(id))}</span>`;
}

/* Totales: el IVA se calcula por línea, como en detalle_proformas */
function calcularLinea(linea) {
  const subtotal = redondear(Number(linea.cantidad) * Number(linea.precio_unitario));
  const valorIva = redondear(subtotal * Number(linea.iva) / 100);
  return { subtotal, valorIva };
}

function calcularTotales(lineas) {
  let subtotalIva = 0;
  let subtotalCero = 0;
  let iva = 0;
  lineas.forEach((l) => {
    const r = calcularLinea(l);
    if (Number(l.iva) > 0) subtotalIva += r.subtotal; else subtotalCero += r.subtotal;
    iva += r.valorIva;
  });
  subtotalIva = redondear(subtotalIva);
  subtotalCero = redondear(subtotalCero);
  iva = redondear(iva);
  return { subtotalIva, subtotalCero, iva, total: redondear(subtotalIva + subtotalCero + iva) };
}

function totalDeProforma(proformaId) {
  return calcularTotales(BD.lineasDe(proformaId)).total;
}

/* Validaciones de Ecuador */
function provinciaValida(codigo) {
  const p = Number(codigo);
  return (p >= 1 && p <= 24) || p === 30;
}

function validarCedula(cedula) {
  if (!/^\d{10}$/.test(cedula)) return false;
  if (!provinciaValida(cedula.slice(0, 2))) return false;
  if (Number(cedula[2]) > 5) return false;
  let suma = 0;
  for (let i = 0; i < 9; i++) {
    let d = Number(cedula[i]) * (i % 2 === 0 ? 2 : 1);
    if (d > 9) d -= 9;
    suma += d;
  }
  return (10 - (suma % 10)) % 10 === Number(cedula[9]);
}

function validarRuc(ruc) {
  if (!/^\d{13}$/.test(ruc) || !ruc.endsWith('001')) return false;
  if (!provinciaValida(ruc.slice(0, 2))) return false;
  const tercero = Number(ruc[2]);
  if (tercero <= 5) return validarCedula(ruc.slice(0, 10)); // persona natural
  return tercero === 6 || tercero === 9; // entidad pública o sociedad
}

function validarTelefono(tel) {
  return /^09\d{8}$/.test(tel);
}

function validarCorreo(correo) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
}

/* Marca un campo como inválido con su mensaje */
function marcarCampo(input, mensaje) {
  input.classList.toggle('is-invalid', Boolean(mensaje));
  const fb = input.parentElement.querySelector('.invalid-feedback');
  if (fb) fb.textContent = mensaje || '';
  return !mensaje;
}

/* Aviso corto en la esquina */
function avisar(mensaje, tipo = 'success') {
  let caja = document.getElementById('avisos');
  if (!caja) {
    caja = document.createElement('div');
    caja.id = 'avisos';
    document.body.appendChild(caja);
  }
  const aviso = document.createElement('div');
  aviso.className = `alert alert-${tipo} shadow-sm aviso`;
  aviso.setAttribute('role', 'status');
  aviso.textContent = mensaje;
  caja.appendChild(aviso);
  setTimeout(() => aviso.remove(), 3200);
}

/* Ventana de confirmación con el estilo de AdminLTE (reemplaza a confirm()) */
function confirmar(mensaje, alAceptar, textoBoton = 'Sí, continuar') {
  let modal = document.getElementById('modalConfirmar');
  if (!modal) {
    document.body.insertAdjacentHTML('beforeend', `
      <div class="modal fade" id="modalConfirmar" tabindex="-1" role="dialog" aria-hidden="true">
        <div class="modal-dialog modal-sm modal-dialog-centered" role="document">
          <div class="modal-content">
            <div class="modal-body" id="textoConfirmar"></div>
            <div class="modal-footer">
              <button type="button" class="btn btn-default" data-dismiss="modal">Cancelar</button>
              <button type="button" class="btn btn-danger" id="btnConfirmar"></button>
            </div>
          </div>
        </div>
      </div>`);
    modal = document.getElementById('modalConfirmar');
  }
  document.getElementById('textoConfirmar').textContent = mensaje;
  const boton = document.getElementById('btnConfirmar');
  boton.textContent = textoBoton;
  boton.onclick = function () {
    $('#modalConfirmar').modal('hide');
    alAceptar();
  };
  $('#modalConfirmar').modal('show');
}
