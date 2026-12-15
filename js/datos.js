/*
 * datos.js
 * Simula las 5 tablas del sistema en el almacenamiento del navegador (localStorage):
 * clientes, productos, estados_proforma, proformas y detalle_proformas.
 * En el sistema real estas tablas viven en Supabase (PostgreSQL) y Flask hace las consultas.
 * Cada tabla tiene su campo de auditoría: fecha_modificacion.
 */

const CLAVE_BD = 'jg_proformas_demo_v1';
const IVA_GENERAL = 15; // porcentaje de IVA vigente en Ecuador

function fechaLocalISO(fecha) {
  const dos = (n) => String(n).padStart(2, '0');
  return `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`;
}

function haceDias(dias) {
  const d = new Date();
  d.setDate(d.getDate() - dias);
  return fechaLocalISO(d);
}

function marcaTiempo() {
  return new Date().toISOString();
}

/* Datos de prueba con los que arranca la demo */
function datosSemilla() {
  const t = marcaTiempo();

  const estados_proforma = [
    { id: 1, nombre: 'Pendiente', fecha_modificacion: t },
    { id: 2, nombre: 'Enviada', fecha_modificacion: t },
    { id: 3, nombre: 'Aceptada', fecha_modificacion: t },
    { id: 4, nombre: 'Rechazada', fecha_modificacion: t }
  ];

  const clientes = [
    { id: 1, tipo_identificacion: 'Cédula', identificacion: '0912345675', nombre: 'María Fernanda Torres', telefono: '0991234567', correo: 'mftorres@ejemplo.com', direccion: 'Cdla. Los Ceibos, Mz. 4 villa 12', fecha_modificacion: t },
    { id: 2, tipo_identificacion: 'Cédula', identificacion: '0923456784', nombre: 'Carlos Andrés Mendoza', telefono: '0987654321', correo: '', direccion: 'Sauces 8, Mz. 22 villa 5', fecha_modificacion: t },
    { id: 3, tipo_identificacion: 'RUC', identificacion: '0992345678001', nombre: 'Panadería El Buen Trigo S.A.', telefono: '0961122334', correo: 'compras@buentrigo.ejemplo.com', direccion: 'Av. 9 de Octubre y Boyacá', fecha_modificacion: t },
    { id: 4, tipo_identificacion: 'Cédula', identificacion: '0918765439', nombre: 'Rosa Elena Quimí', telefono: '', correo: 'rosa.quimi@ejemplo.com', direccion: 'Urdesa Central, calle Guayacanes 214', fecha_modificacion: t },
    { id: 5, tipo_identificacion: 'RUC', identificacion: '0924681356001', nombre: 'Luis Alberto Vera (Ferretería Vera)', telefono: '0975566778', correo: 'ferreteriavera@ejemplo.com', direccion: 'Pascuales, Av. principal km 16', fecha_modificacion: t },
    { id: 6, tipo_identificacion: 'Cédula', identificacion: '1704567898', nombre: 'Jorge Patricio Salazar', telefono: '0998877665', correo: '', direccion: 'Samborondón, Urb. La Costa', fecha_modificacion: t }
  ];

  const productos = [
    { id: 1, tipo: 'Servicio', nombre: 'Mano de obra por hora', precio: 15.00, iva: IVA_GENERAL, fecha_modificacion: t },
    { id: 2, tipo: 'Servicio', nombre: 'Visita técnica a domicilio', precio: 10.00, iva: IVA_GENERAL, fecha_modificacion: t },
    { id: 3, tipo: 'Servicio', nombre: 'Mantenimiento de aire acondicionado split', precio: 35.00, iva: IVA_GENERAL, fecha_modificacion: t },
    { id: 4, tipo: 'Servicio', nombre: 'Reparación de lavadora', precio: 30.00, iva: IVA_GENERAL, fecha_modificacion: t },
    { id: 5, tipo: 'Servicio', nombre: 'Instalación eléctrica por punto', precio: 12.00, iva: IVA_GENERAL, fecha_modificacion: t },
    { id: 6, tipo: 'Repuesto', nombre: 'Capacitor de arranque 35 µF', precio: 8.50, iva: IVA_GENERAL, fecha_modificacion: t },
    { id: 7, tipo: 'Repuesto', nombre: 'Bomba de desagüe para lavadora', precio: 22.00, iva: IVA_GENERAL, fecha_modificacion: t },
    { id: 8, tipo: 'Repuesto', nombre: 'Gas refrigerante R410A (libra)', precio: 9.00, iva: IVA_GENERAL, fecha_modificacion: t },
    { id: 9, tipo: 'Repuesto', nombre: 'Breaker 20 A', precio: 6.75, iva: IVA_GENERAL, fecha_modificacion: t },
    { id: 10, tipo: 'Repuesto', nombre: 'Cable sólido #12 (metro)', precio: 0.85, iva: IVA_GENERAL, fecha_modificacion: t }
  ];

  const proformas = [];
  const detalle_proformas = [];

  function crear(numero, clienteId, dias, estadoId, lineas, extra = {}) {
    const cliente = clientes.find((c) => c.id === clienteId);
    proformas.push({
      id: numero,
      numero: numero,
      cliente_id: clienteId,
      fecha: haceDias(dias),
      plazo_dias: 15,
      direccion: cliente.direccion,
      condicion_pago: extra.pago || '',
      condicion_entrega: extra.entrega || '',
      observaciones: extra.obs || '',
      estado_id: estadoId,
      fecha_modificacion: t
    });
    lineas.forEach((l) => {
      const prod = l.p ? productos.find((p) => p.id === l.p) : null;
      detalle_proformas.push({
        id: detalle_proformas.length + 1,
        proforma_id: numero,
        producto_id: prod ? prod.id : null,
        concepto: prod ? prod.nombre : l.concepto,
        cantidad: l.c,
        precio_unitario: prod ? prod.precio : l.precio,
        iva: prod ? prod.iva : l.iva,
        fecha_modificacion: t
      });
    });
  }

  crear(1, 3, 38, 3, [{ p: 3, c: 4 }, { p: 8, c: 3 }], { pago: '50% al aceptar, 50% al terminar', entrega: 'Trabajo en 2 días hábiles' });
  crear(2, 1, 31, 3, [{ p: 2, c: 1 }, { p: 4, c: 1 }, { p: 7, c: 1 }]);
  crear(3, 2, 25, 4, [{ p: 5, c: 6 }, { p: 10, c: 40 }, { p: 9, c: 2 }]);
  crear(4, 5, 12, 3, [{ concepto: 'Revisión de motor de bomba de agua', c: 1, precio: 25.00, iva: IVA_GENERAL }, { p: 6, c: 2 }], { pago: 'Contado' });
  crear(5, 4, 8, 2, [{ p: 3, c: 2 }, { p: 1, c: 1 }]);
  crear(6, 6, 5, 2, [{ p: 2, c: 1 }, { concepto: 'Cambio de resistencia de calefón', c: 1, precio: 18.00, iva: IVA_GENERAL }]);
  crear(7, 1, 2, 1, [{ p: 5, c: 3 }, { p: 9, c: 1 }, { p: 10, c: 15 }], { obs: 'Cliente pidió la proforma también por correo.' });
  crear(8, 3, 0, 1, [{ p: 3, c: 6 }], { entrega: 'Sábado en la mañana' });

  return { clientes, productos, estados_proforma, proformas, detalle_proformas };
}

