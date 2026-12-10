import { useCallback, useEffect, useMemo, useState } from "react";
import AuthContext from "./authContext";
import {
  actualizarPerfil as actualizarPerfilApi,
  iniciarSesion,
  obtenerPerfil,
} from "../services/authService";

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [errorSesion, setErrorSesion] = useState("");

  const cerrarSesion = useCallback(() => {
    localStorage.removeItem("token");
    setUsuario(null);
    setErrorSesion("");
  }, []);

  useEffect(() => {
    let activo = true;

    async function cargarSesion() {
      const token = localStorage.getItem("token");
      if (!token) {
        if (activo) setCargando(false);
        return;
      }

      try {
        const respuesta = await obtenerPerfil();
        if (activo) setUsuario(respuesta.data.data);
      } catch (error) {
        if (activo) {
          setUsuario(null);
          if (error.response?.status === 401) {
            localStorage.removeItem("token");
            setErrorSesion("Tu sesión ya no es válida. Inicia sesión nuevamente.");
          } else {
            setErrorSesion(
              "No se pudo verificar tu sesión en este momento. Conservamos tu acceso; inténtalo de nuevo cuando el servicio esté disponible.",
            );
          }
        }
      } finally {
        if (activo) setCargando(false);
      }
    }

    const manejarSesionExpirada = () => {
      if (activo) {
        setUsuario(null);
        setErrorSesion("Tu sesión expiró. Inicia sesión nuevamente.");
      }
    };

    window.addEventListener("auth:expired", manejarSesionExpirada);
    cargarSesion();
    return () => {
      activo = false;
      window.removeEventListener("auth:expired", manejarSesionExpirada);
    };
  }, []);

  const iniciar = async (credenciales) => {
    setErrorSesion("");
    const respuestaLogin = await iniciarSesion(credenciales);
    const token = respuestaLogin.data?.data?.token;
    if (!token) throw new Error("No se recibió el token de acceso esperado.");

    localStorage.setItem("token", token);
    try {
      const respuestaPerfil = await obtenerPerfil();
      setUsuario(respuestaPerfil.data.data);
      return respuestaPerfil.data.data;
    } catch (error) {
      localStorage.removeItem("token");
      setUsuario(null);
      throw error;
    }
  };

  const actualizarPerfil = useCallback(
    async (datos) => {
      const usuarioId = Number(usuario?.id);
      const rolId = Number(usuario?.rolId ?? usuario?.rol?.id);
      if (!Number.isInteger(usuarioId) || usuarioId < 1) {
        throw new Error("No se recibió un identificador de usuario válido.");
      }
      if (!Number.isInteger(rolId) || rolId < 1) {
        throw new Error("No se recibió el rol actual; no se puede actualizar el perfil.");
      }

      const respuesta = await actualizarPerfilApi(usuarioId, {
        ...datos,
        rolId,
      });
      const perfilActualizado = respuesta.data?.data;
      if (!perfilActualizado) {
        throw new Error("No se recibió el perfil actualizado.");
      }
      setUsuario(perfilActualizado);
      return perfilActualizado;
    },
    [usuario],
  );

  const valor = useMemo(
    () => ({
      usuario,
      cargando,
      errorSesion,
      iniciar,
      cerrarSesion,
      actualizarPerfil,
    }),
    [usuario, cargando, errorSesion, cerrarSesion, actualizarPerfil],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
