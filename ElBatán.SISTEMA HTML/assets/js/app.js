// Datos iniciales del sistema
const USUARIOS = [
  {
    id: 1,
    nombre: "James Rios",
    usuario: "james",
    password: "jamesito61126141.20",
    rol: "admin"
  },
  {
    id: 2,
    nombre: "Cristofer Melendez",
    usuario: "cristofer",
    password: "crishoML.2026",
    rol: "empleado"
  }
];

// Menú inicial de productos
const MENU_INICIAL = [
  { id: 1, nombre: "Pollo Entero", precio: 45.00, categoria: "Pollo", stock: 50 },
  { id: 2, nombre: "Pollo Cuarto", precio: 12.50, categoria: "Pollo", stock: 100 },
  { id: 3, nombre: "Pollo Media", precio: 22.50, categoria: "Pollo", stock: 75 },
  { id: 4, nombre: "Papas Fritas", precio: 5.00, categoria: "Acompañamiento", stock: 200 },
  { id: 5, nombre: "Ensalada", precio: 4.00, categoria: "Acompañamiento", stock: 150 },
  { id: 6, nombre: "Gaseosa 500ml", precio: 3.50, categoria: "Bebidas", stock: 300 },
  { id: 7, nombre: "Cerveza", precio: 6.00, categoria: "Bebidas", stock: 100 },
  { id: 8, nombre: "Inca Kola 1L", precio: 5.50, categoria: "Bebidas", stock: 200 }
];

// Inicializar datos en localStorage si no existen
function inicializarDatos() {
  if (!localStorage.getItem('batan_menu')) {
    localStorage.setItem('batan_menu', JSON.stringify(MENU_INICIAL));
  }
  if (!localStorage.getItem('batan_ventas')) {
    localStorage.setItem('batan_ventas', JSON.stringify([]));
  }
  if (!localStorage.getItem('batan_merma')) {
    localStorage.setItem('batan_merma', JSON.stringify([]));
  }
  if (!localStorage.getItem('batan_delivery')) {
    localStorage.setItem('batan_delivery', JSON.stringify([]));
  }
}

// Verificar sesión
function verificarSesion() {
  const sesion = JSON.parse(localStorage.getItem('batan_sesion'));
  if (!sesion) {
    window.location.href = 'index.html';
    return false;
  }
  return sesion;
}

// Cerrar sesión
function cerrarSesion() {
  if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
    localStorage.removeItem('batan_sesion');
    window.location.href = 'index.html';
  }
}

// Sistema de alertas global
function mostrarAlerta(mensaje, tipo = 'error') {
  // Remover alerta anterior
  const alertaAnterior = document.querySelector('.alerta');
  if (alertaAnterior) {
    alertaAnterior.remove();
  }

  const alerta = document.createElement('div');
  alerta.className = `alerta ${tipo}`;
  alerta.innerHTML = `
    <span>${mensaje}</span>
    <button onclick="this.parentElement.remove()" style="float:right; background:none; border:none; font-size:1.2rem; cursor:pointer;">&times;</button>
  `;
  
  document.body.appendChild(alerta);
  
  // Animación
  setTimeout(() => alerta.classList.add('mostrar'), 100);
  
  // Auto eliminar
  setTimeout(() => {
    if (alerta.parentNode) {
      alerta.remove();
    }
  }, 5000);
}

// Validar campos requeridos
function validarCamposRequeridos(campos) {
  for (let campo of campos) {
    if (!campo.value.trim()) {
      mostrarAlerta(`El campo ${campo.name || 'requerido'} es obligatorio`, 'error');
      campo.focus();
      return false;
    }
  }
  return true;
}

// Formatear moneda
function formatearMoneda(monto) {
  return new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: 'PEN'
  }).format(monto);
}

// Obtener datos del localStorage
function obtenerDatos(clave) {
  return JSON.parse(localStorage.getItem(clave) || '[]');
}

function guardarDatos(clave, datos) {
  localStorage.setItem(clave, JSON.stringify(datos));
}

// Inicializar al cargar
document.addEventListener('DOMContentLoaded', inicializarDatos);
