import { Navigate, useLocation } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { obtenerRol } from "../utils/auth";

export default function ProtectedRoute({ allowedRoles = [], children }) {
  const { usuario, cargando } = useAuth();
  const location = useLocation();

  if (cargando) return <p className="p-8 text-center">Cargando sesión...</p>;
  if (!usuario) return <Navigate to="/login" state={{ from: location }} replace />;

  if (allowedRoles.length && !allowedRoles.includes(obtenerRol(usuario))) {
    return (
      <section className="p-8 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Acceso denegado</h1>
        <p className="mt-2 text-slate-600">Tu rol no tiene permiso para consultar esta página.</p>
      </section>
    );
  }

  return children;
}
