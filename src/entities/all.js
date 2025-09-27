const STORAGE_PREFIX = "foodguard";

const randomId = () => {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

const canUseStorage = () => typeof window !== "undefined" && !!window.localStorage;

const readStorage = (key, fallback) => {
  if (!canUseStorage()) {
    return JSON.parse(JSON.stringify(fallback));
  }
  try {
    const value = window.localStorage.getItem(`${STORAGE_PREFIX}:${key}`);
    if (!value) {
      return JSON.parse(JSON.stringify(fallback));
    }
    return JSON.parse(value);
  } catch (error) {
    console.warn("Failed to read storage", error);
    return JSON.parse(JSON.stringify(fallback));
  }
};

const writeStorage = (key, value) => {
  if (!canUseStorage()) {
    return;
  }
  try {
    window.localStorage.setItem(`${STORAGE_PREFIX}:${key}`, JSON.stringify(value));
  } catch (error) {
    console.warn("Failed to write storage", error);
  }
};

const DEFAULT_SUPPLEMENTS = [
  {
    id: "supp-001",
    name: "Nordic Omega+",
    brand: "HealthNord",
    ingredients: ["Fish Oil", "Vitamin D3", "Omega-3"],
    website_url: "https://example.com/nordic-omega",
    product_labeling: "Recommended dosage: 2 softgels daily with meals.",
    health_claims: ["Supports heart function", "Maintains normal brain function"],
    status: "in_progress",
    created_date: "2024-09-01T09:00:00.000Z",
  },
  {
    id: "supp-002",
    name: "Vitamin Vitality Complex",
    brand: "NutriLife",
    ingredients: ["Vitamin C", "Vitamin B6", "Zinc"],
    website_url: "https://example.com/vitality-complex",
    product_labeling: "Take one tablet per day with water.",
    health_claims: ["Helps reduce tiredness", "Supports immune system"],
    status: "approved",
    created_date: "2024-08-21T12:30:00.000Z",
  },
];

const DEFAULT_INSPECTIONS = [
  {
    id: "insp-001",
    supplement_id: "supp-001",
    supplement_name: "Nordic Omega+",
    title: "Inspection - Nordic Omega+",
    status: "in_progress",
    current_step: 2,
    created_date: "2024-09-05T10:15:00.000Z",
    amnesguiden_result: {
      status: "passed",
      notes: "All ingredients allowed within Swedish Ämnesguiden limits.",
      checked_ingredients: [
        { ingredient: "Fish Oil", approved: true, notes: "Common supplement ingredient." },
        { ingredient: "Vitamin D3", approved: true, notes: "Permitted up to recommended dosage." },
        { ingredient: "Omega-3", approved: true, notes: "Allowed as a traditional nutrient." },
      ],
    },
    novel_food_result: null,
    health_claims_result: null,
    final_decision: "",
  },
  {
    id: "insp-002",
    supplement_id: "supp-002",
    supplement_name: "Vitamin Vitality Complex",
    title: "Inspection - Vitamin Vitality Complex",
    status: "approved",
    current_step: 5,
    created_date: "2024-08-25T14:45:00.000Z",
    amnesguiden_result: {
      status: "passed",
      notes: "Standard vitamins approved in Ämnesguiden.",
      checked_ingredients: [
        { ingredient: "Vitamin C", approved: true, notes: "No restrictions found." },
        { ingredient: "Vitamin B6", approved: true, notes: "Permitted dosage for adults." },
        { ingredient: "Zinc", approved: true, notes: "Allowed up to 25mg daily." },
      ],
    },
    novel_food_result: {
      status: "passed",
      notes: "All ingredients are traditional and authorized for supplement use.",
      checked_ingredients: [
        { ingredient: "Vitamin C", approved: true, notes: "Traditional food ingredient." },
        { ingredient: "Vitamin B6", approved: true, notes: "Authorized vitamin." },
        { ingredient: "Zinc", approved: true, notes: "Existing authorization covers mineral use." },
      ],
    },
    health_claims_result: {
      status: "passed",
      notes: "Claims correspond with EU register entries.",
      checked_claims: [
        { claim: "Helps reduce tiredness", approved: true, notes: "Authorized wording." },
        { claim: "Supports immune system", approved: true, notes: "Authorized wording." },
      ],
    },
    final_decision: "All checks completed successfully.",
  },
];

let supplements = readStorage("supplements", DEFAULT_SUPPLEMENTS);
let inspections = readStorage("inspections", DEFAULT_INSPECTIONS);

const clone = (value) => JSON.parse(JSON.stringify(value));

const sortByDate = (items, order = "-created_date") => {
  const [direction, field] = order.startsWith("-")
    ? ["desc", order.slice(1)]
    : ["asc", order];

  return [...items].sort((a, b) => {
    const valueA = new Date(a[field] || 0).getTime();
    const valueB = new Date(b[field] || 0).getTime();
    return direction === "desc" ? valueB - valueA : valueA - valueB;
  });
};

export const Supplement = {
  async list(order = "-created_date", limit) {
    const sorted = sortByDate(supplements, order);
    const sliced = typeof limit === "number" ? sorted.slice(0, limit) : sorted;
    return clone(sliced);
  },

  async get(id) {
    const supplement = supplements.find((item) => item.id === id);
    if (!supplement) {
      throw new Error(`Supplement with id ${id} not found`);
    }
    return clone(supplement);
  },

  async create(data) {
    const supplement = {
      id: randomId(),
      status: "in_progress",
      created_date: new Date().toISOString(),
      ...data,
    };
    supplements = [supplement, ...supplements];
    writeStorage("supplements", supplements);
    return clone(supplement);
  },

  async update(id, updates) {
    let updatedItem = null;
    supplements = supplements.map((item) => {
      if (item.id === id) {
        updatedItem = { ...item, ...updates };
        return updatedItem;
      }
      return item;
    });

    if (!updatedItem) {
      throw new Error(`Supplement with id ${id} not found`);
    }

    writeStorage("supplements", supplements);
    return clone(updatedItem);
  },
};

export const Inspection = {
  async list(order = "-created_date", limit) {
    const sorted = sortByDate(inspections, order);
    const sliced = typeof limit === "number" ? sorted.slice(0, limit) : sorted;
    return clone(sliced);
  },

  async get(id) {
    const inspection = inspections.find((item) => item.id === id);
    if (!inspection) {
      throw new Error(`Inspection with id ${id} not found`);
    }
    return clone(inspection);
  },

  async create(data) {
    const inspection = {
      id: randomId(),
      title: data.title || `Inspection - ${data.supplement_name || "Untitled"}`,
      status: data.status || "in_progress",
      current_step: data.current_step || 1,
      created_date: new Date().toISOString(),
      amnesguiden_result: null,
      novel_food_result: null,
      health_claims_result: null,
      final_decision: "",
      ...data,
    };
    inspections = [inspection, ...inspections];
    writeStorage("inspections", inspections);
    return clone(inspection);
  },

  async update(id, updates) {
    let updatedItem = null;
    inspections = inspections.map((item) => {
      if (item.id === id) {
        updatedItem = {
          ...item,
          ...updates,
        };
        return updatedItem;
      }
      return item;
    });

    if (!updatedItem) {
      throw new Error(`Inspection with id ${id} not found`);
    }

    writeStorage("inspections", inspections);
    return clone(updatedItem);
  },
};
