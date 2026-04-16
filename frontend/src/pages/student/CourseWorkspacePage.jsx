import { CheckCircle2, Download, PlayCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import Button from '../../components/common/Button.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import GlassCard from '../../components/common/GlassCard.jsx';
import SectionHeading from '../../components/common/SectionHeading.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';
import { learningService } from '../../services/learning.service.js';
import { formatDateTime } from '../../utils/formatters.js';

export default function CourseWorkspacePage() {
  const { enrollmentId } = useParams();
  const { refreshProfile } = useAuth();
  const [enrollment, setEnrollment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [workingKey, setWorkingKey] = useState('');
  const [submittingAssessmentId, setSubmittingAssessmentId] = useState('');
  const [answers, setAnswers] = useState({});

  async function loadEnrollment() {
    try {
      setLoading(true);
      const result = await learningService.details(enrollmentId);
      setEnrollment(result);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to load course workspace.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEnrollment();
  }, [enrollmentId]);

  const completedLessonIds = new Set((enrollment?.completedLessons || []).map((item) => item.lessonId));
  const passedAssessmentIds = new Set(
    (enrollment?.assessmentSubmissions || [])
      .filter((item) => item.passed)
      .map((item) => item.assessmentId)
  );

  async function handleLessonComplete(lessonId) {
    try {
      setWorkingKey(lessonId);
      await learningService.completeLesson(enrollmentId, lessonId);
      await refreshProfile().catch(() => null);
      await loadEnrollment();
      toast.success('Lesson marked as complete.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to update lesson progress.');
    } finally {
      setWorkingKey('');
    }
  }

  function updateAnswer(assessmentId, questionId, selectedOption) {
    setAnswers((state) => ({
      ...state,
      [assessmentId]: {
        ...(state[assessmentId] || {}),
        [questionId]: selectedOption
      }
    }));
  }

  async function handleSubmitAssessment(assessment) {
    try {
      const payload = Object.entries(answers[assessment._id] || {}).map(([questionId, selectedOption]) => ({
        questionId,
        selectedOption
      }));

      setSubmittingAssessmentId(assessment._id);
      const result = await learningService.submitAssessment(enrollmentId, assessment._id, payload);
      await refreshProfile().catch(() => null);
      toast.success(result.passed ? 'Assessment passed.' : 'Assessment submitted. Try again to improve your score.');
      await loadEnrollment();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to submit assessment.');
    } finally {
      setSubmittingAssessmentId('');
    }
  }

  async function handleDownloadCertificate() {
    try {
      await learningService.downloadCertificate(enrollmentId);
      toast.success('Certificate opened in a new tab.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to generate certificate.');
    }
  }

  if (loading) {
    return <EmptyState title="Loading course workspace" description="Lessons, progress, and assessments are syncing." />;
  }

  if (!enrollment) {
    return <EmptyState title="Workspace unavailable" description="This enrollment could not be loaded." />;
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Learning Workspace"
        title={enrollment.course.title}
        description={enrollment.course.summary}
        action={
          enrollment.status === 'completed' ? (
            <Button variant="secondary" onClick={handleDownloadCertificate}>
              <Download className="h-4 w-4" />
              Download certificate
            </Button>
          ) : null
        }
      />

      <GlassCard>
        <div className="grid gap-4 md:grid-cols-4">
          <div>
            <p className="text-sm text-slate-400">Progress</p>
            <p className="mt-2 font-display text-4xl text-white">{enrollment.progressPercentage}%</p>
          </div>
          <div>
            <p className="text-sm text-slate-400">Status</p>
            <p className="mt-2 text-lg font-semibold capitalize text-white">{enrollment.status}</p>
          </div>
          <div>
            <p className="text-sm text-slate-400">Completed Lessons</p>
            <p className="mt-2 text-lg font-semibold text-white">{enrollment.completedLessons.length}</p>
          </div>
          <div>
            <p className="text-sm text-slate-400">Assessments Passed</p>
            <p className="mt-2 text-lg font-semibold text-white">{passedAssessmentIds.size}</p>
          </div>
        </div>
      </GlassCard>

      <div className="grid gap-4 xl:grid-cols-[1.08fr_0.92fr]">
        <div className="space-y-4">
          {enrollment.course.modules.map((module, moduleIndex) => (
            <GlassCard key={module._id}>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-emerald-200/80">Module {moduleIndex + 1}</p>
                  <h3 className="mt-2 font-display text-2xl text-white">{module.title}</h3>
                  <p className="mt-2 text-sm text-slate-300">{module.description}</p>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {module.lessons.map((lesson) => {
                  const completed = completedLessonIds.has(lesson._id);

                  return (
                    <div
                      key={lesson._id}
                      className="rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:bg-white/10"
                    >
                      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                        <div className="flex items-start gap-3">
                          <div className="mt-1 rounded-2xl border border-white/10 bg-white/5 p-2 text-emerald-100">
                            <PlayCircle className="h-4 w-4" />
                          </div>
                          <div>
                            <p className="font-semibold text-white">{lesson.title}</p>
                            <p className="mt-1 text-sm text-slate-300">{lesson.content}</p>
                            <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-400">
                              <span className="rounded-full bg-slate-950/30 px-3 py-1">{lesson.type}</span>
                              <span className="rounded-full bg-slate-950/30 px-3 py-1">
                                {lesson.durationMinutes} mins
                              </span>
                            </div>
                          </div>
                        </div>
                        <Button
                          variant={completed ? 'secondary' : 'primary'}
                          className="md:min-w-40"
                          onClick={() => handleLessonComplete(lesson._id)}
                          disabled={completed || workingKey === lesson._id}
                        >
                          {completed ? (
                            <>
                              <CheckCircle2 className="h-4 w-4" />
                              Completed
                            </>
                          ) : workingKey === lesson._id ? (
                            'Updating...'
                          ) : (
                            'Mark complete'
                          )}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </GlassCard>
          ))}
        </div>

        <div className="space-y-4">
          {enrollment.course.assessments.map((assessment) => {
            const alreadyPassed = passedAssessmentIds.has(assessment._id);

            return (
              <GlassCard key={assessment._id}>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs uppercase tracking-[0.24em] text-amber-200/80">Assessment</p>
                    <h3 className="mt-2 font-display text-2xl text-white">{assessment.title}</h3>
                    <p className="mt-2 text-sm text-slate-300">{assessment.description}</p>
                    {assessment.dueDate ? (
                      <p className="mt-2 text-xs text-slate-400">Due {formatDateTime(assessment.dueDate)}</p>
                    ) : null}
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      alreadyPassed
                        ? 'bg-emerald-100/10 text-emerald-100'
                        : 'bg-amber-300/20 text-amber-200'
                    }`}
                  >
                    {alreadyPassed ? 'Passed' : `Pass ${assessment.passingScore}%`}
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  {assessment.questions.map((question, questionIndex) => (
                    <div key={question._id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                      <p className="font-semibold text-white">
                        {questionIndex + 1}. {question.prompt}
                      </p>
                      <div className="mt-3 space-y-2">
                        {question.options.map((option, optionIndex) => (
                          <label
                            key={option}
                            className="flex cursor-pointer items-center gap-3 rounded-2xl border border-white/10 px-3 py-3 text-sm text-slate-300 transition hover:bg-white/5"
                          >
                            <input
                              type="radio"
                              name={`${assessment._id}-${question._id}`}
                              checked={answers[assessment._id]?.[question._id] === optionIndex}
                              onChange={() => updateAnswer(assessment._id, question._id, optionIndex)}
                            />
                            <span>{option}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <Button
                  className="mt-5 w-full"
                  variant={alreadyPassed ? 'secondary' : 'primary'}
                  disabled={submittingAssessmentId === assessment._id}
                  onClick={() => handleSubmitAssessment(assessment)}
                >
                  {submittingAssessmentId === assessment._id
                    ? 'Submitting...'
                    : alreadyPassed
                      ? 'Retake assessment'
                      : 'Submit assessment'}
                </Button>
              </GlassCard>
            );
          })}

          {!enrollment.course.assessments.length ? (
            <EmptyState
              title="No assessments in this course"
              description="Progress here is driven entirely by lesson completion."
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
