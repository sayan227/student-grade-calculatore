export async function onRequestPost({ request, env }) {
  try {
    if (!env.GEMINI_API_KEY) {
      return Response.json({ error: "Cloudflare-та GEMINI_API_KEY Secret орнатылмаған." }, { status: 500 });
    }
    const body = await request.json();
    const question = typeof body.question === "string" ? body.question.trim() : "";
    if (!question) return Response.json({ error: "Сұрақ бос." }, { status: 400 });
    if (question.length > 4000) return Response.json({ error: "Сұрақ 4000 таңбадан аспасын." }, { status: 400 });

    const input = "Сен Қазақстан студенттеріне арналған оқу кеңесшісісің. Қазақ тілінде қарапайым, нақты жауап бер. Бағалау ережесі оқу орнына қарай өзгеретінін ескерт. Сұрақ: " + question;
    const upstream = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
      body: JSON.stringify({ model: "gemini-3.8-flash", input, generation_config: { thinking_level: "low" } })
    });
    const data = await upstream.json();
    if (!upstream.ok) return Response.json({ error: data.error?.message || "Gemini API қатесі." }, { status: upstream.status });
    let answer = data.output_text || "";
    if (!answer && Array.isArray(data.steps)) {
      answer = data.steps.filter(s => s.type === "model_output").flatMap(s => s.content || [])
        .filter(p => p.type === "text").map(p => p.text || "").join("\\n");
    }
    if (!answer) return Response.json({ error: "Gemini жауап қайтармады." }, { status: 502 });
    return Response.json({ answer });
  } catch (e) {
    return Response.json({ error: "Сервер қатесі: " + (e.message || "белгісіз") }, { status: 500 });
  }
}
