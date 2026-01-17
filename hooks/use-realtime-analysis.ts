import { useCallback, useRef, useState } from 'react'

interface UseRealtimeAnalysisOptions {
  analysisInterval?: number
  confidenceThreshold?: number
  maxHistorySize?: number
}

interface AnalysisResult {
  category: string
  confidence: number
  dangerLevel: string
  topLabel: string
  allPredictions: Array<{ label: string; confidence: number }>
}

export function useRealtimeAnalysis(options: UseRealtimeAnalysisOptions = {}) {
  const {
    analysisInterval = 500,
    confidenceThreshold = 30,
    maxHistorySize = 50
  } = options

  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [currentResult, setCurrentResult] = useState<AnalysisResult | null>(null)
  const [analysisHistory, setAnalysisHistory] = useState<AnalysisResult[]>([])
  const [fps, setFps] = useState(0)

  const lastAnalysisTime = useRef(0)
  const fpsCounter = useRef({ frames: 0, lastTime: Date.now() })
  const analysisQueue = useRef<Promise<void> | null>(null)

  const updateFPS = useCallback(() => {
    const now = Date.now()
    fpsCounter.current.frames++
    
    if (now - fpsCounter.current.lastTime >= 1000) {
      setFps(fpsCounter.current.frames)
      fpsCounter.current.frames = 0
      fpsCounter.current.lastTime = now
    }
  }, [])

  const addToHistory = useCallback((result: AnalysisResult) => {
    setAnalysisHistory(prev => {
      const newHistory = [
        { ...result, timestamp: Date.now() },
        ...prev.slice(0, maxHistorySize - 1)
      ]
      return newHistory
    })
  }, [maxHistorySize])

  const shouldAnalyze = useCallback(() => {
    const now = Date.now()
    return now - lastAnalysisTime.current >= analysisInterval
  }, [analysisInterval])

  const processAnalysis = useCallback(async (
    analysisFunction: () => Promise<AnalysisResult | null>
  ) => {
    if (!shouldAnalyze() || analysisQueue.current) {
      return
    }

    analysisQueue.current = (async () => {
      try {
        const result = await analysisFunction()
        
        if (result && result.confidence >= confidenceThreshold) {
          setCurrentResult(result)
          addToHistory(result)
        }
        
        lastAnalysisTime.current = Date.now()
        updateFPS()
      } catch (error) {
        console.error('Analysis error:', error)
      } finally {
        analysisQueue.current = null
      }
    })()

    await analysisQueue.current
  }, [shouldAnalyze, confidenceThreshold, addToHistory, updateFPS])

  const startAnalysis = useCallback(() => {
    setIsAnalyzing(true)
    fpsCounter.current = { frames: 0, lastTime: Date.now() }
  }, [])

  const stopAnalysis = useCallback(() => {
    setIsAnalyzing(false)
    setCurrentResult(null)
    setFps(0)
  }, [])

  const clearHistory = useCallback(() => {
    setAnalysisHistory([])
  }, [])

  const getStatistics = useCallback(() => {
    const stats = analysisHistory.reduce((acc, result) => {
      acc[result.category] = (acc[result.category] || 0) + 1
      if (result.dangerLevel === 'dangerous') {
        acc.dangerous = (acc.dangerous || 0) + 1
      }
      return acc
    }, {} as Record<string, number>)

    return {
      recycle: stats.recycle || 0,
      compost: stats.compost || 0,
      trash: stats.trash || 0,
      dangerous: stats.dangerous || 0,
      total: analysisHistory.length
    }
  }, [analysisHistory])

  return {
    isAnalyzing,
    currentResult,
    analysisHistory,
    fps,
    processAnalysis,
    startAnalysis,
    stopAnalysis,
    clearHistory,
    getStatistics
  }
}