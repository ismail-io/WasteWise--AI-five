/**
 * Enhanced Waste Classification System
 * Provides comprehensive waste categorization with detailed subcategories and disposal instructions
 */

export interface WasteClassificationResult {
  category: string
  subcategory: string
  dangerLevel: "safe" | "medium" | "dangerous"
  confidence: number
  topLabel: string
  disposalInstructions: string
  environmentalImpact: string
  recyclingTips: string[]
  allPredictions: Array<{ label: string; confidence: number }>
}

export interface WasteDatabase {
  [category: string]: {
    [subcategory: string]: {
      keywords: string[]
      dangerLevel: "safe" | "medium" | "dangerous"
      disposalInstructions: string
      environmentalImpact: string
      recyclingTips: string[]
    }
  }
}

export const wasteDatabase: WasteDatabase = {
  recyclable: {
    plastic: {
      keywords: [
        "bottle", "plastic", "container", "cup", "bag", "wrapper", "packaging", 
        "tupperware", "yogurt", "milk jug", "soda bottle", "water bottle",
        "plastic wrap", "bubble wrap", "styrofoam", "polystyrene"
      ],
      dangerLevel: "safe",
      disposalInstructions: "Clean container thoroughly, remove labels if possible. Check recycling number (1-7). Place in recycling bin.",
      environmentalImpact: "Plastic takes 450-1000 years to decompose. Recycling saves 88% energy vs. new production.",
      recyclingTips: [
        "Rinse containers with food residue",
        "Remove caps and lids (recycle separately)",
        "Check local recycling codes (look for numbers 1-7)",
        "Avoid putting plastic bags in curbside recycling"
      ]
    },
    paper: {
      keywords: [
        "paper", "cardboard", "box", "newspaper", "magazine", "book", "envelope",
        "office paper", "notebook", "receipt", "mail", "flyer", "brochure",
        "pizza box", "cereal box", "tissue box", "egg carton"
      ],
      dangerLevel: "safe",
      disposalInstructions: "Keep dry and clean. Remove any plastic components, tape, or staples. Flatten boxes to save space.",
      environmentalImpact: "Recycling paper saves 60% energy and reduces landfill waste. One ton saves 17 trees.",
      recyclingTips: [
        "Remove plastic windows from envelopes",
        "Flatten cardboard boxes",
        "Keep paper dry and clean",
        "Remove tape, staples, and plastic components"
      ]
    },
    metal: {
      keywords: [
        "can", "aluminum", "tin", "foil", "metal", "steel", "iron", "copper",
        "soda can", "beer can", "food can", "aerosol", "paint can"
      ],
      dangerLevel: "safe",
      disposalInstructions: "Rinse clean to remove food residue. Separate aluminum from steel if required by local facility.",
      environmentalImpact: "Aluminum recycling saves 95% energy vs. new production. Can be recycled infinitely.",
      recyclingTips: [
        "Rinse cans to remove food residue",
        "Leave labels on (they burn off during recycling)",
        "Crush cans to save space",
        "Check if aerosol cans are accepted locally"
      ]
    },
    glass: {
      keywords: [
        "jar", "glass", "wine bottle", "beer bottle", "mason jar", "pickle jar",
        "sauce jar", "perfume bottle", "medicine bottle"
      ],
      dangerLevel: "medium",
      disposalInstructions: "Remove caps and lids. Rinse clean. Handle carefully to avoid cuts. Some areas require color separation.",
      environmentalImpact: "Glass can be recycled infinitely without quality loss. Saves 30% energy vs. new production.",
      recyclingTips: [
        "Remove metal caps and plastic lids",
        "Rinse to remove food residue",
        "Separate by color if required locally",
        "Handle carefully to avoid injury"
      ]
    },
    electronics: {
      keywords: [
        "phone", "computer", "laptop", "tablet", "keyboard", "mouse", "cable",
        "charger", "battery", "circuit board", "monitor", "printer", "router",
        "smartphone", "headphones", "speaker", "camera", "tv", "radio"
      ],
      dangerLevel: "medium",
      disposalInstructions: "Remove batteries and personal data. Take to certified e-waste recycling center or manufacturer take-back program.",
      environmentalImpact: "E-waste contains valuable metals but also toxic materials. Proper recycling recovers precious metals.",
      recyclingTips: [
        "Wipe personal data before disposal",
        "Remove batteries separately",
        "Find certified e-waste recyclers",
        "Check manufacturer take-back programs"
      ]
    }
  },
  compostable: {
    fruits: {
      keywords: [
        "banana", "apple", "orange", "lemon", "lime", "grape", "strawberry", 
        "pineapple", "mango", "peach", "pear", "cherry", "plum", "kiwi",
        "watermelon", "cantaloupe", "avocado", "coconut"
      ],
      dangerLevel: "safe",
      disposalInstructions: "Remove any stickers or plastic. Chop large pieces for faster decomposition. Add to compost bin or municipal organics.",
      environmentalImpact: "Composting reduces methane emissions from landfills and creates nutrient-rich soil amendment.",
      recyclingTips: [
        "Remove produce stickers",
        "Chop large pieces into smaller chunks",
        "Mix with brown materials (leaves, paper)",
        "Turn compost regularly for faster decomposition"
      ]
    },
    vegetables: {
      keywords: [
        "carrot", "broccoli", "lettuce", "tomato", "potato", "onion", "pepper",
        "cucumber", "corn", "cabbage", "spinach", "celery", "mushroom",
        "garlic", "ginger", "herbs", "scallion", "leek"
      ],
      dangerLevel: "safe",
      disposalInstructions: "Remove any plastic packaging. Compost scraps, peels, and leaves. Avoid diseased plants.",
      environmentalImpact: "Vegetable composting reduces organic waste in landfills and produces valuable soil nutrients.",
      recyclingTips: [
        "Remove plastic packaging and ties",
        "Include peels, stems, and leaves",
        "Avoid composting diseased plants",
        "Balance with carbon-rich materials"
      ]
    },
    organic: {
      keywords: [
        "leaf", "leaves", "grass", "flower", "plant", "wood", "bark", "food",
        "bread", "rice", "pasta", "coffee grounds", "tea bag", "eggshell",
        "nutshell", "sawdust", "hay", "straw"
      ],
      dangerLevel: "safe",
      disposalInstructions: "Ensure no synthetic materials are mixed in. Add to compost pile with proper carbon/nitrogen balance.",
      environmentalImpact: "Organic composting creates carbon sequestration and reduces need for chemical fertilizers.",
      recyclingTips: [
        "Remove any synthetic materials",
        "Maintain proper moisture levels",
        "Balance green and brown materials",
        "Avoid meat, dairy, and oils in home composting"
      ]
    },
    food_waste: {
      keywords: [
        "peel", "core", "shell", "bone", "scraps", "leftovers", "expired food",
        "moldy food", "rotten", "spoiled"
      ],
      dangerLevel: "safe",
      disposalInstructions: "Break into smaller pieces. Mix with dry materials. Avoid meat and dairy in home composting.",
      environmentalImpact: "Food waste in landfills produces methane. Composting reduces greenhouse gas emissions by 50%.",
      recyclingTips: [
        "Separate from packaging materials",
        "Chop into small pieces",
        "Mix with carbon materials",
        "Consider municipal organics programs"
      ]
    }
  },
  hazardous: {
    sharp: {
      keywords: [
        "knife", "blade", "razor", "broken glass", "sharp", "needle", "syringe",
        "scalpel", "box cutter", "scissors", "saw blade"
      ],
      dangerLevel: "dangerous",
      disposalInstructions: "Handle with extreme care. Wrap in thick cardboard or puncture-proof container. Take to hazardous waste facility.",
      environmentalImpact: "Improper disposal can cause injuries to waste workers and contaminate recycling streams.",
      recyclingTips: [
        "Never put loose in regular trash",
        "Use puncture-proof containers",
        "Label containers clearly",
        "Contact local hazardous waste facility"
      ]
    },
    chemical: {
      keywords: [
        "battery", "paint", "solvent", "cleaner", "pesticide", "fertilizer",
        "motor oil", "antifreeze", "bleach", "ammonia", "acid"
      ],
      dangerLevel: "dangerous",
      disposalInstructions: "Do not mix with regular trash. Keep in original containers. Take to household hazardous waste collection center.",
      environmentalImpact: "Chemicals can contaminate soil and groundwater. Proper disposal prevents environmental damage.",
      recyclingTips: [
        "Keep in original labeled containers",
        "Never mix different chemicals",
        "Find local hazardous waste collection days",
        "Consider safer alternatives for future use"
      ]
    },
    medical: {
      keywords: [
        "syringe", "needle", "bandage", "medicine", "pill", "prescription",
        "medical device", "thermometer", "blood glucose strip"
      ],
      dangerLevel: "dangerous",
      disposalInstructions: "Use FDA-approved sharps container. Take to pharmacy take-back program or medical waste facility.",
      environmentalImpact: "Medical waste can spread disease and contaminate water supplies if not properly disposed.",
      recyclingTips: [
        "Use proper sharps containers",
        "Check pharmacy take-back programs",
        "Never flush medications",
        "Remove personal information from containers"
      ]
    }
  },
  special: {
    textiles: {
      keywords: [
        "shirt", "pants", "fabric", "clothing", "shoe", "sock", "hat", "jacket",
        "dress", "sweater", "underwear", "towel", "bedsheet", "curtain"
      ],
      dangerLevel: "safe",
      disposalInstructions: "Donate if in good condition. Otherwise, use textile recycling programs or clothing drop-off bins.",
      environmentalImpact: "Textile production uses significant water and energy. Reuse and recycling reduce environmental impact.",
      recyclingTips: [
        "Donate wearable items to charity",
        "Use textile recycling bins for worn items",
        "Repurpose fabric for cleaning rags",
        "Check for clothing brand take-back programs"
      ]
    },
    bulky: {
      keywords: [
        "furniture", "chair", "table", "mattress", "appliance", "refrigerator",
        "washing machine", "dryer", "stove", "couch", "bed frame"
      ],
      dangerLevel: "medium",
      disposalInstructions: "Schedule bulk waste pickup with local waste management. Consider donation or resale if in good condition.",
      environmentalImpact: "Large items take up significant landfill space. Reuse and proper recycling conserve resources.",
      recyclingTips: [
        "Check for donation opportunities first",
        "Schedule municipal bulk pickup",
        "Remove hazardous components (freon, etc.)",
        "Consider furniture recycling programs"
      ]
    },
    automotive: {
      keywords: [
        "tire", "car battery", "motor oil", "brake fluid", "transmission fluid",
        "car part", "filter", "spark plug", "windshield"
      ],
      dangerLevel: "medium",
      disposalInstructions: "Take to auto parts store or service center for recycling. Many offer free take-back programs.",
      environmentalImpact: "Automotive fluids can contaminate soil and water. Proper recycling recovers valuable materials.",
      recyclingTips: [
        "Use auto parts store take-back programs",
        "Keep fluids in original containers",
        "Recycle tires at tire shops",
        "Check manufacturer recycling programs"
      ]
    }
  }
}

