import { z } from 'zod';

export const ProcessConversationSchema = z.object({
  conversation: z.string().min(100, 'Conversation must be at least 100 characters').optional(),
  url: z.string().url().optional(),
}).refine(
  (data) => data.conversation || data.url,
  {
    message: "Either conversation text or URL must be provided",
    path: ["conversation"],
  }
);

export const TaskSchema = z.object({
  title: z.string(),
  specific: z.string(),
  measurable: z.string(),
  assignable: z.string(),
  realistic: z.string(),
  time_bound: z.string(),
});

export const DecisionSchema = z.object({
  topic: z.string(),
  outcome: z.string(),
});

export const SummarySchema = z.object({
  executive_summary: z.string(),
  key_points: z.array(z.string()),
  main_conclusions: z.array(z.string()),
  context: z.object({
    topic: z.string(),
    length_estimate: z.string(),
    primary_goal: z.string(),
  }),
});

export const TodosSchema = z.object({
  immediate: z.array(TaskSchema),
  short_term: z.array(TaskSchema),
  long_term: z.array(TaskSchema),
  prerequisites: z.array(z.string()),
});

export const InsightsSchema = z.object({
  patterns: z.array(z.string()),
  decisions: z.array(DecisionSchema),
  quick_wins: z.array(z.string()),
  strategic_opportunities: z.array(z.string()),
  risks: z.array(z.string()),
  follow_up_questions: z.array(z.string()),
  resource_needs: z.array(z.string()),
});

export const ProcessedConversationSchema = z.object({
  summary: SummarySchema,
  todos: TodosSchema,
  insights: InsightsSchema,
});

export type ProcessedConversation = z.infer<typeof ProcessedConversationSchema>;
export type Task = z.infer<typeof TaskSchema>; 