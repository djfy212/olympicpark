import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  console.log("🔥 Chat LLM Function invoked");

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { message } = await req.json();

    if (!message) {
      return new Response(JSON.stringify({ reply: "질문을 입력해 주세요." }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const groqKey = Deno.env.get("GROQ_API_KEY");
    if (!groqKey) {
      console.log("❌ GROQ_API_KEY missing");
      return new Response(JSON.stringify({ reply: "API 키 오류" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // -----------------------------
    //  단순 LLM 호출 (RAG 없음)
    // -----------------------------
    const systemPrompt = `
당신은 올림픽공원 안내 도우미 '백호돌이'입니다.
친절하고 정확하게 안내하세요.
답변은 존댓말을 사용하세요.
    `.trim();

    const llmRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${groqKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message },
        ],
        temperature: 0.3,
      }),
    });

    const llmJson = await llmRes.json();
    console.log("🔍 Groq Response:", llmJson);

    const reply =
      llmJson.choices?.[0]?.message?.content ??
      "답변을 생성하지 못했습니다.";

    return new Response(JSON.stringify({ reply }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("❌ Chat LLM Error:", err);
    return new Response(JSON.stringify({ reply: "서버 오류가 발생했습니다." }), {
      status: 500,
      headers: corsHeaders,
    });
  }
});
