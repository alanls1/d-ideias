// "as const" transforma o array em uma lista fixa de valores,
// e o tipo IdeaStatus é derivado dela.
export const IDEA_STATUSES = ['NEW', 'UNDER_REVIEW', 'APPROVED', 'REJECTED'] as const;
export type IdeaStatus = (typeof IDEA_STATUSES)[number];

// Campos da ficha em papel
export interface IdeaInput {
  authorRegistration: string;
  whatToImprove: string;
  currentProcess: string;
  howToImprove: string;
  expectedBenefit: string;
  registeredOn: string; // AAAA-MM-DD
}

export interface CommentInput {
  author: string;
  content: string;
}
