import { z } from "zod";

// ==========================================
// CENTRAL CONFIG ENGINE - TYPESCRIPT TYPES
// ==========================================

// Base Configuration Schema
export const ConfigBaseSchema = z.object({
  configId: z.string().min(1).max(255),
  version: z.string().regex(/^\d+\.\d+\.\d+$/, "Version must follow semantic versioning"),
  
  // Core Verticals
  vertical: z.enum([
    "finance", "health", "saas", "travel", "security", 
    "education", "ai-tools", "ecommerce", "entertainment",
    "real-estate", "automotive", "legal", "medical"
  ]).optional(),
  
  // Localization & Personalization
  locale: z.string().regex(/^[a-z]{2}-[A-Z]{2}$/).default("en-US"),
  userPersona: z.enum([
    "entrepreneur", "investor", "health-seeker", "tech-savvy",
    "budget-conscious", "premium-buyer", "researcher", "casual-browser",
    "decision-maker", "influencer", "early-adopter", "skeptical-buyer"
  ]).optional(),
  
  intentCluster: z.enum([
    "research", "compare", "purchase", "learn", "evaluate",
    "urgent-buy", "price-shop", "feature-compare", "trust-build",
    "social-proof", "expert-validation", "quick-decision"
  ]).optional(),
  
  // Layout & Experience
  layoutType: z.enum([
    "standard", "minimal", "premium", "enterprise", 
    "mobile-first", "desktop-optimized", "tablet-friendly",
    "accessibility-focused", "high-conversion", "trust-building"
  ]).default("standard"),
  
  // Feature Flags
  featureFlags: z.record(z.object({
    enabled: z.boolean(),
    rolloutPercentage: z.number().min(0).max(100).default(100),
    conditions: z.record(z.any()).optional(),
    expiresAt: z.date().optional(),
    description: z.string().optional()
  })).default({}),
  
  // A/B Testing
  abTestVariant: z.string().optional(),
  abTestConfig: z.object({
    experimentId: z.string(),
    variantName: z.string(),
    trafficAllocation: z.number().min(0).max(100),
    conversionGoals: z.array(z.string()).default([]),
    startDate: z.date().optional(),
    endDate: z.date().optional()
  }).optional(),
  
  // Status & Control
  isActive: z.boolean().default(true),
  isLocked: z.boolean().default(false),
  deprecated: z.boolean().default(false),
  
  // Metadata
  title: z.string().min(1).max(255),
  description: z.string().max(1000).optional(),
  tags: z.array(z.string().max(50)).max(20).default([]),
  category: z.enum([
    "page", "component", "layout", "theme", "feature",
    "integration", "automation", "analytics", "security",
    "performance", "accessibility", "seo", "conversion"
  ]).optional(),
  
  // Change Tracking
  author: z.string().max(255).optional(),
  lastModifiedBy: z.string().max(255).optional(),
  notes: z.string().max(2000).optional(),
});

// Page Configuration Schema
export const PageConfigSchema = ConfigBaseSchema.extend({
  configData: z.object({
    slug: z.string().min(1),
    path: z.string().min(1),
    
    // SEO Configuration
    seo: z.object({
      title: z.string().min(1),
      description: z.string().min(1).max(160),
      keywords: z.array(z.string()).default([]),
      ogImage: z.string().url().optional(),
      canonical: z.string().url().optional(),
      noindex: z.boolean().default(false),
      nofollow: z.boolean().default(false),
    }),
    
    // Content Configuration
    content: z.object({
      hero: z.object({
        headline: z.string().min(1),
        subheadline: z.string().optional(),
        backgroundImage: z.string().url().optional(),
        backgroundVideo: z.string().url().optional(),
      }),
      
      sections: z.array(z.object({
        id: z.string().min(1),
        type: z.enum(["text", "image", "video", "cta", "form", "quiz", "calculator", "testimonials", "features", "pricing"]),
        title: z.string().optional(),
        content: z.string().optional(),
        config: z.record(z.any()).default({}),
        order: z.number().min(0),
        isVisible: z.boolean().default(true),
      })),
    }),
    
    // CTA Configuration
    cta: z.object({
      primary: z.object({
        text: z.string().min(1),
        url: z.string().url(),
        type: z.enum(["button", "link", "popup", "inline"]).default("button"),
        style: z.object({
          color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default("#007BFF"),
          backgroundColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default("#FFFFFF"),
          size: z.enum(["small", "medium", "large"]).default("medium"),
          variant: z.enum(["solid", "outline", "ghost"]).default("solid"),
        }),
      }),
      
      secondary: z.object({
        text: z.string().min(1),
        url: z.string().url(),
        type: z.enum(["button", "link", "popup", "inline"]).default("link"),
        style: z.object({
          color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default("#6C757D"),
          backgroundColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default("transparent"),
          size: z.enum(["small", "medium", "large"]).default("medium"),
          variant: z.enum(["solid", "outline", "ghost"]).default("outline"),
        }),
      }).optional(),
    }),
  }),
});

