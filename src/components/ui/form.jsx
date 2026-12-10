import { cn } from "../../lib/utils";

/** Formulario compartido para mantener el comportamiento y la presentación coherentes. */
export function Form({ className, ...props }) {
  return <form className={cn("min-w-0", className)} {...props} />;
}
