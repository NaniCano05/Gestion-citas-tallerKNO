# Auditoría de requisitos del proyecto

**Fuente funcional:** Enunciado Proyecto (2).pdf.  
**Fecha de revisión:** 10 de diciembre de 2026.  
**Alcance:** revisión del frontend React y lectura de las rutas existentes de `Backend/api` para verificar nombres y contratos. No se ejecutaron escrituras a la API ni a la base de datos.

## Resumen

El frontend cubre los flujos principales de autenticación, catálogo, administración de empleados, citas, agenda, horarios y consulta de restricciones. Se corrigieron validaciones y controles de acceso de interfaz encontrados durante la revisión. La calificación estimada es **84%**, no una certificación: proviene de inspección de código y pruebas automatizadas del frontend; no incluye un recorrido autenticado contra una instancia activa del API ni revisión de cada estado de datos en MariaDB.

## Matriz de cumplimiento

| Área | Estado | Evidencia y pendiente |
|---|---|---|
| Acceso y perfil | Parcialmente cubierto | Login, registro de cliente y perfil consumen rutas existentes. Registro solo permite crear clientes. Falta validación manual con el API activo. |
| Permisos en frontend | Parcialmente cubierto | Menú y rutas React restringen agenda, empleados, restricciones y acciones administrativas; cliente consulta sus citas y no ve controles para crear citas. Los detalles de citas se filtran por pertenencia o asignación. |
| Permisos en API | Pendiente ajeno al alcance permitido | La inspección de rutas mostró que el middleware de autenticación se usa en perfil, pero no se aplica globalmente a todos los recursos. La protección de la interfaz no impide llamadas directas al API. Corregirlo implicaría modificar backend, expresamente prohibido. |
| Empleados | Parcialmente cubierto | El frontend consulta, crea el registro asociado a una cuenta existente, edita, activa/desactiva y muestra servicios, agenda, restricciones y conteo de citas. No crea cuentas de usuario de rol Empleado porque no hay una operación documentada para ese propósito y el enunciado indica que las cuentas se precargan. |
| Servicios | Parcialmente cubierto | Se detectaron 15 imágenes locales. El catálogo y los selectores de nuevas citas excluyen servicios sin imagen asociada; no se inventan fotos para registros desconocidos. El CRUD y carga/preview de imagen usan las rutas disponibles. Debe confirmarse contra datos reales que los 15 registros esperados son los únicos que se desean publicar. |
| Adicionales | Cubierto en interfaz | Consulta y administración usan las rutas existentes; la selección de adicionales participa en el cálculo de costo. El API no expone campo de imagen para adicionales, así que la carpeta de imágenes que se prepare no se mostrará automáticamente sin soporte del contrato existente. |
| Citas y disponibilidad | Parcialmente cubierto | Se calcula duración, hora final y costo; se consulta disponibilidad para el intervalo completo y se contemplan horarios, servicio asignado, restricciones y traslapes. Falta recorrido manual con casos reales y probar cada transición de estado en la instancia de la clase. |
| Clientes | Parcialmente cubierto | Registro y perfil están disponibles; la lista de citas está limitada a las propias y la cancelación usa la ruta existente con motivo. Se retiró la ruta/pantalla de listado administrativo de clientes del menú y del enrutamiento principal por no estar requerida como función independiente. |
| Horarios y restricciones | Cubierto según alcance de consulta | Horarios y restricciones se presentan en modo de consulta; las restricciones intervienen en disponibilidad. El PDF no requiere formularios CRUD para estos catálogos. |
| Navegación y botones | Parcialmente cubierto | Se revisaron rutas protegidas y cierres/cancelaciones de formularios presentes en los flujos corregidos. La revisión automatizada no sustituye una comprobación manual de todos los botones en cada resolución. |
| Diseño y marca | Parcialmente cubierto | Se actualizó la marca visible a Taller Automotriz Cano y se mantiene el diseño responsive. Requiere revisión visual manual en móvil y escritorio antes de entrega. |

## Hallazgo prioritario: creación de empleados

Sí existe `POST /empleados` en el API. El esquema revisado recibe `usuarioId`, `especialidadId`, `codigoEmpleado`, `descripcion` (opcional) y `servicioIds` (al menos uno). El frontend envía esos mismos nombres; los identificadores se convierten a números, el código se recorta y la descripción vacía se envía como `null`. La validación del formulario exige los campos requeridos y al menos un servicio.

Para asociar la ficha, la pantalla carga `GET /usuarios?rol=Empleado` y ofrece únicamente cuentas activas que aún no estén asociadas a una ficha. El PDF define que las cuentas de Administrador y Empleado se preparan previamente. Por tanto, si la lista llega vacía, la creación no puede continuar: debe existir una cuenta activa sin ficha. No hay una ruta documentada para crear esa cuenta de Empleado desde el frontend. Sin reproducir el error con sesión/API activos, no es posible atribuir una falla concreta a autenticación, validación o tipos; tampoco se ejecutó el POST para evitar escribir en la base de datos.

## Rutas del API identificadas y usadas por los servicios del frontend

Los nombres abajo son rutas montadas por los servicios frontend sobre la base URL configurada. Se verificó que los archivos de rutas del API contienen las operaciones correspondientes.

