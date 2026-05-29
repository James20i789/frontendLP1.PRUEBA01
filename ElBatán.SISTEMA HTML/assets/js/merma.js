document.addEventListener('DOMContentLoaded', function() {
  const sesion = verificarSesion();
  if (!sesion) return;
  
  cargarHeader();
  mostrarHistorialMerma();
});

function nuevoRegistroMerma() {
  const content = document.getElementById('mermaContent');
  content.innerHTML = `
    <h3>➕ Registro de Nueva Merma</h3>
    <form id="nuevaMermaForm">
      <div class="form-group">
        <label>Producto</label>
        <select id="productoMerma" required>
          <option value="">-- Seleccionar producto --</option>
        </select>
      </div>
      <div class="form-group">
        <label>Cantidad Perdida</label>
        <input type="number" id="cantidadMerma" min="1" required>
      </div>
      <div class="form-group">
        <label>Motivo</label>
        <select id="motivoMerma" required>
          <option value="">-- Seleccionar motivo --</option>
          <option value="pollo_perdido">Pollo perdido</option>
          <option value="producto_danado">Producto dañado</option>
          <option value="error_preparacion">Error de preparación</option>
          <option value="vencido">Vencido</option>
          <option value="robo">Robo</option>
          <option value="otro">Otro</option>
        </select>
      </div>
      <div class="form-group">
        <label>Descripción</label>
        <textarea id="descripcionMerma" rows="3" placeholder="Detalles del incidente..."></textarea>
      </div>
      <div class="form-group">
        <label>Responsable</label>
        <input type="text" id="responsableMerma" value="${JSON.parse(localStorage.getItem('batan_sesion') || '{}').nombre}" readonly>
      </div>
      <div style="display: flex; gap: 1rem;">
        <button type="submit" class="btn btn-danger"> REGISTRAR MERMA </button>
        <button type="button" onclick="mostrarHistorialMerma()" class="btn">Cancelar</button>
      </div>
    </form>
  `;
  
  // Cargar productos
  const menu = obtenerDatos('batan_menu');
  const select = document.getElementById('productoMerma');
  menu.forEach(p => {
    const option = document.createElement('option');
    option.value = p.id;
    option.textContent = `${p.nombre} (S/ ${p.precio.toFixed(2)})`;
    select.appendChild(option);
  });
  
  document.getElementById('nuevaMermaForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const merma = {
      id: 'MERMA' + Date.now().toString().slice(-6),
      productoId: parseInt(document.getElementById('productoMerma').value),
      cantidad: parseInt(document.getElementById('cantidadMerma').value),
      motivo: document.getElementById('motivoMerma').value,
      descripcion: document.getElementById('descripcionMerma').value,
      responsable: document.getElementById('responsableMerma').value,
      fecha: new Date().toISOString(),
      timestamp: Date.now()
    };
    
    const mermas = obtenerDatos('batan_merma');
    mermas.unshift(merma);
    guardarDatos('batan_merma', mermas);
    
    // Actualizar stock del producto
    const menu = obtenerDatos('batan_menu');
    const producto = menu.find(p => p.id === merma.productoId);
    if (producto) {
      producto.stock -= merma.cantidad;
      if (producto.stock < 0) producto.stock = 0;
      guardarDatos('batan_menu', menu);
    }
    
    mostrarAlerta('Merma registrada correctamente', 'success');
    mostrarHistorialMerma();
  });
}

function mostrarHistorialMerma() {
  const mermas = obtenerDatos('batan_merma');
  
  const content = document.getElementById('mermaContent');
  content.innerHTML = `
    <h3>HISTORIAL DE MERMA(Total: ${mermas.length} registros)</h3>
    <div style="margin-bottom: 2rem;">
      <strong>Pollos perdidos esta semana:</strong> 
      <span style="color: var(--color-danger); font-size: 1.2rem;">
        ${mermas.filter(m => m.motivo === 'pollo_perdido' && 
          new Date(m.timestamp) > new Date(Date.now() - 7*24*60*60*1000)).length}
      </span>
    </div>
    
    <div class="table-responsive">
      <table class="table">
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Producto</th>
            <th>Cant.</th>
            <th>Motivo</th>
            <th>Responsable</th>
          </tr>
        </thead>
        <tbody>
  `;
  
  mermas.slice(0, 50).forEach(merma => {  // Últimos 50
    const menu = obtenerDatos('batan_menu');
    const producto = menu.find(p => p.id === merma.productoId);
    content.innerHTML += `
      <tr>
        <td>${new Date(merma.timestamp).toLocaleDateString('es-PE')}</td>
        <td>${producto ? producto.nombre : 'N/A'}</td>
        <td style="color: var(--color-danger); font-weight: bold;">${merma.cantidad}</td>
        <td>${merma.motivo.replace('_', ' ').toUpperCase()}</td>
        <td>${merma.responsable}</td>
      </tr>
    `;
  });
  
  content.innerHTML += '</tbody></table></div>';
  
  if (mermas.length > 50) {
    content.innerHTML += '<p style="text-align: center; color: #666;">Mostrando últimos 50 registros...</p>';
  }
}

function verEstadisticasMerma() {
  const mermas = obtenerDatos('batan_merma');
  const menu = obtenerDatos('batan_menu');
  
  // Estadísticas por motivo
  const porMotivo = {};
  mermas.forEach(m => {
    porMotivo[m.motivo] = (porMotivo[m.motivo] || 0) + m.cantidad;
  });
  
  const totalMerma = mermas.reduce((sum, m) => sum + m.cantidad, 0);
  
  const content = document.getElementById('mermaContent');
  content.innerHTML = `
    <h3>📊 Estadísticas de Merma</h3>
    <div class="grid">
      <div class="card">
        <h4>Total Perdido</h4>
        <p style="font-size: 2.5rem; color: var(--color-danger); font-weight: bold;">${totalMerma}</p>
        <p>Unidades en ${mermas.length} registros</p>
      </div>
      <div class="card">
        <h4>Merma Semanal</h4>
        <p style="font-size: 2rem; color: var(--color-warning); font-weight: bold;">
          ${mermas.filter(m => m.timestamp > Date.now() - 7*24*60*60*1000).reduce((sum, m) => sum + m.cantidad, 0)}
        </p>
        <p>Últimos 7 días</p>
      </div>
    </div>
    
    <h4 style="margin-top: 2rem;">Por Motivo:</h4>
    <div class="table-responsive">
      <table class="table">
        <thead><tr><th>Motivo</th><th>Cantidad</th><th>Porcentaje</th></tr></thead>
        <tbody>
  `;
  
  Object.entries(porMotivo).forEach(([motivo, cantidad]) => {
    const porcentaje = ((cantidad / totalMerma) * 100).toFixed(1);
    content.innerHTML += `
      <tr>
        <td>${motivo.replace('_', ' ').toUpperCase()}</td>
        <td style="font-weight: bold;">${cantidad}</td>
        <td>${porcentaje}%</td>
      </tr>
    `;
  });
  
  content.innerHTML += '</tbody></table></div>';
  
  content.innerHTML += `
    <div style="text-align: center; margin-top: 2rem;">
      <button onclick="mostrarHistorialMerma()" class="btn">← Volver al Historial</button>
    </div>
  `;
}
