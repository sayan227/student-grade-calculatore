    if (!apiKey) {
        return Response.json({
            error: "OPENAI_API_KEY Secret табылмады."
        }, { status: 500 });
    }

    const body = await context.request.json();
    const question = typeof body.question === "string"
        ? body.question.trim()
        : "";

    if (!question) {
        return Response.json({
            error: "Сұрақ бос."
        }, { status: 400 });
    }

    const upstream = await fetch(
        "https://api.openai.com/v1/responses",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: "gpt-4.1-mini",
                instructions: "Сен Қазақстан студенттеріне арналған оқу көмекшісісің. Қазақ тілінде қысқа, қарапайым және нақты жауап бер. Артық түсіндірме қоспа.",
                input: question,
                max_output_tokens: 500
            })
        }
    );

    const data = await upstream.json();

    if (!upstream.ok) {
        return Response.json({
            error: data.error?.message || "OpenAI қатесі."
        }, { status: upstream.status });
    }

    const reply = data.output_text || "Жауап алынбады.";

    return Response.json({ reply });

} catch (e) {
    return Response.json({
        error: "Сервер қатесі: " + e.message
    }, { status: 500 });
}
