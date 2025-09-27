import React from "react";

const cn = (...classes) => classes.filter(Boolean).join(" ");

const variants = {
  default: "bg-blue-600 text-white",
  secondary: "bg-slate-200 text-slate-800",
  outline: "border border-slate-300 text-slate-700",
  destructive: "bg-red-100 text-red-700",
};

export function Badge({ className = "", variant = "default", children, ...props }) {
  const variantClasses = variants[variant] || variants.default;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold",
        variantClasses,
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export default Badge;
