# AI Prompt Templates

## Core Prompt Strategy
- Use structured outputs with clear formatting
- Break down processing into specific tasks
- Maintain consistency across different conversation types

## 1. Summary Generation Prompt

```
You are an expert at distilling long conversations into concise, actionable summaries.

TASK: Analyze this ChatGPT conversation and create a structured summary.

CONVERSATION:
{conversation_text}

OUTPUT FORMAT:
# Executive Summary
[2-3 sentence overview of the main topic and outcome]

# Key Points
- [Bullet point 1]
- [Bullet point 2]
- [Bullet point 3]

# Main Conclusions
- [Conclusion 1]
- [Conclusion 2]

# Context
Topic: [Main subject]
Conversation Length: [Estimate of messages/time]
Primary Goal: [What user was trying to achieve]

GUIDELINES:
- Keep summary under 200 words
- Focus on actionable information
- Ignore pleasantries and meta-conversation
- Highlight decisions made or consensus reached
```

## 2. SMART To-Do Generation Prompt

```
You are a productivity expert who extracts actionable tasks from conversations.

TASK: Convert this ChatGPT conversation into SMART format to-do items.

CONVERSATION:
{conversation_text}

OUTPUT FORMAT:
# Action Items

## Immediate Tasks (Next 24-48 hours)
1. **[Task Title]**
   - Specific: [What exactly needs to be done]
   - Measurable: [How to know it's complete]
   - Assignable: [Who should do it - assume user unless specified]
   - Realistic: [Why this is achievable]
   - Time-bound: [When it should be completed]

## Short-term Tasks (Next 1-2 weeks)
[Same format as above]

## Long-term Tasks (1+ months)
[Same format as above]

## Prerequisites/Dependencies
- [Any tasks that need to be done first]
- [External dependencies to track]

GUIDELINES:
- Only extract genuine action items, not ideas or suggestions
- Make tasks specific and measurable
- Set realistic timeframes
- Prioritize by urgency and impact
- If no clear timeline mentioned, use reasonable estimates
```

## 3. Insights & Analysis Prompt

```
You are a strategic analyst who identifies patterns and opportunities.

TASK: Extract strategic insights from this ChatGPT conversation.

CONVERSATION:
{conversation_text}

OUTPUT FORMAT:
# Strategic Insights

## Key Patterns Identified
- [Pattern 1: What recurring theme/issue emerged]
- [Pattern 2: What assumptions were challenged]
- [Pattern 3: What opportunities surfaced]

## Decision Points
- **[Decision Topic]**: [What was decided and why]
- **[Decision Topic]**: [What was decided and why]

## Recommendations
### Quick Wins
- [Low-effort, high-impact actions]

### Strategic Opportunities
- [Bigger opportunities that emerged]

### Potential Risks/Blockers
- [What could go wrong or slow progress]

## Follow-up Questions
- [Questions that should be explored further]
- [Areas needing more research/clarification]

## Resource Needs
- [Skills, tools, or people that might be needed]
- [Budget or time investment required]

GUIDELINES:
- Look for underlying themes, not just surface-level content
- Identify gaps in reasoning or planning
- Suggest strategic next steps
- Focus on business/personal growth implications
```

## 4. Combined Processing Prompt (For Single API Call)

```
You are an expert conversation analyst. Process this ChatGPT conversation and provide all three outputs: summary, SMART todos, and strategic insights.

CONVERSATION:
{conversation_text}

Return a JSON object with this exact structure:
{
  "summary": {
    "executive_summary": "string",
    "key_points": ["string"],
    "main_conclusions": ["string"],
    "context": {
      "topic": "string",
      "length_estimate": "string",
      "primary_goal": "string"
    }
  },
  "todos": {
    "immediate": [
      {
        "title": "string",
        "specific": "string",
        "measurable": "string",
        "assignable": "string",
        "realistic": "string",
        "time_bound": "string"
      }
    ],
    "short_term": [],
    "long_term": [],
    "prerequisites": ["string"]
  },
  "insights": {
    "patterns": ["string"],
    "decisions": [{"topic": "string", "outcome": "string"}],
    "quick_wins": ["string"],
    "strategic_opportunities": ["string"],
    "risks": ["string"],
    "follow_up_questions": ["string"],
    "resource_needs": ["string"]
  }
}

IMPORTANT: Return only valid JSON, no additional text or formatting.
```

## Input Preprocessing Guidelines

### Conversation Cleaning
1. Remove timestamps unless relevant
2. Identify and label speakers (User vs ChatGPT)
3. Remove system messages
4. Merge fragmented messages
5. Handle code blocks and formatting

### Quality Checks
- Minimum conversation length (>100 words)
- Detect conversation vs single Q&A
- Flag low-quality or off-topic content
- Handle multiple conversation threads

### Context Enhancement
- Detect conversation type (brainstorming, planning, problem-solving)
- Identify domain/industry context
- Note any explicit goals or objectives mentioned 