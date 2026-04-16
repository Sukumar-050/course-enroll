import mongoose from 'mongoose';

const lessonSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['video', 'article', 'resource'],
      required: true
    },
    content: { type: String, required: true },
    videoUrl: { type: String, default: '' },
    resourceUrl: { type: String, default: '' },
    durationMinutes: { type: Number, required: true, min: 1 },
    isPreview: { type: Boolean, default: false }
  },
  { timestamps: true }
);

const moduleSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    lessons: { type: [lessonSchema], default: [] }
  },
  { timestamps: true }
);

const questionSchema = new mongoose.Schema(
  {
    prompt: { type: String, required: true, trim: true },
    options: { type: [String], required: true },
    correctOption: { type: Number, required: true },
    explanation: { type: String, default: '' }
  },
  { timestamps: true }
);

const assessmentSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    passingScore: { type: Number, default: 70 },
    dueDate: { type: Date, default: null },
    questions: { type: [questionSchema], default: [] }
  },
  { timestamps: true }
);

const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true }
  },
  { timestamps: true }
);

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    summary: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, required: true, trim: true, index: true },
    tags: { type: [String], default: [] },
    level: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner'
    },
    price: { type: Number, default: 0 },
    thumbnail: { type: String, default: '' },
    durationHours: { type: Number, required: true },
    learningObjectives: { type: [String], default: [] },
    prerequisites: { type: [String], default: [] },
    instructor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    modules: { type: [moduleSchema], default: [] },
    assessments: { type: [assessmentSchema], default: [] },
    announcements: { type: [announcementSchema], default: [] },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'draft',
      index: true
    },
    enrolledCount: { type: Number, default: 0 }
  },
  { timestamps: true }
);

courseSchema.index({ title: 'text', summary: 'text', tags: 'text', category: 'text' });

const Course = mongoose.model('Course', courseSchema);

export default Course;

