import { cn } from "../../lib/utils";

export function Table({ className, ...props }) {
  return (
    <div
      role="region"
      aria-label="Tabla de datos. Desplácese horizontalmente para ver todas las columnas."
      tabIndex={0}
      className="w-full overflow-x-auto overscroll-x-contain focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-700"
    >
      <table className={cn("w-full caption-bottom text-left text-sm", className)} {...props} />
    </div>
  );
}
export function TableHeader({ className, ...props }) {
  return (
    <thead
      className={cn("bg-brand-50 text-xs uppercase tracking-wide text-muted", className)}
      {...props}
    />
  );
}
export function TableBody({ className, ...props }) {
  return <tbody className={cn("[&_tr:last-child]:border-0", className)} {...props} />;
}
export function TableRow({ className, ...props }) {
  return (
    <tr
      className={cn(
        "border-b border-slate-200 align-top transition-colors hover:bg-slate-50/70",
        className,
      )}
      {...props}
    />
  );
}
export function TableHead({ className, scope = "col", ...props }) {
  return (
    <th
      scope={scope}
      className={cn("h-11 px-4 text-left align-middle font-semibold", className)}
      {...props}
    />
  );
}
export function TableCell({ className, ...props }) {
  return <td className={cn("px-4 py-3 align-middle", className)} {...props} />;
}
