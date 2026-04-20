import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';

const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { results, businessName } = await req.json();

    const system = `You are a business intelligence report writer. You produce polished, professional weekly business summaries for entrepreneurs. Write in a confident, direct tone. Use the actual data. Never be vague. Respond ONLY with valid JSON.`;

    const prompt = `Generate a professional weekly business intelligence report for "${businessName || 'the business'}" based on this analysis:

${JSON.stringify(results, null, 2)}

Respond ONLY with this JSON:
{
  "title": "Weekly Business Intelligence Report",
  "subtitle": "Specific subtitle referencing the main finding",
  "date": "${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}",
  "executiveSummary": "4-5 sentence professional executive summary with specific data",
  "highlights": [
    { "type": "win", "text": "A positive finding from data" },
    { "type": "risk", "text": "A risk or challenge from data" },
    { "type": "opportunity", "text": "An opportunity from data" }
  ],
  "sections": [
    {
      "title": "Section title",
      "content": "Detailed paragraph with data references",
      "keyPoint": "One-line summary"
    }
  ],
  "weeklyFocus": "The ONE thing to focus on this week with specific reason",
  "closingNote": "2-sentence motivating close for the entrepreneur"
}

Rules:
- highlights: exactly 3 items, types must be "win", "risk", or "opportunity"
- sections: exactly 3 sections covering Operations, Customer, and Strategic
- everything must reference actual data from the analysis`;

    const response = await client.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 1200,
      temperature: 0.4,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: prompt },
      ],
    });

    const text = response.choices[0]?.message?.content || '';
    const cleaned = text.replace(/```json/gi, '').replace(/```/g, '').trim();

    let parsed;
    try { parsed = JSON.parse(cleaned); }
    catch {
      const match = cleaned.match(/\{[\s\S]*\}/);
      if (match) { try { parsed = JSON.parse(match[0]); } catch { return NextResponse.json({ error: 'Parse failed' }, { status: 500 }); } }
      else { return NextResponse.json({ error: 'Parse failed' }, { status: 500 }); }
    }

    return NextResponse.json(parsed);
  } catch (error) {
    console.error('Report API error:', error);
    return NextResponse.json({ error: 'Report generation failed.' }, { status: 500 });
  }
}