/* Acceso a las tablas: el mismo papel que cumplen las consultas a Supabase en el sistema real */
const BD = {
  _datos: null,

  cargar() {
    if (this._datos) return this._datos;
    let guardado = null;
    try { guardado = localStorage.getItem(CLAVE_BD); } catch (e) { guardado = null; }
    if (guardado) {
      try { this._datos = JSON.parse(guardado); } catch (e) { this._datos = null; }
    }
    if (!this._datos) {
      this._datos = datosSemilla();
      this.guardar();
    }
    return this._datos;
  },

  guardar() {
    try { localStorage.setItem(CLAVE_BD, JSON.stringify(this._datos)); } catch (e) { /* sin almacenamiento: los cambios duran hasta recargar */ }
  },

  reiniciar() {
    this._datos = datosSemilla();
    this.guardar();
  },

  tabla(nombre) {
    return this.cargar()[nombre];
  },

  buscar(nombre, id) {
    return this.tabla(nombre).find((r) => r.id === Number(id));
  },

  insertar(nombre, registro) {
    const tabla = this.tabla(nombre);
    registro.id = tabla.reduce((max, r) => Math.max(max, r.id), 0) + 1;
    registro.fecha_modificacion = marcaTiempo();
    tabla.push(registro);
    this.guardar();
    return registro;
  },

  actualizar(nombre, id, cambios) {
    const registro = this.buscar(nombre, id);
    Object.assign(registro, cambios, { fecha_modificacion: marcaTiempo() });
    this.guardar();
    return registro;
  },

  eliminar(nombre, id) {
    const tabla = this.tabla(nombre);
    const i = tabla.findIndex((r) => r.id === Number(id));
    if (i >= 0) tabla.splice(i, 1);
    this.guardar();
  },

  /* Detalle de una proforma */
  lineasDe(proformaId) {
    return this.tabla('detalle_proformas').filter((d) => d.proforma_id === Number(proformaId));
  },

  reemplazarLineas(proformaId, lineas) {
    const datos = this.cargar();
    datos.detalle_proformas = datos.detalle_proformas.filter((d) => d.proforma_id !== Number(proformaId));
    let siguiente = datos.detalle_proformas.reduce((max, r) => Math.max(max, r.id), 0) + 1;
    lineas.forEach((l) => {
      datos.detalle_proformas.push(Object.assign({}, l, { id: siguiente++, proforma_id: Number(proformaId), fecha_modificacion: marcaTiempo() }));
    });
    this.guardar();
  }
};
