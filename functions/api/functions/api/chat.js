export async function onRequestPost(context) {
    try {
        const apiKey = context.env.GEMINI_API_KEY;
        if (!apiKey) {
            return Response.json({ error: "Cloudflare-де GEMINI_API_KEY Secret орнатылмаған." }, { status: 500 });
        }

        const body = await context.request.json();
        const question = typeof body.question === "string" ? body.question.trim() : "";
        
        if (!question) {
            return Response.json({ error: "Сұрақ бос." }, { status: 400 });
        }

        // Gemini-1.5-flash моделіне сұраныс жіберу
        const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;

        const upstream = await fetch(geminiUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{ parts: [{ text: "Сен студенттерге арналған көмекшісің. Қысқа әрі нақты жауап бер: " + question }] }]
            })
        });

        const data = await upstream.json();

        if (!upstream.ok) {
            return Response.json({ error: data.error?.message || "Gemini қате қайтарды." }, { status: 500 });
        }

        const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "Жауап алынбады.";

        return Response.json({ reply });

    } catch (e) {
        return Response.json({ error: "Сервер қатесі: " + e.message }, { status: 500 });
    }
}
