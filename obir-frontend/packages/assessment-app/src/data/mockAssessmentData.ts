/**
 * Mock Assessment Data
 * Purpose: Sample templates and questions for testing
 */
import { LifeStage, QuestionType, AssessmentTemplate, Question } from '../types/assessment';

// Sample questions for different life stages
const adultQuestions: Question[] = [
  {
    id: 'q1',
    text: 'I am able to manage my daily living activities independently',
    type: QuestionType.LIKERT,
    domain: 'Independence',
    required: true,
    helperText: 'Consider activities like cooking, cleaning, and personal care',
  },
  {
    id: 'q2',
    text: 'I have access to appropriate support when needed',
    type: QuestionType.LIKERT,
    domain: 'Support',
    required: true,
  },
  {
    id: 'q3',
    text: 'I participate in community activities that are meaningful to me',
    type: QuestionType.LIKERT,
    domain: 'Social Participation',
    required: true,
  },
  {
    id: 'q4',
    text: 'I feel safe and secure in my living environment',
    type: QuestionType.LIKERT,
    domain: 'Safety',
    required: true,
  },
  {
    id: 'q5',
    text: 'What are your primary support needs?',
    type: QuestionType.TEXT,
    required: false,
    helperText: 'Please describe your main areas where you need support',
  },
  {
    id: 'q6',
    text: 'Current living arrangement',
    type: QuestionType.DROPDOWN,
    required: true,
    options: [
      { value: 'independent', label: 'Independent living' },
      { value: 'family', label: 'Living with family' },
      { value: 'supported', label: 'Supported accommodation' },
      { value: 'other', label: 'Other' },
    ],
  },
];

const childQuestions: Question[] = [
  {
    id: 'cq1',
    text: 'The child participates in age-appropriate activities',
    type: QuestionType.LIKERT,
    domain: 'Development',
    required: true,
  },
  {
    id: 'cq2',
    text: 'The child has opportunities for social interaction with peers',
    type: QuestionType.LIKERT,
    domain: 'Social',
    required: true,
  },
  {
    id: 'cq3',
    text: 'The family has adequate support to meet the child\'s needs',
    type: QuestionType.LIKERT,
    domain: 'Family Support',
    required: true,
  },
  {
    id: 'cq4',
    text: 'Educational support needs',
    type: QuestionType.DROPDOWN,
    required: true,
    options: [
      { value: 'mainstream', label: 'Mainstream with no support' },
      { value: 'teacher-aide', label: 'Mainstream with teacher aide' },
      { value: 'specialist', label: 'Specialist education' },
      { value: 'home', label: 'Home-based education' },
    ],
  },
];

export const assessmentTemplates: AssessmentTemplate[] = [
  {
    id: 'template-adult-v1',
    name: 'Adult Assessment Template',
    lifeStage: LifeStage.ADULT,
    questions: adultQuestions,
    version: '1.0',
  },
  {
    id: 'template-child-v1',
    name: 'Child Assessment Template',
    lifeStage: LifeStage.CHILD,
    questions: childQuestions,
    version: '1.0',
  },
  {
    id: 'template-adolescent-v1',
    name: 'Adolescent Assessment Template',
    lifeStage: LifeStage.ADOLESCENT,
    questions: adultQuestions, // Using adult questions as placeholder
    version: '1.0',
  },
  {
    id: 'template-older-adult-v1',
    name: 'Older Adult Assessment Template',
    lifeStage: LifeStage.OLDER_ADULT,
    questions: adultQuestions, // Using adult questions as placeholder
    version: '1.0',
  },
];

export const getTemplateByLifeStage = (lifeStage: LifeStage): AssessmentTemplate | undefined => {
  return assessmentTemplates.find((t) => t.lifeStage === lifeStage);
};
