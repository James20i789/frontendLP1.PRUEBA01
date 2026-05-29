document.addEventListener('DOMContentLoaded', function() {
  const sesion = verificarSesion();
  if (!sesion || sesion.rol !== 'admin') {
    mostrarAlerta('Acceso restringido a Administradores', 'error');
    window.location.href = 'pos.html';
    return;
  }
  
  cargarHeader();
});

function reporteVentas() {
  const ventas = obtenerDatos('batan_ventas');
  const hoy = new Date().toDateString();
  const ventasHoy = ventas.filter(v => new Date(v.timestamp).toDateString() === hoy);
  const totalHoy = ventasHoy.reduce((sum, v) => sum + calcularTotalVenta(v), 0);
  const totalGeneral = ventas.reduce((sum, v) => sum + calcularTotalVenta(v), 0);
  
  const content = obtenerContenidoReportes();
  content.innerHTML = `
    <h3> Reporte de Ventas</h3>
    
    <div class="grid">
      <div class="card">
        <h4>Hoy</h4>
        <p style="font-size: 2.5rem; color: var(--color-success); font-weight: bold;">
          S/ ${totalHoy.toFixed(2)}
        </p>
        <p>${ventasHoy.length} pedidos</p>
      </div>
      <div class="card">
        <h4>General</h4>
        <p style="font-size: 2.5rem; color: var(--color-primary); font-weight: bold;">
          S/ ${totalGeneral.toFixed(2)}
        </p>
        <p>${ventas.length} pedidos totales</p>
      </div>
    </div>
    
    <h4 style="margin-top: 2rem;">Últimas 10 Ventas:</h4>
    <div class="table-responsive">
      <table class="table">
        <thead><tr><th>ID</th><th>Fecha</th><th>Items</th><th>Total</th></tr></thead>
        <tbody>
  `;
  
  ventas.slice(0, 10).forEach(venta => {
    content.innerHTML += `
      <tr>
        <td>${venta.id}</td>
        <td>${new Date(venta.timestamp).toLocaleDateString()}</td>
        <td>${venta.items.length}</td>
        <td style="font-weight: bold;">S/ ${calcularTotalVenta(venta).toFixed(2)}</td>
      </tr>
    `;
  });
  
  content.innerHTML += '</tbody></table></div>';
}

function reporteProductos() {
  const ventas = obtenerDatos('batan_ventas');
  const menu = obtenerDatos('batan_menu');
  
  // Calcular productos más vendidos
  const ventasPorProducto = {};
  ventas.forEach(venta => {
    venta.items.forEach(item => {
      ventasPorProducto[item.id] = (ventasPorProducto[item.id] || 0) + item.cantidad;
    });
  });
  
  const topProductos = Object.entries(ventasPorProducto)
    .map(([id, cantidad]) => {
      const producto = menu.find(p => p.id == id);
      return { producto, cantidad };
    })
    .filter(p => p.producto)
    .sort((a, b) => b.cantidad - a.cantidad)
    .slice(0, 10);
  
  const content = obtenerContenidoReportes();
  content.innerHTML = `
    <h3> Productos Más Vendidos</h3>
    <div class="table-responsive">
      <table class="table">
        <thead><tr><th>Pos</th><th>Producto</th><th>Unidades Vendidas</th><th>Ingresos</th></tr></thead>
        <tbody>
  `;
  
  topProductos.forEach((item, index) => {
    const ingresos = item.producto.precio * item.cantidad;
    content.innerHTML += `
      <tr>
        <td>${index + 1}º</td>
        <td><strong>${item.producto.nombre}</strong></td>
        <td style="font-weight: bold;">${item.cantidad}</td>
        <td>S/ ${ingresos.toFixed(2)}</td>
      </tr>
    `;
  });
  
  content.innerHTML += '</tbody></table></div>';
}

function reporteDelivery() {
  const deliveries = obtenerDatos('batan_delivery');
  const pendientes = deliveries.filter(d => d.estado === 'pendiente').length;
  const enRuta = deliveries.filter(d => d.estado === 'en-ruta').length;
  const entregados = deliveries.filter(d => d.estado === 'entregado').length;
  const cancelados = deliveries.filter(d => d.estado === 'cancelado').length;
  
  const content = obtenerContenidoReportes();
  content.innerHTML = `
    <h3> REPORTE DELIVERY </h3>
    
    <div class="grid">
      <div class="card" style="border-left: 5px solid var(--color-warning);">
        <h4> Pendientes</h4>
        <p style="font-size: 2.5rem; color: var(--color-warning);">${pendientes}</p>
      </div>
      <div class="card" style="border-left: 5px solid var(--color-accent);">
        <h4> En Ruta</h4>
        <p style="font-size: 2.5rem; color: var(--color-accent);">${enRuta}</p>
      </div>
      <div class="card" style="border-left: 5px solid var(--color-success);">
        <h4>Entregados</h4>
        <p style="font-size: 2.5rem; color: var(--color-success);">${entregados}</p>
      </div>
      <div class="card" style="border-left: 5px solid var(--color-danger);">
        <h4> Pedidos Cancelados</h4>
        <p style="font-size: 2.5rem; color: var(--color-danger);">${cancelados}</p>
      </div>
    </div>
  `;
}

function reporteMerma() {
  const mermas = obtenerDatos('batan_merma');
  const totalMerma = mermas.reduce((sum, m) => sum + m.cantidad, 0);
  
  const content = obtenerContenidoReportes();
  content.innerHTML = `
    <h3> REPORTE DE MERMA </h3>
    
    <div class="card" style="text-align: center; padding: 3rem;">
      <h2 style="color: var(--color-danger); font-size: 4rem;">${totalMerma}</h2>
      <p>Unidades perdidas totales</p>
      <p style="font-size: 1.1rem; margin-top: 1rem;">
        ${mermas.length} registros de merma
      </p>
    </div>
    
    <div style="margin-top: 2rem;">
      <button onclick="window.location.href='merma.html'" class="btn btn-danger">Ver Detalle Completo</button>
    </div>
  `;
}

function calcularTotalVenta(venta) {
  return venta.items.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
}

function obtenerContenidoReportes() {
  let content = document.getElementById('usuariosContent') || document.getElementById('reportesContent');
  if (!content) {
    content = document.createElement('div');
    content.id = 'reportesContent';
    document.querySelector('.card').appendChild(content);
  }
  return content;
}
