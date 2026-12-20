export async function onRequestPost(context) {
    try {
        const apiKey = context.env.OPENAI_API_KEY;

        if (!apiKey) {
            return Response.json(
                { error: "OPENAI_API_KEY құпия кілті табылмады." },
                { status: 500 }
            );
        }

        const body = await context.request.json();
        const question = typeof body.question === "string"
            ? body.question.trim()
            : "";

        if (!question) {
            return Response.json(
                { error: "Сұрақ бос." },
                { status: 400 }
            );
        }

        const response = await fetch(
            "https://api.openai.com/v1/responses",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${apiKey}`
                },
                body: JSON.stringify({
                    model: "gpt-4.1-mini",
                    instructions:
                        "Сен Қазақстан студенттеріне арналған оқу көмекшісісің. Қазақ тілінде қарапайым, қысқа әрі нақты жауап бер. Қажетсіз ұзақ түсіндірме жазба.",
                    input: question,
                    max_output_tokens: 500
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            return Response.json(
                { error: data.error?.message || "AI қатесі." },
                { status: response.status }
            );
        }

        return Response.json({
            reply: data.output_text || "Жауап алынбады."
        });

    } catch (error) {
        return Response.json(
            { error: "Сервер қатесі: " + error.message },
            { status: 500 }
        );
    }
}
