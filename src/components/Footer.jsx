import { Link } from "react-router-dom";
import logoKno from "../assets/brand/logo-kno.jpg";

export default function Footer() {
  return (
    <footer className="border-t border-brand-100 bg-brand-950 text-white">
      <div className="mx-auto flex w-[min(100%-2rem,80rem)] flex-col gap-5 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <img
            src={logoKno}
            alt="Taller Automotriz KNO"
            className="h-14 w-24 object-contain"
            width="144"
            height="96"
            loading="lazy"
            decoding="async"
          />
          <div>
            <p className="font-semibold tracking-wide">Taller Automotriz KNO</p>
            <p className="mt-1 text-sm text-white/65">Mantenimiento y servicio automotriz.</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-4 text-sm text-white/80">
          <Link className="text-inherit" to="/servicios">
            Servicios
          </Link>
          <Link className="text-inherit" to="/horarios">
            Horarios
          </Link>
          <Link className="text-inherit" to="/login">
            Acceso
          </Link>
        </div>
        <p className="text-xs text-white/60">© {new Date().getFullYear()} Taller Automotriz KNO</p>
      </div>
    </footer>
  );
}