// Emotion Configuration Schema
export const EmotionConfigSchema = ConfigBaseSchema.extend({
  configData: z.object({
    emotionName: z.string().min(1),
    
    // Emotion Characteristics
    characteristics: z.object({
      urgency: z.number().min(0).max(10),
      confidence: z.number().min(0).max(10),
      engagement: z.number().min(0).max(10),
      trustLevel: z.number().min(0).max(10),
      decisionSpeed: z.enum(["slow", "medium", "fast"]),
    }),
    
    // UI Adaptations
    ui: z.object({
      colors: z.object({
        primary: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
        secondary: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
        accent: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
        background: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
        text: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
      }),
      
      typography: z.object({
        headingFont: z.string(),
        bodyFont: z.string(),
        fontSize: z.enum(["small", "medium", "large"]),
        fontWeight: z.enum(["light", "normal", "medium", "bold"]),
        lineHeight: z.number().min(1).max(3),
      }),
    }),
    
    // Content Adaptations
    content: z.object({
      tone: z.enum(["professional", "friendly", "urgent", "calming", "exciting"]),
      language: z.object({
        formality: z.enum(["casual", "semi-formal", "formal"]),
        complexity: z.enum(["simple", "medium", "complex"]),
        persuasionStyle: z.enum(["logical", "emotional", "social-proof", "authority"]),
      }),
      
      messaging: z.object({
        headlines: z.array(z.string()).min(1),
        subheadlines: z.array(z.string()).default([]),
        ctaTexts: z.array(z.string()).min(1),
        urgencyPhrases: z.array(z.string()).default([]),
        trustSignals: z.array(z.string()).default([]),
      }),
    }),
  }),
});

// Module Configuration Schema
export const ModuleConfigSchema = ConfigBaseSchema.extend({
  configData: z.object({
    moduleId: z.string().min(1),
    moduleName: z.string().min(1),
    moduleType: z.enum(["widget", "service", "integration", "feature"]),
    
    // Module Settings
    settings: z.record(z.any()).default({}),
    
    // API Configuration
    apiConfig: z.object({
      endpoints: z.array(z.object({
        name: z.string().min(1),
        url: z.string().url(),
        method: z.enum(["GET", "POST", "PUT", "DELETE", "PATCH"]),
        headers: z.record(z.string()).optional(),
        timeout: z.number().min(1000).default(5000),
        retries: z.number().min(0).max(5).default(3),
      })).default([]),
      
      authentication: z.object({
        type: z.enum(["none", "api-key", "bearer", "oauth", "jwt"]),
        config: z.record(z.string()).optional(),
      }).optional(),
    }).optional(),
  }),
});

