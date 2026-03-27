export interface TaskSubmissionDto {
  id: string;
  taskId: string;
  taskTitle: string;
  studentId: string;
  studentName: string;
  actualHours: number;
  comment: string | null;
  submittedAt: string;
  isGraded: boolean;
}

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
