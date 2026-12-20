export async function onRequestPost({ request, env }) {
    try {
        if (!env.AI) {
            return Response.json({
                error: "AI байланысы табылмады. Cloudflare Bindings бөлімін тексер."
            }, { status: 500 });
        }

        const body = await request.json();
        const question = body.question?.trim();

        if (!question) {
            return Response.json({
                error: "Сұрақ бос. Сұрағыңды жаз."
            }, { status: 400 });
        }

        const result = await env.AI.run(
            "@cf/google/gemma-4-26b-a4b-it",
            {
                messages: [
                    {
                        role: "system",
                        content: "Сен SmartCalc AI оқу көмекшісісің. Қазақстан студенттеріне қазақ тілінде қысқа, түсінікті және нақты жауап бер. Математика, ағылшын тілі, тарих және басқа пәндер бойынша көмектес. Есептерді қадамдап түсіндір. Артық ақпарат қоспа."
                    },
                    {
                        role: "user",
                        content: question
                    }
                ],
                max_tokens: 500,
                chat_template_kwargs: {
                    enable_thinking: false
                }
            }
        );

        const reply =
            result?.choices?.[0]?.message?.content ||
            result?.response ||
            result?.choices?.[0]?.message?.reasoning ||
            "AI жауап қайтара алмады.";

        return Response.json({ reply });

    } catch (error) {
        return Response.json({
            error: "AI қатесі: " + error.message
        }, { status: 500 });
    }
}
