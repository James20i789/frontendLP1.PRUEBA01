// Variables globales del POS
let pedidoActual = {
  id: generarIdPedido(),
  items: [],
  timestamp: new Date(),
  mesa: '',
  cliente: '',
  estado: 'pendiente'
};
let menu = [];

// Inicializar POS
document.addEventListener('DOMContentLoaded', function() {
  const sesion = verificarSesion();
  if (!sesion) return;
  
  cargarHeader();
  cargarMenu();
  actualizarPedidoId();
  actualizarCarrito();
  
  // Eventos globales
  document.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && e.ctrlKey) {
      confirmarPedido();
    }
    if (e.key === 'Escape') {
      limpiarCarrito();
    }
  });
});

function generarIdPedido() {
  return 'PED' + Date.now().toString().slice(-6);
}

function actualizarPedidoId() {
  document.getElementById('pedidoId').textContent = pedidoActual.id;
}

function cargarMenu() {
  menu = obtenerDatos('batan_menu');
  const lista = document.getElementById('productosLista');
  lista.innerHTML = '';

  menu.forEach(producto => {
    if (producto.stock > 0) {
      const item = document.createElement('div');
      item.className = 'producto-item';
      item.innerHTML = `
        <h3>${producto.nombre}</h3>
        <div class="precio">S/ ${producto.precio.toFixed(2)}</div>
        <small style="color: #666;">Stock: ${producto.stock}</small>
        <button onclick="agregarAlCarrito(${producto.id})" 
                class="btn" style="width: 100%; margin-top: 1rem;">
          AGREGAR
        </button>
      `;
      lista.appendChild(item);
    }
  });
}

function agregarAlCarrito(productoId) {
  const producto = menu.find(p => p.id === productoId);
  if (!producto || producto.stock <= 0) {
    mostrarAlerta('Producto sin stock disponible', 'warning');
    return;
  }

  // Buscar si ya existe en carrito
  const itemExistente = pedidoActual.items.find(item => item.id === productoId);
  
  if (itemExistente) {
    if (itemExistente.cantidad >= producto.stock) {
      mostrarAlerta('No hay suficiente stock', 'warning');
      return;
    }
    itemExistente.cantidad++;
  } else {
    pedidoActual.items.push({
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      cantidad: 1
    });
  }

  actualizarCarrito();
  mostrarAlerta(`${producto.nombre} agregado al carrito`, 'success');
}

function actualizarCarrito() {
  const carritoItems = document.getElementById('carritoItems');
  const subtotalElem = document.getElementById('subtotal');
  const totalElem = document.getElementById('totalFinal');

  carritoItems.innerHTML = '';

  let subtotal = 0;
  
  pedidoActual.items.forEach((item, index) => {
    const subtotalItem = item.precio * item.cantidad;
    subtotal += subtotalItem;

    const itemDiv = document.createElement('div');
    itemDiv.className = 'carrito-item';
    itemDiv.innerHTML = `
      <div>
        <strong>${item.nombre}</strong><br>
        <small>${item.cantidad}x S/ ${item.precio.toFixed(2)} = S/ ${subtotalItem.toFixed(2)}</small>
      </div>
      <div style="display: flex; gap: 0.5rem;">
        <button onclick="cambiarCantidad(${index}, -1)" class="btn" style="padding: 0.3rem 0.8rem; font-size: 0.9rem;">−</button>
        <span style="min-width: 30px; text-align: center; align-self: center;">${item.cantidad}</span>
        <button onclick="cambiarCantidad(${index}, 1)" class="btn btn-success" style="padding: 0.3rem 0.8rem; font-size: 0.9rem;">+</button>
        <button onclick="removerItem(${index})" class="btn btn-danger" style="padding: 0.3rem 0.8rem; font-size: 0.9rem;">✕</button>
      </div>
    `;
    carritoItems.appendChild(itemDiv);
  });

  subtotalElem.textContent = formatearMoneda(subtotal);
  totalElem.textContent = formatearMoneda(subtotal);
}

function cambiarCantidad(index, delta) {
  if (pedidoActual.items[index].cantidad + delta <= 0) {
    removerItem(index);
    return;
  }
  
  pedidoActual.items[index].cantidad += delta;
  actualizarCarrito();
}

function removerItem(index) {
  pedidoActual.items.splice(index, 1);
  actualizarCarrito();
}

function nuevoPedido() {
  if (pedidoActual.items.length > 0 && !confirm('¿Perder el pedido actual sin guardar?')) {
    return;
  }
  
  pedidoActual = {
    id: generarIdPedido(),
    items: [],
    timestamp: new Date(),
    mesa: '',
    cliente: '',
    estado: 'pendiente'
  };
  
  actualizarPedidoId();
  actualizarCarrito();
  mostrarAlerta('Nuevo pedido iniciado', 'info');
}

function limpiarCarrito() {
  if (pedidoActual.items.length === 0) return;
  
  if (confirm('¿Vaciar el carrito actual?')) {
    pedidoActual.items = [];
    actualizarCarrito();
    mostrarAlerta('Carrito vaciado', 'warning');
  }
}

function confirmarPedido() {
  if (pedidoActual.items.length === 0) {
    mostrarAlerta('El carrito está vacío', 'warning');
    return;
  }

  // Actualizar inventario
  pedidoActual.items.forEach(item => {
    const producto = menu.find(p => p.id === item.id);
    if (producto) {
      producto.stock -= item.cantidad;
    }
  });
  
  guardarDatos('batan_menu', menu);
  guardarDatos('batan_ventas', [...obtenerDatos('batan_ventas'), pedidoActual]);
  
  // Guardar pedido actual para comprobante
  localStorage.setItem('batan_pedido_actual', JSON.stringify(pedidoActual));
  
  mostrarAlerta('¡Pedido confirmado correctamente!', 'success');
  
  setTimeout(() => {
    window.location.href = 'comprobante.html';
  }, 1500);
}
