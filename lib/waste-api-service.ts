/**
 * Waste Classification API Service
 * Integrates multiple waste classification APIs for accurate results
 */

export interface WasteAPIResult {
  category: string
  subcategory: string
  confidence: number
  dangerLevel: "safe" | "medium" | "dangerous"
  topLabel: string
  disposalInstructions: string
  environmentalImpact: string
  recyclingTips: string[]
  allPredictions: Array<{ label: string; confidence: number }>
  apiSource: string
}

export interface HuggingFaceResponse {
  [key: string]: number
}

export interface NyckelResponse {
  labelName: string
  confidence: number
}

/**
 * Hugging Face Trash-Net API Service
 * Classifies waste materials: cardboard, glass, metal, paper, plastic, trash
 */
export class HuggingFaceWasteAPI {
  private readonly apiUrl = "https://api-inference.huggingface.co/models/prithivMLmods/Trash-Net"
  private readonly apiToken = process.env.NEXT_PUBLIC_HUGGING_FACE_TOKEN

  async classifyImage(imageFile: File | Blob): Promise<WasteAPIResult | null> {
    try {
      if (!this.apiToken || this.apiToken === "hf_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx") {
        return null
      }

      const formData = new FormData()
      formData.append('file', imageFile)

      const headers: HeadersInit = {}
      // Only add Authorization header if token is provided
      if (this.apiToken && this.apiToken !== 'hf_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx') {
        headers['Authorization'] = `Bearer ${this.apiToken}`
      }

      const response = await fetch(this.apiUrl, {
        method: 'POST',
        body: formData,
        headers
      })

      if (!response.ok) {
        // Handle model loading state
        if (response.status === 503) {
          const errorData = await response.json().catch(() => ({}))
          if (errorData.estimated_time) {
            throw new Error(`Model is loading. Please wait ${Math.ceil(errorData.estimated_time)} seconds and try again.`)
          }
          throw new Error('Model is currently loading. Please try again in a few moments.')
        }
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const responseData = await response.json()
      
      // Handle different response formats
      let predictions: HuggingFaceResponse
      if (Array.isArray(responseData)) {
        if (responseData.length === 0) {
          return null
        }
        predictions = responseData[0]
      } else if (typeof responseData === 'object' && responseData !== null) {
        predictions = responseData
      } else {
        return null
      }

      if (!predictions || Object.keys(predictions).length === 0) {
        return null
      }

      return this.mapHuggingFaceResponse(predictions)
    } catch (error) {
      console.error('Hugging Face API error:', error)
      return null
    }
  }

  private mapHuggingFaceResponse(predictions: HuggingFaceResponse): WasteAPIResult {
    // Convert predictions object to sorted array
    const predictionArray = Object.entries(predictions)
      .map(([label, confidence]) => ({ label, confidence: confidence * 100 }))
      .sort((a, b) => b.confidence - a.confidence)

    const topPrediction = predictionArray[0]
    const category = this.mapToWasteCategory(topPrediction.label)

    return {
      category: category.category,
      subcategory: category.subcategory,
      confidence: Math.round(topPrediction.confidence),
      dangerLevel: category.dangerLevel,
      topLabel: topPrediction.label,
      disposalInstructions: category.disposalInstructions,
      environmentalImpact: category.environmentalImpact,
      recyclingTips: category.recyclingTips,
      allPredictions: predictionArray.slice(0, 5),
      apiSource: "Hugging Face Trash-Net"
    }
  }

  private mapToWasteCategory(label: string) {
    const categoryMap = {
      cardboard: {
        category: "recyclable",
        subcategory: "paper",
        dangerLevel: "safe" as const,
        disposalInstructions: "Flatten cardboard boxes and place in recycling bin. Remove any tape or staples.",
        environmentalImpact: "Cardboard recycling saves trees and reduces landfill waste. Can be recycled 5-7 times.",
        recyclingTips: [
          "Remove all tape, staples, and plastic components",
          "Flatten boxes to save space",
          "Keep dry and clean",
          "Pizza boxes with grease should go to compost if accepted locally"
        ]
      },
      glass: {
        category: "recyclable",
        subcategory: "glass",
        dangerLevel: "medium" as const,
        disposalInstructions: "Remove caps and lids. Rinse clean. Handle carefully to avoid cuts.",
        environmentalImpact: "Glass can be recycled infinitely without quality loss. Saves 30% energy vs. new production.",
        recyclingTips: [
          "Remove metal caps and plastic lids",
          "Rinse to remove food residue",
          "Separate by color if required locally",
          "Handle carefully to avoid injury"
        ]
      },
      metal: {
        category: "recyclable",
        subcategory: "metal",
        dangerLevel: "safe" as const,
        disposalInstructions: "Rinse clean to remove food residue. Separate aluminum from steel if required.",
        environmentalImpact: "Metal recycling saves 95% energy vs. new production. Can be recycled infinitely.",
        recyclingTips: [
          "Rinse cans to remove food residue",
          "Leave labels on (they burn off during recycling)",
          "Crush cans to save space",
          "Check if aerosol cans are accepted locally"
        ]
      },
      paper: {
        category: "recyclable",
        subcategory: "paper",
        dangerLevel: "safe" as const,
        disposalInstructions: "Keep dry and clean. Remove any plastic components, tape, or staples.",
        environmentalImpact: "Paper recycling saves 60% energy and reduces landfill waste. One ton saves 17 trees.",
        recyclingTips: [
          "Remove plastic windows from envelopes",
          "Keep paper dry and clean",
          "Remove tape, staples, and plastic components",
          "Shred sensitive documents before recycling"
        ]
      },
      plastic: {
        category: "recyclable",
        subcategory: "plastic",
        dangerLevel: "safe" as const,
        disposalInstructions: "Clean container thoroughly, remove labels if possible. Check recycling number (1-7).",
        environmentalImpact: "Plastic takes 450-1000 years to decompose. Recycling saves 88% energy vs. new production.",
        recyclingTips: [
          "Rinse containers with food residue",
          "Remove caps and lids (recycle separately)",
          "Check local recycling codes (look for numbers 1-7)",
          "Avoid putting plastic bags in curbside recycling"
        ]
      },
      trash: {
        category: "trash",
        subcategory: "general",
        dangerLevel: "medium" as const,
        disposalInstructions: "Place in regular waste bin. Consider if item can be donated, reused, or requires special handling.",
        environmentalImpact: "General waste typically goes to landfills. Consider reducing, reusing, or finding alternative disposal methods.",
        recyclingTips: [
          "Check if item has any recyclable components",
          "Consider donation or reuse opportunities",
          "Look for manufacturer take-back programs",
          "Reduce similar waste in the future"
        ]
      }
    }

    return categoryMap[label as keyof typeof categoryMap] || categoryMap.trash
  }
}

/**
 * Nyckel Waste Bin Type API Service
 * Classifies waste bin types: Bulk Waste, Compost Bin, Electronic Waste, Food Waste, etc.
 */
export class NyckelWasteAPI {
  private readonly apiUrl = "https://www.nyckel.com/v1/functions/waste-bin-type/invoke"
  private readonly apiToken = process.env.NEXT_PUBLIC_NYCKEL_API_TOKEN

