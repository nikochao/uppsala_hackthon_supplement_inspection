const ROUTE_MAP = {
  Dashboard: "/",
  NewInspection: "/new-inspection",
  Inspections: "/inspections",
  InspectionWorkflow: "/inspection-workflow",
  InspectionDetails: "/inspection-details",
  SupplementDetails: "/supplement-details",
};

export function createPageUrl(pageName, params = {}) {
  const base = ROUTE_MAP[pageName] || "/";
  const entries = Object.entries(params).filter(([, value]) => value !== undefined && value !== null);
  if (entries.length === 0) {
    return base;
  }
  const search = new URLSearchParams(Object.fromEntries(entries)).toString();
  return `${base}?${search}`;
}

export const cn = (...classes) => classes.filter(Boolean).join(" ");
