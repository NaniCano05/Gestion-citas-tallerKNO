import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils";

const estilosBadge = cva(
  "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold",
  {
    variants: {
      variant: {
        default: "bg-brand-100 text-brand-900",
        success: "bg-green-100 text-green-900",
        warning: "bg-amber-100 text-amber-950",
        destructive: "bg-red-100 text-red-900",
        muted: "bg-slate-100 text-slate-700",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export function Badge({ className, variant, ...props }) {
  return <span className={cn(estilosBadge({ variant }), className)} {...props} />;
}
