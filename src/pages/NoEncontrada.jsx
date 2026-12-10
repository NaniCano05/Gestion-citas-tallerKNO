import { Link } from "react-router-dom";

export default function NoEncontrada() {
  return (
    <section className="mx-auto max-w-xl px-6 py-20 text-center">
      <p className="text-sm font-semibold uppercase tracking-wide text-blue-700">Error 404</p>
      <h1 className="mt-2 text-3xl font-bold text-slate-900">No encontramos esa página</h1>
      <p className="mt-3 text-slate-600">Revisa la dirección o vuelve al inicio.</p>
      <Link
        className="mt-6 inline-block rounded-lg bg-blue-700 px-5 py-3 font-semibold text-white"
        to="/"
      >
        Ir al inicio
      </Link>
    </section>
  );
}
