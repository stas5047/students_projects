export interface GradeDto {
  id: string;
  taskSubmissionId: string;
  taskId: string;
  taskTitle: string;
  score: number;
  comment: string | null;
  gradedAt: string;
  teacherId: string;
}
