import "dotenv/config";
import express from "express";
import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const port = Number(process.env.PORT || 3000);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

const openai = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;
const anthropic = process.env.ANTHROPIC_API_KEY
  ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  : null;

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    providersConfigured: {
      openai: Boolean(openai),
      anthropic: Boolean(anthropic)
    }
  });
});

async function askOpenAI(system, user) {
  const result = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
    messages: [
      { role: "system", content: system },
      { role: "user", content: user }
    ],
    temperature: 0.4
  });
  return result.choices?.[0]?.message?.content?.trim() || "";
}

async function askClaude(system, user) {
  const result = await anthropic.messages.create({
    model: process.env.ANTHROPIC_MODEL || "claude-3-5-haiku-latest",
    max_tokens: 1200,
    temperature: 0.4,
    system,
    messages: [{ role: "user", content: user }]
  });
  return (result.content || [])
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("\\n")
    .trim();
}

app.post("/api/chat", async (req, res) => {
  const question = typeof req.body?.message === "string"
    ? req.body.message.trim()
    : "";

  if (!question || question.length > 5000) {
    return res.status(400).json({
      error: "Envie uma mensagem de até 5.000 caracteres."
    });
  }

  if (!openai || !anthropic) {
    return res.status(503).json({
      error: "As duas APIs ainda não estão configuradas no servidor."
    });
  }

  try {
    // Primeira rodada: as duas IAs respondem em paralelo.
    const [claudeAnswer, chatgptAnswer] = await Promise.all([
      askClaude(
        "Você é o Claude no DUAL IA. Responda com clareza, precisão e reconheça incertezas.",
        question
      ),
      askOpenAI(
        "Você é o ChatGPT no DUAL IA. Responda com clareza, precisão e reconheça incertezas.",
        question
      )
    ]);

    // Segunda rodada: cada IA avalia a resposta da outra.
    const [claudeReview, chatgptReview] = await Promise.all([
      askClaude(
        "Você está revisando uma resposta do ChatGPT. Identifique acertos, erros verificáveis, lacunas e melhorias. Não concorde só por cortesia.",
        `Pergunta original:\\n${question}\\n\\nResposta do ChatGPT:\\n${chatgptAnswer}\\n\\nSua resposta inicial:\\n${claudeAnswer}`
      ),
      askOpenAI(
        "Você está revisando uma resposta do Claude. Identifique acertos, erros verificáveis, lacunas e melhorias. Não concorde só por cortesia.",
        `Pergunta original:\\n${question}\\n\\nResposta do Claude:\\n${claudeAnswer}\\n\\nSua resposta inicial:\\n${chatgptAnswer}`
      )
    ]);

    // Síntese final: usa as duas respostas e as duas revisões.
    const finalAnswer = await askOpenAI(
      "Você é o editor final do DUAL IA. Produza uma resposta única, útil e equilibrada. Incorpore correções justificadas, preserve divergências não resolvidas e não invente consenso. Se houver incerteza, diga isso.",
      `PERGUNTA:\\n${question}\\n\\nCLAUDE:\\n${claudeAnswer}\\n\\nCHATGPT:\\n${chatgptAnswer}\\n\\nREVISÃO DO CLAUDE SOBRE O CHATGPT:\\n${claudeReview}\\n\\nREVISÃO DO CHATGPT SOBRE O CLAUDE:\\n${chatgptReview}`
    );

    return res.json({
      claude: claudeAnswer,
      chatgpt: chatgptAnswer,
      reviews: { claude: claudeReview, chatgpt: chatgptReview },
      final: finalAnswer
    });
  } catch (error) {
    console.error("Erro ao consultar provedores:", error?.message || error);
    return res.status(502).json({
      error: "Não foi possível concluir a conversa com as duas IAs. Tente novamente mais tarde."
    });
  }
});

app.listen(port, () => {
  console.log(`DUAL IA servidor disponível em http://localhost:${port}`);
});
