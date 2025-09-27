import React, { createContext, useContext, useState } from "react";

const SidebarContext = createContext({ isOpen: true, toggle: () => {} });

const cn = (...classes) => classes.filter(Boolean).join(" ");

export function SidebarProvider({ children }) {
  const [isOpen, setIsOpen] = useState(true);
  const toggle = () => setIsOpen((prev) => !prev);

  return (
    <SidebarContext.Provider value={{ isOpen, toggle }}>
      {children}
    </SidebarContext.Provider>
  );
}

export const useSidebar = () => useContext(SidebarContext);

export function Sidebar({ className = "", children, ...props }) {
  const { isOpen } = useSidebar();
  return (
    <aside
      className={cn(
        "border-r bg-white md:flex md:flex-col md:w-72",
        isOpen ? "flex" : "hidden md:flex",
        className
      )}
      {...props}
    >
      {children}
    </aside>
  );
}

export function SidebarHeader({ className = "", children, ...props }) {
  return (
    <div className={cn("p-4", className)} {...props}>
      {children}
    </div>
  );
}

export function SidebarFooter({ className = "", children, ...props }) {
  return (
    <div className={cn("p-4 mt-auto", className)} {...props}>
      {children}
    </div>
  );
}

export function SidebarContent({ className = "", children, ...props }) {
  return (
    <div className={cn("flex-1 overflow-y-auto", className)} {...props}>
      {children}
    </div>
  );
}

export function SidebarGroup({ className = "", children, ...props }) {
  return (
    <div className={cn("mb-6", className)} {...props}>
      {children}
    </div>
  );
}

export function SidebarGroupLabel({ className = "", children, ...props }) {
  return (
    <div className={cn("px-4 text-xs font-semibold uppercase text-slate-500", className)} {...props}>
      {children}
    </div>
  );
}

export function SidebarGroupContent({ className = "", children, ...props }) {
  return (
    <div className={cn("mt-2", className)} {...props}>
      {children}
    </div>
  );
}

export function SidebarMenu({ className = "", children, ...props }) {
  return (
    <nav className={cn("space-y-1 px-2", className)} {...props}>
      {children}
    </nav>
  );
}

export function SidebarMenuItem({ className = "", children, ...props }) {
  return (
    <div className={cn("", className)} {...props}>
      {children}
    </div>
  );
}

export function SidebarMenuButton({ className = "", asChild = false, children, ...props }) {
  if (asChild && React.isValidElement(children)) {
    const childClassName = children.props.className || "";
    return React.cloneElement(children, {
      className: cn("block rounded-md", childClassName, className),
      ...props,
    });
  }

  return (
    <button className={cn("w-full rounded-md px-4 py-2 text-left", className)} {...props}>
      {children}
    </button>
  );
}

export const SidebarTrigger = React.forwardRef(function SidebarTrigger(
  { className = "", children = "Menu", ...props },
  ref
) {
  const { toggle } = useSidebar();
  return (
    <button
      ref={ref}
      className={cn("inline-flex items-center rounded-md border border-slate-300 px-3 py-2", className)}
      onClick={(event) => {
        toggle();
        if (props.onClick) {
          props.onClick(event);
        }
      }}
      {...props}
    >
      {children}
    </button>
  );
});

export default Sidebar;
