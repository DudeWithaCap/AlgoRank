const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const authMiddleware = require('../middleware/auth');
const { getTask } = require('../db/tasks');

const router = express.Router();

// Free tier: 15 RPM, so we retry on 429 with backoff
async function generate(prompt, attempt = 1) {
  const ai = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = ai.getGenerativeModel({ model: 'gemini-2.5-flash' });

  console.log(`[Gemini] attempt ${attempt}, prompt length: ${prompt.length} chars`);

  try {
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    console.log(`[Gemini] OK, response length: ${text.length} chars`);
    return text;
  } catch (err) {
    const message = err?.message || String(err);
    const isQuota = message.includes('429') || message.includes('quota') || message.includes('Too Many Requests');
    const isDailyLimit = message.includes('FreeTier') || message.includes('GenerateRequestsPerDay') || message.includes('per_day');

    // Always log full error to terminal
    console.error(`[Gemini] Error (attempt ${attempt}):\n${message}\n`);

    if (isDailyLimit) {
      throw Object.assign(new Error('DAILY_LIMIT'), { code: 'DAILY_LIMIT' });
    }

    if (isQuota && attempt < 3) {
      const delay = attempt * 8000;
      console.log(`[Gemini] Rate limited. Retrying in ${delay / 1000}s...`);
      await new Promise((r) => setTimeout(r, delay));
      return generate(prompt, attempt + 1);
    }

    if (isQuota) {
      throw Object.assign(new Error('RATE_LIMIT'), { code: 'RATE_LIMIT' });
    }

    throw Object.assign(new Error('AI_ERROR'), { code: 'AI_ERROR' });
  }
}

function parseJSON(text) {
  // Strip markdown fences if present
  const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    console.error('[Gemini] JSON parse failed. Raw text:', cleaned.slice(0, 300));
    throw new Error('Invalid JSON from AI');
  }
}

router.post('/task', authMiddleware, (req, res) => {
  const { topic, difficulty, language } = req.body;

  if (!topic || !difficulty || !language) {
    return res.status(400).json({ error: 'topic, difficulty and language are required' });
  }

  console.log(`[/task] topic=${topic} difficulty=${difficulty} language=${language}`);

  const task = getTask(topic, difficulty);
  if (!task) {
    return res.status(404).json({ error: `No tasks found for topic="${topic}" difficulty="${difficulty}"` });
  }

  console.log(`[/task] Serving preset: "${task.title}"`);
  res.json({ ...task, language });
});

router.post('/evaluate', authMiddleware, async (req, res) => {
  const { task, code, language } = req.body;

  if (!task || !code || !language) {
    return res.status(400).json({ error: 'task, code and language are required' });
  }

  console.log(`[/evaluate] language=${language} code_length=${code.length}`);

  const prompt = `You are a strict but fair technical interviewer.
Task: ${task.description}
Language: ${language}
User's solution:
${code}
Evaluate it. Respond ONLY with valid JSON, no markdown:
{"correct":true,"time_complexity":"O(?)","space_complexity":"O(?)","score":0-100,"feedback":"2-3 sentences in Russian","optimal_solution":"code here","optimal_explanation":"explanation in Russian"}`;

  try {
    const text = await generate(prompt);
    const evaluation = parseJSON(text);
    res.json(evaluation);
  } catch (err) {
    console.error('[/evaluate] Final error:', err.code || err.message);
    res.status(503).json({ error: 'AI unavailable', code: err.code || 'AI_ERROR' });
  }
});

router.post('/hint', authMiddleware, async (req, res) => {
  const { task, code } = req.body;

  if (!task || !code) {
    return res.status(400).json({ error: 'task and code are required' });
  }

  console.log(`[/hint] task="${task.title}" code_length=${code.length}`);

  const prompt = `You are a friendly mentor at a technical interview.
Task: ${task.description}
Current code:
${code}
Give ONE hint that guides toward the solution WITHOUT revealing it.
Max 2 sentences in Russian. Respond with plain text only.`;

  try {
    const text = await generate(prompt);
    res.json({ hint: text.trim() });
  } catch (err) {
    console.error('[/hint] Final error:', err.code || err.message);
    res.status(503).json({ error: 'AI unavailable', code: err.code || 'AI_ERROR' });
  }
});

module.exports = router;
