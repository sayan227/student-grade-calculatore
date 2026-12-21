export async function onRequestPost({ request, env }) {
    try {
        if (!env.AI) {
            return Response.json({
                error: "AI байланысы табылмады."
            }, { status: 500 });
        }

        const body = await request.json();
        const question = body.question?.trim();

        if (!question) {
            return Response.json({
                error: "Сұрақ енгізіңіз."
            }, { status: 400 });
        }

        const result = await env.AI.run(
            "@cf/google/gemma-4-26b-a4b-it",
            {
                messages: [
                    {
                        role: "system",
                        content: `
Сен SmartCalc AI оқу көмекшісісің.

Жауап беру ережелері:
1. Тек қойылған сұраққа жауап бер.
2. Қатысы жоқ мәлімет қоспа.
3. Қазақ тілінде жауап бер.
4. Қысқа әрі нақты түсіндір.
5. Есеп болса, шығарылу жолын көрсет.
6. Соңында нақты жауабын жаз.
7. Теория болса, анықтамасы мен қысқа мысалын бер.
8. ###, **, $$, \`\`\` сияқты белгілерді қолданба.
9. Формулаларды қарапайым мәтінмен жаз.
10. Қажетсіз тақырыптар мен ұзақ кіріспе жазба.
11. Сұрақ түсініксіз болса, нақтылау сұрағын қой.

Жауап студентке түсінікті және сауатты болсын.
`
                    },
                    {
                        role: "user",
                        content: question
                    }
                ],
                max_tokens: 350,
                chat_template_kwargs: {
                    enable_thinking: false
                }
            }
        );

        let reply =
            result?.choices?.[0]?.message?.content ||
            result?.response ||
            "";

        // Артық форматтау белгілерін тазалау
        reply = reply
            .replace(/```[\s\S]*?```/g, "")
            .replace(/\$\$([\s\S]*?)\$\$/g, "$1")
            .replace(/\$([^$]+)\$/g, "$1")
            .replace(/^#{1,6}\s*/gm, "")
            .replace(/\*\*(.*?)\*\*/g, "$1")
            .replace(/\*(.*?)\*/g, "$1")
            .replace(/__(.*?)__/g, "$1")
            .replace(/`([^`]+)`/g, "$1")
            .replace(/\n{3,}/g, "\n\n")
            .trim();

        return Response.json({
            reply: reply || "AI жауап қайтара алмады."
        });

    } catch (error) {
        return Response.json({
            error: "AI қатесі: " + error.message
        }, { status: 500 });
    }
}
