# El Batán · Sistema de ventas para pollería

El Batán es un prototipo web para gestionar las ventas de un restaurante y pollería. Reúne el punto de venta, el control de existencias y mermas, el seguimiento de entregas y los reportes administrativos. La interfaz está en español y los importes se muestran en soles peruanos (PEN).

## HECHO POR

**James Rios** · **[@James20i789](https://github.com/James20i789)**

- **Bio en GitHub** — «Programador en desarrollo».
- **Redes del perfil público** — [Instagram](https://www.instagram.com/jamechouu.rs__/) · [Facebook](https://web.facebook.com/james.alfredo.3979489/).

© 2026 James Rios (@James20i789). Todos los derechos reservados.

## Cómo ejecutarlo

Necesitas Git para clonar el repositorio, Python 3 para iniciar un servidor local y un navegador con JavaScript habilitado. Las páginas se sirven por HTTP para que el navegador pueda cargar los componentes HTML mediante `fetch`.

```bash
git clone https://github.com/James20i789/frontendLP1.PRUEBA01.git
cd frontendLP1.PRUEBA01
cd "ElBatán.SISTEMA HTML"
python3 -m http.server 8000 --bind 127.0.0.1
```

1. Abre [http://127.0.0.1:8000/](http://127.0.0.1:8000/) con el servidor en ejecución.
2. Usa una de las cuentas de prueba que aparecen debajo del formulario. La cuenta de administrador (`james`) abre el panel administrativo y la de empleado (`cristofer`) abre el punto de venta.
3. Desde el panel administrativo puedes abrir el registro de productos, la gestión de usuarios y el resumen de ventas. El estado de los módulos se describe en [la sección de limitaciones](#limitaciones-de-la-versión-actual).

## Módulos del prototipo

| Módulo | Qué implementa el código |
| --- | --- |
| [Acceso](ElBat%C3%A1n.SISTEMA%20HTML/index.html) | Inicio de sesión de prueba y redirección según el rol. |
| [Panel administrativo](ElBat%C3%A1n.SISTEMA%20HTML/panel.html) y [catálogo](ElBat%C3%A1n.SISTEMA%20HTML/registro.html) | Accesos a los módulos de administración y formularios para agregar y eliminar productos con precio, categoría y stock inicial. |
| [Punto de venta (POS)](ElBat%C3%A1n.SISTEMA%20HTML/pos.html) | Menú de productos, carrito y cálculo de importes. Al confirmar el pedido, el código registra la venta y descuenta las unidades del inventario. |
| [Comprobante](ElBat%C3%A1n.SISTEMA%20HTML/comprobante.html) | Muestra los productos, las cantidades y el total del último pedido, con opción de imprimir desde el navegador. |
| [Inventario](ElBat%C3%A1n.SISTEMA%20HTML/inventario.html) | Consulta de existencias, actualización manual y listado de productos con menos de 10 unidades. |
| [Delivery](ElBat%C3%A1n.SISTEMA%20HTML/delivery.html) | Registro de pedidos, asignación de repartidor y consulta por estado (pendiente, en ruta o entregado). |
| [Merma](ElBat%C3%A1n.SISTEMA%20HTML/merma.html) | Registro de pérdidas de productos, historial y estadísticas por producto. |
| [Dashboard](ElBat%C3%A1n.SISTEMA%20HTML/dashboard.html) y [reportes](ElBat%C3%A1n.SISTEMA%20HTML/resumen.html) | Ventas del día, indicadores de stock, productos más vendidos y resúmenes de delivery y mermas. |
| [Usuarios](ElBat%C3%A1n.SISTEMA%20HTML/usuarios.html) | Alta, edición y eliminación de cuentas en el listado local de administración. |

## Tecnologías y almacenamiento

El frontend es estático y usa HTML, CSS y JavaScript. El menú, las ventas, los pedidos de delivery, las mermas, los usuarios y la sesión se guardan en `localStorage`. Cada perfil del navegador conserva sus propios datos para la dirección del servidor. Si borras los datos del sitio, el menú de muestra se vuelve a cargar al abrir la aplicación y los registros locales se pierden.

## Estructura del repositorio

```text
.
├── README.md
└── ElBatán.SISTEMA HTML/
    ├── index.html          # Inicio de sesión
    ├── panel.html          # Panel administrativo
    ├── pos.html           # Punto de venta
    ├── assets/
    │   ├── css/            # Estilos compartidos
    │   ├── img/            # Icono del sitio
    │   └── js/             # Datos iniciales y scripts de los módulos
    ├── includes/           # Cabecera y pie de página
    └── PART.II.JS/         # Ejercicio de JavaScript
```

El directorio [PART.II.JS/js](ElBat%C3%A1n.SISTEMA%20HTML/PART.II.JS/js) contiene un ejercicio de consola sobre variables y tipos primitivos.

## Limitaciones de la versión actual

- El punto de venta y otros módulos solicitan `assets/js/utils.js`. El archivo disponible se llama `assets/js/util.js`. La ruta incorrecta produce un error 404 e interrumpe la inicialización al llamar a `cargarHeader()`.
- El inicio de sesión valida las cuentas de prueba definidas en `assets/js/app.js`. Las cuentas gestionadas en `usuarios.html` se guardan en `batan_usuarios` y el formulario de acceso sigue usando su lista fija.
- El HTML del ejercicio `PART.II.JS/js/index.html` solicita `js/main.js`. Su archivo `main.js` está en la misma carpeta que el HTML.

## Autor

<table>
  <tr>
    <td align="center" valign="middle" width="120">
      <a href="https://github.com/James20i789"><img src="https://avatars.githubusercontent.com/u/197356014?v=4" width="92" height="92" alt="Avatar de James Rios"></a>
    </td>
    <td valign="middle">
      <strong><code> JamesRios</code></strong><br>
      Programador en desarrollo y autor del proyecto base de <strong> El Batán · Sistema de ventas para pollería </strong>.
      <br><br>
      <a href="https://github.com/James20i789">@James20i789</a> · <a href="https://www.instagram.com/jamechouu.rs__/">Instagram</a> · <a href="https://web.facebook.com/james.alfredo.3979489/">Facebook</a>
    </td>
  </tr>
</table>

<sub>© 2026 James Rios</sub>
