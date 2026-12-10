import { CircleAlert } from "lucide-react";

export function ApiError({ message, onRetry }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-800 bg-red-50 p-4 text-red-900"
    >
      <span className="flex min-w-0 items-start gap-2">
        <CircleAlert size={20} aria-hidden="true" className="mt-0.5 shrink-0" />
        <span>{message}</span>
      </span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="min-h-11 rounded-full px-3 font-semibold underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
        >
          Reintentar
        </button>
      )}
    </div>
  );
}

export function FieldError({ children }) {
  return children ? (
    <p role="alert" className="mt-1 flex items-start gap-1.5 text-sm font-medium text-red-800">
      <CircleAlert size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
      {children}
    </p>
  ) : null;
}

export function PageLoading() {
  return <p className="py-8 text-center text-slate-600">Cargando información...</p>;
}

export function EmptyState({ children = "No hay registros para mostrar." }) {
  return (
    <p className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-slate-600">
      {children}
    </p>
  );
}
