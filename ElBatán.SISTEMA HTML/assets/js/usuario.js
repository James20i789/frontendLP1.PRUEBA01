document.addEventListener('DOMContentLoaded', function() {
  const sesion = verificarSesion();
  if (!sesion || sesion.rol !== 'admin') {
    mostrarAlerta('Acceso denegado. Solo Administradores.', 'error');
    setTimeout(() => window.location.href = 'pos.html', 2000);
    return;
  }
  
  cargarHeader();
  mostrarListaUsuarios();
  
  // Inicializar usuarios si no existen
  if (!localStorage.getItem('batan_usuarios')) {
    guardarDatos('batan_usuarios', USUARIOS);
  }
});

function mostrarListaUsuarios() {
  const usuarios = obtenerDatos('batan_usuarios');
  
  const content = document.getElementById('usuariosContent');
  content.innerHTML = `
    <h3>USUARIOS REGISTRADOS (${usuarios.length})</h3>
    <div class="table-responsive">
      <table class="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Usuario</th>
            <th>Rol</th>
            <th>Último Login</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
  `;
  
  usuarios.forEach((usuario, index) => {
    content.innerHTML += `
      <tr>
        <td>${usuario.id}</td>
        <td>${usuario.nombre}</td>
        <td>${usuario.usuario}</td>
        <td><span class="btn ${usuario.rol === 'admin' ? 'btn-danger' : 'btn-success'}" style="padding: 0.3rem 0.8rem; font-size: 0.8rem;">${usuario.rol}</span></td>
        <td>${usuario.ultimoLogin || 'Nunca'}</td>
        <td>
          <button onclick="editarUsuario(${index})" class="btn" style="padding: 0.3rem 0.6rem;">✏️</button>
          <button onclick="eliminarUsuario(${index})" class="btn btn-danger" style="padding: 0.3rem 0.6rem;">🗑️</button>
        </td>
      </tr>
    `;
  });
  
  content.innerHTML += `
        </tbody>
      </table>
    </div>
    <div style="text-align: center; margin-top: 2rem;">
      <button onclick="nuevoUsuario()" class="btn btn-success"> Agregar Nuevo Usuario</button>
    </div>
  `;
}

function nuevoUsuario() {
  const content = document.getElementById('usuariosContent');
  content.innerHTML = `
    <h3> NUEVO USUARIO</h3>
    <form id="nuevoUsuarioForm" style="max-width: 500px;">
      <div class="form-group">
        <label>Nombre Completo *</label>
        <input type="text" id="nombreNuevo" required>
      </div>
      <div class="form-group">
        <label>Usuario *</label>
        <input type="text" id="usuarioNuevo" required>
      </div>
      <div class="form-group">
        <label>Contraseña *</label>
        <input type="password" id="passwordNuevo" required>
      </div>
      <div class="form-group">
        <label>Rol *</label>
        <select id="rolNuevo" required>
          <option value="empleado">Empleado</option>
          <option value="admin">Administrador</option>
          <option value="cajero">Cajero</option>
          <option value="mozo">Mozo</option>
          <option value="repartidor">Repartidor</option>
        </select>
      </div>
      <div style="display: flex; gap: 1rem;">
        <button type="submit" class="btn btn-success"> CREAR USUARIO</button>
        <button type="button" onclick="mostrarListaUsuarios()" class="btn">Cancelar</button>
      </div>
    </form>
  `;
  
  document.getElementById('nuevoUsuarioForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const usuarios = obtenerDatos('batan_usuarios');
    const nuevoId = usuarios.length > 0 ? Math.max(...usuarios.map(u => u.id)) + 1 : 1;
    
    const nuevoUsuario = {
      id: nuevoId,
      nombre: document.getElementById('nombreNuevo').value.trim(),
      usuario: document.getElementById('usuarioNuevo').value.trim().toLowerCase(),
      password: document.getElementById('passwordNuevo').value,
      rol: document.getElementById('rolNuevo').value,
      ultimoLogin: null
    };
    
    // Validaciones
    if (usuarios.find(u => u.usuario === nuevoUsuario.usuario)) {
      mostrarAlerta('El usuario ya existe', 'error');
      return;
    }
    
    if (!validarCamposRequeridos(document.querySelectorAll('#nuevoUsuarioForm input[required], #nuevoUsuarioForm select[required]'))) {
      return;
    }
    
    usuarios.push(nuevoUsuario);
    guardarDatos('batan_usuarios', usuarios);
    
    mostrarAlerta('Usuario creado exitosamente', 'success');
    mostrarListaUsuarios();
  });
}

function editarUsuario(index) {
  const usuarios = obtenerDatos('batan_usuarios');
  const usuario = usuarios[index];
  
  const content = document.getElementById('usuariosContent');
  content.innerHTML = `
    <h3> EDITAR USUARIO</h3>
    <form id="editarUsuarioForm">
      <input type="hidden" id="editIndex" value="${index}">
      <div class="form-group">
        <label>Nombre</label>
        <input type="text" id="nombreEdit" value="${usuario.nombre}" required>
      </div>
      <div class="form-group">
        <label>Usuario</label>
        <input type="text" id="usuarioEdit" value="${usuario.usuario}" required>
      </div>
      <div class="form-group">
        <label>Nueva Contraseña (dejar vacío para mantener)</label>
        <input type="password" id="passwordEdit">
      </div>
      <div class="form-group">
        <label>Rol</label>
        <select id="rolEdit" required>
          <option value="empleado" ${usuario.rol === 'empleado' ? 'selected' : ''}>Empleado</option>
          <option value="admin" ${usuario.rol === 'admin' ? 'selected' : ''}>Administrador</option>
          <option value="cajero" ${usuario.rol === 'cajero' ? 'selected' : ''}>Cajero</option>
          <option value="mozo" ${usuario.rol === 'mozo' ? 'selected' : ''}>Mozo</option>
          <option value="repartidor" ${usuario.rol === 'repartidor' ? 'selected' : ''}>Repartidor</option>
        </select>
      </div>
      <div style="display: flex; gap: 1rem;">
        <button type="submit" class="btn btn-success"> ACTUALIZAR USUARIO </button>
        <button type="button" onclick="mostrarListaUsuarios()" class="btn">Cancelar</button>
      </div>
    </form>
  `;
  
  document.getElementById('editarUsuarioForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const editIndex = parseInt(document.getElementById('editIndex').value);
    const usuarios = obtenerDatos('batan_usuarios');
    
    usuarios[editIndex].nombre = document.getElementById('nombreEdit').value.trim();
    usuarios[editIndex].usuario = document.getElementById('usuarioEdit').value.trim().toLowerCase();
    usuarios[editIndex].rol = document.getElementById('rolEdit').value;
    
    const nuevaPass = document.getElementById('passwordEdit').value;
    if (nuevaPass) {
      usuarios[editIndex].password = nuevaPass;
    }
    
    guardarDatos('batan_usuarios', usuarios);
    mostrarAlerta('Usuario actualizado', 'success');
    mostrarListaUsuarios();
  });
}

function eliminarUsuario(index) {
  if (!confirm('¿Eliminar este usuario permanentemente?')) return;
  
  let usuarios = obtenerDatos('batan_usuarios');
  usuarios.splice(index, 1);
  guardarDatos('batan_usuarios', usuarios);
  
  mostrarAlerta('Usuario eliminado', 'warning');
  mostrarListaUsuarios();
}
