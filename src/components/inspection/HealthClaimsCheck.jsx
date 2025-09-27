import React, { useState } from "react";
import { InvokeLLM } from "@/integrations/Core";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, XCircle, ExternalLink, AlertCircle, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function HealthClaimsCheck({ supplement, inspection, onComplete, onNext }) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(inspection.health_claims_result || null);
  const [manualNotes, setManualNotes] = useState(
    inspection.health_claims_result?.notes || ""
  );

  const performAutomaticAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const prompt = `You are a food supplement regulatory expert analyzing health claims against the EU Register of Health Claims.
SUPPLEMENT: ${supplement.name}
BRAND: ${supplement.brand}
HEALTH CLAIMS: ${supplement.health_claims?.join(", ") || "None specified"}
PRODUCT LABELING: ${supplement.product_labeling || "None provided"}

Please analyze the health claims against the EU Register of Health Claims. Consider:
1. Are the health claims authorized and approved?
2. Do they comply with the specific wording requirements?
3. Are the conditions of use met?
4. Are there any unauthorized or prohibited claims?
5. Overall compliance status

Key requirements:
- Only authorized health claims can be used
- Claims must use exact approved wording
- Conditions of use must be met (dosage, target population, etc.)
- No disease claims or unauthorized medicinal claims

Provide a structured analysis for each claim and an overall assessment.`;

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
            claims_analysis: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  claim: { type: "string" },
                  approved: { type: "boolean" },
                  authorization_status: { type: "string" },
                  notes: { type: "string" },
                  conditions: { type: "string" }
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
        notes: `${result.summary}\n\nRecommendations: ${result.recommendations}`,
        checked_claims: result.claims_analysis.map(item => ({
          claim: item.claim,
          approved: item.approved,
          notes: `${item.authorization_status}. ${item.notes} ${item.conditions ? `Conditions: ${item.conditions}` : ''}`
        }))
      };

      setAnalysis(analysisResult);
      setManualNotes(analysisResult.notes);
    } catch (error) {
      console.error("Error performing analysis:", error);
      setAnalysis({
        status: "pending",
        notes: "Automatic analysis failed. Please perform manual review.",
        checked_claims: (supplement.health_claims || []).map(claim => ({
          claim: claim,
          approved: false,
          notes: "Requires manual verification against EU Health Claims Register"
        }))
      });
    }
    setIsAnalyzing(false);
  };

  const handleManualDecision = (status) => {
    const result = {
      status,
      notes: manualNotes,
      checked_claims: (supplement.health_claims || []).map(claim => ({
        claim,
        approved: status === "passed",
        notes: status === "passed" ? "Manually approved - compliant with EU regulations" : "Manually rejected - non-compliant health claims"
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
      health_claims_result: finalAnalysis
    });

    if (finalAnalysis.status === "failed") {
      // If failed, mark as non-approved and complete inspection
      await onComplete({
        status: "non_approved",
        current_step: 5,
        final_decision: "Non-approved due to Health Claims compliance issues"
      });
    } else {
      onNext();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <Card className="border-l-4 border-l-green-600 shadow-lg">
        <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-600 rounded-lg">
                <span className="text-white font-bold">3</span>
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">Health Claims Verification</h2>
                <p className="text-sm text-slate-600">EU Health Claims Register validation</p>
              </div>
            </div>
            <a
              href="https://ec.europa.eu/food/food-feed-portal/screen/health-claims/eu-register"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-green-600 hover:text-green-700 text-sm"
            >
              <ExternalLink className="w-4 h-4" />
              Open Health Claims Register
            </a>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h4 className="font-medium text-green-900 mb-2">What to Verify:</h4>
              <ul className="text-green-800 text-sm space-y-1">
                <li>• Are all health claims authorized by EU regulations?</li>
                <li>• Do claims use the exact approved wording?</li>
                <li>• Are conditions of use (dosage, target population) met?</li>
                <li>• Are there any unauthorized or prohibited claims?</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-slate-900 mb-2">Health Claims to Check:</h3>
              {supplement.health_claims && supplement.health_claims.length > 0 ? (
                <div className="flex flex-wrap gap-2 mb-4">
                  {supplement.health_claims.map((claim, index) => (
                    <Badge key={index} variant="outline" className="bg-green-50 text-green-800 border-green-200">
                      {claim}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-slate-500 italic mb-4">No specific health claims provided</p>
              )}
              
              {supplement.product_labeling && (
                <div>
                  <h4 className="font-medium text-slate-900 mb-2">Product Labeling:</h4>
                  <div className="bg-slate-50 p-3 rounded-lg text-sm text-slate-700">
                    {supplement.product_labeling}
                  </div>
                </div>
              )}
            </div>

            {!analysis && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h4 className="font-medium text-green-900 mb-2">Analysis Options</h4>
                <p className="text-green-700 text-sm mb-4">
                  You can either run an automatic AI-assisted analysis or perform manual verification against the EU Health Claims Register.
                </p>
                <div className="flex gap-3">
                  <Button
                    onClick={performAutomaticAnalysis}
                    disabled={isAnalyzing}
                    className="bg-green-600 hover:bg-green-700"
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
                    onClick={() => setAnalysis({ status: "pending", notes: "", checked_claims: [] })}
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
                Health Claims Analysis Results
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {analysis.checked_claims && analysis.checked_claims.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-3">Claims Analysis:</h4>
                  <div className="space-y-2">
                    {analysis.checked_claims.map((item, index) => (
                      <div
                        key={index}
                        className={`p-3 rounded-lg border ${
                          item.approved 
                            ? "bg-green-50 border-green-200" 
                            : "bg-red-50 border-red-200"
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="font-medium">{item.claim}</p>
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
                  placeholder="Add your analysis notes, findings, or comments about health claims compliance..."
                  rows={4}
                  className="w-full"
                />
              </div>

              {analysis.status === "pending" && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <h4 className="font-medium text-amber-900 mb-3">Manual Decision Required</h4>
                  <p className="text-amber-800 text-sm mb-4">
                    Based on your review of the EU Health Claims Register, what is your assessment?
                  </p>
                  <div className="flex gap-3">
                    <Button
                      onClick={() => handleManualDecision("passed")}
                      variant="outline"
                      className="border-green-600 text-green-600 hover:bg-green-50"
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      All Claims OK
                    </Button>
                    <Button
                      onClick={() => handleManualDecision("failed")}
                      variant="outline"
                      className="border-red-600 text-red-600 hover:bg-red-50"
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Claims Issues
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
                className="bg-green-600 hover:bg-green-700 px-8 py-3"
              >
                {analysis.status === "failed" ? "Complete Inspection (Non-Approved)" : "Continue to Final Decision"}
              </Button>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
