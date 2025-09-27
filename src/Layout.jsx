import React from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { ShieldCheck, Home, Plus, ClipboardList, Settings } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";

const navigationItems = [
  {
    title: "Dashboard",
    url: createPageUrl("Dashboard"),
    icon: Home,
  },
  {
    title: "New Inspection",
    url: createPageUrl("NewInspection"),
    icon: Plus,
  },
  {
    title: "All Inspections",
    url: createPageUrl("Inspections"),
    icon: ClipboardList,
  },
];

export default function Layout({ children, currentPageName }) {
  const location = useLocation();

  return (
    <SidebarProvider>
      <style>{`
        :root {
          --primary-blue: #1e40af;
          --secondary-blue: #3b82f6;
          --accent-blue: #dbeafe;
          --success-green: #059669;
          --warning-amber: #d97706;
          --danger-red: #dc2626;
          --neutral-gray: #6b7280;
          --light-gray: #f8fafc;
        }
      `}</style>
      <div className="min-h-screen flex w-full bg-slate-50">
        <Sidebar className="border-r border-slate-200">
          <SidebarHeader className="border-b border-slate-200 p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center shadow-lg">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 text-lg">FoodGuard</h2>
                <p className="text-xs text-slate-500 font-medium">Supplement Compliance Inspector</p>
              </div>
            </div>
          </SidebarHeader>
          
          <SidebarContent className="p-3">
            <SidebarGroup>
              <SidebarGroupLabel className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 py-3">
                Navigation
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className="space-y-1">
                  {navigationItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton 
                        asChild 
                        className={`hover:bg-blue-50 hover:text-blue-700 transition-all duration-200 rounded-lg ${
                          location.pathname === item.url ? 'bg-blue-50 text-blue-700 border border-blue-200' : ''
                        }`}
                      >
                        <Link to={item.url} className="flex items-center gap-3 px-4 py-3">
                          <item.icon className="w-5 h-5" />
                          <span className="font-medium">{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            <SidebarGroup>
              <SidebarGroupLabel className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 py-3">
                Regulatory Resources
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <div className="px-3 space-y-3 text-sm">
                  <a 
                    href="https://www.lakemedelsverket.se/sv/behandling-och-forskrivning/kopa-anvanda-och-hantera/vad-ar-ett-lakemedel/amnesguiden#hmainbody1" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="block text-slate-600 hover:text-blue-600 transition-colors duration-200 py-2 px-3 rounded-lg hover:bg-slate-100"
                  >
                    📋 Ämnesguiden
                  </a>
                  <a 
                    href="https://ec.europa.eu/food/food-feed-portal/screen/novel-food-catalogue/search" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="block text-slate-600 hover:text-blue-600 transition-colors duration-200 py-2 px-3 rounded-lg hover:bg-slate-100"
                  >
                    🇪🇺 Novel Food Catalogue
                  </a>
                  <a 
                    href="https://ec.europa.eu/food/food-feed-portal/screen/health-claims/eu-register" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="block text-slate-600 hover:text-blue-600 transition-colors duration-200 py-2 px-3 rounded-lg hover:bg-slate-100"
                  >
                    ✅ Health Claims Register
                  </a>
                </div>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>

          <SidebarFooter className="border-t border-slate-200 p-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-slate-300 rounded-full flex items-center justify-center">
                <span className="text-slate-600 font-medium text-sm">U</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-slate-900 text-sm truncate">Inspector</p>
                <p className="text-xs text-slate-500 truncate">EU Compliance Expert</p>
              </div>
            </div>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col">
          <header className="bg-white border-b border-slate-200 px-6 py-4 md:hidden">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="hover:bg-slate-100 p-2 rounded-lg transition-colors duration-200" />
              <h1 className="text-xl font-semibold text-slate-900">FoodGuard</h1>
            </div>
          </header>

          <div className="flex-1 overflow-auto bg-gradient-to-br from-slate-50 to-blue-50/30">
            {children}
          </div>
        </main>
      </div>
    </SidebarProvider>
  );
}