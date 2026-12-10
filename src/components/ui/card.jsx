import { cn } from "../../lib/utils";

export function Card({ className, ...props }) {
  return <section className={cn("surface-card", className)} {...props} />;
}

export function CardHeader({ className, ...props }) {
  return <header className={cn("mb-5", className)} {...props} />;
}

export function CardContent({ className, ...props }) {
  return <div className={cn(className)} {...props} />;
}
