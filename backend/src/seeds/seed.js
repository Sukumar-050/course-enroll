import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import logger from '../config/logger.js';
import Course from '../models/Course.js';
import Enrollment from '../models/Enrollment.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';

function buildModules() {
  return [
    {
      title: 'Foundations',
      description: 'Core concepts, platform setup, and warm-up lessons.',
      lessons: [
        {
          title: 'Welcome and course map',
          type: 'video',
          content: 'Introduction to the learning goals, the weekly rhythm, and the practical outcomes.',
          durationMinutes: 12,
          isPreview: true
        },
        {
          title: 'Hands-on setup guide',
          type: 'article',
          content: 'Environment setup, tooling choices, and a repeatable workflow for the course projects.',
          durationMinutes: 18
        }
      ]
    },
    {
      title: 'Applied Practice',
      description: 'Build real features and reinforce the learning path with exercises.',
      lessons: [
        {
          title: 'Project walk-through',
          type: 'video',
          content: 'Break down a production-style feature and understand the architecture decisions behind it.',
          durationMinutes: 20
        },
        {
          title: 'Checkpoint worksheet',
          type: 'resource',
          content: 'Reflection prompts and implementation exercises to test recall and execution.',
          durationMinutes: 15
        }
      ]
    }
  ];
}

function buildAssessment(title, hoursFromNow = 48) {
  return {
    title,
    description: `Assessment for ${title} with practical multiple-choice checks.`,
    passingScore: 70,
    dueDate: new Date(Date.now() + hoursFromNow * 60 * 60 * 1000),
    questions: [
      {
        prompt: 'Which practice most improves maintainability in a growing codebase?',
        options: ['Hard-coded logic', 'Modular architecture', 'Duplicated handlers', 'Single large file'],
        correctOption: 1,
        explanation: 'Modular architecture helps code scale in a predictable way.'
      },
      {
        prompt: 'What is the most suitable way to protect sensitive routes?',
        options: ['Hide the button only', 'JWT with role checks', 'Client-side local state', 'Obscure URLs'],
        correctOption: 1,
        explanation: 'Backend-enforced auth and authorization is required.'
      }
    ]
  };
}

function completedLessonEntries(course) {
  return course.modules.flatMap((module) => module.lessons.map((lesson) => ({ lessonId: lesson._id })));
}

