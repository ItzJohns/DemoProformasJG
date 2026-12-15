/*
 * pdf.js
 * Genera el PDF de una proforma con jsPDF y arma los enlaces de envío
 * (wa.me para WhatsApp y mailto para correo).
 */

function generarPDF(proforma) {
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const cliente = BD.buscar('clientes', proforma.cliente_id) || {};
  const lineas = BD.lineasDe(proforma.id);
  const t = calcularTotales(lineas);
  const numero = numeroProforma(proforma.numero);
  const ancho = doc.internal.pageSize.getWidth();
  const margen = 15;

  // Encabezado del negocio
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text(NEGOCIO.nombre, margen, 20);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`${NEGOCIO.actividad}\nTel. ${NEGOCIO.telefono} · ${NEGOCIO.correo}\n${NEGOCIO.ciudad}`, margen, 26);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('PROFORMA', ancho - margen, 20, { align: 'right' });
  doc.setFontSize(11);
  doc.text(numero, ancho - margen, 26, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Fecha: ${fechaCorta(proforma.fecha)}\nVálida hasta: ${fechaCorta(sumarDias(proforma.fecha, proforma.plazo_dias))}`, ancho - margen, 31, { align: 'right' });

  doc.setDrawColor(52, 58, 64);
  doc.setLineWidth(0.5);
  doc.line(margen, 42, ancho - margen, 42);

  // Datos del cliente
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Cliente', margen, 49);
  doc.setFont('helvetica', 'normal');
  const datosCliente = [
    cliente.nombre || '',
    `${cliente.tipo_identificacion || ''}: ${cliente.identificacion || ''}`,
    `Dirección del trabajo: ${proforma.direccion}`
  ];
  if (cliente.telefono) datosCliente.push(`Teléfono: ${cliente.telefono}`);
  if (cliente.correo) datosCliente.push(`Correo: ${cliente.correo}`);
  doc.text(doc.splitTextToSize(datosCliente.join('\n'), ancho - 2 * margen), margen, 55);

  // Detalle
  doc.autoTable({
    startY: 55 + datosCliente.length * 4.5 + 4,
    margin: { left: margen, right: margen },
    head: [['Cant.', 'Concepto', 'P. unitario', 'IVA', 'Subtotal']],
    body: lineas.map((l) => [
      String(l.cantidad),
      l.concepto,
      dinero(l.precio_unitario),
      l.iva + ' %',
      dinero(calcularLinea(l).subtotal)
    ]),
    theme: 'grid',
    styles: { fontSize: 9, cellPadding: 2 },
    headStyles: { fillColor: [52, 58, 64] },
    columnStyles: {
      0: { halign: 'center', cellWidth: 16 },
      2: { halign: 'right', cellWidth: 28 },
      3: { halign: 'center', cellWidth: 16 },
      4: { halign: 'right', cellWidth: 28 }
    }
  });

  // Totales
  let y = doc.lastAutoTable.finalY + 6;
  const filas = [
    ['Subtotal 15 %', t.subtotalIva],
    ['Subtotal 0 %', t.subtotalCero],
    ['IVA', t.iva],
    ['TOTAL', t.total]
  ];
  filas.forEach(([etiqueta, valor], i) => {
    const ultima = i === filas.length - 1;
    doc.setFont('helvetica', ultima ? 'bold' : 'normal');
    doc.setFontSize(ultima ? 11 : 9.5);
    doc.text(etiqueta, ancho - margen - 45, y);
    doc.text(dinero(valor), ancho - margen, y, { align: 'right' });
    y += ultima ? 7 : 5;
  });

  // Condiciones y observaciones
  const notas = [];
  if (proforma.condicion_pago) notas.push(`Condición de pago: ${proforma.condicion_pago}`);
  if (proforma.condicion_entrega) notas.push(`Condición de entrega: ${proforma.condicion_entrega}`);
  if (proforma.observaciones) notas.push(`Observaciones: ${proforma.observaciones}`);
  notas.push(`Proforma válida por ${proforma.plazo_dias} días. Precios en dólares de los Estados Unidos.`);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(doc.splitTextToSize(notas.join('\n'), ancho - 2 * margen), margen, y + 4);

  doc.save(`${numero}.pdf`);
}

function mensajeEnvio(proforma) {
  const cliente = BD.buscar('clientes', proforma.cliente_id) || {};
  const total = dinero(totalDeProforma(proforma.id));
  const vence = fechaCorta(sumarDias(proforma.fecha, proforma.plazo_dias));
  return `Hola ${cliente.nombre || ''}, le saluda ${NEGOCIO.nombre}. `
    + `Le envío la proforma ${numeroProforma(proforma.numero)} por un total de ${total}, válida hasta el ${vence}. `
    + 'Le adjunto el PDF con el detalle. Quedo atento a su respuesta.';
}

function enlaceWhatsapp(proforma) {
  const cliente = BD.buscar('clientes', proforma.cliente_id);
  if (!cliente || !cliente.telefono) return null;
  const numeroInternacional = '593' + cliente.telefono.slice(1); // 09XXXXXXXX -> 5939XXXXXXXX
  return `https://wa.me/${numeroInternacional}?text=${encodeURIComponent(mensajeEnvio(proforma))}`;
}

function enlaceCorreo(proforma) {
  const cliente = BD.buscar('clientes', proforma.cliente_id);
  if (!cliente || !cliente.correo) return null;
  const asunto = `Proforma ${numeroProforma(proforma.numero)} - ${NEGOCIO.nombre}`;
  return `mailto:${cliente.correo}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(mensajeEnvio(proforma))}`;
}
