export default function handler(req, res) {
  const apiKey = process.env.OPENAI_API_KEY || process.env.LLM_API_KEY || '';
  const body = {
    ok: true,
    service: 'omar-ai-assistant',
    configured: Boolean(apiKey)
  };

  // Provider and model details are shown only while CHATBOT_DEBUG=true is set for a short investigation.
  if (process.env.CHATBOT_DEBUG === 'true') {
    const baseUrl = (process.env.OPENAI_BASE_URL || process.env.LLM_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
    body.provider = (process.env.LLM_PROVIDER || process.env.OPENAI_PROVIDER || 'openai').trim().toLowerCase();
    body.baseUrl = baseUrl;
    body.model = process.env.OPENAI_MODEL || process.env.LLM_MODEL || 'gpt-5-nano';
  }

  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json(body);
}
