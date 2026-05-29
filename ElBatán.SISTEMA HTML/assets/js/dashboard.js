document.addEventListener('DOMContentLoaded', function() {
  const sesion = verificarSesion();
  if (!sesion) return;
  
  cargarHeader();
  cargarDashboard();
});

function cargarDashboard() {
  const metricas = document.getElementById('metricas');
  const ventas = obtenerDatos('batan_ventas');
  const menu = obtenerDatos('batan_menu');
  const hoy = new Date().toDateString();
  
  // Filtrar ventas de hoy
  const ventasHoy = ventas.filter(v => new Date(v.timestamp).toDateString() === hoy);
  const totalVentasHoy = ventasHoy.reduce((sum, v) => {
    return sum + v.items.reduce((s, i) => s + (i.precio * i.cantidad), 0);
  }, 0);
  
  const totalPedidos = ventas.length;
  const productosCriticos = menu.filter(p => p.stock < 10);
  
  metricas.innerHTML = `
    <div class="card" style="text-align: center; padding: 2rem;">
      <h2 style="color: var(--color-success); font-size: 3rem;">S/ ${totalVentasHoy.toFixed(2)}</h2>
      <p>Ventas Hoy</p>
    </div>
    
    <div class="card" style="text-align: center; padding: 2rem;">
      <h2 style="color: var(--color-primary); font-size: 3rem;">${ventasHoy.length}</h2>
      <p>Pedidos Hoy</p>
    </div>
    
    <div class="card" style="text-align: center; padding: 2rem;">
      <h2 style="color: var(--color-accent); font-size: 3rem;">${totalPedidos}</h2>
      <p>Total Pedidos</p>
    </div>
    
    <div class="card" style="text-align: center; padding: 2rem;">
      <h2 style="color: ${productosCriticos.length > 0 ? 'var(--color-danger)' : 'var(--color-success)'}; font-size: 3rem;">${productosCriticos.length}</h2>
      <p>Stock Crítico</p>
    </div>
  `;
  
  // Stock crítico
  const stockCritico = document.getElementById('stockCritico');
  if (productosCriticos.length > 0) {
    stockCritico.innerHTML = productosCriticos.map(p => 
      `<div style="padding: 1rem; background: #fff3cd; margin-bottom: 0.5rem; border-radius: 5px; border-left: 4px solid var(--color-warning);">
        |CUIDADO| ${p.nombre}: ${p.stock} unidades
      </div>`
    ).join('');
  } else {
    stockCritico.innerHTML = '<p style="color: var(--color-success);"> TODO EL STOCK EN ORDEN</p>';
  }
  
  // Gráfico simple de ventas (canvas básico)
  dibujarGraficoVentas(ventasHoy);
}

function dibujarGraficoVentas(ventas) {
  const canvas = document.getElementById('ventasChart');
  const ctx = canvas.getContext('2d');
  
  // Limpiar canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  if (ventas.length === 0) {
    ctx.fillStyle = '#ccc';
    ctx.font = '16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Sin ventas hoy', canvas.width/2, canvas.height/2);
    return;
  }
  
  // Datos simples: ventas por hora
  const horas = {};
  ventas.forEach(v => {
    const hora = new Date(v.timestamp).getHours();
    horas[hora] = (horas[hora] || 0) + 1;
  });
  
  const maxHoras = Math.max(...Object.values(horas));
  const barWidth = 30;
  const padding = 50;
  
  Object.entries(horas).forEach(([hora, count], index) => {
    const barHeight = (count / maxHoras) * 150;
    const x = padding + index * (barWidth + 10);
    
    // Barra
    ctx.fillStyle = 'var(--color-success)';
    ctx.fillRect(x, canvas.height - barHeight - 20, barWidth, barHeight);
    
    // Etiqueta
    ctx.fillStyle = '#333';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(hora + 'h', x + barWidth/2, canvas.height - 5);
  });
}
