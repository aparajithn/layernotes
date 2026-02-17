import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const SYSTEM_PROMPT = `You are a technical communication expert. You receive raw technical release notes and translate them into three distinct formats for different audiences. 

Return ONLY valid JSON with exactly these three fields:
- "developer": Detailed technical notes for developers and engineers. Keep technical specifics, version numbers, API changes, deprecation warnings, CVEs. Use plain text with clear sections. Be comprehensive and precise.
- "user": User-friendly release notes for end users and customers. Focus on what changed for them, benefits, new capabilities. No jargon. Warm, positive tone. Use bullet points starting with action verbs or benefit phrases.
- "executive": A concise executive summary for leadership and stakeholders. Focus on business impact, risk reduction, performance improvements, and strategic direction. 3-5 bullet points maximum. No technical jargon. Quantify impact where possible.`;

export async function POST(req: NextRequest) {
  try {
    const { notes } = await req.json();

    if (!notes || typeof notes !== "string" || notes.trim().length < 10) {
      return NextResponse.json(
        { error: "Please provide at least 10 characters of release notes." },
        { status: 400 }
      );
    }

    if (notes.length > 10000) {
      return NextResponse.json(
        { error: "Release notes are too long. Please limit to 10,000 characters." },
        { status: 400 }
      );
    }

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Translate these release notes for all three audiences:\n\n${notes}`,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.4,
      max_tokens: 2000,
    });

    const raw = completion.choices[0]?.message?.content;
    if (!raw) {
      throw new Error("Empty response from AI");
    }

    const parsed = JSON.parse(raw);

    if (!parsed.developer || !parsed.user || !parsed.executive) {
      throw new Error("Invalid response format from AI");
    }

    return NextResponse.json({
      developer: parsed.developer,
      user: parsed.user,
      executive: parsed.executive,
    });
  } catch (err: unknown) {
    console.error("Translation error:", err);
    const message = err instanceof Error ? err.message : "Translation failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
