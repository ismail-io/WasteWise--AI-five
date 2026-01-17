"use client"

import { Card } from "@/components/ui/card"

interface ModelStatusProps {
  loading: boolean
}

export default function ModelStatus({ loading }: ModelStatusProps) {
  if (!loading) return null

  return (
    <Card className="p-8 text-center border-2 border-primary/20">
      <div className="mb-4">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
          <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
        </div>
      </div>
      <h2 className="text-xl font-bold text-foreground mb-2">Loading AI Model</h2>
      <p className="text-muted-foreground">Initializing MobileNetV2... This happens once when you load the page</p>
      <p className="text-sm text-muted-foreground mt-4">
        The model runs entirely in your browser for instant, private predictions
      </p>
    </Card>
  )
}
