import { useCallback, useEffect, useState } from "react";
import { obtenerMensajeError } from "../utils/auth";

export default function useApiList(cargarLista) {
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  const recargar = useCallback(() => {
    setCargando(true);
    setError("");
    setVersion((actual) => actual + 1);
  }, []);

  useEffect(() => {
    let activo = true;
    cargarLista()
      .then((resultado) => {
        if (activo) setItems(Array.isArray(resultado) ? resultado : []);
      })
      .catch((errorCarga) => {
        if (activo) setError(obtenerMensajeError(errorCarga));
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [cargarLista, version]);

  return { items, setItems, cargando, error, recargar };
}
