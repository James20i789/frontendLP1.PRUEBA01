// Función para cargar header y actualizar info de usuario
function cargarHeader() {
  const sesion = verificarSesion();
  if (!sesion) return;

  // Insertar header
  if (!document.getElementById('main-header')) {
    const headerContainer = document.createElement('div');
    headerContainer.id = 'main-header';
    document.body.insertBefore(headerContainer, document.body.firstChild);
    fetch('includes/header.html')
      .then(r => r.text())
      .then(html => {
        headerContainer.innerHTML = html;
        actualizarHeader(sesion);
      });
  }
}

// Actualizar información del header
function actualizarHeader(sesion) {
  document.getElementById('usuarioNombre').textContent = sesion.nombre + ' (' + sesion.rol + ')';
  
  // Menú según rol
  const navMenu = document.getElementById('navMenu');
  let menuItems = '';
  
  menuItems += '<li><a href="pos.html">📱 POS</a></li>';
  menuItems += '<li><a href="inventario.html">INVENTARIOo</a></li>';
  menuItems += '<li><a href="delivery.html"> DELIVERY </a></li>';
  menuItems += '<li><a href="merma.html"> MERMA </a></li>';
  menuItems += '<li><a href="dashboard.html"> DASHBOARD</a></li>';
  
  if (sesion.rol === 'admin') {
    menuItems += '<li><a href="usuarios.html"> USUARIOS /a></li>';
    menuItems += '<li><a href="panel.html"> PANEL - ADMINISTRATIVO </a></li>';
  }
  
  navMenu.innerHTML = menuItems;
}

// Función para cargar página principal con header/footer
function cargarLayout(contenidoHTML) {
  cargarHeader();
  
  const mainContent = document.getElementById('main-content') || crearMainContent();
  mainContent.innerHTML = contenidoHTML;
  
  // Insertar footer si no existe
  if (!document.querySelector('footer')) {
    fetch('includes/footer.html')
      .then(r => r.text())
      .then(html => document.body.insertAdjacentHTML('beforeend', html));
  }
}

function crearMainContent() {
  const main = document.createElement('main');
  main.id = 'main-content';
  main.style.padding = '2rem 0';
  document.body.appendChild(main);
  return main;
}

// Inicializar layout en todas las páginas protegidas
if (window.location.pathname.includes('EL-BATAN')) {
  document.addEventListener('DOMContentLoaded', function() {
    const sesion = verificarSesion();
    if (sesion) {
      cargarHeader();
    }
  });
}
