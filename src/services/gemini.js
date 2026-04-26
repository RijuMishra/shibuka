export async function analyzeEmergency(text) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `Analyze this emergency and respond ONLY in JSON format like this:
{
  "type": "Fire/Medical/Security",
  "priority": "High/Medium/Low",
  "actions": ["action1", "action2"]
}

Emergency: ${text}`,
              },
            ],
          },
        ],
      }),
    }
  );

  const data = await response.json();

  let raw =
    data.candidates?.[0]?.content?.parts?.[0]?.text || "";

  // 🔥 Clean JSON (important fix)
  raw = raw.replace(/```json/g, "").replace(/```/g, "").trim();

  try {
    return JSON.parse(raw);
  } catch (e) {
    console.error("Parsing failed:", raw);

    return {
      type: "Unknown",
      priority: "Medium",
      actions: ["Check situation manually"],
    };
  }
}