import Incident from "../models/Incident.js";
import express from "express";

import {
  createIncident,
  getIncidents,
  getIncidentById,
  updateIncident,
  deleteIncident,
} from "../controllers/incidentController.js";

const router = express.Router();

router.post("/", createIncident);

router.get("/", getIncidents);

router.get("/:id", getIncidentById);

router.put("/:id", updateIncident);

router.patch("/:id", updateIncident);

router.delete("/:id", deleteIncident);

router.post("/:id/summary", async (req, res, next) => {
  try {
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: "Invalid incident ID",
      });
    }

    const incident = await Incident.findById(req.params.id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: "Incident not found",
      });
    }

    if (!process.env.OPENROUTER_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "OpenRouter key is missing",
      });
    }

    const configuredModel = process.env.OPENROUTER_MODEL?.trim();
    const model =
      configuredModel === "openrouter/free" || configuredModel?.endsWith(":free")
        ? configuredModel
        : "openrouter/free";

    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "HTTP-Referer": process.env.CLIENT_URL || "http://localhost:5173",
          "X-Title": "OpsMind AI",
        },
        body: JSON.stringify({
          model,
          max_tokens: 500,
          reasoning: {
            enabled: false,
            exclude: true,
          },
          messages: [
            {
              role: "system",
              content:
                "Summarize the provided service incident in 2-3 sentences. Use only the supplied facts.",
            },
            {
              role: "user",
              content: JSON.stringify({
                title: incident.title,
                description: incident.description,
                service: incident.service,
                severity: incident.severity,
                status: incident.status,
              }),
            },
          ],
        }),
      },
    );

    const result = await response.json().catch(() => null);

    if (!response.ok) {
      if (response.status === 429) {
        return res.status(429).json({
          success: false,
          message: "OpenRouter rate limit reached. Wait a moment and try again.",
          code: "RATE_LIMITED",
        });
      }

      const providerError = result?.error?.message;
      return res.status(502).json({
        success: false,
        message: providerError
          ? `OpenRouter request failed: ${providerError}`
          : "OpenRouter request failed",
        code: "OPENROUTER_ERROR",
      });
    }

    const content = result?.choices?.[0]?.message?.content;
    let summary = "";

    if (typeof content === "string") {
      summary = content.trim();
    } else if (Array.isArray(content)) {
      summary = content
        .map((part) =>
          typeof part === "string"
            ? part
            : typeof part?.text === "string"
              ? part.text
              : typeof part?.content === "string"
                ? part.content
                : "",
        )
        .filter(Boolean)
        .join("\n")
        .trim();
    }

    if (!summary) {
      return res.status(502).json({
        success: false,
        message: "AI returned an empty summary",
      });
    }

    res.json({ success: true, summary });
  } catch (error) {
    next(error);
  }
});

export default router;