  async classifyImage(imageFile: File | Blob): Promise<WasteAPIResult | null> {
    try {
      if (!this.apiToken) {
        return null
      }

      const formData = new FormData()
      // Try 'data' field first (Nyckel standard), fallback to 'file' if needed
      formData.append('data', imageFile)

      const headers: HeadersInit = {}
      // Add API token if provided
      if (this.apiToken) {
        headers['Authorization'] = `Bearer ${this.apiToken}`
      }

      const response = await fetch(this.apiUrl, {
        method: 'POST',
        body: formData,
        headers
      })

      if (!response.ok) {
        const errorText = await response.text()
        console.error('Nyckel API error response:', errorText)
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const result: NyckelResponse = await response.json()
      
      if (!result || !result.labelName) {
        return null
      }

      return this.mapNyckelResponse(result)
    } catch (error) {
      console.error('Nyckel API error:', error)
      return null
    }
  }

  private mapNyckelResponse(result: NyckelResponse): WasteAPIResult {
    const category = this.mapToWasteCategory(result.labelName)
    const confidence = Math.round(result.confidence * 100)

    return {
      category: category.category,
      subcategory: category.subcategory,
      confidence,
      dangerLevel: category.dangerLevel,
      topLabel: result.labelName,
      disposalInstructions: category.disposalInstructions,
      environmentalImpact: category.environmentalImpact,
      recyclingTips: category.recyclingTips,
      allPredictions: [{ label: result.labelName, confidence }],
      apiSource: "Nyckel Waste Bin Type"
    }
  }

  private mapToWasteCategory(label: string) {
    const categoryMap = {
      "Bulk Waste": {
        category: "special",
        subcategory: "bulky",
        dangerLevel: "medium" as const,
        disposalInstructions: "Schedule bulk waste pickup with local waste management. Consider donation if in good condition.",
        environmentalImpact: "Large items take up significant landfill space. Reuse and proper recycling conserve resources.",
        recyclingTips: [
          "Check for donation opportunities first",
          "Schedule municipal bulk pickup",
          "Remove hazardous components",
          "Consider furniture recycling programs"
        ]
      },
      "Compost Bin": {
        category: "compostable",
        subcategory: "organic",
        dangerLevel: "safe" as const,
        disposalInstructions: "Add to compost bin or municipal organics program. Ensure no synthetic materials are mixed in.",
        environmentalImpact: "Composting reduces methane emissions from landfills and creates nutrient-rich soil amendment.",
        recyclingTips: [
          "Remove any synthetic materials",
          "Maintain proper moisture levels",
          "Balance green and brown materials",
          "Turn compost regularly for faster decomposition"
        ]
      },
      "Electronic Waste": {
        category: "recyclable",
        subcategory: "electronics",
        dangerLevel: "medium" as const,
        disposalInstructions: "Remove batteries and personal data. Take to certified e-waste recycling center.",
        environmentalImpact: "E-waste contains valuable metals but also toxic materials. Proper recycling recovers precious metals.",
        recyclingTips: [
          "Wipe personal data before disposal",
          "Remove batteries separately",
          "Find certified e-waste recyclers",
          "Check manufacturer take-back programs"
        ]
      },
      "Food Waste": {
        category: "compostable",
        subcategory: "food_waste",
        dangerLevel: "safe" as const,
        disposalInstructions: "Break into smaller pieces. Add to compost or municipal organics program.",
        environmentalImpact: "Food waste in landfills produces methane. Composting reduces greenhouse gas emissions by 50%.",
        recyclingTips: [
          "Separate from packaging materials",
          "Chop into small pieces",
          "Mix with carbon materials",
          "Consider municipal organics programs"
        ]
      },
      "Glass Recycling": {
        category: "recyclable",
        subcategory: "glass",
        dangerLevel: "medium" as const,
        disposalInstructions: "Remove caps and lids. Rinse clean. Handle carefully to avoid cuts.",
        environmentalImpact: "Glass can be recycled infinitely without quality loss. Saves 30% energy vs. new production.",
        recyclingTips: [
          "Remove metal caps and plastic lids",
          "Rinse to remove food residue",
          "Separate by color if required locally",
          "Handle carefully to avoid injury"
        ]
      },
      "Green Waste": {
        category: "compostable",
        subcategory: "organic",
        dangerLevel: "safe" as const,
        disposalInstructions: "Add to yard waste collection or compost pile. Ensure no synthetic materials are mixed in.",
        environmentalImpact: "Green waste composting creates carbon sequestration and reduces need for chemical fertilizers.",
        recyclingTips: [
          "Remove any synthetic materials",
          "Chop large branches into smaller pieces",
          "Mix with other organic materials",
          "Use municipal yard waste programs"
        ]
      },
      "Hazardous Waste": {
        category: "hazardous",
        subcategory: "chemical",
        dangerLevel: "dangerous" as const,
        disposalInstructions: "DO NOT put in regular trash. Take to designated hazardous waste facility.",
        environmentalImpact: "Improper disposal can contaminate soil and groundwater. Proper disposal prevents environmental damage.",
        recyclingTips: [
          "Keep in original labeled containers",
          "Never mix different chemicals",
          "Find local hazardous waste collection days",
          "Consider safer alternatives for future use"
        ]
      },
      "Metal Recycling": {
        category: "recyclable",
        subcategory: "metal",
        dangerLevel: "safe" as const,
        disposalInstructions: "Rinse clean to remove food residue. Separate aluminum from steel if required.",
        environmentalImpact: "Metal recycling saves 95% energy vs. new production. Can be recycled infinitely.",
        recyclingTips: [
          "Rinse cans to remove food residue",
          "Leave labels on (they burn off during recycling)",
          "Crush cans to save space",
          "Check if aerosol cans are accepted locally"
        ]
      },
      "Paper Recycling": {
        category: "recyclable",
        subcategory: "paper",
        dangerLevel: "safe" as const,
        disposalInstructions: "Keep dry and clean. Remove any plastic components, tape, or staples.",
        environmentalImpact: "Paper recycling saves 60% energy and reduces landfill waste. One ton saves 17 trees.",
        recyclingTips: [
          "Remove plastic windows from envelopes",
          "Keep paper dry and clean",
          "Remove tape, staples, and plastic components",
          "Shred sensitive documents before recycling"
        ]
      },
      "Plastic Recycling": {
        category: "recyclable",
        subcategory: "plastic",
        dangerLevel: "safe" as const,
        disposalInstructions: "Clean container thoroughly, remove labels if possible. Check recycling number (1-7).",
        environmentalImpact: "Plastic takes 450-1000 years to decompose. Recycling saves 88% energy vs. new production.",
        recyclingTips: [
          "Rinse containers with food residue",
          "Remove caps and lids (recycle separately)",
          "Check local recycling codes (look for numbers 1-7)",
          "Avoid putting plastic bags in curbside recycling"
        ]
      }
    }

    return categoryMap[label as keyof typeof categoryMap] || {
      category: "trash",
      subcategory: "general",
      dangerLevel: "medium" as const,
      disposalInstructions: "Place in regular waste bin. Consider if item can be donated, reused, or requires special handling.",
      environmentalImpact: "General waste typically goes to landfills. Consider reducing, reusing, or finding alternative disposal methods.",
      recyclingTips: [
        "Check if item has any recyclable components",
        "Consider donation or reuse opportunities",
        "Look for manufacturer take-back programs",
        "Reduce similar waste in the future"
      ]
    }
  }
}

/**
 * Combined Waste Classification Service
 * Uses multiple APIs for better accuracy
 * - Hugging Face Trash-Net: Classifies waste MATERIAL (cardboard, glass, metal, paper, plastic, trash)
 * - Nyckel Waste Bin Type: Classifies waste BIN TYPE (Compost Bin, Electronic Waste, Hazardous Waste, etc.)
 */
export class WasteClassificationService {
  private huggingFaceAPI = new HuggingFaceWasteAPI()
  private nyckelAPI = new NyckelWasteAPI()

