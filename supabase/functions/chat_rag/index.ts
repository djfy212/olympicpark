import "jsr:@supabase/functions-js/edge-runtime.d.ts";

/* ----------------------------------------------------
   CORS 설정
---------------------------------------------------- */
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

/* ----------------------------------------------------
   타입 정의
---------------------------------------------------- */
interface ChatRequest {
  message: string;
}

/* ----------------------------------------------------
   Timeout 유틸리티 (LLM 호출 안정화)
---------------------------------------------------- */
function timeout(ms: number, promise: Promise<any>) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("timeout")), ms);
    promise
      .then((res) => {
        clearTimeout(timer);
        resolve(res);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

/* ----------------------------------------------------
   문자열 normalize (성능 최적화)
---------------------------------------------------- */
function normalize(text: string): string {
  return text
    ?.toLowerCase()
    .replace(/\s+/g, "")
    .replace(/[^가-힣a-z0-9]/g, ""); // 한국어 + 영문 + 숫자만 남김
}

/* ----------------------------------------------------
   Main Handler
---------------------------------------------------- */
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: cors });
  }

  console.log("🔥 chat_rag 실행됨");

  try {
    const { message }: ChatRequest = await req.json();

    if (!message) {
      return new Response(JSON.stringify({ reply: "질문을 입력해 주세요." }), {
        headers: cors,
      });
    }

    /* ----------------------------------------------------
       환경변수 로드
    ---------------------------------------------------- */
    const groqKey = Deno.env.get("GROQ_API_KEY");
    const projectUrl = Deno.env.get("SUPABASE_URL");
    const serviceKey = Deno.env.get("SERVICE_ROLE_KEY");

    if (!groqKey || !projectUrl || !serviceKey) {
      console.log("❌ 환경 변수 누락");
      return new Response(JSON.stringify({ reply: "서버 설정 오류" }), {
        headers: cors,
      });
    }

    /* ----------------------------------------------------
       FAQ 조회 (최적화된 select)
    ---------------------------------------------------- */
    const faqRes = await fetch(
      `${projectUrl}/rest/v1/faq?select=id,title,content,category`,
      {
        headers: {
          apikey: serviceKey,
          Authorization: `Bearer ${serviceKey}`,
        },
      }
    );

    if (!faqRes.ok) {
      console.log("❌ FAQ 조회 실패", await faqRes.text());
      return new Response(
        JSON.stringify({ reply: "FAQ 데이터를 불러올 수 없습니다." }),
        { headers: cors }
      );
    }

    const faqList = await faqRes.json();
    console.log("📄 FAQ 개수:", faqList.length);

    /* ----------------------------------------------------
       Normalize 기반 문자열 매칭
    ---------------------------------------------------- */
    const userNorm = normalize(message);

    const candidates = faqList.filter((f: any) => {
      const titleNorm = normalize(f.title ?? "");
      const contentNorm = normalize(f.content ?? "");

      return (
        titleNorm.includes(userNorm) ||
        userNorm.includes(titleNorm) ||
        contentNorm.includes(userNorm) ||
        userNorm.includes(contentNorm)
      );
    });

    console.log("✨ 매칭된 FAQ:", candidates.length);

    const topFaq = candidates[0] ?? null;

    /* ----------------------------------------------------
       LLM 프롬프트 구성
    ---------------------------------------------------- */
    const systemPrompt = `
당신은 올림픽공원 안내 도우미 '백호돌이'입니다.
사용자의 질문에 대해 FAQ 내용을 기반으로 정확하고 친절하게 대답하세요.
너무 길지 않고 명확하게 설명하세요.
    `.trim();

    const userPrompt = topFaq
      ? `
사용자 질문: "${message}"

다음 FAQ 정보를 참고해 답변하세요:
- 질문: ${topFaq.title}
- 답변: ${topFaq.content}
        `.trim()
      : `
FAQ에서 관련 내용을 찾지 못했습니다.
사용자 질문: "${message}"
가능한 최대한 도움을 주세요.
        `.trim();

    /* ----------------------------------------------------
       Groq LLM 호출 (timeout 적용)
    ---------------------------------------------------- */
    const llmRes = await timeout(
      4500, // 4.5초 안에 응답 없으면 abort
      fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${groqKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "llama-3.1-8b-instant",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.4,
        }),
      })
    );

    const llmData = await llmRes.json();

    if (!llmRes.ok) {
      console.log("❌ LLM 오류:", llmData);
      return new Response(JSON.stringify({ reply: "답변 생성 실패" }), {
        headers: cors,
      });
    }

    const reply = llmData.choices?.[0]?.message?.content ?? "답변 생성 오류";

    return new Response(JSON.stringify({ reply }), { headers: cors });
  } catch (err) {
    console.error("🔥 Edge Function Error:", err);
    return new Response(
      JSON.stringify({ reply: "서버 처리 중 오류가 발생했습니다." }),
      {
        status: 500,
        headers: cors,
      }
    );
  }
});
