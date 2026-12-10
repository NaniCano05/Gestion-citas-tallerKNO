import { useState } from "react";
import logoKno from "../assets/brand/logo-kno.jpg";
import { LogOut, Menu, X } from "lucide-react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";
import { obtenerRol } from "../utils/auth";

const enlaces = [
  { texto: "Inicio", ruta: "/", roles: [] },
  { texto: "Servicios", ruta: "/servicios", roles: [] },
  {
    texto: "Adicionales",
    ruta: "/adicionales",
    roles: ["Administrador", "Empleado", "Cliente"],
  },
  { texto: "Citas", ruta: "/citas", roles: ["Administrador", "Empleado", "Cliente"] },
  { texto: "Horarios", ruta: "/horarios", roles: [] },
  {
    texto: "Restricciones",
    ruta: "/restricciones",
    roles: ["Administrador"],
  },
  { texto: "Técnicos", ruta: "/tecnicos", roles: ["Administrador"] },
  {
    texto: "Empleados",
    ruta: "/empleados",
    roles: ["Administrador"],
  },
  { texto: "Clientes", ruta: "/clientes", roles: ["Administrador"] },
  { texto: "Agenda diaria", ruta: "/agenda-diaria", roles: ["Administrador"] },
];

export default function Navbar() {
  const { usuario, cerrarSesion } = useAuth();
  const navigate = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const rol = obtenerRol(usuario);
  const enlacesConFicha =
    usuario?.empleado?.id && rol === "Empleado"
      ? [
          ...enlaces,
          { texto: "Mi ficha", ruta: `/empleados/${usuario.empleado.id}`, roles: ["Empleado"] },
        ]
      : enlaces;
  const visibles = enlacesConFicha.filter((enlace) =>
    enlace.roles.length ? enlace.roles.includes(rol) : true,
  );

  function salir() {
    if (!window.confirm("¿Deseas cerrar sesión?")) return;
    setMenuAbierto(false);
    cerrarSesion();
    navigate("/login");
  }

  const clasesEnlaceMovil = ({ isActive }) =>
    "block min-h-11 border-l-2 px-4 py-3 text-sm font-semibold no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-700 " +
    (isActive
      ? "border-brand-700 bg-brand-50 text-brand-800"
      : "border-transparent text-muted hover:border-brand-700 hover:bg-brand-50 hover:text-brand-800");
  const clasesEnlaceEscritorio = ({ isActive }) =>
    "flex min-h-11 items-center border-b-2 px-3 py-2 text-sm font-semibold no-underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand-700 " +
    (isActive
      ? "border-brand-700 text-brand-800"
      : "border-transparent text-muted hover:border-brand-700 hover:text-brand-800");

  return (
    <header className="sticky top-0 z-40 border-b border-brand-100 bg-canvas/95 backdrop-blur-xl">
      <nav
        aria-label="Navegación principal"
        className="mx-auto flex min-h-16 w-[min(100%-2rem,80rem)] items-center justify-between gap-3 py-2.5"
      >
        <Link to="/" className="flex items-center gap-3 text-brand-900 no-underline">
          <img
            src={logoKno}
            alt="Taller Automotriz KNO"
            className="h-11 w-16 object-contain"
            width="72"
            height="48"
            decoding="async"
            fetchPriority="high"
          />
          <span className="leading-tight">
            <span className="block text-sm font-extrabold tracking-wide">TALLER KNO</span>
            <span className="text-xs font-medium text-muted">Mecánica automotriz</span>
          </span>
        </Link>
        <div className="hidden min-w-0 items-center gap-0.5 overflow-x-auto md:flex [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {visibles.map((enlace) => (
            <NavLink
              key={enlace.ruta}
              to={enlace.ruta}
              end={enlace.ruta === "/"}
              className={clasesEnlaceEscritorio}
            >
              {enlace.texto}
            </NavLink>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {usuario ? (
            <>
              <Link
                to="/perfil"
                className="hidden max-w-40 min-h-11 truncate rounded-full px-3 py-2 text-sm font-semibold text-brand-900 no-underline hover:bg-brand-50 sm:inline-flex sm:items-center"
              >
                {usuario.nombre}
              </Link>
              <button
                type="button"
                aria-label="Cerrar sesión"
                title="Cerrar sesión"
                className="button-secondary min-h-11! px-3! py-2! text-sm"
                onClick={salir}
              >
                <LogOut size={17} aria-hidden="true" />
                <span className="hidden sm:inline">Salir</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="button-primary min-h-11! px-3! py-2! text-sm no-underline sm:px-4!"
              >
                Iniciar sesión
              </Link>
              <Link
                to="/registro"
                className="hidden min-h-11 items-center rounded-full px-3 py-2 text-sm font-semibold text-brand-800 no-underline hover:bg-brand-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700 sm:inline-flex"
              >
                Crear cuenta
              </Link>
            </>
          )}
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-md border border-brand-100 bg-surface text-brand-900 transition hover:bg-brand-50 md:hidden"
            aria-label={menuAbierto ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuAbierto}
            aria-controls="menu-movil"
            onClick={() => setMenuAbierto((abierto) => !abierto)}
          >
            {menuAbierto ? (
              <X size={21} aria-hidden="true" />
            ) : (
              <Menu size={21} aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>
      {menuAbierto && (
        <div
          id="menu-movil"
          className="border-t border-brand-100 bg-surface px-4 py-3 shadow-lg md:hidden"
        >
          <div className="mx-auto grid w-[min(100%,80rem)] gap-1">
            {visibles.map((enlace) => (
              <NavLink
                key={enlace.ruta}
                to={enlace.ruta}
                end={enlace.ruta === "/"}
                className={clasesEnlaceMovil}
                onClick={() => setMenuAbierto(false)}
              >
                {enlace.texto}
              </NavLink>
            ))}
            {usuario && (
              <NavLink
                to="/perfil"
                className={clasesEnlaceMovil}
                onClick={() => setMenuAbierto(false)}
              >
                Mi perfil
              </NavLink>
            )}
            {!usuario && (
              <NavLink
                to="/registro"
                className={clasesEnlaceMovil}
                onClick={() => setMenuAbierto(false)}
              >
                Crear cuenta
              </NavLink>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