  async classifyWaste(imageFile: File | Blob, preferNyckel: boolean = false): Promise<WasteAPIResult | null> {
    try {
      // If preferNyckel is true, try Nyckel first (better for bin type classification)
      if (preferNyckel) {
        const nyckelResult = await this.nyckelAPI.classifyImage(imageFile)
        if (nyckelResult) {
          return nyckelResult
        }
        // Fallback to Hugging Face if Nyckel fails
        return await this.huggingFaceAPI.classifyImage(imageFile)
      }

      // Default: Try Hugging Face first (free, good for material classification)
      const hfResult = await this.huggingFaceAPI.classifyImage(imageFile)
      
      if (hfResult && hfResult.confidence > 70) {
        return hfResult
      }

      // Fallback to Nyckel if Hugging Face confidence is low or failed
      const nyckelResult = await this.nyckelAPI.classifyImage(imageFile)
      
      if (nyckelResult) {
        return nyckelResult
      }

      // Return Hugging Face result even if confidence is low (better than nothing)
      return hfResult
    } catch (error) {
      console.error('Waste classification error:', error)
      return null
    }
  }

  async classifyFromImageData(imageDataUrl: string, preferNyckel: boolean = false): Promise<WasteAPIResult | null> {
    try {
      // Convert data URL to blob
      const response = await fetch(imageDataUrl)
      const blob = await response.blob()
      
      return await this.classifyWaste(blob, preferNyckel)
    } catch (error) {
      console.error('Image data conversion error:', error)
      return null
    }
  }
}

// Export singleton instance
export const wasteClassificationService = new WasteClassificationService()
