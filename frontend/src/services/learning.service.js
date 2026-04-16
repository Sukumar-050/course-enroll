import api, { unwrapResponse } from './api.js';

export const learningService = {
  async enroll(courseId) {
    return unwrapResponse(await api.post(`/enrollments/course/${courseId}`));
  },
  async mine() {
    return unwrapResponse(await api.get('/enrollments/me'));
  },
  async details(enrollmentId) {
    return unwrapResponse(await api.get(`/enrollments/${enrollmentId}`));
  },
  async completeLesson(enrollmentId, lessonId) {
    return unwrapResponse(await api.patch(`/enrollments/${enrollmentId}/lessons/${lessonId}/complete`));
  },
  async submitAssessment(enrollmentId, assessmentId, answers) {
    return unwrapResponse(
      await api.post(`/enrollments/${enrollmentId}/assessments/${assessmentId}/submit`, { answers })
    );
  },
  async downloadCertificate(enrollmentId) {
    const response = await api.get(`/enrollments/${enrollmentId}/certificate`, {
      responseType: 'blob'
    });
    const fileUrl = URL.createObjectURL(response.data);
    window.open(fileUrl, '_blank', 'noopener,noreferrer');
    window.setTimeout(() => URL.revokeObjectURL(fileUrl), 30000);
  },
  async courseStudents(courseId) {
    return unwrapResponse(await api.get(`/enrollments/course/${courseId}/students`));
  }
};
