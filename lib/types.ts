export interface User {
  id: string
  name: string
  email: string
  totalScore: number
  quizzesCompleted: number
  createdAt: Date
}

export interface Quiz {
  id: string
  title: string
  description: string
  category: "technical" | "games" | "sports" | "general"
  difficulty: "easy" | "medium" | "hard"
  timeLimit?: number // in minutes
  totalQuestions: number
  createdBy: string
  createdAt: Date
  isActive: boolean
}

export interface Question {
  id: string
  quizId: string
  type: "multiple-choice" | "true-false" | "short-answer" | "fill-in-blank"
  question: string
  options?: string[] // for multiple choice
  correctAnswer: string | string[]
  points: number
  explanation?: string
  order: number
}

export interface QuizAttempt {
  id: string
  userId: string
  quizId: string
  answers: Record<string, string | string[]>
  score: number
  totalPossibleScore: number
  completedAt: Date
  timeSpent: number // in seconds
  isCompleted: boolean
}

export interface QuizResult {
  id: string
  attemptId: string
  userId: string
  quizId: string
  score: number
  percentage: number
  correctAnswers: number
  totalQuestions: number
  timeSpent: number
  breakdown: {
    questionId: string
    isCorrect: boolean
    userAnswer: string | string[]
    correctAnswer: string | string[]
    points: number
  }[]
}

export interface UserProgress {
  userId: string
  totalQuizzes: number
  totalScore: number
  averageScore: number
  categoryStats: Record<
    string,
    {
      attempted: number
      averageScore: number
      bestScore: number
    }
  >
  recentAttempts: QuizAttempt[]
}

export interface QuestionBankItem {
  id: string
  type: "multiple-choice" | "true-false" | "short-answer" | "fill-in-blank"
  question: string
  options?: string[]
  correctAnswer: string | string[]
  points: number
  explanation?: string
  category: "technical" | "games" | "sports" | "general"
  difficulty: "easy" | "medium" | "hard"
  tags: string[]
  createdBy: string
  createdAt: Date
  usageCount: number
}

export interface QuestionBankFilter {
  category?: string
  difficulty?: string
  type?: string
  tags?: string[]
  searchTerm?: string
}
