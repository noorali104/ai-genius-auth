/**
 * Mock AI Endpoint Controllers
 * These simulate calls to expensive AI models behind role-based protection.
 */

// ─── GET /api/ai/free-model ───────────────────────────────────────────────────
// Accessible by ALL authenticated users (Free_User, Premium_User, Admin)
exports.freeModel = (req, res) => {
  res.status(200).json({
    status: "success",
    message: "Free AI model response.",
    data: {
      model: "ai-genius-free-v1",
      accessedBy: req.user.email,
      role: req.user.role,
      output:
        "Hello! I am the free-tier AI. I can answer basic questions and assist with simple tasks.",
      tokensUsed: 42,
      remainingQuota: 100,
    },
  });
};

// ─── POST /api/ai/premium-model ──────────────────────────────────────────────
// Accessible only by Premium_User and Admin
exports.premiumModel = (req, res) => {
  const { prompt } = req.body;

  res.status(200).json({
    status: "success",
    message: "Premium AI model response.",
    data: {
      model: "ai-genius-premium-v3",
      accessedBy: req.user.email,
      role: req.user.role,
      prompt: prompt || "(no prompt provided)",
      output:
        "As a premium model, I provide high-quality text generation, advanced reasoning, and image synthesis capabilities.",
      tokensUsed: 256,
      imageSynthesis: true,
      advancedReasoning: true,
    },
  });
};

// ─── DELETE /api/ai/purge-cache ───────────────────────────────────────────────
// Accessible only by Admin
exports.purgeCache = (req, res) => {
  res.status(200).json({
    status: "success",
    message: "AI model cache purged successfully.",
    data: {
      action: "CACHE_PURGE",
      performedBy: req.user.email,
      role: req.user.role,
      timestamp: new Date().toISOString(),
      clearedEntries: 1024,
      affectedModels: ["ai-genius-free-v1", "ai-genius-premium-v3"],
    },
  });
};
