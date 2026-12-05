export async function onRequestPost({ request, env }) {
  try {
    if (!env.GEMINI_API_KEY) {
      return Response.json(
        { error: "GEMINI_API_KEY кілті орнатылмаған." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const question = String(body.question || "").trim();

    if (!question) {
      return Response.json(
        { error: "Сұрақ бос." },
        { status: 400 }
      );
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": env.GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
 text: `Сен SmartCalc AI атты студент көмекшісісің.

Ережелер:
1. Тек сұраққа қатысты жауап бер.
2. Қажетсіз кіріспе, артық түсіндірме және қайталанатын сөздер қоспа.
3. Математика есептерінде қысқа шешу жолы мен нақты жауапты көрсет.
4. Қарапайым сұрақтарға 1-3 сөйлеммен жауап бер.
5. Қазақ тілінде қарапайым әрі түсінікті жаз.
6. Пайдаланушы сұрамаған ақпаратты қоспа.

Студенттің сұрағы: ${question}`             
            }]
          }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return Response.json({
        error: data.error?.message || "Gemini API қатесі."
      }, { status: response.status });
    }

    const answer = data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "").join("\n");

    if (!answer) {
      return Response.json(
        { error: "Жауап алынбады." },
        { status: 502 }
      );
    }

    return Response.json({ reply: answer });

  } catch (error) {
    return Response.json({
      error: "Сервер қатесі: " + error.message
    }, { status: 500 });
  }
}
