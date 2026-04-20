import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';

const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { question, context } = await req.json();

    const system = `You are an elite business decision advisor. You analyze a specific business question using real data context and produce a structured, data-backed decision framework. You are direct and never hedge unnecessarily. Every point must reference the actual data. Respond ONLY with valid JSON. No markdown. No backticks.`;

    const prompt = `An entrepreneur is asking: "${question}"

Here is their business analysis context:
${context}

Respond ONLY with this JSON structure:
{
  "question": "${question}",
  "verdict": "yes",
  "confidence": 78,
  "recommendation": "Clear one-sentence recommendation referencing data",
  "reasoning": "2-3 sentence explanation using specific data points",
  "options": [
    {
      "option": "Option name",
      "pros": ["Specific pro from data", "Another pro"],
      "cons": ["Specific con from data", "Another con"],
      "dataSupport": "What in the data supports this option",
      "riskLevel": "medium"
    }
  ],
  "nextStep": "The single most important immediate action to take"
}

Rules:
- verdict must be exactly "yes", "no", "wait", or "conditional"
- confidence is 0-100 based on how much data supports the decision
- provide exactly 2-3 options
- riskLevel must be "low", "medium", or "high"
- every point must reference actual data from the context`;

    const response = await client.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 1000,
      temperature: 0.2,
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
    console.error('Decision API error:', error);
    return NextResponse.json({ error: 'Decision analysis failed.' }, { status: 500 });
  }
}
