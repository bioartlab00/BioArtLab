import React from "react";

type BadgeVariant = "green" | "rose" | "amber" | "neutral" | "outline";

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
  icon?: React.ReactNode;
}

export function Badge({
  variant = "neutral",
  children,
  className = "",
  icon,
}: BadgeProps) {
  const variantClass = {
    green: "badge-green",
    rose: "badge-rose",
    amber: "badge-amber",
    neutral: "badge-neutral",
    outline: "badge-outline",
  }[variant];

  return (
    <span className={`badge ${variantClass} ${className}`}>
      {icon && <span className="shrink-0">{icon}</span>}
      {children}
    </span>
  );
}
