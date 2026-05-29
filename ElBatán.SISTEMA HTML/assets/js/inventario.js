document.addEventListener('DOMContentLoaded', function() {
  const sesion = verificarSesion();
  if (!sesion) return;
  
  cargarHeader();
  mostrarStockCompleto();
});

function mostrarStockCompleto() {
  const menu = obtenerDatos('batan_menu');
  const content = document.getElementById('inventarioContent');
  
  content.innerHTML = `
    <h3>📋 Stock Completo (${menu.length} productos)</h3>
    <div class="table-responsive">
      <table class="table">
        <thead>
          <tr>
            <th>Producto</th>
            <th>Categoría</th>
            <th>Stock Actual</th>
            <th>Precio</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
  `;
  
  menu.forEach(producto => {
    const esCritico = producto.stock < 10;
    const estadoClass = esCritico ? 'btn-danger' : 'btn-success';
    const estadoText = esCritico ? 'CRÍTICO' : 'OK';
    
    content.innerHTML += `
      <tr style="${esCritico ? 'background: #fff3cd;' : ''}">
        <td><strong>${producto.nombre}</strong></td>
        <td>${producto.categoria}</td>
        <td>
          <span style="font-weight: bold; color: ${esCritico ? 'var(--color-danger)' : 'var(--color-success)'}">
            ${producto.stock}
          </span>
        </td>
        <td>S/ ${producto.precio.toFixed(2)}</td>
        <td>
          <span class="btn ${estadoClass}" style="padding: 0.3rem 0.8rem; font-size: 0.8rem;">
            ${estadoText}
          </span>
        </td>
        <td>
          <button onclick="actualizarProducto(${producto.id})" class="btn" style="padding: 0.3rem 0.6rem;">ANOTADO</button>
        </td>
      </tr>
    `;
  });
  
  content.innerHTML += `
        </tbody>
      </table>
    </div>
  `;
}

function mostrarStockCritico() {
  const menu = obtenerDatos('batan_menu');
  const critico = menu.filter(p => p.stock < 10);
  
  const content = document.getElementById('inventarioContent');
  
  if (critico.length === 0) {
    content.innerHTML = '<div class="card" style="text-align: center; padding: 3rem;"><h3> NO SE ENCONTRARON PRODUCTOS EN STOCK crítico</h3></div>';
    return;
  }
  
  content.innerHTML = `
    <h3> |CUIDADO| Stock Crítico (${critico.length} productos)</h3>
    ${critico.map(p => `
      <div style="background: #fff3cd; padding: 1.5rem; margin-bottom: 1rem; border-radius: 10px; border-left: 5px solid var(--color-warning);">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div>
            <h4>${p.nombre}</h4>
            <p><strong>Stock:</strong> ${p.stock} | <strong>Precio:</strong> S/ ${p.precio.toFixed(2)}</p>
          </div>
          <button onclick="actualizarProducto(${p.id})" class="btn btn-warning">🛒 Reponer</button>
        </div>
      </div>
    `).join('')}
  `;
}

function actualizarStockManual() {
  const content = document.getElementById('inventarioContent');
  content.innerHTML = `
    <h3>🔄 Actualización Manual de Stock</h3>
    <form id="updateStockForm" style="max-width: 500px;">
      <div class="form-group">
        <label>Seleccionar Producto</label>
        <select id="productoSelect" required>
          <option value="">-- Seleccionar --</option>
        </select>
      </div>
      <div class="form-group">
        <label>Nuevo Stock</label>
        <input type="number" id="nuevoStock" min="0" required>
      </div>
      <button type="submit" class="btn btn-success">Actualizar</button>
      <button type="button" onclick="mostrarStockCompleto()" class="btn">Cancelar</button>
    </form>
  `;
  
  // Cargar productos en select
  const menu = obtenerDatos('batan_menu');
  const select = document.getElementById('productoSelect');
  menu.forEach(p => {
    const option = document.createElement('option');
    option.value = p.id;
    option.textContent = `${p.nombre} (${p.stock} unidades)`;
    select.appendChild(option);
  });
  
  // Evento submit
  document.getElementById('updateStockForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const productoId = parseInt(document.getElementById('productoSelect').value);
    const nuevoStock = parseInt(document.getElementById('nuevoStock').value);
    
    if (nuevoStock < 0) {
      mostrarAlerta('El stock no puede ser negativo', 'error');
      return;
    }
    
    // Actualizar
    const menu = obtenerDatos('batan_menu');
    const producto = menu.find(p => p.id === productoId);
    if (producto) {
      producto.stock = nuevoStock;
      guardarDatos('batan_menu', menu);
      mostrarAlerta('Stock actualizado correctamente', 'success');
      mostrarStockCompleto();
    }
  });
}

function actualizarProducto(productoId) {
  // Similar a actualizarStockManual pero con datos precargados
  actualizarStockManual();
  
  // Preseleccionar producto (se ejecuta después del DOM update)
  setTimeout(() => {
    document.getElementById('productoSelect').value = productoId;
    const producto = obtenerDatos('batan_menu').find(p => p.id === productoId);
    document.getElementById('nuevoStock').value = producto.stock;
  }, 100);
}
