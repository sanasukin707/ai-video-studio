
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.AGNES_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "AGNES_API_KEY is not configured"
    });
  }

  const { prompt, seconds = "5" } = req.body || {};

  if (typeof prompt !== "string" || !prompt.trim()) {
    return res.status(400).json({
      error: "Введите описание видео"
    });
  }

  if (!["4", "5", "6", "7", "8", "9", "10", "11", "12"].includes(String(seconds))) {
    return res.status(400).json({
      error: "Недопустимая длительность"
    });
  }

  try {
    const response = await fetch(
      "https://apihub.agnes-ai.com/v1/videos",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "agnes-video-2.5-flash",
          prompt: prompt.trim(),
          mode: "text",
          seconds: String(seconds),
          size: "720P",
          aspect_ratio: "9:16",
          n: 1
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error || data.message || "Ошибка Agnes AI"
      });
    }

    return res.status(200).json(data);

  } catch (error) {
    return res.status(500).json({
      error: "Не удалось связаться с Agnes AI"
    });
  }
}
