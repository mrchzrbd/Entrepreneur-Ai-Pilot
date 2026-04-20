import { NextRequest, NextResponse } from 'next/server';
import Groq from 'groq-sdk';

const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const { data } = await req.json();

    if (!data || data.trim().length < 10) {
      return NextResponse.json({ error: 'Please provide more data.' }, { status: 400 });
    }

    const system = `You are an elite business intelligence AI embedded in an entrepreneur's decision-support platform. You analyze raw, messy business data — messages, bookings, financials, customer feedback — and transform it into structured, highly specific insights. 

You think like a combination of a McKinsey analyst, a startup advisor, and a data scientist. You never give generic advice. Every single insight, priority, and action must be directly traceable to the data provided. You are direct, specific, and ruthless about what matters most.

You ALWAYS respond with valid JSON only. No markdown. No backticks. No preamble. Raw JSON only.`;

    const prompt = `Analyze the following entrepreneur business data deeply and respond ONLY with a valid JSON object matching this exact structure. Be extremely specific — reference actual data points, numbers, names, patterns from the text.

JSON structure:
{
  "summary": "3-4 sentence executive summary referencing specific data points",
  "topSignal": "The single most critical finding — must include a specific number or fact from the data",
  "keyMetrics": [
    { "label": "metric name", "value": "specific value from data", "trend": "up" }
  ],
  "insights": [
    { "title": "Specific insight title", "detail": "Detailed explanation referencing actual data", "frequency": "e.g. mentioned 4 times", "category": "Operations|Revenue|Customer|Market|Risk" }
  ],
  "priorities": [
    { "rank": 1, "item": "Specific priority", "urgency": "high", "impact": "Why this matters with data reference", "effort": "low" }
  ],
  "actions": [
    { "action": "Exact specific action to take", "why": "Data-backed reason", "timeframe": "Today|This week|This month", "category": "Revenue|Operations|Customer|Marketing|Investment" }
  ],
  "sentiment": [
    { "period": "Week 1", "score": 65, "label": "neutral", "note": "Specific observation" }
  ],
  "riskFlags": ["Specific risk with data reference"],
  "opportunities": ["Specific opportunity with data reference"],
  "topThemes": ["theme1", "theme2", "theme3"]
}

Rules:
- keyMetrics: 3-5 metrics extracted directly from the data (revenue numbers, booking counts, etc.)
- insights: exactly 4-6 insights
- priorities: exactly 4-5 items ranked 1-5, urgency must be "high"/"medium"/"low", effort must be "low"/"medium"/"high"
- actions: exactly 3 actions with specific timeframes
- sentiment: 2-5 data points if temporal data exists, otherwise 1-2 general points with scores 0-100
- riskFlags: 2-4 specific risks found in data
- opportunities: 2-4 specific opportunities found in data
- topThemes: 3-5 one-word themes

Data to analyze:
---
${data}
---`;

    const response = await client.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 2000,
      temperature: 0.2,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: prompt },
      ],
    });

    const text = response.choices[0]?.message?.content || '';
    const cleaned = text.replace(/```json/gi, '').replace(/```/g, '').trim();

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch {
      const match = cleaned.match(/\{[\s\S]*\}/);
      if (match) {
        try { parsed = JSON.parse(match[0]); }
        catch { return NextResponse.json({ error: 'AI response parsing failed. Please try again.' }, { status: 500 }); }
      } else {
        return NextResponse.json({ error: 'AI response parsing failed. Please try again.' }, { status: 500 });
      }
    }

    return NextResponse.json(parsed);
  } catch (error) {
    console.error('Analyze API error:', error);
    return NextResponse.json({ error: 'Analysis failed. Please try again.' }, { status: 500 });
  }
}
