const express = require('express');
const fetch = require('node-fetch');
const router = express.Router();

router.post('/symptom-checker', async (req, res) => {
  const history = req.body.history || [];
  const API_KEY = process.env.GEMINI_API_KEY || '';
  const MODEL_NAME = process.env.GEMINI_MODEL_NAME || 'gemini-2.5-flash-preview-09-2025';

  if (!API_KEY) {
    // Return a simulated helpful response
    const last = history.slice(-1)[0]?.text || '';
    const answer = `Based on your symptoms ("${last}"), here are some possible causes:\n- Viral infection (e.g., flu, cold)\n- Bacterial infection\n- Allergies or other common conditions\n\nRecommended next steps:\n- Rest and monitor your symptoms\n- Book a GP appointment if symptoms persist or worsen\n- If you experience severe symptoms, seek emergency care immediately.`;
    const disclaimer = '\n\nDISCLAIMER: I am an AI and cannot provide a medical diagnosis. Please consult a qualified doctor.';
    return res.json({ text: answer + disclaimer });
  }

  // Proxy to Gemini if key is configured
  try {
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${API_KEY}`;
    const systemInstruction = "You are 'AfyaBot', a non-diagnostic, friendly AI symptom checker for a Kenyan hospital. Answer the user's symptoms in a clear, friendly, and well-formatted way. At the END of your answer, append this disclaimer: 'DISCLAIMER: I am an AI and cannot provide a medical diagnosis. Please consult a qualified doctor.' Provide possible (non-definitive) causes and a triage recommendation.";

    const payload = {
      contents: history.map(msg => ({ role: msg.role === 'user' ? 'user' : 'model', parts: [{ text: msg.text }] })),
      systemInstruction: { parts: [{ text: systemInstruction }] }
    };

    const resp = await fetch(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    const data = await resp.json();
    let text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const disclaimer = 'DISCLAIMER: I am an AI and cannot provide a medical diagnosis. Please consult a qualified doctor.';
    // If Gemini only returns the disclaimer or empty, use a fallback answer
    const last = history.slice(-1)[0]?.text || '';
    const fallback = `Based on your symptoms ("${last}"), here are some possible causes:\n- Viral infection (e.g., flu, cold)\n- Bacterial infection\n- Allergies or other common conditions\n\nRecommended next steps:\n- Rest and monitor your symptoms\n- Book a GP appointment if symptoms persist or worsen\n- If you experience severe symptoms, seek emergency care immediately.`;
    // Remove leading disclaimer if present
    if (text.startsWith(disclaimer)) {
      text = text.replace(disclaimer, '').trim();
      text = text + '\n\n' + disclaimer;
    }
    // If the answer is empty or just the disclaimer (with or without whitespace), use fallback
    const main = text.replace(disclaimer, '').replace(/\s+/g, '').trim();
    if (!main) {
      text = fallback + '\n\n' + disclaimer;
    }
    return res.json({ text });
  } catch (e) {
    console.error('AI proxy error', e);
    return res.status(500).json({ error: 'AI service error' });
  }
});

module.exports = router;
