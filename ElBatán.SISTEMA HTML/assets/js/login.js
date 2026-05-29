document.addEventListener('DOMContentLoaded', function() {
  const form = document.getElementById('loginForm');

  form.addEventListener('submit', function(e) {
    e.preventDefault();

    const usuario = document.getElementById('usuario').value.trim();
    const password = document.getElementById('password').value;

    // Validar campos
    if (!usuario || !password) {
      mostrarAlerta('Por favor completa todos los campos', '|error|');
      return;
    }

    // Buscar usuario
    const usuarioEncontrado = USUARIOS.find(u => 
    u.usuario.toLowerCase() === usuario.toLowerCase() && u.password === password
    );

    if (usuarioEncontrado) {
      // Guardar sesión
      localStorage.setItem('batan_sesion', JSON.stringify(usuarioEncontrado));
      
      mostrarAlerta(`¡Bienvenido ${usuarioEncontrado.nombre}!`, 'success');
      
      // Redirigir según rol
      setTimeout(() => {
        if (usuarioEncontrado.rol === 'admin') {
          window.location.href = 'panel.html';
        } else {
          window.location.href = 'pos.html';
        }
      }, 1500);
      
    } else {
      mostrarAlerta('Usuario o contraseña incorrectos', 'error');
      document.getElementById('password').value = '';
      document.getElementById('usuario').focus();
    }
  });

  // Auto focus
  document.getElementById('usuario').focus();
});
