import React, { useState } from "react";
import { Supplement, Inspection } from "@/entities/all";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Plus, X, ArrowRight, FileText } from "lucide-react";
import { motion } from "framer-motion";

export default function NewInspection() {
  const navigate = useNavigate();
  const [supplementData, setSupplementData] = useState({
    name: "",
    brand: "",
    ingredients: [],
    website_url: "",
    product_labeling: "",
    health_claims: []
  });
  const [currentIngredient, setCurrentIngredient] = useState("");
  const [currentHealthClaim, setCurrentHealthClaim] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const addIngredient = () => {
    if (currentIngredient.trim() && !supplementData.ingredients.includes(currentIngredient.trim())) {
      setSupplementData(prev => ({
        ...prev,
        ingredients: [...prev.ingredients, currentIngredient.trim()]
      }));
      setCurrentIngredient("");
    }
  };

  const removeIngredient = (ingredient) => {
    setSupplementData(prev => ({
      ...prev,
      ingredients: prev.ingredients.filter(i => i !== ingredient)
    }));
  };

  const addHealthClaim = () => {
    if (currentHealthClaim.trim() && !supplementData.health_claims.includes(currentHealthClaim.trim())) {
      setSupplementData(prev => ({
        ...prev,
        health_claims: [...prev.health_claims, currentHealthClaim.trim()]
      }));
      setCurrentHealthClaim("");
    }
  };

  const removeHealthClaim = (claim) => {
    setSupplementData(prev => ({
      ...prev,
      health_claims: prev.health_claims.filter(c => c !== claim)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!supplementData.name || supplementData.ingredients.length === 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      // Create supplement
      const supplement = await Supplement.create(supplementData);
      
      // Create inspection
      const inspection = await Inspection.create({
        supplement_id: supplement.id,
        supplement_name: supplement.name,
        status: "in_progress",
        current_step: 1
      });

      // Navigate to inspection workflow
      navigate(createPageUrl("InspectionWorkflow") + `?id=${inspection.id}`);
    } catch (error) {
      console.error("Error creating inspection:", error);
    }
    setIsSubmitting(false);
  };

  const handleInputChange = (field, value) => {
    setSupplementData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="p-6 md:p-8">
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
            New Supplement Inspection
          </h1>
          <p className="text-slate-600 text-lg">
            Register a new food supplement for regulatory compliance review
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="border-0 shadow-xl">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-100">
              <CardTitle className="flex items-center gap-3 text-xl">
                <div className="p-2 bg-blue-600 rounded-lg">
                  <FileText className="w-5 h-5 text-white" />
                </div>
                Supplement Information
              </CardTitle>
            </CardHeader>
            <CardContent className="p-8">
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Basic Information */}
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <Label htmlFor="name" className="text-sm font-semibold text-slate-700">
                      Product Name *
                    </Label>
                    <Input
                      id="name"
                      value={supplementData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="e.g., Ultimate Multivitamin Complex"
                      className="h-12 border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div className="space-y-3">
                    <Label htmlFor="brand" className="text-sm font-semibold text-slate-700">
                      Brand/Manufacturer
                    </Label>
                    <Input
                      id="brand"
                      value={supplementData.brand}
                      onChange={(e) => handleInputChange('brand', e.target.value)}
                      placeholder="e.g., HealthCorp Ltd."
                      className="h-12 border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="website_url" className="text-sm font-semibold text-slate-700">
                    Product Website URL
                  </Label>
                  <Input
                    id="website_url"
                    type="url"
                    value={supplementData.website_url}
                    onChange={(e) => handleInputChange('website_url', e.target.value)}
                    placeholder="https://example.com/product"
                    className="h-12 border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>

                {/* Ingredients Section */}
                <div className="space-y-4">
                  <Label className="text-sm font-semibold text-slate-700">
                    Ingredients List *
                  </Label>
                  <div className="flex gap-3">
                    <Input
                      value={currentIngredient}
                      onChange={(e) => setCurrentIngredient(e.target.value)}
                      placeholder="Enter ingredient name"
                      className="h-11 border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addIngredient())}
                    />
                    <Button
                      type="button"
                      onClick={addIngredient}
                      variant="outline"
                      className="px-4 h-11 border-blue-200 text-blue-600 hover:bg-blue-50"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  {supplementData.ingredients.length > 0 && (
                    <div className="flex flex-wrap gap-2 p-4 bg-slate-50 rounded-xl">
                      {supplementData.ingredients.map((ingredient, index) => (
                        <Badge
                          key={index}
                          variant="secondary"
                          className="bg-blue-100 text-blue-800 hover:bg-blue-200 px-3 py-1 flex items-center gap-2"
                        >
                          {ingredient}
                          <button
                            type="button"
                            onClick={() => removeIngredient(ingredient)}
                            className="hover:bg-blue-300 rounded-full p-0.5"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                {/* Product Labeling */}
                <div className="space-y-3">
                  <Label htmlFor="labeling" className="text-sm font-semibold text-slate-700">
                    Product Labeling & Claims
                  </Label>
                  <Textarea
                    id="labeling"
                    value={supplementData.product_labeling}
                    onChange={(e) => handleInputChange('product_labeling', e.target.value)}
                    placeholder="Paste the complete product labeling text, including any health claims made on packaging..."
                    rows={4}
                    className="border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>

                {/* Health Claims Section */}
                <div className="space-y-4">
                  <Label className="text-sm font-semibold text-slate-700">
                    Specific Health Claims
                  </Label>
                  <div className="flex gap-3">
                    <Input
                      value={currentHealthClaim}
                      onChange={(e) => setCurrentHealthClaim(e.target.value)}
                      placeholder="e.g., Supports immune system function"
                      className="h-11 border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addHealthClaim())}
                    />
                    <Button
                      type="button"
                      onClick={addHealthClaim}
                      variant="outline"
                      className="px-4 h-11 border-green-200 text-green-600 hover:bg-green-50"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  {supplementData.health_claims.length > 0 && (
                    <div className="flex flex-wrap gap-2 p-4 bg-slate-50 rounded-xl">
                      {supplementData.health_claims.map((claim, index) => (
                        <Badge
                          key={index}
                          variant="secondary"
                          className="bg-green-100 text-green-800 hover:bg-green-200 px-3 py-1 flex items-center gap-2"
                        >
                          {claim}
                          <button
                            type="button"
                            onClick={() => removeHealthClaim(claim)}
                            className="hover:bg-green-300 rounded-full p-0.5"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                {/* Submit Button */}
                <div className="flex justify-end pt-6">
                  <Button
                    type="submit"
                    disabled={isSubmitting || !supplementData.name || supplementData.ingredients.length === 0}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    {isSubmitting ? (
                      "Creating Inspection..."
                    ) : (
                      <>
                        Start Inspection Process
                        <ArrowRight className="w-5 h-5 ml-2" />
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
