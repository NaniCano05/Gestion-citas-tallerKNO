import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "../components/ProtectedRoute.jsx";
import { PageLoading } from "../components/ApiMessage.jsx";

const Citas = lazy(() => import("../pages/Citas.jsx"));
const Clientes = lazy(() => import("../pages/Clientes.jsx"));
const Adicionales = lazy(() => import("../pages/Adicionales.jsx"));
const Empleados = lazy(() => import("../pages/Empleados.jsx"));
const Tecnicos = lazy(() => import("../pages/Tecnicos.jsx"));
const Horarios = lazy(() => import("../pages/Horarios.jsx"));
const Inicio = lazy(() => import("../pages/Inicio.jsx"));
const Login = lazy(() => import("../pages/Login.jsx"));
const Perfil = lazy(() => import("../pages/Perfil.jsx"));
const Registro = lazy(() => import("../pages/Registro.jsx"));
const Servicios = lazy(() => import("../pages/Servicios.jsx"));
const Restricciones = lazy(() => import("../pages/Restricciones.jsx"));
const AgendaDiaria = lazy(() => import("../pages/AgendaDiaria.jsx"));
const NoEncontrada = lazy(() => import("../pages/NoEncontrada.jsx"));
const DetalleRegistro = lazy(() => import("../pages/DetalleRegistro.jsx"));

const TODOS_ROLES = ["Administrador", "Empleado", "Cliente"];

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageLoading />}>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/login" element={<Login />} />
        <Route path="/iniciar-sesion" element={<Navigate to="/login" replace />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/servicios" element={<Servicios />} />
        <Route path="/servicios/:id" element={<DetalleRegistro tipo="servicio" />} />
        <Route
          path="/clientes"
          element={
            <ProtectedRoute allowedRoles={["Administrador"]}>
              <Clientes />
            </ProtectedRoute>
          }
        />
        <Route
          path="/adicionales"
          element={
            <ProtectedRoute allowedRoles={TODOS_ROLES}>
              <Adicionales />
            </ProtectedRoute>
          }
        />
        <Route
          path="/adicionales/:id"
          element={
            <ProtectedRoute allowedRoles={TODOS_ROLES}>
              <DetalleRegistro tipo="adicional" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/empleados"
          element={
            <ProtectedRoute allowedRoles={["Administrador"]}>
              <Empleados />
            </ProtectedRoute>
          }
        />
        <Route
          path="/empleados/:id"
          element={
            <ProtectedRoute allowedRoles={["Administrador", "Empleado"]}>
              <DetalleRegistro tipo="empleado" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tecnicos"
          element={
            <ProtectedRoute allowedRoles={["Administrador"]}>
              <Tecnicos />
            </ProtectedRoute>
          }
        />
        <Route path="/horarios" element={<Horarios />} />
        <Route
          path="/restricciones"
          element={
            <ProtectedRoute allowedRoles={["Administrador"]}>
              <Restricciones />
            </ProtectedRoute>
          }
        />
        <Route
          path="/restricciones/:id"
          element={
            <ProtectedRoute allowedRoles={["Administrador"]}>
              <DetalleRegistro tipo="restriccion" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/agenda-diaria"
          element={
            <ProtectedRoute allowedRoles={["Administrador"]}>
              <AgendaDiaria />
            </ProtectedRoute>
          }
        />
        <Route
          path="/citas"
          element={
            <ProtectedRoute allowedRoles={TODOS_ROLES}>
              <Citas />
            </ProtectedRoute>
          }
        />
        <Route
          path="/citas/:id"
          element={
            <ProtectedRoute allowedRoles={TODOS_ROLES}>
              <DetalleRegistro tipo="cita" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/perfil"
          element={
            <ProtectedRoute allowedRoles={TODOS_ROLES}>
              <Perfil />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NoEncontrada />} />
      </Routes>
    </Suspense>
  );
}
