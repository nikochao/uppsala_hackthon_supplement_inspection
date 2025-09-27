import React from "react";

const baseClasses = "flex h-10 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-60";

export const Input = React.forwardRef(function Input({ className = "", type = "text", ...props }, ref) {
  return (
    <input
      ref={ref}
      type={type}
      className={`${baseClasses} ${className}`}
      {...props}
    />
  );
});

export default Input;
