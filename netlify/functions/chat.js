const fs = require("fs");
const path = require("path");
const OpenAI = require("openai");

// OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// system prompt（Netlify / local 共通で安全）
const systemPrompt = fs.readFileSync(
  path.join(__dirname, "system.txt"),
  "utf8"
);

// 共通ヘッダー（文字化け防止）
const headers = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
};

exports.handler = async (event) => {
  /* --------------------
   * GET : 動作確認用
   * -------------------- */
  if (event.httpMethod === "GET") {
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        reply: "Function is alive ✅",
      }),
    };
  }

  /* --------------------
   * OPTIONS : CORS対応
   * -------------------- */
  if (event.httpMethod === "OPTIONS") {
    return {
      statusCode: 200,
      headers,
      body: "",
    };
  }

  /* --------------------
   * POST 以外は拒否
   * -------------------- */
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({
        error: "Method not allowed",
      }),
    };
  }

  /* --------------------
   * POST : チャット本体
   * -------------------- */
  try {
    const body = JSON.parse(event.body || "{}");
    const message = body.message;

    if (!message) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({
          error: "Message is required",
        }),
      };
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.4,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message },
      ],
    });

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        reply: completion.choices[0].message.content,
      }),
    };
  } catch (err) {
    console.error("Chat Function Error:", err);

    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: "AI error",
      }),
    };
  }
};
