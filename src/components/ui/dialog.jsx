import { useEffect, useRef } from "react";

export function Dialog({ open, onOpenChange, title, description, children }) {
  const ref = useRef(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      aria-describedby={description ? "dialog-description" : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onOpenChange(false);
      }}
      onClick={(event) => {
        if (event.target === ref.current) onOpenChange(false);
      }}
      className="m-auto w-[min(100%-2rem,32rem)] rounded-2xl border border-slate-200 bg-surface p-0 text-ink shadow-2xl backdrop:bg-slate-950/60"
    >
      <div className="p-6">
        <h2 id="dialog-title" className="text-xl font-bold text-brand-950">
          {title}
        </h2>
        {description && (
          <p id="dialog-description" className="mt-2 text-sm leading-relaxed text-muted">
            {description}
          </p>
        )}
        <div className="mt-5">{children}</div>
      </div>
    </dialog>
  );
}
