import axios from 'axios';

export const analyzeTicketWithAI = async (subject, description) => {
  const prompt = `Analyze this customer ticket and provide a JSON response with fields:
  "category" (one of: Billing, Technical, Account, General),
  "priority" (one of: Low, Medium, High),
  "summary" (1 sentence summary).

  Subject: ${subject}
  Description: ${description}

  Output ONLY valid JSON string format:
  {"category": "...", "priority": "...", "summary": "..."}`;

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("Gemini API key missing");

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    const response = await axios.post(url, {
      contents: [{ parts: [{ text: prompt }] }]
    });

    const rawText = response.data.candidates[0].content.parts[0].text;
    const cleanJsonText = rawText.replace(/```json|```/g, '').trim();
    const parsedData = JSON.parse(cleanJsonText);

    return {
      category: parsedData.category || 'General',
      priority: ['Low', 'Medium', 'High'].includes(parsedData.priority) ? parsedData.priority : 'Medium',
      summary: parsedData.summary || 'Summary unavailable'
    };
  } catch (error) {
    console.error("AI Triage Fallback Triggered:", error.message);
    return {
      category: 'General',
      priority: 'Medium',
      summary: 'Automated summary failed. Requires manual triage.'
    };
  }
};