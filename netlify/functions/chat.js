const fs = require("fs");
const path = require("path");
const OpenAI = require("openai");

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const headers = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
};

exports.handler = async (event) => {
  // GET: 生存確認
  if (event.httpMethod === "GET") {
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ reply: "Function is alive ✅" }),
    };
  }

  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: "Method not allowed" }),
    };
  }

  try {
    const body = JSON.parse(event.body || "{}");
    const message = body.message;

    if (!message) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: "Message is required" }),
      };
    }

    // 🔑 system prompt を「実行時」に読む
    let systemPrompt = "";
    try {
      systemPrompt = fs.readFileSync(
        path.join(__dirname, "system.txt"),
        "utf8"
      );
    } catch (e) {
      console.warn("system.txt not found, fallback to default prompt");
      systemPrompt =
        "You are a polite Japanese bicycle concierge helping customers choose bikes.";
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