async function seed() {
  await connectDatabase();

  await Promise.all([
    Notification.deleteMany({}),
    Enrollment.deleteMany({}),
    Course.deleteMany({}),
    User.deleteMany({})
  ]);

  const [admin, instructorA, instructorB, studentA, studentB, studentC] = await User.create([
    {
      name: 'Ava Admin',
      email: 'b23cn050@kitsw.ac.in',
      password: 'Sukumar@123',
      role: 'admin',
      interests: ['Analytics', 'Operations']
    },
    {
      name: 'Ian Instructor',
      email: 'instructor1@lms.dev',
      password: 'Instructor123',
      role: 'instructor',
      interests: ['MERN', 'Architecture'],
      headline: 'Full-stack mentor'
    },

    {
      name: 'Nina Instructor',
      email: 'instructor2@lms.dev',
      password: 'Instructor123',
      role: 'instructor',
      interests: ['Data', 'Design'],
      headline: 'Product and analytics coach'
    },
    {
      name: 'Sam Student',
      email: 'student1@lms.dev',
      password: 'Student123',
      role: 'student',
      interests: ['MERN', 'React'],
      points: 320,
      stats: { enrollments: 2, coursesCompleted: 1, assessmentsCompleted: 2 },
      badges: [
        { key: 'first-steps', label: 'First Steps' },
        { key: 'course-finisher', label: 'Course Finisher' }
      ]
    },
    {
      name: 'Lena Student',
      email: 'student2@lms.dev',
      password: 'Student123',
      role: 'student',
      interests: ['Analytics', 'Dashboards'],
      points: 165,
      stats: { enrollments: 1, coursesCompleted: 0, assessmentsCompleted: 1 },
      badges: [{ key: 'first-steps', label: 'First Steps' }]
    },
    {
      name: 'Marcus Student',
      email: 'student3@lms.dev',
      password: 'Student123',
      role: 'student',
      interests: ['Design', 'UI'],
      points: 40,
      stats: { enrollments: 0, coursesCompleted: 0, assessmentsCompleted: 0 }
    }
  ]);

  const [courseA, courseB, courseC] = await Course.create([
    {
      title: 'Production MERN Systems',
      slug: 'production-mern-systems',
      summary: 'Build scalable MERN applications with clean architecture, auth, sockets, and dashboards.',
      description: 'A practical course for engineers who want to build production-grade MERN systems with modular backend architecture and polished frontend experiences.',
      category: 'MERN',
      tags: ['React', 'Node.js', 'MongoDB', 'Architecture'],
      level: 'intermediate',
      durationHours: 18,
      learningObjectives: [
        'Design a scalable backend structure',
        'Implement role-based authentication',
        'Ship dashboards and analytics with confidence'
      ],
      prerequisites: ['JavaScript fundamentals'],
      instructor: instructorA._id,
      modules: buildModules(),
      assessments: [buildAssessment('Production MERN Systems Capstone', 20)],
      status: 'published',
      enrolledCount: 2
    },
    {
      title: 'Learning Analytics Fundamentals',
      slug: 'learning-analytics-fundamentals',
      summary: 'Understand learner behavior, build dashboards, and turn activity into actionable insight.',
      description: 'A focused course on platform metrics, analytics dashboards, and data-informed decision making for education products.',
      category: 'Analytics',
      tags: ['Recharts', 'Dashboards', 'Insights'],
      level: 'beginner',
      durationHours: 12,
      learningObjectives: [
        'Map events to platform KPIs',
        'Build progress and completion dashboards',
        'Interpret user activity trends'
      ],
      prerequisites: ['Basic JavaScript'],
      instructor: instructorB._id,
      modules: buildModules(),
      assessments: [buildAssessment('Analytics Fundamentals Quiz', 30)],
      status: 'published',
      enrolledCount: 1
    },
    {
      title: 'Interface Motion for Learning Products',
      slug: 'interface-motion-learning-products',
      summary: 'Design responsive learning interfaces with motion, hierarchy, and clear user feedback.',
      description: 'A product design course focused on usable animation systems, visual storytelling, and delightful educational UI patterns.',
      category: 'Design',
      tags: ['Framer Motion', 'UX', 'UI'],
      level: 'intermediate',
      durationHours: 10,
      learningObjectives: [
        'Build expressive motion systems',
        'Improve learning flow with feedback',
        'Design modern card and dashboard layouts'
      ],
      prerequisites: ['HTML and CSS basics'],
      instructor: instructorB._id,
      modules: buildModules(),
      assessments: [buildAssessment('Interface Motion Review', 60)],
      status: 'published',
      enrolledCount: 0
    }
  ]);

  const completedEnrollment = await Enrollment.create({
    student: studentA._id,
    course: courseA._id,
    status: 'completed',
    progressPercentage: 100,
    completedLessons: completedLessonEntries(courseA),
    assessmentSubmissions: [
      {
        assessmentId: courseA.assessments[0]._id,
        score: 100,
        totalQuestions: 2,
        passed: true,
        answers: courseA.assessments[0].questions.map((item) => ({
          questionId: item._id,
          selectedOption: item.correctOption
        }))
      }
    ],
    unlockedCertificate: true,
    completedAt: new Date(Date.now() - 48 * 60 * 60 * 1000)
  });

  await Enrollment.create([
    {
      student: studentB._id,
      course: courseA._id,
      status: 'active',
      progressPercentage: 50,
      completedLessons: completedLessonEntries(courseA).slice(0, 2),
      assessmentSubmissions: [],
      unlockedCertificate: false
    },
    {
      student: studentA._id,
      course: courseB._id,
      status: 'active',
      progressPercentage: 25,
      completedLessons: completedLessonEntries(courseB).slice(0, 1),
      assessmentSubmissions: [],
      unlockedCertificate: false
    }
  ]);

  await Notification.create([
    {
      recipient: studentA._id,
      title: 'Certificate ready',
      message: `Your certificate for ${courseA.title} is now available.`,
      type: 'completion',
      metadata: { courseId: courseA._id.toString(), enrollmentId: completedEnrollment._id.toString() }
    },
    {
      recipient: studentB._id,
      title: 'Upcoming deadline',
      message: `Complete ${courseA.assessments[0].title} before the due date to keep your streak alive.`,
      type: 'deadline',
      metadata: { courseId: courseA._id.toString(), assessmentId: courseA.assessments[0]._id.toString() }
    },
    {
      recipient: instructorA._id,
      title: 'New learner progress',
      message: `${studentB.name} reached 50% progress in ${courseA.title}.`,
      type: 'course-update',
      metadata: { courseId: courseA._id.toString(), studentId: studentB._id.toString() }
    }
  ]);

  logger.info('Seed data created successfully');
  await mongoose.connection.close();
}

seed()
  .then(() => process.exit(0))
  .catch(async (error) => {
    logger.error(`Seed failed: ${error.message}`);
    await mongoose.connection.close();
    process.exit(1);
  });
