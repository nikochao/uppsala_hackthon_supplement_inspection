// Supplement 資料結構
export const Supplement = {
  name: "",
  brand: "",
  ingredients: [],
  website_url: "",
  product_labeling: "",
  health_claims: []
};

// Inspection 資料結構
export const Inspection = {
  supplement_id: "",
  supplement_name: "",
  status: "in_progress",
  current_step: 1,
  amnesguiden_result: {},
  novel_food_result: {},
  health_claims_result: {},
  final_decision: ""
};
