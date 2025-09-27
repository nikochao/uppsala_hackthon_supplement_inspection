import React from "react";

const baseClasses = "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-60 disabled:pointer-events-none";

const variants = {
  default: "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500",
  outline: "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 focus:ring-slate-400",
  secondary: "bg-slate-100 text-slate-900 hover:bg-slate-200 focus:ring-slate-400",
  destructive: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500",
  ghost: "bg-transparent text-slate-700 hover:bg-slate-100 focus:ring-slate-400",
  link: "bg-transparent text-blue-600 underline-offset-4 hover:underline focus:ring-transparent",
};

export const Button = React.forwardRef(function Button({
  className = "",
  variant = "default",
  type = "button",
  ...props
}, ref) {
  const variantClasses = variants[variant] || variants.default;
  return (
    <button
      ref={ref}
      type={type}
      className={`${baseClasses} ${variantClasses} ${className}`}
      {...props}
    />
  );
});

export default Button;
