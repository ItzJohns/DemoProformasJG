# Demo: módulo de gestión de proformas

Demo navegable del sistema de proformas para **J.G Servicios y Reparaciones**, un negocio de servicio técnico a domicilio y venta de repuestos. El propietario registra clientes, arma la proforma, la envía por WhatsApp o correo y anota si el cliente la aceptó.

Esta versión usa solo HTML, CSS y JavaScript. Los datos de prueba se guardan en el navegador (localStorage), así que la demo funciona sin servidor y se puede publicar en GitHub Pages. El sistema real usa Flask, Supabase (PostgreSQL) y Auth0.

## Pantallas

| Archivo | Pantalla |
|---------|----------|
| `index.html` | Panel principal: proformas del mes, las que esperan respuesta y las aceptadas |
| `clientes.html` | Registro, edición, búsqueda y eliminación de clientes (cédula o RUC) |
| `productos.html` | Catálogo de servicios y repuestos con precio e IVA |
| `proformas.html` | Listado de proformas con búsqueda y filtro por estado |
| `proforma-form.html` | Elaboración y modificación de una proforma |
| `proforma.html` | Vista de la proforma, PDF, envío por WhatsApp o correo y respuesta del cliente |

## Cómo probarla

1. Descarga o clona el repositorio.
2. Abre `index.html` en el navegador. Necesitas internet porque las librerías se cargan desde jsDelivr.
3. Para volver a los datos iniciales, presiona **Restablecer datos** en la barra superior.

Flujo sugerido para una demostración: crea un cliente, arma una proforma con una línea del catálogo y otra de concepto libre, guárdala, descarga el PDF, envíala por WhatsApp y márcala como aceptada. El panel principal refleja el cambio.

## Publicar en GitHub Pages

1. Sube el contenido de esta carpeta a la raíz del repositorio (o a una carpeta `docs/`).
2. En GitHub entra a **Settings > Pages**.
3. En **Source** elige **Deploy from a branch**, la rama `main` y la carpeta `/ (root)` o `/docs`.
4. Guarda. En uno o dos minutos GitHub muestra el enlace de la demo.

## Estructura

```
├── index.html
├── clientes.html
├── productos.html
├── proformas.html
├── proforma-form.html
├── proforma.html
├── css/
│   └── estilos.css         Ajustes propios sobre AdminLTE y vista de impresión
└── js/
    ├── datos.js            Las 5 tablas simuladas y los datos de prueba
    ├── utilidades.js       Datos del negocio, formato de dinero, totales y validaciones
    ├── layout.js           Barra superior, menú lateral y pie de AdminLTE
    ├── panel.js            Indicadores del panel principal
    ├── clientes.js         Lógica de la pantalla de clientes
    ├── productos.js        Lógica del catálogo
    ├── proformas.js        Listado y filtro de proformas
    ├── proforma-form.js    Formulario de proforma con líneas e IVA por línea
    ├── proforma-ver.js     Vista, envío y cambio de estado
    └── pdf.js              PDF con jsPDF y enlaces wa.me y mailto
```

## Modelo de datos

La demo respeta las 5 tablas del sistema. Cada una lleva el campo de auditoría `fecha_modificacion`.

| Tabla | Campos principales |
|-------|--------------------|
| `clientes` | tipo_identificacion (Cédula o RUC), identificacion, nombre, telefono, correo, direccion |
| `productos` | tipo (Servicio o Repuesto), nombre, precio, iva |
| `estados_proforma` | nombre: Pendiente, Enviada, Aceptada, Rechazada |
| `proformas` | numero, cliente_id, fecha, plazo_dias, direccion, condicion_pago, condicion_entrega, observaciones, estado_id |
| `detalle_proformas` | proforma_id, producto_id (opcional), concepto, cantidad, precio_unitario, iva |

El IVA se guarda en cada línea porque un concepto libre no tiene producto asociado. La proforma suma por separado el subtotal con 15 % y el subtotal con 0 %.

## Reglas que aplica la demo

- La cédula se valida con el dígito verificador; el RUC debe tener 13 dígitos y terminar en 001.
- Teléfono y correo son opcionales. Si el cliente no tiene teléfono, el botón de WhatsApp queda desactivado; lo mismo pasa con el correo.
- Al enviar, la demo descarga el PDF y abre WhatsApp o el correo con el mensaje escrito. El propietario adjunta el PDF a mano. Una proforma Pendiente pasa a Enviada.
- Solo se modifican proformas Pendientes o Enviadas.
- No se elimina un cliente con proformas ni un producto que aparece en alguna línea.

## Librerías

- [AdminLTE 3.2.0](https://adminlte.io/) con Bootstrap 4.6.2 y jQuery 3.7.1
- Font Awesome 5.15.4
- jsPDF 2.5.1 y jspdf-autotable 3.8.2

## Diferencias con el sistema real

| Demo | Sistema real |
|------|--------------|
| Datos en localStorage | Supabase (PostgreSQL) |
| Sin inicio de sesión | Auth0 embebido; el administrador crea las cuentas |
| Todo corre en el navegador | Flask atiende las rutas y consulta la base de datos |

Los nombres, cédulas y teléfonos de la demo son inventados.
