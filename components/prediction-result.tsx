"use client"

import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

interface PredictionResultProps {
  prediction: any
  selectedImage: string | null
  onReset: () => void
  dangerLevel: "safe" | "medium" | "dangerous"
}

const categoryInfo = {
  recyclable: {
    emoji: "♻️",
    color: "bg-gray-50 border-gray-200",
    textColor: "text-gray-900",
    badgeColor: "bg-blue-100 text-blue-800",
    progressColor: "bg-blue-600",
    tips: [
      "Rinse containers to remove food residue",
      "Remove plastic bags and other non-recyclable items",
      "Separate lids and caps if required",
      "Flatten boxes to save space",
      "Check local recycling guidelines for specific materials",
    ],
  },
  recycle: {
    emoji: "♻️",
    color: "bg-gray-50 border-gray-200",
    textColor: "text-gray-900",
    badgeColor: "bg-blue-100 text-blue-800",
    progressColor: "bg-blue-600",
    tips: [
      "Rinse containers to remove food residue",
      "Remove plastic bags and other non-recyclable items",
      "Separate lids and caps if required",
      "Flatten boxes to save space",
      "Check local recycling guidelines for specific materials",
    ],
  },
  compostable: {
    emoji: "🌱",
    color: "bg-gray-50 border-gray-200",
    textColor: "text-gray-900",
    badgeColor: "bg-blue-100 text-blue-800",
    progressColor: "bg-blue-600",
    tips: [
      "Separate from plastic or contaminated items",
      "Chop larger pieces for faster decomposition",
      "Avoid meat, dairy, and oils in home composting",
      "Keep organic matter together",
      "Layer with dry materials for best results",
    ],
  },
  compost: {
    emoji: "🌱",
    color: "bg-gray-50 border-gray-200",
    textColor: "text-gray-900",
    badgeColor: "bg-blue-100 text-blue-800",
    progressColor: "bg-blue-600",
    tips: [
      "Separate from plastic or contaminated items",
      "Chop larger pieces for faster decomposition",
      "Avoid meat, dairy, and oils in home composting",
      "Keep organic matter together",
      "Layer with dry materials for best results",
    ],
  },
  hazardous: {
    emoji: "⚠️",
    color: "bg-gray-50 border-gray-200",
    textColor: "text-gray-900",
    badgeColor: "bg-blue-100 text-blue-800",
    progressColor: "bg-blue-600",
    tips: [
      "DO NOT put in regular trash or recycling",
      "Handle with extreme care and proper protection",
      "Take to designated hazardous waste facility",
      "Keep away from children and pets",
      "Follow all safety warnings and instructions",
    ],
  },
  special: {
    emoji: "📦",
    color: "bg-gray-50 border-gray-200",
    textColor: "text-gray-900",
    badgeColor: "bg-blue-100 text-blue-800",
    progressColor: "bg-blue-600",
    tips: [
      "Check for donation or reuse opportunities",
      "Contact local waste management for pickup",
      "Some items may require special handling",
      "Consider manufacturer take-back programs",
      "Schedule bulk waste collection if needed",
    ],
  },
  trash: {
    emoji: "🗑️",
    color: "bg-gray-50 border-gray-200",
    textColor: "text-gray-900",
    badgeColor: "bg-gray-100 text-gray-800",
    progressColor: "bg-blue-600",
    tips: [
      "Ensure item is not recyclable or compostable",
      "Place in regular waste bin",
      "Consider if item can be donated or reused",
      "Break down large items if needed",
      "Keep hazardous materials separate",
    ],
  },
}

