export interface Student {
  id: string;
  name: string;
  gender: '男' | '女';
  contact: string;
}

export interface Exam {
  id: string;
  name: string;
  date: string;
  type: '单元测试' | '期中考试' | '期末考试' | '模拟考';
  timestamp: number;
}

export interface GradeScores {
  chinese: number | '';
  math: number | '';
  english: number | '';
}

// Key format: `${examId}_${studentId}`
export type GradeMap = Record<string, GradeScores>;

export interface AppData {
  students: Student[];
  exams: Exam[];
  grades: GradeMap;
}

export type ViewState = 'dashboard' | 'students' | 'exams' | 'analysis' | 'settings';

export enum Subject {
  Chinese = 'chinese',
  Math = 'math',
  English = 'english'
}

export const SUBJECT_LABELS: Record<Subject, string> = {
  [Subject.Chinese]: '语文',
  [Subject.Math]: '数学',
  [Subject.English]: '英语'
};