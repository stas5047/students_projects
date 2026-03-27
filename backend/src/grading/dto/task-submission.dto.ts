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
