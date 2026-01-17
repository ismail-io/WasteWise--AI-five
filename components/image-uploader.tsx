"use client"

import type React from "react"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"

interface ImageUploaderProps {
  onImageSelect: (imageData: string) => void
  selectedImage: string | null
}

export default function ImageUploader({ onImageSelect, selectedImage }: ImageUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [useCamera, setUseCamera] = useState(false)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const reader = new FileReader()
      reader.onload = (event) => {
        onImageSelect(event.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        setUseCamera(true)
      }
    } catch (err) {
      alert("Unable to access camera. Please check permissions.")
    }
  }

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext("2d")
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth
        canvasRef.current.height = videoRef.current.videoHeight
        context.drawImage(videoRef.current, 0, 0)
        const imageData = canvasRef.current.toDataURL("image/jpeg")
        onImageSelect(imageData)
        stopCamera()
      }
    }
  }

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks()
      tracks.forEach((track) => track.stop())
      setUseCamera(false)
    }
  }

  if (useCamera) {
    return (
      <div className="space-y-4">
        <div className="relative w-full bg-black rounded-lg overflow-hidden">
          <video ref={videoRef} autoPlay playsInline className="w-full aspect-video object-cover" />
        </div>
        <div className="flex gap-3">
          <Button onClick={capturePhoto} className="flex-1 h-11 text-base">
            Capture Photo
          </Button>
          <Button onClick={stopCamera} variant="outline" className="flex-1 h-11 text-base bg-transparent">
            Cancel
          </Button>
        </div>
        <canvas ref={canvasRef} className="hidden" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {!selectedImage ? (
        <div className="space-y-4">
          <div
            onClick={() => fileInputRef.current?.click()}
            className="border-2 border-dashed border-primary/30 rounded-lg p-12 text-center cursor-pointer hover:border-primary/50 transition-colors"
          >
            <div className="text-4xl mb-3">📸</div>
            <p className="text-lg font-semibold text-foreground">Upload Image</p>
            <p className="text-muted-foreground mt-1">Click to select a photo from your device</p>
          </div>

          <div className="relative flex items-center gap-3">
            <div className="flex-1 border-t border-border"></div>
            <span className="text-muted-foreground text-sm">or</span>
            <div className="flex-1 border-t border-border"></div>
          </div>

          <Button onClick={startCamera} variant="secondary" className="w-full h-11 text-base">
            📷 Use Camera
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="relative w-full bg-muted rounded-lg overflow-hidden">
            <img
              src={selectedImage || "/placeholder.svg"}
              alt="Selected waste item"
              className="w-full aspect-video object-contain"
            />
          </div>
          <p className="text-sm text-muted-foreground text-center">Ready to analyze your waste</p>
        </div>
      )}

      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
    </div>
  )
}
