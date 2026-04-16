import { startTransition, useDeferredValue, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/common/Button.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import GlassCard from '../../components/common/GlassCard.jsx';
import SectionHeading from '../../components/common/SectionHeading.jsx';
import CourseCard from '../../components/courses/CourseCard.jsx';
import { courseService } from '../../services/course.service.js';
import { learningService } from '../../services/learning.service.js';
import { formatDateTime } from '../../utils/formatters.js';

export default function CourseCatalogPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [category, setCategory] = useState('');
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [busyCourseId, setBusyCourseId] = useState('');
  const [enrolledIds, setEnrolledIds] = useState([]);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [courseData, enrollments] = await Promise.all([
          courseService.list({ search: deferredSearch, category }),
          learningService.mine()
        ]);

        setCourses(courseData.items);
        setEnrolledIds(enrollments.map((item) => item.course._id));
      } catch (error) {
        toast.error(error.response?.data?.message || 'Unable to load courses.');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [category, deferredSearch]);

  const categories = [...new Set(courses.map((course) => course.category))].sort((a, b) =>
    a.localeCompare(b)
  );

  async function loadCourseDetail(course) {
    try {
      setDetailLoading(true);
      const result = await courseService.get(course._id);
      setSelectedCourse(result.course);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to load course details.');
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleEnroll(course) {
    try {
      setBusyCourseId(course._id);
      const enrollment = await learningService.enroll(course._id);
      toast.success(`Enrolled in ${course.title}`);
      navigate(`/student/learning/${enrollment._id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Enrollment failed.');
    } finally {
      setBusyCourseId('');
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Discovery Engine"
        title="Explore Courses"
        description="Browse by category, inspect the curriculum, and enroll instantly."
      />

      <GlassCard>
        <div className="grid gap-4 md:grid-cols-[1fr_220px]">
          <input
            className="input-shell"
            placeholder="Search by title, summary, category, or tags"
            value={search}
            onChange={(event) =>
              startTransition(() => {
                setSearch(event.target.value);
              })
            }
          />
          <select className="input-shell" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
      </GlassCard>

      <div className="grid gap-4 xl:grid-cols-[1.12fr_0.88fr]">
        <div className="grid gap-4 md:grid-cols-2">
          {loading ? (
            <div className="md:col-span-2">
              <EmptyState title="Loading catalog" description="Curating available courses for you now." />
            </div>
          ) : courses.length ? (
            courses.map((course) => (
              <CourseCard
                key={course._id}
                course={course}
                actionLabel={enrolledIds.includes(course._id) ? 'Open learning' : 'Enroll now'}
                onAction={(current) =>
                  enrolledIds.includes(current._id)
                    ? navigate('/student/learning')
                    : handleEnroll(current)
                }
                onSelect={loadCourseDetail}
                trailing={
                  busyCourseId === course._id ? (
                    <span className="rounded-full bg-amber-300/20 px-3 py-1 text-xs text-amber-200">Working...</span>
                  ) : null
                }
              />
            ))
          ) : (
            <div className="md:col-span-2">
              <EmptyState
                title="No courses match this filter"
                description="Try a broader search or a different category."
              />
            </div>
          )}
        </div>

        <GlassCard className="sticky top-6 h-fit">
          {detailLoading ? (
            <div className="py-10 text-center text-sm text-slate-300">Loading course detail...</div>
          ) : selectedCourse ? (
            <>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.26em] text-emerald-200/80">{selectedCourse.category}</p>
                  <h3 className="mt-2 font-display text-2xl text-white">{selectedCourse.title}</h3>
                </div>
                <span className="rounded-full bg-amber-300/20 px-3 py-1 text-xs font-semibold text-amber-200">
                  {selectedCourse.level}
                </span>
              </div>
              <p className="mt-4 text-sm leading-6 text-slate-300">{selectedCourse.description}</p>

              <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="font-semibold text-white">Learning objectives</p>
                <ul className="mt-3 space-y-2 text-sm text-slate-300">
                  {selectedCourse.learningObjectives.map((item) => (
                    <li key={item}>- {item}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 space-y-3">
                {selectedCourse.modules.map((module) => (
                  <div key={module._id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="font-semibold text-white">{module.title}</p>
                    <p className="mt-1 text-sm text-slate-300">{module.description}</p>
                    <div className="mt-3 space-y-2">
                      {module.lessons.map((lesson) => (
                        <div key={lesson._id} className="rounded-2xl bg-slate-950/25 px-3 py-3 text-sm text-slate-300">
                          <div className="flex items-center justify-between gap-2">
                            <span>{lesson.title}</span>
                            <span className="text-xs uppercase tracking-[0.22em] text-slate-500">
                              {lesson.isPreview ? 'Preview' : lesson.type}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {selectedCourse.assessments.length ? (
                <div className="mt-5 rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="font-semibold text-white">Assessments</p>
                  <div className="mt-3 space-y-3">
                    {selectedCourse.assessments.map((assessment) => (
                      <div key={assessment._id} className="rounded-2xl bg-slate-950/25 px-3 py-3 text-sm text-slate-300">
                        <p className="font-semibold text-white">{assessment.title}</p>
                        <p className="mt-1">{assessment.description}</p>
                        {assessment.dueDate ? (
                          <p className="mt-2 text-xs text-slate-400">Due {formatDateTime(assessment.dueDate)}</p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              <Button
                className="mt-6 w-full"
                onClick={() =>
                  enrolledIds.includes(selectedCourse._id)
                    ? navigate('/student/learning')
                    : handleEnroll(selectedCourse)
                }
              >
                {enrolledIds.includes(selectedCourse._id) ? 'Go to my learning' : 'Enroll in this course'}
              </Button>
            </>
          ) : (
            <EmptyState
              title="Select a course"
              description="Choose any course card to inspect curriculum, lessons, and assessments."
            />
          )}
        </GlassCard>
      </div>
    </div>
  );
}
