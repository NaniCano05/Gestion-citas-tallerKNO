# Gestión de citas

Aplicación React conectada a la API de citas ubicada en `Backend/api`. El frontend consume sus rutas existentes; para iniciar sesión y gestionar datos, la API debe estar activa y conectada a MySQL.

## Inicio local

1. En XAMPP, inicia MySQL. Apache solo se necesita para abrir phpMyAdmin; el puerto 81 de Apache no cambia el puerto de la API.
2. Inicia la API en una terminal:

   ```powershell
   cd C:\Users\danie\source\Proyecto_web\proyecto-web\Backend\api
   npm run server
   ```

   La API lee las variables de `Backend/api/.env` y escucha en el puerto configurado (por defecto, 3000). Swagger está en `http://localhost:3000/api-docs`. Si es la primera vez que levantas el backend en esta computadora, ejecuta `npm install` y luego `npx prisma generate` dentro de `Backend/api`. No uses `npm run reset` si quieres conservar la base de datos.
3. Inicia React en otra terminal:

   ```powershell
   cd C:\Users\danie\source\Proyecto_web\proyecto-web
   npm install
   npm run dev
   ```

   Abre la URL que imprime Vite. `VITE_API_URL` se puede configurar en `.env.local`; la configuración de ejemplo está en `.env.example` y apunta a `http://localhost:3000`. Si cambias el puerto de la API, actualiza esa variable y reinicia Vite.

## Funcionalidades implementadas

- Inicio de sesión con `POST /usuarios/login`, verificación de sesión con `GET /usuarios/perfil` y registro público de clientes.
- Edición del nombre, apellidos, correo y teléfono desde el perfil mediante el `PUT /usuarios/:id` existente; el rol de la cuenta se mantiene de solo lectura.
- Inicio con catálogo destacado desde la API y una interfaz responsive en español para servicios, citas, horarios y acceso.
- Listados de servicios, adicionales, empleados y horarios con manejo de carga, error y estado vacío.
- Creación de servicios con imagen y validación de archivo; creación de adicionales y empleados con asignación múltiple de servicios. El alta de empleado asocia una cuenta existente con rol Empleado, de acuerdo con el API.
- Edición y activación/desactivación de servicios, adicionales y empleados desde controles administrativos; los cambios consumen PUT/PATCH existentes de la API.
- Consulta de horarios generales desde el API, sin crear ni modificar los rangos.
- Consulta de restricciones generales e individuales en modo de solo lectura y validación de bloqueos durante la disponibilidad.
- Creación de citas para Administrador y Empleado, con validación React Hook Form + Zod, verificación de cliente, cálculo de costo/duración, selector de horas libres derivado de la agenda y comprobación final de disponibilidad con la API.
- Disponibilidad calculada para el intervalo completo: horarios activos, servicios asignados, bloqueos y traslapes; las citas que no bloquean según el estado del API no reservan horario.
- Consulta de citas según el rol; los clientes ven sus propias citas, los empleados las asignadas, y el detalle verifica la pertenencia antes de mostrarlo. Cancelación y cambios de estado respetan lo que devuelve la API.
- Edición completa de cliente, servicio, adicionales, empleado, fecha, hora y observaciones por personal; recalcula costos y duración y vuelve a consultar disponibilidad antes del guardado.
- Consulta de restricciones, agenda diaria exclusiva para Administración, navegación protegida por rol y pantalla 404.
- Navegación accesible y responsive, estilos Tailwind, componentes reutilizables y controles shadcn/ui, además de carga diferida de pantallas por ruta.

La interfaz usa la identidad de **Taller Automotriz Cano**. Las 15 imágenes locales del catálogo están en `public/images/servicios` y se relacionan por nombre de servicio desde `src/services/servicioService.js`; un servicio sin imagen asociada no reutiliza la foto de otro servicio. El formulario de creación y edición permite seleccionar y previsualizar una imagen JPG, PNG o WEBP de hasta 2 MB. Las fotos de empleados se organizan en `public/images/empleados` y se relacionan por código. La lista inicial de empleados está en `docs/datos-iniciales/empleados.csv`; el script de preparación local está en `scripts/cargar-datos-iniciales.mjs`. Los datos de acceso locales se documentan en [ACCESO_LOCAL.md](./docs/datos-iniciales/ACCESO_LOCAL.md).

## Estructura

```text
src/
  api/          cliente HTTP y configuración del API
  assets/       logo e imágenes propias de la interfaz
  components/   componentes compartidos y controles
  context/      sesión y estado de autenticación
  hooks/        lógica reutilizable de React
  layouts/      estructura común de páginas
  pages/        pantallas y rutas
  services/     operaciones disponibles en el API
  utils/        formato, roles, disponibilidad y utilidades
  validation/   esquemas de validación
docs/           guía de acceso y datos iniciales
public/         recursos estáticos e imágenes que se subirán
scripts/        preparación aditiva de datos para desarrollo
Backend/api/    API del curso; esta reorganización solo cambia el frontend
```

El frontend consume las rutas existentes; no se modifican controladores, reglas, modelos ni el esquema del API.

## Comprobaciones del frontend

Desde la raíz del proyecto:

```powershell
npm test
npm run lint
npm run build
```

## Límites del API y recorrido pendiente

El estado de requisitos y los pendientes de recorrido manual para la defensa están en [REVISION_REQUISITOS.md](./REVISION_REQUISITOS.md).

- Las rutas React restringen las acciones por rol y la cita por ID se comprueba contra el perfil. En el API, el middleware de autenticación se conecta al perfil, pero no se aplica globalmente a los demás recursos; una persona puede omitir la interfaz y llamar directamente esos endpoints. El frontend no sustituye autorización en backend.
- No existe una ruta documentada para crear una cuenta de usuario con rol Empleado. El alta de empleado solo puede asociar una cuenta de Empleado ya existente.

No ejecutes `npm run reset` contra una base de datos que quieras conservar: ese comando reinicia los datos.
