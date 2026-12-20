export async function onRequestPost({ request, env }) {
    try {
        // AI байланысын тексеру
        if (!env.AI) {
            return Response.json({
                error: "AI қосылмаған. Cloudflare Bindings бөлімінен AI байланысын тексер."
            }, { status: 500 });
        }

        // Сұрақты қабылдау
        const body = await request.json();
        const question = body.question?.trim();

        if (!question) {
            return Response.json({
                error: "Сұрағыңды жаз."
            }, { status: 400 });
        }

        // Workers AI моделіне сұрау жіберу
        const result = await env.AI.run(
            "@cf/google/gemma-4-26b-a4b-it",
            {
                messages: [
                    {
                        role: "system",
                        content: "Сен SmartCalc AI оқу көмекшісісің. Қазақстан студенттеріне көмектесесің. Қазақ тілінде қысқа, түсінікті және нақты жауап бер. Математика, ағылшын тілі, тарих және басқа пәндер бойынша көмектес. Есептерді қадамдап түсіндір, артық ақпарат қоспа."
                    },
                    {
                        role: "user",
                        content: question
                    }
                ],
                max_tokens: 500
            }
        );

        // Жауапты сайтқа қайтару
        return Response.json({
            reply: result.response || "Жауап алынбады. Қайта сұрап көр."
        });

    } catch (error) {
        return Response.json({
            error: "AI қатесі: " + error.message
        }, { status: 500 });
    }
}
