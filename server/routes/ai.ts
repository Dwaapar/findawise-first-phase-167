import { Router } from 'express';
import { requireAuth, optionalAuth } from '../middleware/authentication';
import { EnterpriseAIService } from '../services/ai/enterpriseAIService';

const router = Router();

// Enterprise AI Routes - 10/10 Grade Implementation

// Chat completion endpoint
router.post('/chat/completions', requireAuth(), async (req, res) => {
  try {
    const user = (req as any).user;
    const { model, messages, maxTokens, temperature, priority, metadata } = req.body;

    if (!model || !messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Model and messages array are required',
      });
    }

    // Validate messages format
    for (const message of messages) {
      if (!message.role || !message.content) {
        return res.status(400).json({
          success: false,
          error: 'Each message must have role and content',
        });
      }
    }

    const request = {
      model,
      messages,
      maxTokens: maxTokens || 1000,
      temperature: temperature || 0.7,
      userId: user.id,
      priority: priority || 'normal',
      metadata: {
        username: user.username,
        role: user.role,
        ...metadata,
      },
    };

    const result = await EnterpriseAIService.createChatCompletion(request);

    res.json(result);

  } catch (error: any) {
    console.error('[AI] Chat completion error:', error);
    res.status(500).json({
      success: false,
      error: 'AI request failed',
    });
  }
});

// Text embedding endpoint
router.post('/embeddings', requireAuth(), async (req, res) => {
  try {
    const user = (req as any).user;
    const { text, model, dimensions } = req.body;

    if (!text || typeof text !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Text is required and must be a string',
      });
    }

    if (text.length > 8000) {
      return res.status(400).json({
        success: false,
        error: 'Text too long, maximum 8000 characters',
      });
    }

    const request = {
      text,
      model: model || 'text-embedding-ada-002',
      userId: user.id,
      dimensions: dimensions || 1536,
    };

    const result = await EnterpriseAIService.createEmbedding(request);

    res.json(result);

  } catch (error: any) {
    console.error('[AI] Embedding error:', error);
    res.status(500).json({
      success: false,
      error: 'Embedding generation failed',
    });
  }
});

// Content moderation endpoint
router.post('/moderate', requireAuth(), async (req, res) => {
  try {
    const { content, categories, threshold } = req.body;

    if (!content || typeof content !== 'string') {
      return res.status(400).json({
        success: false,
        error: 'Content is required and must be a string',
      });
    }

    const request = {
      content,
      categories: categories || undefined,
      threshold: threshold || 0.8,
    };

    const result = await EnterpriseAIService.moderateContent(request);

    res.json(result);

  } catch (error: any) {
    console.error('[AI] Moderation error:', error);
    res.status(500).json({
      success: false,
      error: 'Content moderation failed',
    });
  }
});

// Get system statistics
router.get('/stats', requireAuth(), async (req, res) => {
  try {
    const user = (req as any).user;

    // Check admin permissions for system stats
    if (user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Admin access required for system statistics',
      });
    }

    const stats = EnterpriseAIService.getSystemStats();

    res.json({
      success: true,
      stats,
      timestamp: new Date().toISOString(),
    });

  } catch (error: any) {
    console.error('[AI] Stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get system statistics',
    });
  }
});

// Get user usage statistics
router.get('/usage/:userId?', requireAuth(), async (req, res) => {
  try {
    const user = (req as any).user;
    const targetUserId = req.params.userId || user.id;

    // Check permissions - users can only see their own usage unless admin
    if (targetUserId !== user.id && user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Access denied',
      });
    }

    const usage = EnterpriseAIService.getUserUsageStats(targetUserId);

    if (!usage) {
      return res.status(404).json({
        success: false,
        error: 'Usage data not found',
      });
    }

    res.json({
      success: true,
      usage,
    });

  } catch (error: any) {
    console.error('[AI] Usage error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get usage statistics',
    });
  }
});

// Get all users usage summary (admin only)
router.get('/usage-summary', requireAuth(), async (req, res) => {
  try {
    const user = (req as any).user;

    if (user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Admin access required',
      });
    }

    const summary = EnterpriseAIService.getAllUsageStats();

    res.json({
      success: true,
      summary,
      timestamp: new Date().toISOString(),
    });

  } catch (error: any) {
    console.error('[AI] Usage summary error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get usage summary',
    });
  }
});

// Health check
router.get('/health', optionalAuth(), async (req, res) => {
  try {
    const healthCheck = await EnterpriseAIService.performHealthCheck();

    res.json({
      success: true,
      ...healthCheck,
      timestamp: new Date().toISOString(),
    });

  } catch (error: any) {
    console.error('[AI] Health check error:', error);
    res.status(500).json({
      success: false,
      error: 'AI health check failed',
    });
  }
});

