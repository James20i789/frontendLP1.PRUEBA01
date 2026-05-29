document.addEventListener('DOMContentLoaded', function() {
  const sesion = verificarSesion();
  if (!sesion) return;
  
  cargarHeader();
  
  const pedido = JSON.parse(localStorage.getItem('batan_pedido_actual'));
  if (!pedido) {
    mostrarAlerta('No se encontró el pedido', 'error');
    setTimeout(() => window.location.href = 'pos.html', 2000);
    return;
  }
  
  mostrarComprobante(pedido);
});

function mostrarComprobante(pedido) {
  document.getElementById('comprobanteId').textContent = pedido.id;
  document.getElementById('fechaPedido').textContent = new Date(pedido.timestamp).toLocaleString('es-PE');
  
  const itemsLista = document.getElementById('itemsLista');
  let html = '<table class="table" style="width: 100%;">';
  html += '<thead><tr><th>Producto</th><th>Cant.</th><th>Precio</th><th>Total</th></tr></thead>';
  html += '<tbody>';
  
  let total = 0;
  
  pedido.items.forEach(item => {
    const subtotal = item.precio * item.cantidad;
    total += subtotal;
    
    html += `
      <tr>
        <td>${item.nombre}</td>
        <td>${item.cantidad}</td>
        <td>S/ ${item.precio.toFixed(2)}</td>
        <td>S/ ${subtotal.toFixed(2)}</td>
      </tr>
    `;
  });
  
  html += '</tbody></table>';
  itemsLista.innerHTML = html;
  
  document.getElementById('totalComprobante').textContent = formatearMoneda(total);
}

function imprimirComprobante() {
  window.print();
}
