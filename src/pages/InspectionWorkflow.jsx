import React, { useState, useEffect, useCallback } from "react";
import { Inspection, Supplement } from "@/entities/all";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { CheckCircle2, XCircle, ArrowRight, ArrowLeft, AlertCircle, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";

import StepProgress from "../components/inspection/StepProgress";
import AmnesguideCheck from "../components/inspection/AmnesguideCheck";
import NovelFoodCheck from "../components/inspection/NovelFoodCheck";
import HealthClaimsCheck from "../components/inspection/HealthClaimsCheck";
import FinalDecision from "../components/inspection/FinalDecision";

export default function InspectionWorkflow() {
  const navigate = useNavigate();
  const [inspection, setInspection] = useState(null);
  const [supplement, setSupplement] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentStep, setCurrentStep] = useState(1);

  const loadInspection = useCallback(async (inspectionId) => {
    setIsLoading(true);
    try {
      const inspectionData = await Inspection.get(inspectionId);
      const supplementData = await Supplement.get(inspectionData.supplement_id);
      
      setInspection(inspectionData);
      setSupplement(supplementData);
      setCurrentStep(inspectionData.current_step || 1);
    } catch (error) {
      console.error("Error loading inspection data:", error);
      setInspection(null); // Explicitly clear inspection on error
      setSupplement(null); // Explicitly clear supplement on error
    }
    setIsLoading(false);
  }, []); // navigate is no longer a dependency here

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const inspectionId = urlParams.get('id');
    
    if (inspectionId) {
      loadInspection(inspectionId);
    } else {
      navigate(createPageUrl("Dashboard"));
    }
  }, [loadInspection, navigate]); // loadInspection and navigate are dependencies

  const updateInspection = async (updates) => {
    try {
      const updatedInspection = await Inspection.update(inspection.id, updates);
      setInspection(updatedInspection);
      return updatedInspection;
    } catch (error) {
      console.error("Error updating inspection:", error);
      throw error;
    }
  };

  const goToNextStep = async () => {
    const nextStep = currentStep + 1;
    setCurrentStep(nextStep);
    await updateInspection({ current_step: nextStep });
  };

  const goToPreviousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleStepComplete = async (stepData) => {
    await updateInspection(stepData);
    
    if (currentStep < 5) {
      await goToNextStep();
    }
  };

  const renderCurrentStep = () => {
    if (!inspection || !supplement) return null;

    switch (currentStep) {
      case 1:
        return (
          <AmnesguideCheck
            supplement={supplement}
            inspection={inspection}
            onComplete={handleStepComplete}
            onNext={goToNextStep}
          />
        );
      case 2:
        return (
          <NovelFoodCheck
            supplement={supplement}
            inspection={inspection}
            onComplete={handleStepComplete}
            onNext={goToNextStep}
          />
        );
      case 3:
        return (
          <HealthClaimsCheck
            supplement={supplement}
            inspection={inspection}
            onComplete={handleStepComplete}
            onNext={goToNextStep}
          />
        );
      case 4:
        return (
          <FinalDecision
            supplement={supplement}
            inspection={inspection}
            onComplete={handleStepComplete}
          />
        );
      default:
        return null;
    }
  };

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading inspection...</p>
        </div>
      </div>
    );
  }

  if (!inspection || !supplement) {
    return (
      <div className="p-8 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-slate-900 mb-2">Inspection Not Found</h2>
        <p className="text-slate-600 mb-4">The requested inspection could not be loaded or does not exist.</p>
        <Button onClick={() => navigate(createPageUrl("Dashboard"))}>
          Return to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-4 mb-4">
            <Button
              variant="outline"
              onClick={() => navigate(createPageUrl("Dashboard"))}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Dashboard
            </Button>
            <div className="h-6 border-l border-slate-300" />
            <div>
              <Badge variant="outline" className="mb-2">
                Inspection #{inspection.id.slice(0, 8)}
              </Badge>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
                {supplement.name}
              </h1>
              <p className="text-slate-600">{supplement.brand}</p>
            </div>
          </div>

          {supplement.website_url && (
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <ExternalLink className="w-4 h-4" />
              <a
                href={supplement.website_url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-blue-600 transition-colors duration-200"
              >
                Product Website
              </a>
            </div>
          )}
        </motion.div>

        {/* Progress Indicator */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <StepProgress currentStep={currentStep} inspection={inspection} />
        </motion.div>

        {/* Main Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          {renderCurrentStep()}
        </motion.div>

        {/* Navigation */}
        {currentStep > 1 && currentStep < 4 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex justify-between mt-8"
          >
            <Button
              variant="outline"
              onClick={goToPreviousStep}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Previous Step
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
