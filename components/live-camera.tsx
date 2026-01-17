"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { useRealtimeAnalysis } from "@/hooks/use-realtime-analysis"
import { classifyWaste, type WasteClassificationResult } from "@/lib/waste-classifier"
import { wasteClassificationService, type WasteAPIResult } from "@/lib/waste-api-service"

interface LiveCameraProps {
  onPredictionUpdate: (prediction: any) => void
  modelReady: boolean
}

export default function LiveCamera({ onPredictionUpdate, modelReady }: LiveCameraProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const modelRef = useRef<any>(null)
  
  const [isStreaming, setIsStreaming] = useState(false)
  const [analysisEnabled, setAnalysisEnabled] = useState(true)
  
  const {
    isAnalyzing,
    currentResult,
    fps,
    processAnalysis,
    startAnalysis,
    stopAnalysis
  } = useRealtimeAnalysis({
    analysisInterval: 500,
    confidenceThreshold: 25
  })

  // Load model once
  useEffect(() => {
    const loadModel = async () => {
      if (modelReady && !modelRef.current) {
        try {
          const mobilenet = await import("@tensorflow-models/mobilenet")
          modelRef.current = await mobilenet.load()
        } catch (error) {
          console.error("Failed to load model:", error)
        }
      }
    }
    loadModel()
  }, [modelReady])

  // Update parent component when prediction changes
  useEffect(() => {
    if (currentResult) {
      onPredictionUpdate(currentResult)
    }
  }, [currentResult, onPredictionUpdate])

  const mapToWasteCategory = useCallback((predictions: any[]) => {
    return classifyWaste(predictions)
  }, [])

  const analyzeCurrentFrame = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current || !modelRef.current) {
      return null
    }

    const video = videoRef.current
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')

    if (!ctx || video.videoWidth === 0 || video.videoHeight === 0) {
      return null
    }

    try {
      // Update canvas size to match video
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      
      // Draw current frame
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)

      // Get predictions
      const predictions = await modelRef.current.classify(canvas)
      return mapToWasteCategory(predictions)

    } catch (error) {
      console.error("Analysis error:", error)
      return null
    }
  }, [mapToWasteCategory])

  // Main analysis loop
  useEffect(() => {
    let intervalId: NodeJS.Timeout

    if (isStreaming && analysisEnabled && modelRef.current) {
      intervalId = setInterval(() => {
        processAnalysis(analyzeCurrentFrame)
      }, 500)
    }

    return () => {
      if (intervalId) {
        clearInterval(intervalId)
      }
    }
  }, [isStreaming, analysisEnabled, processAnalysis, analyzeCurrentFrame])

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { 
          facingMode: "environment",
          width: { ideal: 640 },
          height: { ideal: 480 }
        }
      })
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setIsStreaming(true)
        startAnalysis()
      }
    } catch (error) {
      console.error("Camera access error:", error)
      alert("Unable to access camera. Please check permissions.")
    }
  }

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks()
      tracks.forEach(track => track.stop())
      setIsStreaming(false)
      stopAnalysis()
    }
  }

  const toggleAnalysis = () => {
    setAnalysisEnabled(!analysisEnabled)
    if (!analysisEnabled) {
      startAnalysis()
    } else {
      stopAnalysis()
    }
  }

  const getCategoryColor = (category: string, dangerLevel: string) => {
    if (dangerLevel === "dangerous") return "bg-black"
    if (dangerLevel === "medium") return "bg-gray-700"
    
    switch (category) {
      case "recyclable":
        return "bg-blue-600"
      case "compostable":
        return "bg-blue-600"
      case "hazardous":
        return "bg-black"
      case "special":
        return "bg-blue-600"
      default:
        return "bg-gray-500"
    }
  }
 
  const getCategoryEmoji = (category: string) => {
    switch (category) {
      case "recyclable":
        return "♻️"
      case "compostable":
        return "🌱"
      case "hazardous":
        return "⚠️"
      case "special":
        return "📦"
      default:
        return "🗑️"
    }
  }

  if (!isStreaming) {
    return (
      <Card className="p-8 text-center">
        <div className="text-6xl mb-4">📹</div>
        <h3 className="text-2xl font-bold mb-4">Live Waste Analysis</h3>
        <p className="text-muted-foreground mb-6">
          Start your camera for real-time waste classification
        </p>
        <Button 
          onClick={startCamera} 
          disabled={!modelReady}
          size="lg" 
          className="w-full max-w-sm"
        >
          {!modelReady ? "Loading AI Model..." : "Start Live Analysis"}
        </Button>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {/* Video Stream with Overlay */}
      <Card className="relative overflow-hidden">
        <div className="relative">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full aspect-video object-cover bg-black"
          />
          
          {/* Live Prediction Overlay */}
          {currentResult && analysisEnabled && (
            <div className="absolute top-4 left-4 right-4">
              <div className="bg-white/90 backdrop-blur-sm rounded-lg p-4 text-black animate-fade-in animate-scale-in">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-2xl">
                    {getCategoryEmoji(currentResult.category)}
                  </span>
                  <div>
                    <h4 className="font-bold text-lg capitalize">
                      {currentResult.category}
                    </h4>
                    <p className="text-sm opacity-90">
                      {currentResult.topLabel}
                    </p>
                  </div>
                  <Badge 
                    className={`ml-auto ${getCategoryColor(currentResult.category, currentResult.dangerLevel)} text-white animate-pulse-soft`}
                  >
                    {currentResult.confidence}%
                  </Badge>
                </div>
                
                {currentResult.dangerLevel === "dangerous" && (
                  <div className="bg-black rounded px-2 py-1 text-sm font-semibold text-white animate-pulse">
                    ⚠️ Handle with care
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Status Indicators */}
          <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center">
            <div className="flex gap-2">
              <Badge variant="secondary" className="bg-black/60 text-white animate-fade-in">
                {isStreaming ? "🔴 LIVE" : "⏸️ PAUSED"}
              </Badge>
              <Badge variant="secondary" className="bg-black/60 text-white animate-fade-in">
                {fps} FPS
              </Badge>
              {isAnalyzing && (
                <Badge variant="secondary" className="bg-green-600 text-white animate-fade-in">
                  🤖 AI
                </Badge>
              )}
            </div>
            
            <Button
              onClick={toggleAnalysis}
              variant="secondary"
              size="sm"
              className="bg-black/60 text-white hover:bg-black/80"
            >
              {analysisEnabled ? "⏸️ Pause" : "▶️ Resume"}
            </Button>
          </div>
        </div>
      </Card>

      {/* Controls */}
      <div className="flex gap-4">
        <Button onClick={stopCamera} variant="destructive" className="flex-1">
          Stop Camera
        </Button>
        <Button
          onClick={toggleAnalysis}
          variant="outline"
          className="flex-1"
        >
          {analysisEnabled ? "Pause Analysis" : "Resume Analysis"}
        </Button>
      </div>

      {/* Hidden canvas for processing */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  )
}
