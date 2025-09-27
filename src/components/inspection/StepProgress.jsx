import React from "react";
import { CheckCircle2, Circle, AlertCircle } from "lucide-react";
import { motion } from "framer-motion";

const steps = [
	{ number: 1, title: "Ämnesguiden Check", description: "Ingredient compliance" },
	{ number: 2, title: "Novel Food Check", description: "EU Novel Food Catalogue" },
	{ number: 3, title: "Health Claims Check", description: "EU Health Claims Register" },
	{ number: 4, title: "Final Decision", description: "Compliance summary" }
];

export default function StepProgress({ currentStep, inspection }) {
	const getStepStatus = (stepNumber) => {
		if (stepNumber < currentStep) return "completed";
		if (stepNumber === currentStep) return "current";
		return "upcoming";
	};

	const getStepResult = (stepNumber) => {
		if (stepNumber === 1 && inspection.amnesguiden_result) {
			return inspection.amnesguiden_result.status;
		}
		if (stepNumber === 2 && inspection.novel_food_result) {
			return inspection.novel_food_result.status;
		}
		if (stepNumber === 3 && inspection.health_claims_result) {
			return inspection.health_claims_result.status;
		}
		return null;
	};

	return (
		<div className="bg-white rounded-xl shadow-lg p-6 border border-slate-200">
			<h3 className="text-lg font-semibold text-slate-900 mb-6">Inspection Progress</h3>

			<div className="flex items-center justify-between relative">
				{/* Progress Line */}
				<div className="absolute top-6 left-6 right-6 h-0.5 bg-slate-200">
					<motion.div
						className="h-full bg-blue-600 rounded-full"
						initial={{ width: 0 }}
						animate={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
						transition={{ duration: 0.5, ease: "easeInOut" }}
					/>
				</div>

				{steps.map((step, index) => {
					const status = getStepStatus(step.number);
					const result = getStepResult(step.number);

					return (
						<motion.div
							key={step.number}
							className="relative z-10 flex flex-col items-center"
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ delay: index * 0.1 }}
						>
							<div
								className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
									status === "completed" && result === "passed"
										? "bg-green-600 border-green-600 text-white"
										: status === "completed" && result === "failed"
										? "bg-red-600 border-red-600 text-white"
										: status === "completed" && result === "pending"
										? "bg-amber-600 border-amber-600 text-white"
										: status === "current"
										? "bg-blue-600 border-blue-600 text-white"
										: "bg-white border-slate-300 text-slate-400"
								}`}
							>
								{status === "completed" && result === "passed" ? (
									<CheckCircle2 className="w-6 h-6" />
								) : status === "completed" && result === "failed" ? (
									<AlertCircle className="w-6 h-6" />
								) : status === "completed" && result === "pending" ? (
									<Circle className="w-6 h-6" />
								) : (
									<span className="font-semibold">{step.number}</span>
								)}
							</div>

							<div className="mt-3 text-center max-w-32">
								<p
									className={`text-sm font-medium ${
										status === "current"
											? "text-blue-600"
											: status === "completed"
											? "text-slate-900"
											: "text-slate-500"
									}`}
								>
									{step.title}
								</p>
								<p className="text-xs text-slate-500 mt-1">{step.description}</p>
							</div>
						</motion.div>
					);
				})}
			</div>
		</div>
	);
}
