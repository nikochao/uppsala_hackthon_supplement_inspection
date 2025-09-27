import React from "react";

const baseClasses = "flex w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 disabled:cursor-not-allowed disabled:opacity-60";

export const Textarea = React.forwardRef(function Textarea({ className = "", rows = 3, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      className={`${baseClasses} ${className}`}
      {...props}
    />
  );
});

export default Textarea;