// Global Configuration Schema
export const GlobalConfigSchema = ConfigBaseSchema.extend({
  configData: z.object({
    // Site Configuration
    site: z.object({
      name: z.string().min(1),
      description: z.string().min(1),
      url: z.string().url(),
      logo: z.string().url().optional(),
      favicon: z.string().url().optional(),
      language: z.string().default("en"),
      timezone: z.string().default("UTC"),
    }),
    
    // Theme Configuration
    theme: z.object({
      name: z.string().min(1),
      colors: z.record(z.string().regex(/^#[0-9A-Fa-f]{6}$/)),
      fonts: z.record(z.string()),
      layout: z.record(z.any()).default({}),
    }),
  }),
});

// AI Configuration Schema
export const AiConfigSchema = ConfigBaseSchema.extend({
  configData: z.object({
    provider: z.enum(["openai", "anthropic", "google", "local"]),
    model: z.string().min(1),
    apiKey: z.string().optional(),
    endpoint: z.string().url().optional(),
    temperature: z.number().min(0).max(2).default(0.7),
    maxTokens: z.number().min(1).max(100000).default(4000),
    systemPrompt: z.string().optional(),
    
    // Advanced Configuration
    topP: z.number().min(0).max(1).default(1),
    frequencyPenalty: z.number().min(-2).max(2).default(0),
    presencePenalty: z.number().min(-2).max(2).default(0),
    
    // Function Calling
    functions: z.array(z.object({
      name: z.string().min(1),
      description: z.string().min(1),
      parameters: z.record(z.any()),
    })).default([]),
    
    // Safety & Moderation
    moderationEnabled: z.boolean().default(true),
    safetyLevel: z.enum(["low", "medium", "high"]).default("medium"),
  }),
});

// Validation Configuration Schema
export const ValidationConfigSchema = ConfigBaseSchema.extend({
  configData: z.object({
    rules: z.array(z.object({
      field: z.string().min(1),
      type: z.enum(["required", "format", "range", "custom"]),
      message: z.string().min(1),
      condition: z.record(z.any()).optional(),
    })),
    
    sanitization: z.object({
      enabled: z.boolean().default(true),
      allowedTags: z.array(z.string()).default([]),
      allowedAttributes: z.array(z.string()).default([]),
    }),
  }),
});

// Federation Configuration Schema
export const FederationConfigSchema = ConfigBaseSchema.extend({
  configData: z.object({
    neuronId: z.string().min(1),
    federationEndpoint: z.string().url(),
    syncInterval: z.number().min(1000).default(30000),
    
    // Sync Configuration
    syncConfig: z.object({
      bidirectional: z.boolean().default(true),
      conflictResolution: z.enum(["source", "target", "merge", "manual"]).default("merge"),
      retryAttempts: z.number().min(0).max(10).default(3),
    }),
    
    // Security
    authentication: z.object({
      type: z.enum(["api-key", "jwt", "oauth"]),
      credentials: z.record(z.string()),
    }),
  }),
});

// Type Exports
export type AnyConfig = 
  | z.infer<typeof PageConfigSchema>
  | z.infer<typeof EmotionConfigSchema>
  | z.infer<typeof ModuleConfigSchema>
  | z.infer<typeof GlobalConfigSchema>
  | z.infer<typeof AiConfigSchema>
  | z.infer<typeof ValidationConfigSchema>
  | z.infer<typeof FederationConfigSchema>;

export type PageConfig = z.infer<typeof PageConfigSchema>;
export type EmotionConfig = z.infer<typeof EmotionConfigSchema>;
export type ModuleConfig = z.infer<typeof ModuleConfigSchema>;
export type GlobalConfig = z.infer<typeof GlobalConfigSchema>;
export type AiConfig = z.infer<typeof AiConfigSchema>;
export type ValidationConfig = z.infer<typeof ValidationConfigSchema>;
export type FederationConfig = z.infer<typeof FederationConfigSchema>;

// Schema Map for Dynamic Validation
export const ConfigSchema = z.discriminatedUnion("category", [
  PageConfigSchema.extend({ category: z.literal("page") }),
  EmotionConfigSchema.extend({ category: z.literal("emotion") }),
  ModuleConfigSchema.extend({ category: z.literal("module") }),
  GlobalConfigSchema.extend({ category: z.literal("global") }),
  AiConfigSchema.extend({ category: z.literal("ai") }),
  ValidationConfigSchema.extend({ category: z.literal("validation") }),
  FederationConfigSchema.extend({ category: z.literal("federation") }),
]);

export const ConfigSchemaMap = {
  page: PageConfigSchema,
  emotion: EmotionConfigSchema,
  module: ModuleConfigSchema,
  global: GlobalConfigSchema,
  ai: AiConfigSchema,
  validation: ValidationConfigSchema,
  federation: FederationConfigSchema,
} as const;