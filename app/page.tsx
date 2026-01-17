"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import ImageUploader from "@/components/image-uploader"
import PredictionResult from "@/components/prediction-result"
import ModelStatus from "@/components/model-status"
import LiveCamera from "@/components/live-camera"
import RealtimeDashboard from "@/components/realtime-dashboard"
import { classifyWaste, type WasteClassificationResult } from "@/lib/waste-classifier"
import { wasteClassificationService, type WasteAPIResult } from "@/lib/waste-api-service"

export default function Home() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [prediction, setPrediction] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [modelReady, setModelReady] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [dangerLevel, setDangerLevel] = useState<"safe" | "medium" | "dangerous">("safe")
  const [activeTab, setActiveTab] = useState("upload")
  const [livePrediction, setLivePrediction] = useState<any>(null)
  const [isLiveMode, setIsLiveMode] = useState(false)

  useEffect(() => {
    // Initialize TensorFlow.js and load MobileNetV2 model
    const initializeModel = async () => {
      try {
        const tf = await import("@tensorflow/tfjs")
        const mobilenet = await import("@tensorflow-models/mobilenet")

        await tf.ready()
        setModelReady(true)
      } catch (err) {
        setError("Failed to load AI model. Please refresh the page.")
        console.error("Model initialization error:", err)
      }
    }

    initializeModel()
  }, [])

  const handleImageSelect = (imageData: string) => {
    setSelectedImage(imageData)
    setPrediction(null)
    setError(null)
  }

  const handleLivePredictionUpdate = (newPrediction: any) => {
    if (newPrediction && newPrediction.category) {
      setLivePrediction(newPrediction)
      setDangerLevel(newPrediction.dangerLevel || "medium")
    }
  }

  const handleTabChange = (value: string) => {
    setActiveTab(value)
    setIsLiveMode(value === "live")
    
    // Reset states when switching tabs
    if (value === "live") {
      setSelectedImage(null)
      setPrediction(null)
    } else {
      setLivePrediction(null)
    }
  }

  const classifyImage = async () => {
    if (!selectedImage || !modelReady) return

    setLoading(true)
    setError(null)
    setPrediction(null)

    try {
      // Use the new API service instead of MobileNetV2
      const apiResult = await wasteClassificationService.classifyFromImageData(selectedImage)

      if (apiResult && apiResult.category) {
        setPrediction(apiResult)
        setDangerLevel(apiResult.dangerLevel)
      } else {
        // Fallback to local classification if API fails
        const tf = await import("@tensorflow/tfjs")
        const mobilenet = await import("@tensorflow-models/mobilenet")

        const img = new Image()
        img.crossOrigin = "anonymous"
        img.src = selectedImage

        img.onload = async () => {
          try {
            const net = await mobilenet.load()
            const predictions = await net.classify(img)
            const mappedPredictions = mapToWasteCategory(predictions)

            if (mappedPredictions && mappedPredictions.category) {
              setPrediction(mappedPredictions)
              setDangerLevel(mappedPredictions.dangerLevel)
            } else {
              setError("Unable to classify this item. Please try another image.")
            }
          } catch (err) {
            setError("Failed to classify image. Please try another image.")
            console.error("Fallback classification error:", err)
          }
        }

        img.onerror = () => {
          setError("Failed to load image. Please try again.")
        }
      }
      setLoading(false)
    } catch (err) {
      setError("Error during classification. Please try again.")
      setLoading(false)
      console.error("API classification error:", err)
    }
  }

  const mapToWasteCategory = (predictions: any[]) => {
    return classifyWaste(predictions)
  }

  const resetApp = () => {
    setSelectedImage(null)
    setPrediction(null)
    setError(null)
    setDangerLevel("safe")
  }

  const getThemeClasses = () => {
    const currentDangerLevel = isLiveMode ? 
      (livePrediction?.dangerLevel || "safe") : 
      dangerLevel

    switch (currentDangerLevel) {
      case "dangerous":
        return {
          headerBg: "bg-yellow-500",
          headerText: "text-black",
          accentBg: "bg-white",
          accentBorder: "border-gray-200",
          gradientFrom: "from-white",
          gradientVia: "via-gray-50",
          gradientTo: "to-white",
        }
      case "medium":
        return {
          headerBg: "bg-yellow-500",
          headerText: "text-black",
          accentBg: "bg-white",
          accentBorder: "border-gray-300",
          gradientFrom: "from-white",
          gradientVia: "via-gray-50",
          gradientTo: "to-white",
        }
      default: // safe
        return {
          headerBg: "bg-yellow-500",
          headerText: "text-black",
          accentBg: "bg-white",
          accentBorder: "border-gray-200",
          gradientFrom: "from-white",
          gradientVia: "via-gray-50",
          gradientTo: "to-white",
        }
    }
  }

  const theme = getThemeClasses()

  return (
    <main
      className={`min-h-screen bg-gradient-to-br ${theme.gradientFrom} ${theme.gradientVia} ${theme.gradientTo} transition-all duration-500`}
    >
      {/* Header */}
      <div className="w-full h-1 bg-yellow-500" />
      <div className={`${theme.headerBg} ${theme.headerText} py-12 px-4 transition-all duration-500 animate-fade-in border-b`}>
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 mb-4 animate-slide-down">
            <div className="w-10 h-10 rounded-full gradient-anim-bg flex items-center justify-center animate-bounce-slow">
              <span className="text-2xl">♻️</span>
            </div>
            <h1 className="text-4xl font-bold animate-shimmer">WasteWise AI</h1>
            {isLiveMode && (
              <div className="ml-auto flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-semibold">LIVE</span>
              </div>
            )}
          </div>
          <p className={`${theme.headerText}/90 text-lg animate-slide-down animation-delay-100`}>
            {isLiveMode ? 
              "Real-time AI-powered waste classification" : 
              "AI-powered waste classification for a cleaner future"
            }
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 py-12">
        {!modelReady && <ModelStatus loading={true} />}

        {modelReady && (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-800 p-6">
            <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-8">
                <TabsTrigger value="upload" className="text-base py-3">
                  📸 Upload Image
                </TabsTrigger>
                <TabsTrigger value="live" className="text-base py-3">
                  📹 Live Analysis
                </TabsTrigger>
              </TabsList>

              <TabsContent value="upload" className="space-y-8">
                {!prediction && (
                  <div className="grid gap-8 animate-fade-in">
                    <Card
                      className={`p-8 border-2 ${theme.accentBorder} ${theme.accentBg} transition-all duration-500 hover:shadow-lg hover-tilt`}
                    >
                      <ImageUploader onImageSelect={handleImageSelect} selectedImage={selectedImage} />

                      {selectedImage && (
                        <div className="mt-8 flex gap-4 animate-slide-up">
                          <Button
                            onClick={classifyImage}
                            disabled={loading}
                            size="lg"
                            className="flex-1 h-12 text-base transition-all hover:scale-105 active:scale-95 animate-scale-in"
                          >
                            {loading ? "Analyzing..." : "Analyze Waste"}
                          </Button>
                          <Button
                            onClick={resetApp}
                            variant="outline"
                            size="lg"
                            className="flex-1 h-12 text-base bg-transparent transition-all hover:scale-105 active:scale-95"
                          >
                            Clear
                          </Button>
                        </div>
                      )}

                      {error && (
                        <div className="mt-6 p-4 bg-red-50 text-red-700 rounded-lg border border-red-200 animate-slide-down">
                          {error}
                        </div>
                      )}
                    </Card>
                  </div>
                )}

                {prediction && prediction.category && (
                  <div className="grid gap-8 animate-fade-in">
                    <PredictionResult
                      prediction={prediction}
                      selectedImage={selectedImage}
                      onReset={resetApp}
                      dangerLevel={prediction.dangerLevel || dangerLevel}
                    />
                  </div>
                )}
              </TabsContent>

              <TabsContent value="live" className="space-y-8">
                <div className="grid lg:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <LiveCamera 
                      onPredictionUpdate={handleLivePredictionUpdate}
                      modelReady={modelReady}
                    />
                  </div>
                  <div className="space-y-6">
                    <RealtimeDashboard 
                      currentPrediction={livePrediction}
                      isLive={isLiveMode}
                    />
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        )}

        {error && !selectedImage && !isLiveMode && (
          <Card className="p-6 bg-red-50 border-red-200 animate-slide-down">
            <p className="text-red-700">{error}</p>
            <Button onClick={() => window.location.reload()} variant="outline" className="mt-4">
              Reload App
            </Button>
          </Card>
        )}
      </div>

      {/* Footer */}
      <div className="mt-16 border-t border-opacity-20 py-8 px-4 transition-all duration-500 bg-white">
        <div className="max-w-6xl mx-auto text-center text-muted-foreground text-sm">
          <p className="animate-fade-in">
            WasteWise AI helps you sort waste properly — Now with real-time analysis!
          </p>
          <p className="mt-2 animate-fade-in animation-delay-100">
            Every proper sort contributes to environmental sustainability
          </p>
        </div>
      </div>
    </main>
  )
}