/**
 * Enhanced waste classification with comprehensive database matching
 */
export function classifyWaste(predictions: any[]): WasteClassificationResult | null {
  if (!predictions || predictions.length === 0) return null

  const topMatch = predictions[0]
  const labelLower = topMatch.className.toLowerCase()
  
  let bestMatch = {
    category: "trash",
    subcategory: "",
    score: 0,
    data: null as any
  }

  // Enhanced matching algorithm with scoring
  for (const [category, subcategories] of Object.entries(wasteDatabase)) {
    for (const [subcategory, data] of Object.entries(subcategories)) {
      let score = 0
      
      for (const keyword of data.keywords) {
        if (labelLower.includes(keyword)) {
          // Exact match gets higher score
          score += keyword.length === labelLower.length ? 10 : 5
        } else {
          // Partial match for compound words
          const words = labelLower.split(/[\s-_]/)
          for (const word of words) {
            if (word.includes(keyword) || keyword.includes(word)) {
              score += 2
            }
          }
        }
      }
      
      if (score > bestMatch.score) {
        bestMatch = { category, subcategory, score, data }
      }
    }
  }

  // If no good match found, default to trash
  if (bestMatch.score === 0) {
    bestMatch = {
      category: "trash",
      subcategory: "general",
      score: 1,
      data: {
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

  const confidence = Math.round(topMatch.probability * 100)
  
  // Adjust danger level based on confidence
  let dangerLevel = bestMatch.data.dangerLevel
  if (confidence < 30 && dangerLevel === "safe") {
    dangerLevel = "medium" // Lower confidence = more caution
  }

  return {
    category: bestMatch.category,
    subcategory: bestMatch.subcategory,
    dangerLevel,
    confidence,
    topLabel: topMatch.className,
    disposalInstructions: bestMatch.data.disposalInstructions,
    environmentalImpact: bestMatch.data.environmentalImpact,
    recyclingTips: bestMatch.data.recyclingTips,
    allPredictions: predictions.slice(0, 5).map((p: any) => ({
      label: p.className,
      confidence: Math.round(p.probability * 100)
    }))
  }
}

/**
 * Get category-specific statistics and insights
 */
export function getCategoryStats(results: WasteClassificationResult[]): any {
  const stats = {
    totalItems: results.length,
    categories: {} as any,
    dangerousItems: 0,
    environmentalImpact: {
      recycled: 0,
      composted: 0,
      hazardous: 0,
      landfill: 0
    }
  }

  results.forEach(result => {
    // Category counting
    if (!stats.categories[result.category]) {
      stats.categories[result.category] = 0
    }
    stats.categories[result.category]++

    // Danger level counting
    if (result.dangerLevel === "dangerous") {
      stats.dangerousItems++
    }

    // Environmental impact tracking
    switch (result.category) {
      case "recyclable":
        stats.environmentalImpact.recycled++
        break
      case "compostable":
        stats.environmentalImpact.composted++
        break
      case "hazardous":
        stats.environmentalImpact.hazardous++
        break
      default:
        stats.environmentalImpact.landfill++
    }
  })

  return stats
}