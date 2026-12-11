# Datos iniciales de Taller Automotriz Cano

`empleados.csv` contiene cinco empleados de la lista inicial. El frontend obtiene los registros desde el API; este CSV no es fuente de datos para las pantallas.

Para probar el alta de una ficha laboral desde la interfaz, ejecuta `node scripts/preparar-cuentas-empleado.mjs` desde la raíz del proyecto. El script crea tres cuentas activas con rol Empleado y sin ficha asociada; aparecerán en el selector por ID, nombre y correo. Después de guardar una ficha, esa cuenta deja de estar disponible para otra, como exige la regla de usuario único.

Este script inserta solo cuentas iniciales en la base local; no modifica archivos del Backend ni el esquema. Requiere que MySQL esté iniciado, que `Backend/api/.env` apunte a la base local y que el cliente Prisma esté generado. La contraseña de demostración para estas cuentas es `Empleado123`; no la uses en un entorno real.

El script [cargar-datos-iniciales.mjs](../../scripts/cargar-datos-iniciales.mjs) está destinado a preparar información en la base local. Incluye empleados, servicios, servicios adicionales, clientes, horarios, restricciones y citas para recorrer el flujo. No se ejecuta desde el frontend.

El enunciado pide al menos tres servicios por empleado. Antes de la defensa, verifica que cualquier otro empleado activo que ya exista en la base también tenga entre tres y cinco servicios activos asignados. Se puede corregir la asignación desde la pantalla **Empleados** con la cuenta Administrador.

El script usa fechas relativas a su ejecución y está pensado para la base local. Revisa sus operaciones y la base antes de ejecutarlo; no uses `npm run reset` si necesitas conservar registros.
