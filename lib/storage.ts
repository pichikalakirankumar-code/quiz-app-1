import type { Quiz, Question, User, QuizAttempt, QuizResult, QuestionBankItem, QuestionBankFilter } from "./types"
import { mockUsers, mockQuizzes, mockQuestions, mockQuizAttempts } from "./mock-data"

const STORAGE_KEYS = {
  USERS: "quiz_app_users",
  QUIZZES: "quiz_app_quizzes",
  QUESTIONS: "quiz_app_questions",
  ATTEMPTS: "quiz_app_attempts",
  RESULTS: "quiz_app_results",
  CURRENT_USER: "quiz_app_current_user",
}

const QUESTION_BANK_KEY = "quiz_app_question_bank"

// Initialize storage with mock data if empty
export const initializeStorage = () => {
  if (typeof window === "undefined") return

  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(mockUsers))
  }
  if (!localStorage.getItem(STORAGE_KEYS.QUIZZES)) {
    localStorage.setItem(STORAGE_KEYS.QUIZZES, JSON.stringify(mockQuizzes))
  }
  if (!localStorage.getItem(STORAGE_KEYS.QUESTIONS)) {
    localStorage.setItem(STORAGE_KEYS.QUESTIONS, JSON.stringify(mockQuestions))
  }
  if (!localStorage.getItem(STORAGE_KEYS.ATTEMPTS)) {
    localStorage.setItem(STORAGE_KEYS.ATTEMPTS, JSON.stringify(mockQuizAttempts))
  }
  if (!localStorage.getItem(STORAGE_KEYS.RESULTS)) {
    localStorage.setItem(STORAGE_KEYS.RESULTS, JSON.stringify([]))
  }
  if (!localStorage.getItem(QUESTION_BANK_KEY)) {
    localStorage.setItem(QUESTION_BANK_KEY, JSON.stringify([]))
  }
}

// User operations
export const getUsers = (): User[] => {
  if (typeof window === "undefined") return []
  const users = localStorage.getItem(STORAGE_KEYS.USERS)
  return users ? JSON.parse(users) : []
}

export const getCurrentUser = (): User | null => {
  if (typeof window === "undefined") return null
  const userId = localStorage.getItem(STORAGE_KEYS.CURRENT_USER)
  if (!userId) return null
  const users = getUsers()
  return users.find((user) => user.id === userId) || null
}

export const setCurrentUser = (userId: string) => {
  if (typeof window === "undefined") return
  localStorage.setItem(STORAGE_KEYS.CURRENT_USER, userId)
}

// Quiz operations
export const getQuizzes = (): Quiz[] => {
  if (typeof window === "undefined") return []
  const quizzes = localStorage.getItem(STORAGE_KEYS.QUIZZES)
  return quizzes ? JSON.parse(quizzes) : []
}

export const getQuizById = (id: string): Quiz | null => {
  const quizzes = getQuizzes()
  return quizzes.find((quiz) => quiz.id === id) || null
}

export const saveQuiz = (quiz: Quiz) => {
  if (typeof window === "undefined") return
  const quizzes = getQuizzes()
  const existingIndex = quizzes.findIndex((q) => q.id === quiz.id)

  if (existingIndex >= 0) {
    quizzes[existingIndex] = quiz
  } else {
    quizzes.push(quiz)
  }

  localStorage.setItem(STORAGE_KEYS.QUIZZES, JSON.stringify(quizzes))
}

// Question operations
export const getQuestionsByQuizId = (quizId: string): Question[] => {
  if (typeof window === "undefined") return []
  const questions = localStorage.getItem(STORAGE_KEYS.QUESTIONS)
  const allQuestions: Question[] = questions ? JSON.parse(questions) : []
  return allQuestions.filter((q) => q.quizId === quizId).sort((a, b) => a.order - b.order)
}

export const saveQuestion = (question: Question) => {
  if (typeof window === "undefined") return
  const questions = localStorage.getItem(STORAGE_KEYS.QUESTIONS)
  const allQuestions: Question[] = questions ? JSON.parse(questions) : []
  const existingIndex = allQuestions.findIndex((q) => q.id === question.id)

  if (existingIndex >= 0) {
    allQuestions[existingIndex] = question
  } else {
    allQuestions.push(question)
  }

  localStorage.setItem(STORAGE_KEYS.QUESTIONS, JSON.stringify(allQuestions))
}