export default function PredictionResult({ prediction, selectedImage, onReset, dangerLevel }: PredictionResultProps) {
  // Safety check for prediction and category
  if (!prediction || !prediction.category) {
    return (
      <div className="text-center p-8">
        <p className="text-muted-foreground">No prediction data available</p>
        <Button onClick={onReset} className="mt-4">Try Again</Button>
      </div>
    )
  }

  const info = categoryInfo[prediction.category as keyof typeof categoryInfo] || categoryInfo.trash

  const getDangerStyling = () => {
    switch (dangerLevel) {
      case "dangerous":
        return {
          borderColor: "border-red-400",
          bgColor: "bg-red-50",
          textColor: "text-red-900",
          badgeColor: "bg-red-200 text-red-900",
          progressColor: "bg-red-500",
          warnBg: "bg-red-100",
          warnBorder: "border-red-300",
          warnText: "text-red-700",
        }
      case "medium":
        return {
          borderColor: "border-orange-400",
          bgColor: "bg-orange-50",
          textColor: "text-orange-900",
          badgeColor: "bg-orange-200 text-orange-900",
          progressColor: "bg-orange-500",
          warnBg: "bg-orange-100",
          warnBorder: "border-orange-300",
          warnText: "text-orange-700",
        }
      default:
        return {
          borderColor: "border-green-400",
          bgColor: "bg-green-50",
          textColor: "text-green-900",
          badgeColor: "bg-green-200 text-green-900",
          progressColor: "bg-green-500",
          warnBg: "bg-green-100",
          warnBorder: "border-green-300",
          warnText: "text-green-700",
        }
    }
  }

  const dangerStyling = getDangerStyling()

  return (
    <div className="space-y-6">
      {/* Image Preview */}
      {selectedImage && (
        <Card
          className={`overflow-hidden border-2 ${dangerStyling.borderColor} transition-all duration-500 animate-slide-up hover:shadow-lg hover-tilt`}
        >
          <img
            src={selectedImage || "/placeholder.svg"}
            alt="Analyzed waste"
            className="w-full aspect-video object-contain p-4 bg-muted animate-fade-in animate-scale-in"
          />
        </Card>
      )}

      {/* Main Result */}
      <Card
        className={`p-8 border-2 ${dangerStyling.borderColor} ${dangerStyling.bgColor} transition-all duration-500 animate-scale-in hover:shadow-lg`}
      >
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce-slow animate-float">{info.emoji}</div>
          <h2 className={`text-3xl font-bold mb-2 ${dangerStyling.textColor} animate-slide-down`}>
            {prediction.category.charAt(0).toUpperCase() + prediction.category.slice(1)}
            {prediction.subcategory && (
              <span className="text-lg font-normal text-muted-foreground ml-2">
                ({prediction.subcategory})
              </span>
            )}
          </h2>
          <p className={`text-lg ${dangerStyling.textColor}/80 animate-slide-down animation-delay-100`}>
            Detected: <span className="font-semibold">{prediction.topLabel}</span>
          </p>

          {/* Disposal Instructions */}
          {prediction.disposalInstructions && (
            <div className={`mt-4 p-4 bg-white/50 border border-current/20 rounded-lg ${dangerStyling.textColor} animate-slide-down animation-delay-150`}>
              <div className="font-semibold mb-1">📋 Disposal Instructions:</div>
              <div className="text-sm">{prediction.disposalInstructions}</div>
            </div>
          )}

          {dangerLevel === "dangerous" && (
            <div
              className={`mt-4 p-3 ${dangerStyling.warnBg} border ${dangerStyling.warnBorder} rounded-lg ${dangerStyling.warnText} font-semibold animate-pulse`}
            >
              ⚠️ Handle with care - This item requires special disposal
            </div>
          )}

          {dangerLevel === "medium" && (
            <div
              className={`mt-4 p-3 ${dangerStyling.warnBg} border ${dangerStyling.warnBorder} rounded-lg ${dangerStyling.warnText} font-semibold animate-pulse animation-delay-200`}
            >
              ⚡ Be careful - Follow disposal guidelines
            </div>
          )}

          {/* Confidence Score */}
          <div className="mt-6 animate-slide-up animation-delay-200">
            <div className="flex items-center justify-center gap-3 mb-2">
              <span className={`text-2xl font-bold ${dangerStyling.textColor}`}>{prediction.confidence}%</span>
              <span className={`text-sm px-3 py-1 rounded-full ${dangerStyling.badgeColor}`}>Confidence</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 max-w-xs mx-auto overflow-hidden">
              <div
                className={`h-3 rounded-full transition-all duration-700 ${dangerStyling.progressColor}`}
                style={{ width: `${prediction.confidence}%` }}
              />
            </div>
          </div>
        </div>
      </Card>

      {/* Enhanced Information Cards */}
      {prediction.environmentalImpact && (
        <Card className={`p-6 border-2 ${dangerStyling.borderColor} ${dangerStyling.bgColor} transition-all duration-500 animate-slide-up animation-delay-350 hover:shadow-lg`}>
          <h3 className={`text-xl font-bold mb-4 ${dangerStyling.textColor}`}>🌍 Environmental Impact</h3>
          <p className={`${dangerStyling.textColor} leading-relaxed`}>{prediction.environmentalImpact}</p>
        </Card>
      )}

      {prediction.recyclingTips && prediction.recyclingTips.length > 0 && (
        <Card className={`p-6 border-2 ${dangerStyling.borderColor} ${dangerStyling.bgColor} transition-all duration-500 animate-slide-up animation-delay-375 hover:shadow-lg`}>
          <h3 className={`text-xl font-bold mb-4 ${dangerStyling.textColor}`}>♻️ Recycling Tips</h3>
          <ul className="space-y-3">
            {prediction.recyclingTips.map((tip: string, idx: number) => (
              <li key={idx} className="flex gap-3 animate-fade-in" style={{ animationDelay: `${idx * 100}ms` }}>
                <span className="font-bold flex-shrink-0 text-lg">•</span>
                <span className={dangerStyling.textColor}>{tip}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* Disposal Tips */}
      <Card
        className={`p-6 border-2 ${dangerStyling.borderColor} ${dangerStyling.bgColor} transition-all duration-500 animate-slide-up animation-delay-300 hover:shadow-lg`}
      >
        <h3 className={`text-xl font-bold mb-4 ${dangerStyling.textColor}`}>✨ Disposal Tips</h3>
        <ul className="space-y-3">
          {info.tips.map((tip, idx) => (
            <li key={idx} className="flex gap-3 animate-fade-in" style={{ animationDelay: `${idx * 100}ms` }}>
              <span className="font-bold flex-shrink-0 text-lg">•</span>
              <span className={dangerStyling.textColor}>{tip}</span>
            </li>
          ))}
        </ul>
      </Card>

      {/* Top 5 Predictions */}
      <Card
        className={`p-6 border-2 ${dangerStyling.borderColor} ${dangerStyling.bgColor} transition-all duration-500 animate-slide-up animation-delay-400 hover:shadow-lg`}
      >
        <h3 className={`text-xl font-bold mb-4 ${dangerStyling.textColor}`}>🤖 AI Model Predictions</h3>
        <div className="space-y-3">
          {prediction.allPredictions.map((pred: any, idx: number) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-4 animate-fade-in"
              style={{ animationDelay: `${idx * 80}ms` }}
            >
              <span className={`${dangerStyling.textColor} font-medium flex-1`}>{pred.label}</span>
              <div className="flex items-center gap-2 flex-1">
                <div className="flex-1 bg-gray-300 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-2 rounded-full transition-all duration-500 ${dangerStyling.progressColor}`}
                    style={{ width: `${pred.confidence}%` }}
                  />
                </div>
                <span className="text-sm font-semibold text-muted-foreground w-12 text-right">{pred.confidence}%</span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-4 animate-slide-up animation-delay-500">
        <Button
          onClick={onReset}
          size="lg"
          className="flex-1 h-12 text-base transition-all hover:scale-105 active:scale-95"
        >
          Analyze Another Item
        </Button>
        <Button
          variant="outline"
          size="lg"
          className="flex-1 h-12 text-base bg-transparent transition-all hover:scale-105 active:scale-95"
          onClick={() => {
            if (selectedImage) {
              const link = document.createElement("a")
              link.href = selectedImage
              link.download = "waste-analysis.jpg"
              link.click()
            }
          }}
        >
          Download Result
        </Button>
      </div>
    </div>
  )
}
