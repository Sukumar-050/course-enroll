import { z } from 'zod';

const urlField = z.string().url().or(z.literal('')).optional();

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  password: z
    .string()
    .min(8)
    .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, 'Password must include at least one letter and one number'),
  role: z.enum(['student', 'instructor']).optional(),
  interests: z.array(z.string().trim().min(2).max(40)).max(8).optional()
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8)
});

const lessonSchema = z.object({
  title: z.string().trim().min(2).max(120),
  type: z.enum(['video', 'article', 'resource']),
  content: z.string().trim().min(10),
  videoUrl: urlField,
  resourceUrl: urlField,
  durationMinutes: z.coerce.number().min(1).max(600),
  isPreview: z.boolean().optional()
});

const moduleSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10).max(500),
  lessons: z.array(lessonSchema).min(1)
});

const assessmentQuestionSchema = z.object({
  prompt: z.string().trim().min(5),
  options: z.array(z.string().trim().min(1)).min(2).max(6),
  correctOption: z.coerce.number().min(0),
  explanation: z.string().trim().max(300).optional()
});

const assessmentSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10).max(600),
  passingScore: z.coerce.number().min(1).max(100).default(70),
  dueDate: z.string().datetime().optional(),
  questions: z.array(assessmentQuestionSchema).min(1)
});

export const createCourseSchema = z.object({
  title: z.string().trim().min(4).max(120),
  summary: z.string().trim().min(20).max(220),
  description: z.string().trim().min(40),
  category: z.string().trim().min(2).max(60),
  tags: z.array(z.string().trim().min(2).max(30)).max(10).default([]),
  level: z.enum(['beginner', 'intermediate', 'advanced']).default('beginner'),
  price: z.coerce.number().min(0).max(9999).default(0),
  thumbnail: urlField,
  durationHours: z.coerce.number().min(1).max(500),
  learningObjectives: z.array(z.string().trim().min(5).max(160)).min(1).max(12),
  prerequisites: z.array(z.string().trim().min(2).max(160)).max(10).default([]),
  modules: z.array(moduleSchema).min(1),
  assessments: z.array(assessmentSchema).default([]),
  status: z.enum(['draft', 'published', 'archived']).default('draft')
});

export const updateCourseSchema = createCourseSchema.partial();

export const announcementSchema = z.object({
  title: z.string().trim().min(2).max(120),
  message: z.string().trim().min(10).max(800)
});

export const submitAssessmentSchema = z.object({
  answers: z.array(
    z.object({
      questionId: z.string().trim().min(1),
      selectedOption: z.coerce.number().min(0)
    })
  )
});

export const updateUserSchema = z.object({
  role: z.enum(['student', 'instructor', 'admin']).optional(),
  isActive: z.boolean().optional()
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(10).optional()
});
