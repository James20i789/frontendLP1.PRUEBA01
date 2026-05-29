document.addEventListener('DOMContentLoaded', function() {
  const sesion = verificarSesion();
  if (!sesion) return;
  
  cargarHeader();
  mostrarPendientes();
});

function nuevoPedidoDelivery() {
  const content = document.getElementById('deliveryContent');
  content.innerHTML = `
    <h3> Nuevo Pedido Delivery</h3>
    <form id="nuevoDeliveryForm">
      <div class="form-group">
        <label>Cliente</label>
        <input type="text" id="clienteDelivery" placeholder="Nombre del cliente" required>
      </div>
      <div class="form-group">
        <label>Teléfono</label>
        <input type="tel" id="telefonoDelivery" placeholder="999 123 456" required>
      </div>
      <div class="form-group">
        <label>Dirección</label>
        <textarea id="direccionDelivery" rows="3" placeholder="Dirección completa" required></textarea>
      </div>
      <div class="form-group">
        <label>Referencia</label>
        <input type="text" id="referenciaDelivery" placeholder="Calle, número, cerca de...">
      </div>
      <div style="display: flex; gap: 1rem;">
        <button type="submit" class="btn btn-success"> CONFIRMAR PEDIDO </button>
        <button type="button" onclick="mostrarPendientes()" class="btn">Cancelar</button>
      </div>
    </form>
  `;
  
  document.getElementById('nuevoDeliveryForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    if (!validarCamposRequeridos([document.getElementById('clienteDelivery'), document.getElementById('telefonoDelivery'), document.getElementById('direccionDelivery')])) {
      return;
    }
    
    const nuevoPedido = {
      id: generarIdPedido(),
      cliente: document.getElementById('clienteDelivery').value,
      telefono: document.getElementById('telefonoDelivery').value,
      direccion: document.getElementById('direccionDelivery').value,
      referencia: document.getElementById('referenciaDelivery').value || '',
      estado: 'pendiente',
      timestamp: new Date(),
      items: [],
      total: 0
    };
    
    const deliveries = obtenerDatos('batan_delivery');
    deliveries.unshift(nuevoPedido);
    guardarDatos('batan_delivery', deliveries);
    
    mostrarAlerta('Pedido de delivery creado correctamente', 'success');
    mostrarPendientes();
  });
}

function mostrarPendientes() {
  const deliveries = obtenerDatos('batan_delivery');
  const pendientes = deliveries.filter(d => d.estado === 'pendiente');
  
  const content = document.getElementById('deliveryContent');
  content.innerHTML = `
    <h3>⏳ Pedidos Pendientes (${pendientes.length})</h3>
    ${pendientes.length > 0 ? 
      pendientes.map(pedido => `
        <div style="border: 2px solid var(--color-warning); padding: 1.5rem; margin-bottom: 1rem; border-radius: 10px;">
          <div style="display: flex; justify-content: space-between; align-items: flex-start;">
            <div>
              <h4>${pedido.cliente}</h4>
              <p><strong>Teléfono:</strong> ${pedido.telefono}</p>
              <p><strong> Dirección:</strong> ${pedido.direccion}${pedido.referencia ? ' | ' + pedido.referencia : ''}</p>
              <p><small>Creado: ${new Date(pedido.timestamp).toLocaleString('es-PE')}</small></p>
            </div>
            <div style="text-align: right;">
              <button onclick="asignarRepartidor('${pedido.id}')" class="btn btn-warning"> Asignar</button>
              <button onclick="cambiarEstado('${pedido.id}', 'cancelado')" class="btn btn-danger" style="margin-top: 0.5rem;">❌ Cancelar</button>
            </div>
          </div>
        </div>
      `).join('') : 
      '<p style="text-align: center; color: #666;"> NO SE ENCONTRARON PEDIDOS PENDIENTES </p>'
    }
  `;
}

function mostrarEnRuta() {
  const deliveries = obtenerDatos('batan_delivery');
  const enRuta = deliveries.filter(d => d.estado === 'en-ruta');
  
  renderizarDeliveryList(enRuta, ' Pedidos en Ruta', 'entregado');
}

function mostrarEntregados() {
  const deliveries = obtenerDatos('batan_delivery');
  const entregados = deliveries.filter(d => d.estado === 'entregado');
  
  renderizarDeliveryList(entregados, ' Pedidos Entregados', 'en-ruta');
}

function renderizarDeliveryList(pedidos, titulo, siguienteEstado) {
  const content = document.getElementById('deliveryContent');
  content.innerHTML = `
    <h3>${titulo} (${pedidos.length})</h3>
    ${pedidos.length > 0 ? 
      pedidos.map(pedido => `
        <div style="border: 2px solid var(--color-success); padding: 1.5rem; margin-bottom: 1rem; border-radius: 10px; background: #f0f8f0;">
          <div style="display: flex; justify-content: space-between;">
            <div>
              <h4>${pedido.cliente}</h4>
              <p><strong>Teléfono:</strong> ${pedido.telefono} | <strong>Dirección:</strong> ${pedido.direccion}</p>
              <p><small>${new Date(pedido.timestamp).toLocaleString('es-PE')}</small></p>
            </div>
            <button onclick="cambiarEstado('${pedido.id}', '${siguienteEstado}')" class="btn btn-success">
              ${siguienteEstado === 'entregado' ? 'ntregado' : 'En Ruta'}
            </button>
          </div>
        </div>
      `).join('') : 
      '<p style="text-align: center; color: #666;">No hay pedidos en este estado</p>'
    }
    <div style="text-align: center; margin-top: 2rem;">
      <button onclick="mostrarPendientes()" class="btn">← Volver</button>
    </div>
  `;
}

function cambiarEstado(pedidoId, nuevoEstado) {
  const deliveries = obtenerDatos('batan_delivery');
  const pedido = deliveries.find(d => d.id === pedidoId);
  
  if (pedido) {
    pedido.estado = nuevoEstado;
    pedido.estadoFecha = new Date();
    guardarDatos('batan_delivery', deliveries);
    
    let mensaje = '';
    switch(nuevoEstado) {
      case 'en-ruta': mensaje = 'Pedido asignado a repartidor'; break;
      case 'entregado': mensaje = '¡Pedido entregado! VERIFICADO'; break;
      case 'cancelado': mensaje = 'Pedido cancelado'; break;
    }
    
    mostrarAlerta(mensaje, nuevoEstado === 'cancelado' ? 'warning' : 'success');
    mostrarPendientes();
  }
}

function asignarRepartidor(pedidoId) {
  const repartidor = prompt('Nombre del repartidor:');
  if (repartidor) {
    cambiarEstado(pedidoId, 'en-ruta');
  }
}

function generarIdPedido() {
  return 'DEL' + Date.now().toString().slice(-6);
}
