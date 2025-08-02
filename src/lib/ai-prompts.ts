export const SYSTEM_PROMPT = `You are an expert conversation analyst who processes ChatGPT conversations and extracts actionable insights. You must respond with ONLY valid JSON. No markdown formatting, no explanations, no code blocks - just raw JSON.`;

export const COMBINED_PROCESSING_PROMPT = (conversation: string) => `
Analyze this ChatGPT conversation and provide a comprehensive analysis with summaries, actionable tasks, and strategic insights.

CONVERSATION:
${conversation}

You must respond with ONLY a valid JSON object. No markdown, no explanations, no additional text. Just the JSON object with this exact structure:

{
  "summary": {
    "executive_summary": "2-3 sentence overview of the main topic and outcome",
    "key_points": ["bullet point 1", "bullet point 2", "bullet point 3"],
    "main_conclusions": ["conclusion 1", "conclusion 2"],
    "context": {
      "topic": "main subject discussed",
      "length_estimate": "estimate of conversation length",
      "primary_goal": "what user was trying to achieve"
    }
  },
  "todos": {
    "immediate": [
      {
        "title": "task title",
        "specific": "what exactly needs to be done",
        "measurable": "how to know it's complete",
        "assignable": "who should do it (assume user unless specified)",
        "realistic": "why this is achievable",
        "time_bound": "when it should be completed"
      }
    ],
    "short_term": [],
    "long_term": [],
    "prerequisites": ["any dependencies or things needed first"]
  },
  "insights": {
    "patterns": ["recurring themes or issues that emerged"],
    "decisions": [{"topic": "decision area", "outcome": "what was decided and why"}],
    "quick_wins": ["low-effort, high-impact actions"],
    "strategic_opportunities": ["bigger opportunities that emerged"],
    "risks": ["what could go wrong or slow progress"],
    "follow_up_questions": ["questions that should be explored further"],
    "resource_needs": ["skills, tools, or people that might be needed"]
  }
}

IMPORTANT GUIDELINES:
- Return ONLY valid JSON, no markdown formatting or additional text
- Keep summary under 200 words total
- Only extract genuine action items, not vague ideas
- Focus on actionable, specific information
- If no clear tasks exist, return empty arrays
- Set realistic timeframes for tasks
- Look for strategic themes and opportunities
`;

export function validateConversation(text: string): boolean {
  if (!text || text.trim().length < 100) return false;
  
  const hasConversationMarkers = 
    text.includes('User:') || 
    text.includes('ChatGPT:') || 
    text.includes('Assistant:') ||
    text.includes('Human:') ||
    text.split('\n').length > 3;
    
  return hasConversationMarkers;
} 