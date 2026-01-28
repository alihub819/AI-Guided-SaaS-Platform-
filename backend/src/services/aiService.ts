import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface GuidanceRequest {
  projectTitle: string;
  step: number;
  currentData: Record<string, any>;
  question?: string;
}

export async function getAIGuidance(request: GuidanceRequest): Promise<string> {
  try {
    const { projectTitle, step, currentData, question } = request;

    const systemPrompt = `You are an AI consultant helping users build software projects through a guided consultation process. 
Provide helpful, clear, and actionable guidance based on the consultation step and any data already collected.`;

    const userPrompt = `Project: ${projectTitle}
Current Step: ${step}
Data collected so far: ${JSON.stringify(currentData, null, 2)}
${question ? `User's question: ${question}` : ''}

Please provide guidance for this consultation step. Be concise, helpful, and guide the user toward completing their project requirements.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      max_tokens: 500,
      temperature: 0.7,
    });

    return completion.choices[0]?.message?.content || 'Unable to generate guidance at this time.';
  } catch (error) {
    console.error('OpenAI API error:', error);
    // Fallback guidance if API fails
    return `For step ${step}, please provide the necessary information about your project requirements. 
    ${question ? `Regarding your question: ${question} - Please provide more details so we can assist you better.` : ''}`;
  }
}
