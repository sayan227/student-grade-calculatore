export async function onRequestPost({ request, env }) {
    try {
        if (!env.AI) {
            return Response.json({
                error: "Workers AI қосылмаған. Cloudflare Bindings бөлімін тексеріңіз."
            }, { status: 500 });
        }

        const body = await request.json();
        const question = body.question?.trim();

        if (!question) {
            return Response.json({
                error: "Сұрақ бос."
            }, { status: 400 });
        }

        const result = await env.AI.run(
            "@cf/meta/llama-3.1-8b-instruct",
            {
                messages: [
                    {
                        role: "system",
                        content: "Сен SmartCalc AI атты Қазақстан студенттеріне арналған оқу көмекшісісің. Қазақ тілінде қысқа, қарапайым және нақты жауап бер. Математика, ағылшын тілі және басқа пәндер бойынша көмектес."
                    },
                    {
                        role: "user",
                        content: question
                    }
                ],
                max_tokens: 500
            }
        );

        return Response.json({
            reply: result.response || "Жауап алынбады."
        });

    } catch (error) {
        return Response.json({
            error: "AI қатесі: " + error.message
        }, { status: 500 });
    }
}
