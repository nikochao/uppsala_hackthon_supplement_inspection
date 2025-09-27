import React, { useState } from "react";
import { InvokeLLM } from "@/integrations/Core";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, XCircle, ExternalLink, AlertCircle, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function NovelFoodCheck({ supplement, inspection, onComplete, onNext }) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(inspection.novel_food_result || null);
  const [manualNotes, setManualNotes] = useState(
    inspection.novel_food_result?.notes || ""
  );

  const performAutomaticAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const prompt = `You are a food supplement regulatory expert analyzing ingredients against the EU Novel Food Catalogue.

SUPPLEMENT: ${supplement.name}
BRAND: ${supplement.brand}
INGREDIENTS: ${supplement.ingredients.join(", ")}

Please analyze each ingredient against the EU Novel Food Catalogue. Consider:
1. Whether each ingredient is classified as a novel food
2. If novel food authorization is required
3. If the ingredient is already authorized for use in food supplements
4. Any specific conditions or restrictions
5. Overall compliance status

The EU Novel Food Catalogue classifies foods into:
- Not novel (traditional foods)
- Novel food requiring authorization
- Already authorized novel food
- Under evaluation

Provide a structured analysis for each ingredient and an overall assessment.`;

      const result = await InvokeLLM({
        prompt,
        add_context_from_internet: true,
        response_json_schema: {
          type: "object",
          properties: {
            overall_status: {
              type: "string",
              enum: ["passed", "failed", "pending"]
            },
            summary: {
              type: "string"
            },
            ingredients_analysis: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  ingredient: { type: "string" },
                  approved: { type: "boolean" },
                  novel_food_status: { type: "string" },
                  notes: { type: "string" },
                  authorization_status: { type: "string" }
                }
              }
            },
            recommendations: {
              type: "string"
            }
          }
        }
      });

      const analysisResult = {
        status: result.overall_status,
        notes: `${result.summary}\\n\\nRecommendations: ${result.recommendations}`,
        checked_ingredients: result.ingredients_analysis.map(item => ({
          ingredient: item.ingredient,
          approved: item.approved,
          notes: `Status: ${item.novel_food_status}. ${item.notes} Authorization: ${item.authorization_status}`
        }))
      };

      setAnalysis(analysisResult);
      setManualNotes(analysisResult.notes);
    } catch (error) {
      console.error("Error performing analysis:", error);
      setAnalysis({
        status: "pending",
        notes: "Automatic analysis failed. Please perform manual review.",
        checked_ingredients: supplement.ingredients.map(ing => ({
          ingredient: ing,
          approved: false,
          notes: "Requires manual verification against Novel Food Catalogue"
        }))
      });
    }
    setIsAnalyzing(false);
  };

  const handleManualDecision = (status) => {
    const result = {
      status,
      notes: manualNotes,
      checked_ingredients: supplement.ingredients.map(ingredient => ({
        ingredient,
        approved: status === "passed",
        notes: status === "passed" ? "Manually approved - not novel or authorized" : "Manually rejected - novel food issues"
      }))
    };
    setAnalysis(result);
  };

  const handleComplete = async () => {
    const finalAnalysis = {
      ...analysis,
      notes: manualNotes
    };

    await onComplete({
      novel_food_result: finalAnalysis
    });

    if (finalAnalysis.status === "failed") {
      // If failed, mark as non-approved and complete inspection
      await onComplete({
        status: "non_approved",
        current_step: 5,
        final_decision: "Non-approved due to Novel Food compliance issues"
      });
    } else {
      onNext();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <Card className="border-l-4 border-l-purple-600 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-purple-50 to-indigo-50">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-600 rounded-lg">
                <span className="text-white font-bold">2</span>
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">Novel Food Catalogue Check</h2>
                <p className="text-sm text-slate-600">EU Novel Food authorization validation</p>
              </div>
            </div>
            <a
              href="https://ec.europa.eu/food/food-feed-portal/screen/novel-food-catalogue/search"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-purple-600 hover:text-purple-700 text-sm"
            >
              <ExternalLink className="w-4 h-4" />
              Open Novel Food Catalogue
            </a>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <h4 className="font-medium text-purple-900 mb-2">What to Check:</h4>
              <ul className="text-purple-800 text-sm space-y-1">
                <li>• Is each ingredient classified as a novel food?</li>
                <li>• If novel, is it already authorized for food supplements?</li>
                <li>• Are there any specific conditions or restrictions?</li>
                <li>• Does the ingredient require additional authorization?</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-slate-900 mb-2">Ingredients to Check:</h3>
              <div className="flex flex-wrap gap-2">
                {supplement.ingredients.map((ingredient, index) => (
                  <Badge key={index} variant="outline" className="bg-slate-50">
                    {ingredient}
                  </Badge>
                ))}
              </div>
            </div>

            {!analysis && (
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <h4 className="font-medium text-purple-900 mb-2">Analysis Options</h4>
                <p className="text-purple-700 text-sm mb-4">
                  You can either run an automatic AI-assisted analysis or perform manual verification against the Novel Food Catalogue.
                </p>
                <div className="flex gap-3">
                  <Button
                    onClick={performAutomaticAnalysis}
                    disabled={isAnalyzing}
                    className="bg-purple-600 hover:bg-purple-700"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      "Run AI Analysis"
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setAnalysis({ status: "pending", notes: "", checked_ingredients: [] })}
                  >
                    Manual Review
                  </Button>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {analysis && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                {analysis.status === "passed" ? (
                  <CheckCircle2 className="w-6 h-6 text-green-600" />
                ) : analysis.status === "failed" ? (
                  <XCircle className="w-6 h-6 text-red-600" />
                ) : (
                  <AlertCircle className="w-6 h-6 text-amber-600" />
                )}
                Novel Food Analysis Results
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {analysis.checked_ingredients && analysis.checked_ingredients.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-3">Ingredient Analysis:</h4>
                  <div className="space-y-2">
                    {analysis.checked_ingredients.map((item, index) => (
                      <div
                        key={index}
                        className={`
                          p-3 rounded-lg border ${
                            item.approved 
                              ? "bg-green-50 border-green-200" 
                              : "bg-red-50 border-red-200"
                          }`}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-medium">{item.ingredient}</p>
                            <p className="text-sm text-slate-600 mt-1">{item.notes}</p>
                          </div>
                          {item.approved ? (
                            <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                          ) : (
                            <XCircle className="w-5 h-5 text-red-600 mt-0.5" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Additional Notes:
                </label>
                <Textarea
                  value={manualNotes}
                  onChange={(e) => setManualNotes(e.target.value)}
                  placeholder="Add your analysis notes, findings, or comments about Novel Food status..."
                  rows={4}
                  className="w-full"
                />
              </div>

              {analysis.status === "pending" && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <h4 className="font-medium text-amber-900 mb-3">Manual Decision Required</h4>
                  <p className="text-amber-800 text-sm mb-4">
                    Based on your review of the EU Novel Food Catalogue, what is your assessment?
                  </p>
                  <div className="flex gap-3">
                    <Button
                      onClick={() => handleManualDecision("passed")}
                      variant="outline"
                      className="border-green-600 text-green-600 hover:bg-green-50"
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      All Ingredients OK
                    </Button>
                    <Button
                      onClick={() => handleManualDecision("failed")}
                      variant="outline"
                      className="border-red-600 text-red-600 hover:bg-red-50"
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Novel Food Issues
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {analysis.status !== "pending" && (
            <div className="flex justify-end">
              <Button
                onClick={handleComplete}
                className="bg-purple-600 hover:bg-purple-700 px-8 py-3"
              >
                {analysis.status === "failed" ? "Complete Inspection (Non-Approved)" : "Continue to Health Claims Check"}
              </Button>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
