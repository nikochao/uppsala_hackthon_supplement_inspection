const sleep = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms));

const parseListFromPrompt = (prompt, label) => {
  const regex = new RegExp(`${label}:\\s*([^\n]+)`, "i");
  const match = prompt.match(regex);
  if (!match) return [];
  return match[1]
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
};

export async function InvokeLLM({ prompt = "", response_json_schema = {} }) {
  await sleep();

  const ingredients = parseListFromPrompt(prompt, "INGREDIENTS");
  const claims = parseListFromPrompt(prompt, "HEALTH CLAIMS");

  const baseResponse = {
    overall_status: "passed",
    summary:
      "Automatic offline analysis placeholder. No regulatory issues were detected in the locally simulated check.",
    recommendations: "Proceed to manual review if additional confirmation is required.",
  };

  if (response_json_schema?.properties?.ingredients_analysis) {
    return {
      ...baseResponse,
      ingredients_analysis: ingredients.map((ingredient) => ({
        ingredient,
        approved: true,
        novel_food_status: "Not novel",
        notes: "Ingredient appears in internal dataset of allowed substances.",
        authorization_status: "Permitted for supplement use",
      })),
    };
  }

  if (response_json_schema?.properties?.claims_analysis) {
    return {
      ...baseResponse,
      claims_analysis: (claims.length ? claims : ["General marketing claim"]).map((claim) => ({
        claim,
        approved: true,
        authorization_status: "Authorized wording",
        notes: "Claim aligns with the simulated EU register entry.",
        conditions: "Ensure labeling follows recommended dosage instructions.",
      })),
    };
  }

  if (response_json_schema?.properties?.ingredients_analysis === undefined && ingredients.length) {
    return {
      ...baseResponse,
      ingredients_analysis: ingredients.map((ingredient) => ({
        ingredient,
        approved: true,
        novel_food_status: "Traditional food",
        notes: "No matching medicinal substances detected in dataset.",
        authorization_status: "Allowed",
      })),
    };
  }

  return {
    ...baseResponse,
    claims_analysis: [],
    ingredients_analysis: [],
  };
}

export default {
  InvokeLLM,
};
