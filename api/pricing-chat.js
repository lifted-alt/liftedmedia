export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { message } = req.body || {};
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ reply: "חסר מפתח GEMINI_API_KEY בשרת." });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: String(message || "") }] }]
        })
      }
    );

    const data = await response.json();
    console.log("GEMINI_DATA:", JSON.stringify(data, null, 2));

    if (!response.ok) {
      return res.status(response.status).json({
        reply: data?.error?.message || "שגיאה מול Gemini API."
      });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "לא הצלחתי לנסח תשובה כרגע, אפשר לנסות שוב או לפנות לצוות.";

    return res.status(200).json({ reply });
  } catch (err) {
    console.error("HANDLER_ERROR:", err);
    return res.status(500).json({ error: "Server error" });
  }
}
