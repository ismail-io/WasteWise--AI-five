"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"

interface RealtimeDashboardProps {
  currentPrediction: any
  isLive: boolean
}

interface AnalysisHistory {
  timestamp: number
  category: string
  confidence: number
  dangerLevel: string
}

export default function RealtimeDashboard({ currentPrediction, isLive }: RealtimeDashboardProps) {
  const [history, setHistory] = useState<AnalysisHistory[]>([])
  const [stats, setStats] = useState({
    recycle: 0,
    compost: 0,
    trash: 0,
    dangerous: 0
  })

  useEffect(() => {
    if (currentPrediction && isLive) {
      const newEntry: AnalysisHistory = {
        timestamp: Date.now(),
        category: currentPrediction.category,
        confidence: currentPrediction.confidence,
        dangerLevel: currentPrediction.dangerLevel
      }

      setHistory(prev => {
        const updated = [newEntry, ...prev.slice(0, 9)] // Keep last 10
        return updated
      })

      setStats(prev => ({
        ...prev,
        [currentPrediction.category]: prev[currentPrediction.category as keyof typeof prev] + 1,
        dangerous: currentPrediction.dangerLevel === "dangerous" 
          ? prev.dangerous + 1 
          : prev.dangerous
      }))
    }
  }, [currentPrediction, isLive])

  const getCategoryColor = (category: string, dangerLevel?: string) => {
    if (dangerLevel === "dangerous") return "text-red-600 bg-red-50"
    switch (category) {
      case "recycle": return "text-blue-600 bg-blue-50"
      case "compost": return "text-green-600 bg-green-50"
      default: return "text-gray-600 bg-gray-50"
    }
  }

  const getCategoryEmoji = (category: string) => {
    switch (category) {
      case "recycle": return "♻️"
      case "compost": return "🌱"
      default: return "🗑️"
    }
  }

  const totalDetections = stats.recycle + stats.compost + stats.trash

  return (
    <div className="space-y-6">
      {/* Live Status */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold">Live Analysis Dashboard</h3>
          <div className="flex items-center gap-2">
            {isLive ? (
              <>
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                <span className="text-sm font-semibold text-red-600">LIVE</span>
              </>
            ) : (
              <>
                <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
                <span className="text-sm font-semibold text-gray-600">OFFLINE</span>
              </>
            )}
          </div>
        </div>

        {currentPrediction && isLive && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl mb-1">
                {getCategoryEmoji(currentPrediction.category)}
              </div>
              <div className="text-sm font-semibold capitalize">
                {currentPrediction.category}
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600 mb-1">
                {currentPrediction.confidence}%
              </div>
              <div className="text-sm text-muted-foreground">Confidence</div>
            </div>
            <div className="text-center">
              <div className="text-2xl mb-1">
                {currentPrediction.dangerLevel === "dangerous" ? "⚠️" : 
                 currentPrediction.dangerLevel === "medium" ? "⚡" : "✅"}
              </div>
              <div className="text-sm font-semibold capitalize">
                {currentPrediction.dangerLevel}
              </div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600 mb-1">
                {totalDetections}
              </div>
              <div className="text-sm text-muted-foreground">Total Items</div>
            </div>
          </div>
        )}
      </Card>

      {/* Statistics */}
      <Card className="p-6">
        <h3 className="text-lg font-bold mb-4">Detection Statistics</h3>
        <div className="space-y-4">
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="flex items-center gap-2">
                <span>♻️</span>
                <span>Recyclable</span>
              </span>
              <span className="font-semibold">{stats.recycle}</span>
            </div>
            <Progress 
              value={totalDetections > 0 ? (stats.recycle / totalDetections) * 100 : 0} 
              className="h-2"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="flex items-center gap-2">
                <span>🌱</span>
                <span>Compostable</span>
              </span>
              <span className="font-semibold">{stats.compost}</span>
            </div>
            <Progress 
              value={totalDetections > 0 ? (stats.compost / totalDetections) * 100 : 0} 
              className="h-2"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="flex items-center gap-2">
                <span>🗑️</span>
                <span>Trash</span>
              </span>
              <span className="font-semibold">{stats.trash}</span>
            </div>
            <Progress 
              value={totalDetections > 0 ? (stats.trash / totalDetections) * 100 : 0} 
              className="h-2"
            />
          </div>

          {stats.dangerous > 0 && (
            <div className="pt-2 border-t">
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-2 text-red-600">
                  <span>⚠️</span>
                  <span>Dangerous Items</span>
                </span>
                <Badge variant="destructive">{stats.dangerous}</Badge>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* Recent Detections */}
      <Card className="p-6">
        <h3 className="text-lg font-bold mb-4">Recent Detections</h3>
        {history.length === 0 ? (
          <p className="text-muted-foreground text-center py-4">
            No detections yet. Start the live analysis to see results.
          </p>
        ) : (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {history.map((item, index) => (
              <div 
                key={index}
                className={`flex items-center justify-between p-3 rounded-lg ${getCategoryColor(item.category, item.dangerLevel)}`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg">
                    {getCategoryEmoji(item.category)}
                  </span>
                  <div>
                    <div className="font-semibold capitalize">
                      {item.category}
                    </div>
                    <div className="text-sm opacity-75">
                      {new Date(item.timestamp).toLocaleTimeString()}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold">{item.confidence}%</div>
                  {item.dangerLevel === "dangerous" && (
                    <div className="text-xs text-red-600 font-semibold">
                      DANGER
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}