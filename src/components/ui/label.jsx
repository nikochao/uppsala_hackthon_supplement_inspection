import React from "react";

const cn = (...classes) => classes.filter(Boolean).join(" ");

export const Label = React.forwardRef(function Label({ className = "", children, ...props }, ref) {
  return (
    <label
      ref={ref}
      className={cn("text-sm font-medium text-slate-700", className)}
      {...props}
    >
      {children}
    </label>
  );
});

export default Label;