- **Usuarios:** `POST /usuarios/login`, `GET /usuarios/perfil`, `POST /usuarios/registro`, `PUT /usuarios/:id`, `GET /usuarios?rol=Empleado`.
- **Servicios:** `GET /servicios`, `GET /servicios/activos`, `GET /servicios/:id`, `POST /servicios`, `PUT /servicios/:id`, `PATCH /servicios/:id/estado`.
- **Imágenes:** `POST /images/upload`, `GET /images/download/:name`.
- **Adicionales:** `GET /servicios-adicionales`, `GET /servicios-adicionales/activos`, `GET /servicios-adicionales/:id`, `POST /servicios-adicionales`, `PUT /servicios-adicionales/:id`, `PATCH /servicios-adicionales/:id/estado`.
- **Empleados y catálogos relacionados:** `GET /empleados`, `GET /empleados/activos`, `GET /empleados/:id`, `POST /empleados`, `PUT /empleados/:id`, `PATCH /empleados/:id/estado`, `GET /especialidades`.
- **Citas:** `GET /citas`, `GET /citas/cliente/:clienteId`, `GET /citas/empleado/:empleadoId`, `GET /citas/agenda-empleado/:empleadoId`, `GET /citas/agenda-diaria`, `GET /citas/:id`, `POST /citas`, `POST /citas/disponibilidad`, `PUT /citas/:id`, `PATCH /citas/:id/cancelar`, `PATCH /citas/:id/estado`, `GET /estados-cita`.
- **Consulta de horario/restricción:** `GET /horarios-atencion`, `GET /restricciones-horario`, `GET /restricciones-horario/:id`.

## Correcciones frontend aplicadas

- Se ajustaron los accesos de rutas y menú por rol y se ocultaron accesos que no corresponden a clientes o visitantes.
- Se evitó mostrar en el catálogo servicios sin imagen identificable y se eliminó la reutilización accidental de la foto de otro servicio como reemplazo.
- Se preservaron asignaciones antiguas en edición de empleado y el servicio vigente en edición de cita para que un filtro del catálogo no borre datos existentes.
- Se hizo opcional el teléfono donde el contrato y el flujo lo permiten, evitando bloquear el registro de cita por ese dato no requerido.
- Se limitaron las restricciones a consulta, según el alcance descrito para el módulo.
- Se añadieron en la ficha del empleado datos ya devueltos por el API, como restricciones y cantidad de citas.
- Se actualizó la marca visible a Taller Automotriz Cano.

## Archivos frontend/documentación modificados

- Rutas y acceso: `src/routes/AppRoutes.jsx`, `src/components/Navbar.jsx`, `src/components/ProtectedRoute.jsx`, `src/utils/auth.js`.
- Pantallas: `src/pages/Inicio.jsx`, `src/pages/Servicios.jsx`, `src/pages/Empleados.jsx`, `src/pages/Restricciones.jsx`, `src/pages/DetalleRegistro.jsx`, `src/pages/Login.jsx`, `src/pages/Registro.jsx`.
- Formularios y componentes: `src/components/GestionEmpleado.jsx`, `src/components/EditarCita.jsx`, `src/components/ServicioCard.jsx`, `src/components/Footer.jsx`.
- Servicios y validaciones: `src/services/servicioService.js`, `src/validation/schemas.js`.
- Presentación y documentación: `index.html`, `public/favicon.svg`, `README.md`, `docs/datos-iniciales/README.md`, `docs/datos-iniciales/ACCESO_LOCAL.md` (renombrado desde `CREDENCIALES_DEMO.md`).

## Pendientes y límites de esta auditoría

1. Iniciar API y frontend con una base local autorizada y recorrer manualmente cada rol, formulario, botón de cancelar, navegación directa, carga de imagen, cita y transición de estado.
2. Reproducir la creación de empleado con una cuenta activa sin ficha y registrar la respuesta HTTP concreta. No se probó el POST porque persistiría datos.
3. Confirmar con el responsable de datos qué 15 servicios deben publicarse. La captura previa de MariaDB mostraba 24 filas; el frontend no elimina ni cambia esas filas y solo las imágenes locales verificadas son 15.
4. Revisar en la instancia del curso que las políticas API permiten los accesos previstos. Hay una brecha de autorización server-side que no puede corregirse dentro de la restricción de no tocar backend.
5. El repositorio contiene un script de preparación local que incluye registros de citas con texto de prueba. No se ejecutó ni se alteró en esta auditoría; las filas existentes en una base no se borran ni se cambian desde este informe.
6. La carpeta `public/images/adicionales` sirve para guardar recursos, pero el API actual no provee un campo/ruta de asociación de imagen para adicionales; no se afirma que esas imágenes aparezcan en pantalla.

## Comprobaciones

En la revisión se ejecutaron `npm test`, `npm run lint` y `npm run build`: los tres finalizaron correctamente (11 pruebas aprobadas; lint y build sin errores). Son verificaciones automatizadas locales; no prueban las llamadas en una sesión activa ni sustituyen las pruebas manuales pendientes.

## Estimación de cumplimiento

**84% estimado.** Los flujos principales están implementados y las verificaciones locales pasan. No se asigna 100% por los pendientes de recorrido real, los datos locales no inspeccionados en vivo, la dependencia de una cuenta de Empleado precargada y, sobre todo, la falta de autorización global en el API que no es posible resolver en el frontend sin cambiar el backend.
