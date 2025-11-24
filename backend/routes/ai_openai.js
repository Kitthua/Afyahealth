// OpenAI integration for AfyaBot
const express = require('express');
const { OpenAI } = require('openai');
const router = express.Router();

router.post('/symptom-checker', async (req, res) => {
  const history = req.body.history || [];
  const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';
  const disclaimer = 'DISCLAIMER: I am an AI and cannot provide a medical diagnosis. Please consult a qualified doctor.';

  if (!OPENAI_API_KEY) {
    // Fallback if no key
    const last = history.slice(-1)[0]?.text || '';
    const answer = `Based on your symptoms ("${last}"), here are some possible causes:\n- Viral infection (e.g., flu, cold)\n- Bacterial infection\n- Allergies or other common conditions\n\nRecommended next steps:\n- Rest and monitor your symptoms\n- Book a GP appointment if symptoms persist or worsen\n- If you experience severe symptoms, seek emergency care immediately.`;
    return res.json({ text: answer + '\n\n' + disclaimer });
  }

  try {
    const openai = new OpenAI({ apiKey: OPENAI_API_KEY });
    // Build conversation for OpenAI
    const messages = [
      { role: 'system', content: `You are 'AfyaBot', a non-diagnostic, friendly AI symptom checker for a Kenyan hospital. Answer the user's symptoms in a clear, friendly, and well-formatted way. At the END of your answer, append this disclaimer: '${disclaimer}' Provide possible (non-definitive) causes and a triage recommendation.` },
      ...history.map(msg => ({ role: msg.role, content: msg.text }))
    ];
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages,
      max_tokens: 400,
      temperature: 0.7
    });
    let text = completion.choices?.[0]?.message?.content || '';
    // If only disclaimer or empty, use fallback
    const last = history.slice(-1)[0]?.text || '';
    const fallback = `Based on your symptoms ("${last}"), here are some possible causes:\n- Viral infection (e.g., flu, cold)\n- Bacterial infection\n- Allergies or other common conditions\n\nRecommended next steps:\n- Rest and monitor your symptoms\n- Book a GP appointment if symptoms persist or worsen\n- If you experience severe symptoms, seek emergency care immediately.`;
    const main = text.replace(disclaimer, '').replace(/\s+/g, '').trim();
    if (!main) {
      text = fallback + '\n\n' + disclaimer;
    }
    return res.json({ text });
  } catch (e) {
    console.error('OpenAI proxy error', e);
    // For any OpenAI error, return a helpful fallback response instead
    const last = history.slice(-1)[0]?.text || '';
    const fallback = `Based on your symptoms ("${last}"), here are some possible causes:\n- Viral infection (e.g., flu, cold)\n- Bacterial infection\n- Allergies or other common conditions\n\nRecommended next steps:\n- Rest and monitor your symptoms\n- Book a GP appointment if symptoms persist or worsen\n- If you experience severe symptoms, seek emergency care immediately.`;
    return res.json({ text: fallback + '\n\n' + disclaimer });
  }
});

module.exports = router;