// Available models endpoint
router.get('/models', optionalAuth(), async (req, res) => {
  try {
    const models = [
      {
        id: 'gpt-4',
        name: 'GPT-4',
        provider: 'openai',
        type: 'chat',
        maxTokens: 8192,
        costPer1kTokens: 0.03,
        description: 'Most capable model, best for complex tasks',
        available: true,
      },
      {
        id: 'gpt-3.5-turbo',
        name: 'GPT-3.5 Turbo',
        provider: 'openai',
        type: 'chat',
        maxTokens: 4096,
        costPer1kTokens: 0.002,
        description: 'Fast and efficient for most tasks',
        available: true,
      },
      {
        id: 'claude-3-opus',
        name: 'Claude 3 Opus',
        provider: 'anthropic',
        type: 'chat',
        maxTokens: 4096,
        costPer1kTokens: 0.015,
        description: 'Anthropic\'s most capable model',
        available: false,
      },
      {
        id: 'claude-3-sonnet',
        name: 'Claude 3 Sonnet',
        provider: 'anthropic',
        type: 'chat',
        maxTokens: 4096,
        costPer1kTokens: 0.003,
        description: 'Balanced performance and cost',
        available: false,
      },
      {
        id: 'llama2',
        name: 'Llama 2',
        provider: 'ollama',
        type: 'chat',
        maxTokens: 4096,
        costPer1kTokens: 0,
        description: 'Open source model via Ollama',
        available: true,
      },
      {
        id: 'text-embedding-ada-002',
        name: 'Ada Embedding',
        provider: 'openai',
        type: 'embedding',
        dimensions: 1536,
        costPer1kTokens: 0.0001,
        description: 'High-quality text embeddings',
        available: true,
      },
    ];

    res.json({
      success: true,
      models,
    });

  } catch (error: any) {
    console.error('[AI] Models error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get available models',
    });
  }
});

// AI assistant conversation endpoint
router.post('/assistant', requireAuth(), async (req, res) => {
  try {
    const user = (req as any).user;
    const { message, conversationId, model, systemPrompt } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        error: 'Message is required',
      });
    }

    // Build conversation context
    const messages = [];
    
    if (systemPrompt) {
      messages.push({
        role: 'system',
        content: systemPrompt,
      });
    } else {
      messages.push({
        role: 'system',
        content: 'You are a helpful AI assistant built for enterprise use. Provide professional, accurate, and helpful responses.',
      });
    }

    // Add user message
    messages.push({
      role: 'user',
      content: message,
    });

    const request = {
      model: model || 'gpt-3.5-turbo',
      messages,
      maxTokens: 1000,
      temperature: 0.7,
      userId: user.id,
      priority: 'normal' as const,
      metadata: {
        conversationId: conversationId || 'new',
        endpoint: 'assistant',
      },
    };

    const result = await EnterpriseAIService.createChatCompletion(request);

    res.json({
      ...result,
      conversationId: conversationId || `conv_${Date.now()}`,
    });

  } catch (error: any) {
    console.error('[AI] Assistant error:', error);
    res.status(500).json({
      success: false,
      error: 'AI assistant request failed',
    });
  }
});

// Batch processing endpoint
router.post('/batch', requireAuth(), async (req, res) => {
  try {
    const user = (req as any).user;
    const { requests } = req.body;

    if (!Array.isArray(requests) || requests.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Requests array is required',
      });
    }

    if (requests.length > 10) {
      return res.status(400).json({
        success: false,
        error: 'Maximum 10 requests per batch',
      });
    }

    const results = [];

    for (const request of requests) {
      try {
        const processedRequest = {
          ...request,
          userId: user.id,
          metadata: {
            ...request.metadata,
            batchId: `batch_${Date.now()}`,
            batchIndex: results.length,
          },
        };

        const result = await EnterpriseAIService.createChatCompletion(processedRequest);
        results.push(result);
      } catch (error: any) {
        results.push({
          success: false,
          error: error.message,
          model: request.model || 'unknown',
          provider: 'unknown',
          responseTime: 0,
          requestId: `failed_${Date.now()}`,
          cached: false,
        });
      }
    }

    res.json({
      success: true,
      batchId: `batch_${Date.now()}`,
      results,
      processed: results.length,
      timestamp: new Date().toISOString(),
    });

  } catch (error: any) {
    console.error('[AI] Batch error:', error);
    res.status(500).json({
      success: false,
      error: 'Batch processing failed',
    });
  }
});

export default router;