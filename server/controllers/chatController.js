import Incident from "../models/Incident.js";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

function extractReply(data) {
  const choice = data?.choices?.[0];
  const content = choice?.message?.content;

  if (typeof content === "string" && content.trim()) {
    return content.trim();
  }

  if (Array.isArray(content)) {
    const text = content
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

    if (text) return text;
  }

  if (typeof choice?.text === "string" && choice.text.trim()) {
    return choice.text.trim();
  }

  return "";
}

function getFreeModel() {
  const configured = process.env.OPENROUTER_MODEL?.trim();

  if (configured === "openrouter/free" || configured?.endsWith(":free")) {
    return configured;
  }

  return "openrouter/free";
}

export const sendChatMessage = async (req, res) => {
  const apiKey = process.env.OPENROUTER_API_KEY;
  const model = getFreeModel();
  const message =
    typeof req.body?.message === "string" ? req.body.message.trim() : "";

  if (!apiKey) {
    return res.status(503).json({
      success: false,
      message: "OpenRouter API key is missing.",
    });
  }

  if (!message || message.length > 4000) {
    return res.status(400).json({
      success: false,
      message: "Enter a message up to 4000 characters.",
    });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45000);

  try {
    const incidents = await Incident.find({})
      .select("title description service severity status")
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    console.log("Incidents sent to AI:", incidents.length);

    const history = Array.isArray(req.body?.messages)
      ? req.body.messages
          .filter(
            (item) =>
              item &&
              ["user", "assistant"].includes(item.role) &&
              typeof item.content === "string",
          )
          .slice(-12)
          .map((item) => ({
            role: item.role,
            content: item.content.slice(0, 4000),
          }))
      : [];

    for (let attempt = 0; attempt < 2; attempt += 1) {
      const response = await fetch(OPENROUTER_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": process.env.CLIENT_URL || "http://localhost:5173",
          "X-Title": "OpsMind AI",
        },
        body: JSON.stringify({
          model,
          max_tokens: 700,
          temperature: 0.2,
          reasoning: {
            enabled: false,
            exclude: true,
          },
          messages: [
            {
              role: "system",
              content:
                "You are OpsMind AI. The final user message contains a question and incidentData from MongoDB. Use the supplied incident facts to answer. If the data is empty, say no recent incidents were found. Do not invent details. Respond only with the text answer.",
            },
            ...history,
            {
              role: "user",
              content: JSON.stringify({
                question: message,
                incidentData: incidents,
              }),
            },
          ],
        }),
        signal: controller.signal,
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        if (response.status === 429) {
          return res.status(429).json({
            success: false,
            message: "OpenRouter rate limit reached. Wait a moment and try again.",
            code: "RATE_LIMITED",
          });
        }

        if (response.status === 401 || response.status === 403) {
          return res.status(502).json({
            success: false,
            message: "OpenRouter rejected the API key. Check server/.env.",
            code: "OPENROUTER_AUTH_ERROR",
          });
        }

        const providerMessage =
          data?.error?.message || data?.message || "OpenRouter request failed.";

        return res.status(502).json({
          success: false,
          message: `AI provider error: ${providerMessage}`,
          code: "OPENROUTER_ERROR",
        });
      }

      const reply = extractReply(data);

      if (reply) {
        return res.status(200).json({
          success: true,
          data: {
            message: reply,
            model: data.model || model,
          },
        });
      }
    }

    return res.status(502).json({
      success: false,
      message:
        "OpenRouter completed but returned no text answer. Please try again; this free model may be temporarily unavailable.",
      code: "EMPTY_RESPONSE",
    });
  } catch (error) {
    return res.status(error.name === "AbortError" ? 504 : 500).json({
      success: false,
      message:
        error.name === "AbortError"
          ? "AI request timed out."
          : "Could not load incidents or generate an AI response.",
    });
  } finally {
    clearTimeout(timeout);
  }
};
