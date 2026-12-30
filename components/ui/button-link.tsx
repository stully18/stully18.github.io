import { cn } from "@/lib/utils";

interface ButtonLinkProps extends React.ComponentProps<"a"> {
  variant?: "primary" | "outline";
}

export function ButtonLink({ variant = "primary", className, ...props }: ButtonLinkProps) {
  const external = props.href?.startsWith("http") || props.href?.endsWith(".pdf");
  return (
    <a
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 py-2.5 font-medium transition-colors",
        variant === "primary"
          ? "bg-accent text-bg hover:bg-accent-soft"
          : "border border-line bg-surface/60 text-text hover:border-accent hover:text-accent",
        className,
      )}
      {...props}
    />
  );
}
