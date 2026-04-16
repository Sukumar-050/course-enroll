import { Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Button from '../../components/common/Button.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import GlassCard from '../../components/common/GlassCard.jsx';
import SectionHeading from '../../components/common/SectionHeading.jsx';
import { useAuth } from '../../hooks/useAuth.jsx';
import { courseService } from '../../services/course.service.js';
import { learningService } from '../../services/learning.service.js';

const lesson = () => ({ title: '', type: 'video', content: '', videoUrl: '', resourceUrl: '', durationMinutes: 10, isPreview: false });
const moduleBlock = () => ({ title: '', description: '', lessons: [lesson()] });
const question = () => ({ prompt: '', options: ['', '', '', ''], correctOption: 0, explanation: '' });
const assessment = () => ({ title: '', description: '', passingScore: 70, dueDate: '', questions: [question()] });
const blankForm = () => ({
  title: '', summary: '', description: '', category: '', tags: '', level: 'beginner', price: 0, thumbnail: '',
  durationHours: 6, learningObjectives: '', prerequisites: '', status: 'draft', modules: [moduleBlock()], assessments: [assessment()]
});
const lines = (value) => value.split('\n').map((item) => item.trim()).filter(Boolean);
const commas = (value) => value.split(',').map((item) => item.trim()).filter(Boolean);

function normalize(course) {
  return {
    title: course.title || '', summary: course.summary || '', description: course.description || '', category: course.category || '',
    tags: (course.tags || []).join(', '), level: course.level || 'beginner', price: course.price || 0, thumbnail: course.thumbnail || '',
    durationHours: course.durationHours || 1, learningObjectives: (course.learningObjectives || []).join('\n'),
    prerequisites: (course.prerequisites || []).join('\n'), status: course.status || 'draft',
    modules: course.modules?.map((item) => ({ title: item.title, description: item.description, lessons: item.lessons.map((entry) => ({ title: entry.title, type: entry.type, content: entry.content, videoUrl: entry.videoUrl || '', resourceUrl: entry.resourceUrl || '', durationMinutes: entry.durationMinutes || 10, isPreview: !!entry.isPreview })) })) || [moduleBlock()],
    assessments: course.assessments?.length ? course.assessments.map((item) => ({ title: item.title, description: item.description, passingScore: item.passingScore, dueDate: item.dueDate ? new Date(item.dueDate).toISOString().slice(0, 16) : '', questions: item.questions.map((entry) => ({ prompt: entry.prompt, options: entry.options?.length ? entry.options : ['', '', '', ''], correctOption: entry.correctOption || 0, explanation: entry.explanation || '' })) })) : [assessment()]
  };
}

function serialize(form) {
  return {
    title: form.title.trim(), summary: form.summary.trim(), description: form.description.trim(), category: form.category.trim(),
    tags: commas(form.tags), level: form.level, price: Number(form.price) || 0, thumbnail: form.thumbnail.trim(),
    durationHours: Number(form.durationHours) || 1, learningObjectives: lines(form.learningObjectives), prerequisites: lines(form.prerequisites), status: form.status,
    modules: form.modules.map((item) => ({ title: item.title.trim(), description: item.description.trim(), lessons: item.lessons.map((entry) => ({ title: entry.title.trim(), type: entry.type, content: entry.content.trim(), videoUrl: entry.videoUrl.trim(), resourceUrl: entry.resourceUrl.trim(), durationMinutes: Number(entry.durationMinutes) || 1, isPreview: entry.isPreview })) })),
    assessments: form.assessments.filter((item) => item.title.trim()).map((item) => ({ title: item.title.trim(), description: item.description.trim(), passingScore: Number(item.passingScore) || 70, dueDate: item.dueDate ? new Date(item.dueDate).toISOString() : undefined, questions: item.questions.map((entry) => ({ prompt: entry.prompt.trim(), options: entry.options.map((option) => option.trim()).filter(Boolean), correctOption: Number(entry.correctOption) || 0, explanation: entry.explanation.trim() })) }))
  };
}

export default function ManageCoursesPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [roster, setRoster] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [editingCourseId, setEditingCourseId] = useState('');
  const [form, setForm] = useState(blankForm());
  const [announcement, setAnnouncement] = useState({ title: '', message: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function loadCourses() {
    try {
      setLoading(true);
      const result = await courseService.list({ instructor: user._id, limit: 50 });
      setCourses(result.items);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to load instructor courses.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadCourses(); }, [user._id]);

  function mutate(cb) {
    setForm((current) => {
      const next = structuredClone(current);
      cb(next);
      return next;
    });
  }

  function resetEditor() {
    setEditingCourseId('');
    setSelectedCourseId('');
    setRoster([]);
    setAnnouncement({ title: '', message: '' });
    setForm(blankForm());
  }

  async function loadRoster(courseId) {
    try {
      const result = await learningService.courseStudents(courseId);
      setRoster(result);
      setSelectedCourseId(courseId);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to load roster.');
    }
  }

  async function loadCourseForEdit(courseId) {
    try {
      const result = await courseService.get(courseId);
      setEditingCourseId(courseId);
      setForm(normalize(result.course));
      await loadRoster(courseId);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to load course detail.');
    }
  }

  async function submitCourse(event) {
    event.preventDefault();
    try {
      setSaving(true);
      const payload = serialize(form);
      if (editingCourseId) {
        await courseService.update(editingCourseId, payload);
        toast.success('Course updated.');
      } else {
        await courseService.create(payload);
        toast.success('Course created.');
      }
      await loadCourses();
      resetEditor();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to save course.');
    } finally {
      setSaving(false);
    }
  }

  async function removeCourse(courseId) {
    try {
      await courseService.remove(courseId);
      toast.success('Course deleted.');
      await loadCourses();
      if (editingCourseId === courseId) resetEditor();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to delete course.');
    }
  }

  async function publishAnnouncement(event) {
    event.preventDefault();
    try {
      await courseService.announce(selectedCourseId, announcement);
      setAnnouncement({ title: '', message: '' });
      toast.success('Announcement published.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to publish announcement.');
    }
  }

  return (
    <div className="space-y-6">
      <SectionHeading eyebrow="Course Studio" title="Manage Courses" description="Build curriculum, assessments, rosters, and announcements from one instructor workspace." action={<Button variant="secondary" onClick={resetEditor}><RotateCcw className="h-4 w-4" />New course</Button>} />
      <div className="grid gap-4 xl:grid-cols-[0.92fr_1.08fr]">
        <div className="space-y-4">
          <GlassCard>
            <h3 className="font-display text-xl text-white">Your Courses</h3>
            <div className="mt-4 space-y-3">
              {loading ? <p className="rounded-2xl border border-dashed border-white/10 px-4 py-10 text-center text-sm text-slate-400">Loading courses...</p> : courses.length ? courses.map((course) => (
                <div key={course._id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-white">{course.title}</p>
                      <p className="mt-1 text-sm text-slate-300">{course.category}</p>
                    </div>
                    <span className="rounded-full bg-amber-300/20 px-3 py-1 text-xs font-semibold capitalize text-amber-200">{course.status}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs uppercase tracking-[0.22em] text-slate-400">
                    <span>{course.enrolledCount} learners</span>
                    <span>{course.assessments?.length || 0} assessments</span>
                  </div>
                  <div className="mt-4 grid gap-2 sm:grid-cols-3">
                    <Button variant="secondary" onClick={() => loadCourseForEdit(course._id)}>Edit</Button>
                    <Button variant="secondary" onClick={() => loadRoster(course._id)}>Roster</Button>
                    <Button variant="secondary" onClick={() => removeCourse(course._id)}><Trash2 className="h-4 w-4" />Delete</Button>
                  </div>
                </div>
              )) : <EmptyState title="No courses yet" description="Create your first course from the editor." />}
            </div>
          </GlassCard>

          {selectedCourseId ? (
            <>
              <GlassCard>
                <h3 className="font-display text-xl text-white">Roster</h3>
                <div className="mt-4 space-y-3">
                  {roster.length ? roster.map((item) => (
                    <div key={item._id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="font-semibold text-white">{item.student.name}</p>
                          <p className="text-sm text-slate-300">{item.student.email}</p>
                        </div>
                        <span className="rounded-full bg-emerald-100/10 px-3 py-1 text-xs font-semibold text-emerald-100">{item.progressPercentage}%</span>
                      </div>
                    </div>
                  )) : <p className="rounded-2xl border border-dashed border-white/10 px-4 py-10 text-center text-sm text-slate-400">No learners enrolled yet.</p>}
                </div>
              </GlassCard>

              <GlassCard>
                <h3 className="font-display text-xl text-white">Announcement</h3>
                <form className="mt-4 space-y-4" onSubmit={publishAnnouncement}>
                  <input className="input-shell" placeholder="Announcement title" value={announcement.title} onChange={(event) => setAnnouncement((state) => ({ ...state, title: event.target.value }))} required />
                  <textarea className="input-shell min-h-28" placeholder="Course update or deadline reminder" value={announcement.message} onChange={(event) => setAnnouncement((state) => ({ ...state, message: event.target.value }))} required />
                  <Button type="submit" className="w-full">Publish announcement</Button>
                </form>
              </GlassCard>
            </>
          ) : null}
        </div>

        <form className="space-y-4" onSubmit={submitCourse}>
          <GlassCard>
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-2xl text-white">{editingCourseId ? 'Edit Course' : 'Create Course'}</h3>
                <p className="mt-1 text-sm text-slate-300">Core metadata and delivery settings.</p>
              </div>
              <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save course'}</Button>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <input className="input-shell sm:col-span-2" placeholder="Title" value={form.title} onChange={(event) => setForm((state) => ({ ...state, title: event.target.value }))} required />
              <textarea className="input-shell min-h-24 sm:col-span-2" placeholder="Summary" value={form.summary} onChange={(event) => setForm((state) => ({ ...state, summary: event.target.value }))} required />
              <textarea className="input-shell min-h-28 sm:col-span-2" placeholder="Description" value={form.description} onChange={(event) => setForm((state) => ({ ...state, description: event.target.value }))} required />
              <input className="input-shell" placeholder="Category" value={form.category} onChange={(event) => setForm((state) => ({ ...state, category: event.target.value }))} required />
              <input className="input-shell" placeholder="Tags, comma separated" value={form.tags} onChange={(event) => setForm((state) => ({ ...state, tags: event.target.value }))} />
              <select className="input-shell" value={form.level} onChange={(event) => setForm((state) => ({ ...state, level: event.target.value }))}><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select>
              <select className="input-shell" value={form.status} onChange={(event) => setForm((state) => ({ ...state, status: event.target.value }))}><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select>
              <input className="input-shell" type="number" min="0" value={form.price} onChange={(event) => setForm((state) => ({ ...state, price: event.target.value }))} placeholder="Price" />
              <input className="input-shell" type="number" min="1" value={form.durationHours} onChange={(event) => setForm((state) => ({ ...state, durationHours: event.target.value }))} placeholder="Duration hours" />
              <input className="input-shell sm:col-span-2" placeholder="Thumbnail URL" value={form.thumbnail} onChange={(event) => setForm((state) => ({ ...state, thumbnail: event.target.value }))} />
              <textarea className="input-shell min-h-24" placeholder="Learning objectives, one per line" value={form.learningObjectives} onChange={(event) => setForm((state) => ({ ...state, learningObjectives: event.target.value }))} />
              <textarea className="input-shell min-h-24" placeholder="Prerequisites, one per line" value={form.prerequisites} onChange={(event) => setForm((state) => ({ ...state, prerequisites: event.target.value }))} />
            </div>
          </GlassCard>

          <GlassCard>
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display text-xl text-white">Modules</h3>
              <Button variant="secondary" onClick={() => mutate((draft) => draft.modules.push(moduleBlock()))}><Plus className="h-4 w-4" />Add module</Button>
            </div>
            <div className="mt-4 space-y-4">
              {form.modules.map((item, moduleIndex) => (
                <div key={`module-${moduleIndex}`} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input className="input-shell" placeholder="Module title" value={item.title} onChange={(event) => mutate((draft) => { draft.modules[moduleIndex].title = event.target.value; })} />
                    <input className="input-shell" placeholder="Module description" value={item.description} onChange={(event) => mutate((draft) => { draft.modules[moduleIndex].description = event.target.value; })} />
                  </div>
                  <div className="mt-4 space-y-3">
                    {item.lessons.map((entry, lessonIndex) => (
                      <div key={`lesson-${lessonIndex}`} className="rounded-2xl border border-white/10 bg-slate-950/25 p-4">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <input className="input-shell" placeholder="Lesson title" value={entry.title} onChange={(event) => mutate((draft) => { draft.modules[moduleIndex].lessons[lessonIndex].title = event.target.value; })} />
                          <select className="input-shell" value={entry.type} onChange={(event) => mutate((draft) => { draft.modules[moduleIndex].lessons[lessonIndex].type = event.target.value; })}><option value="video">Video</option><option value="article">Article</option><option value="resource">Resource</option></select>
                          <textarea className="input-shell min-h-20 sm:col-span-2" placeholder="Lesson content" value={entry.content} onChange={(event) => mutate((draft) => { draft.modules[moduleIndex].lessons[lessonIndex].content = event.target.value; })} />
                          <input className="input-shell" placeholder="Video URL" value={entry.videoUrl} onChange={(event) => mutate((draft) => { draft.modules[moduleIndex].lessons[lessonIndex].videoUrl = event.target.value; })} />
                          <input className="input-shell" placeholder="Resource URL" value={entry.resourceUrl} onChange={(event) => mutate((draft) => { draft.modules[moduleIndex].lessons[lessonIndex].resourceUrl = event.target.value; })} />
                          <input className="input-shell" type="number" min="1" value={entry.durationMinutes} onChange={(event) => mutate((draft) => { draft.modules[moduleIndex].lessons[lessonIndex].durationMinutes = event.target.value; })} />
                          <label className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-300"><input type="checkbox" checked={entry.isPreview} onChange={(event) => mutate((draft) => { draft.modules[moduleIndex].lessons[lessonIndex].isPreview = event.target.checked; })} />Preview lesson</label>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Button variant="secondary" onClick={() => mutate((draft) => draft.modules[moduleIndex].lessons.push(lesson()))}>Add lesson</Button>
                    {form.modules.length > 1 ? <Button variant="secondary" onClick={() => mutate((draft) => { draft.modules.splice(moduleIndex, 1); })}>Remove module</Button> : null}
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard>
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-display text-xl text-white">Assessments</h3>
              <Button variant="secondary" onClick={() => mutate((draft) => draft.assessments.push(assessment()))}><Plus className="h-4 w-4" />Add assessment</Button>
            </div>
            <div className="mt-4 space-y-4">
              {form.assessments.map((item, assessmentIndex) => (
                <div key={`assessment-${assessmentIndex}`} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input className="input-shell" placeholder="Assessment title" value={item.title} onChange={(event) => mutate((draft) => { draft.assessments[assessmentIndex].title = event.target.value; })} />
                    <input className="input-shell" type="number" min="1" max="100" value={item.passingScore} onChange={(event) => mutate((draft) => { draft.assessments[assessmentIndex].passingScore = event.target.value; })} />
                    <textarea className="input-shell min-h-20 sm:col-span-2" placeholder="Assessment description" value={item.description} onChange={(event) => mutate((draft) => { draft.assessments[assessmentIndex].description = event.target.value; })} />
                    <input className="input-shell" type="datetime-local" value={item.dueDate} onChange={(event) => mutate((draft) => { draft.assessments[assessmentIndex].dueDate = event.target.value; })} />
                  </div>
                  <div className="mt-4 space-y-3">
                    {item.questions.map((entry, questionIndex) => (
                      <div key={`question-${questionIndex}`} className="rounded-2xl border border-white/10 bg-slate-950/25 p-4">
                        <textarea className="input-shell min-h-20" placeholder={`Question ${questionIndex + 1}`} value={entry.prompt} onChange={(event) => mutate((draft) => { draft.assessments[assessmentIndex].questions[questionIndex].prompt = event.target.value; })} />
                        <div className="mt-3 grid gap-3 sm:grid-cols-2">
                          {entry.options.map((option, optionIndex) => (
                            <input key={`option-${optionIndex}`} className="input-shell" placeholder={`Option ${optionIndex + 1}`} value={option} onChange={(event) => mutate((draft) => { draft.assessments[assessmentIndex].questions[questionIndex].options[optionIndex] = event.target.value; })} />
                          ))}
                        </div>
                        <div className="mt-3 grid gap-3 sm:grid-cols-2">
                          <select className="input-shell" value={entry.correctOption} onChange={(event) => mutate((draft) => { draft.assessments[assessmentIndex].questions[questionIndex].correctOption = event.target.value; })}>{entry.options.map((_option, optionIndex) => <option key={`correct-${optionIndex}`} value={optionIndex}>Correct option {optionIndex + 1}</option>)}</select>
                          <input className="input-shell" placeholder="Explanation" value={entry.explanation} onChange={(event) => mutate((draft) => { draft.assessments[assessmentIndex].questions[questionIndex].explanation = event.target.value; })} />
                        </div>
                        <div className="mt-3 flex gap-2">
                          <Button variant="secondary" onClick={() => mutate((draft) => { draft.assessments[assessmentIndex].questions[questionIndex].options.push(''); })}>Add option</Button>
                          {item.questions.length > 1 ? <Button variant="secondary" onClick={() => mutate((draft) => { draft.assessments[assessmentIndex].questions.splice(questionIndex, 1); })}>Remove question</Button> : null}
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Button variant="secondary" onClick={() => mutate((draft) => draft.assessments[assessmentIndex].questions.push(question()))}>Add question</Button>
                    {form.assessments.length > 1 ? <Button variant="secondary" onClick={() => mutate((draft) => { draft.assessments.splice(assessmentIndex, 1); })}>Remove assessment</Button> : null}
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </form>
      </div>
    </div>
  );
}