// Quiz attempt operations
export const saveQuizAttempt = (attempt: QuizAttempt) => {
  if (typeof window === "undefined") return
  const attempts = localStorage.getItem(STORAGE_KEYS.ATTEMPTS)
  const allAttempts: QuizAttempt[] = attempts ? JSON.parse(attempts) : []
  allAttempts.push(attempt)
  localStorage.setItem(STORAGE_KEYS.ATTEMPTS, JSON.stringify(allAttempts))
}

export const getUserAttempts = (userId: string): QuizAttempt[] => {
  if (typeof window === "undefined") return []
  const attempts = localStorage.getItem(STORAGE_KEYS.ATTEMPTS)
  const allAttempts: QuizAttempt[] = attempts ? JSON.parse(attempts) : []
  return allAttempts.filter((attempt) => attempt.userId === userId)
}

// Quiz result operations
export const saveQuizResult = (result: QuizResult) => {
  if (typeof window === "undefined") return
  const results = localStorage.getItem(STORAGE_KEYS.RESULTS)
  const allResults: QuizResult[] = results ? JSON.parse(results) : []
  allResults.push(result)
  localStorage.setItem(STORAGE_KEYS.RESULTS, JSON.stringify(allResults))
}

export const getUserResults = (userId: string): QuizResult[] => {
  if (typeof window === "undefined") return []
  const results = localStorage.getItem(STORAGE_KEYS.RESULTS)
  const allResults: QuizResult[] = results ? JSON.parse(results) : []
  return allResults.filter((result) => result.userId === userId)
}

// Question bank operations
export const getQuestionBank = (): QuestionBankItem[] => {
  if (typeof window === "undefined") return []
  const questionBank = localStorage.getItem(QUESTION_BANK_KEY)
  return questionBank ? JSON.parse(questionBank) : []
}

export const saveQuestionBankItem = (item: QuestionBankItem) => {
  if (typeof window === "undefined") return
  const questionBank = getQuestionBank()
  const existingIndex = questionBank.findIndex((q) => q.id === item.id)

  if (existingIndex >= 0) {
    questionBank[existingIndex] = item
  } else {
    questionBank.push(item)
  }

  localStorage.setItem(QUESTION_BANK_KEY, JSON.stringify(questionBank))
}

export const deleteQuestionBankItem = (id: string) => {
  if (typeof window === "undefined") return
  const questionBank = getQuestionBank()
  const filteredBank = questionBank.filter((item) => item.id !== id)
  localStorage.setItem(QUESTION_BANK_KEY, JSON.stringify(filteredBank))
}

export const searchQuestionBank = (filter: QuestionBankFilter): QuestionBankItem[] => {
  const questionBank = getQuestionBank()

  return questionBank.filter((item) => {
    if (filter.category && item.category !== filter.category) return false
    if (filter.difficulty && item.difficulty !== filter.difficulty) return false
    if (filter.type && item.type !== filter.type) return false
    if (filter.tags && filter.tags.length > 0) {
      const hasMatchingTag = filter.tags.some((tag) =>
        item.tags.some((itemTag) => itemTag.toLowerCase().includes(tag.toLowerCase())),
      )
      if (!hasMatchingTag) return false
    }
    if (filter.searchTerm) {
      const searchLower = filter.searchTerm.toLowerCase()
      const matchesQuestion = item.question.toLowerCase().includes(searchLower)
      const matchesTags = item.tags.some((tag) => tag.toLowerCase().includes(searchLower))
      if (!matchesQuestion && !matchesTags) return false
    }
    return true
  })
}

export const incrementQuestionUsage = (id: string) => {
  if (typeof window === "undefined") return
  const questionBank = getQuestionBank()
  const item = questionBank.find((q) => q.id === id)
  if (item) {
    item.usageCount++
    localStorage.setItem(QUESTION_BANK_KEY, JSON.stringify(questionBank))
  }
}
