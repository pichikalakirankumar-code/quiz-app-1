import type { Quiz, Question } from "./types"
import { updateUserStats } from "./auth"

export interface ScoreBreakdown {
  baseScore: number
  timeBonus: number
  difficultyMultiplier: number
  streakBonus: number
  finalScore: number
}

export interface Achievement {
  id: string
  title: string
  description: string
  icon: string
  unlockedAt: Date
  category: "score" | "streak" | "speed" | "completion" | "category"
}

export interface UserStreak {
  currentStreak: number
  longestStreak: number
  lastQuizDate: Date | null
}

export interface LevelInfo {
  level: number
  title: string
  minScore: number
  maxScore: number
  progress: number
}

// Scoring constants
const DIFFICULTY_MULTIPLIERS = {
  easy: 1.0,
  medium: 1.5,
  hard: 2.0,
}

const TIME_BONUS_THRESHOLDS = {
  excellent: 0.5, // Completed in 50% of time limit
  good: 0.75, // Completed in 75% of time limit
}

const STREAK_BONUSES = {
  5: 50, // 5 quiz streak
  10: 100, // 10 quiz streak
  20: 200, // 20 quiz streak
  50: 500, // 50 quiz streak
}

// Level thresholds
const LEVEL_THRESHOLDS = [
  { level: 1, title: "Novice", minScore: 0, maxScore: 499 },
  { level: 2, title: "Apprentice", minScore: 500, maxScore: 999 },
  { level: 3, title: "Scholar", minScore: 1000, maxScore: 1999 },
  { level: 4, title: "Expert", minScore: 2000, maxScore: 3999 },
  { level: 5, title: "Master", minScore: 4000, maxScore: 7999 },
  { level: 6, title: "Grandmaster", minScore: 8000, maxScore: 15999 },
  { level: 7, title: "Legend", minScore: 16000, maxScore: Number.MAX_SAFE_INTEGER },
]

// Calculate detailed score with bonuses
export const calculateDetailedScore = (
  quiz: Quiz,
  questions: Question[],
  answers: Record<string, string | string[]>,
  timeSpent: number,
  userStreak: number,
): ScoreBreakdown => {
  // Calculate base score
  let baseScore = 0
  questions.forEach((question) => {
    const userAnswer = answers[question.id]
    const isCorrect = Array.isArray(question.correctAnswer)
      ? JSON.stringify(userAnswer) === JSON.stringify(question.correctAnswer)
      : userAnswer === question.correctAnswer

    if (isCorrect) {
      baseScore += question.points
    }
  })

  // Calculate time bonus
  let timeBonus = 0
  if (quiz.timeLimit && timeSpent > 0) {
    const timeRatio = timeSpent / (quiz.timeLimit * 60)
    if (timeRatio <= TIME_BONUS_THRESHOLDS.excellent) {
      timeBonus = Math.round(baseScore * 0.5) // 50% bonus for excellent time
    } else if (timeRatio <= TIME_BONUS_THRESHOLDS.good) {
      timeBonus = Math.round(baseScore * 0.25) // 25% bonus for good time
    }
  }

  // Apply difficulty multiplier
  const difficultyMultiplier = DIFFICULTY_MULTIPLIERS[quiz.difficulty] || 1.0
  const difficultyBonus = Math.round(baseScore * (difficultyMultiplier - 1))

  // Calculate streak bonus
  let streakBonus = 0
  Object.entries(STREAK_BONUSES).forEach(([threshold, bonus]) => {
    if (userStreak >= Number.parseInt(threshold)) {
      streakBonus = Math.max(streakBonus, bonus)
    }
  })

  const finalScore = baseScore + timeBonus + difficultyBonus + streakBonus

  return {
    baseScore,
    timeBonus,
    difficultyMultiplier: difficultyBonus,
    streakBonus,
    finalScore,
  }
}

// Get user level based on total score
export const getUserLevel = (totalScore: number): LevelInfo => {
  const levelData =
    LEVEL_THRESHOLDS.find((level) => totalScore >= level.minScore && totalScore <= level.maxScore) ||
    LEVEL_THRESHOLDS[0]

  const progress =
    levelData.level < LEVEL_THRESHOLDS.length
      ? Math.round(((totalScore - levelData.minScore) / (levelData.maxScore - levelData.minScore)) * 100)
      : 100

  return {
    level: levelData.level,
    title: levelData.title,
    minScore: levelData.minScore,
    maxScore: levelData.maxScore,
    progress: Math.min(progress, 100),
  }
}

// Manage user streaks
export const updateUserStreak = (userId: string, quizCompleted: boolean): UserStreak => {
  const STREAK_KEY = `quiz_app_streak_${userId}`
  const currentDate = new Date()

  let streak: UserStreak = {
    currentStreak: 0,
    longestStreak: 0,
    lastQuizDate: null,
  }

  // Get existing streak data
  if (typeof window !== "undefined") {
    const existingStreak = localStorage.getItem(STREAK_KEY)
    if (existingStreak) {
      const parsed = JSON.parse(existingStreak)
      streak = {
        ...parsed,
        lastQuizDate: parsed.lastQuizDate ? new Date(parsed.lastQuizDate) : null,
      }
    }
  }

  if (quizCompleted) {
    const today = new Date(currentDate.getFullYear(), currentDate.getMonth(), currentDate.getDate())
    const lastQuizDay = streak.lastQuizDate
      ? new Date(streak.lastQuizDate.getFullYear(), streak.lastQuizDate.getMonth(), streak.lastQuizDate.getDate())
      : null

    if (!lastQuizDay || today.getTime() !== lastQuizDay.getTime()) {
      // Different day, increment streak
      if (lastQuizDay && today.getTime() - lastQuizDay.getTime() === 86400000) {
        // Consecutive day
        streak.currentStreak += 1
      } else if (!lastQuizDay || today.getTime() - lastQuizDay.getTime() > 86400000) {
        // First quiz or gap in days, reset streak
        streak.currentStreak = 1
      }

      streak.longestStreak = Math.max(streak.longestStreak, streak.currentStreak)
      streak.lastQuizDate = currentDate
    }
  }

  // Save updated streak
  if (typeof window !== "undefined") {
    localStorage.setItem(STREAK_KEY, JSON.stringify(streak))
  }

  return streak
}

// Get user streak
export const getUserStreak = (userId: string): UserStreak => {
  if (typeof window === "undefined") {
    return { currentStreak: 0, longestStreak: 0, lastQuizDate: null }
  }

  const STREAK_KEY = `quiz_app_streak_${userId}`
  const existingStreak = localStorage.getItem(STREAK_KEY)

  if (existingStreak) {
    const parsed = JSON.parse(existingStreak)
    return {
      ...parsed,
      lastQuizDate: parsed.lastQuizDate ? new Date(parsed.lastQuizDate) : null,
    }
  }

  return { currentStreak: 0, longestStreak: 0, lastQuizDate: null }
}

// Achievement system
const ACHIEVEMENTS = [
  {
    id: "first_quiz",
    title: "Getting Started",
    description: "Complete your first quiz",
    icon: "🎯",
    category: "completion" as const,
    condition: (stats: any) => stats.quizzesCompleted >= 1,
  },
  {
    id: "perfect_score",
    title: "Perfect Score",
    description: "Get 100% on any quiz",
    icon: "💯",
    category: "score" as const,
    condition: (stats: any) => stats.bestPercentage >= 100,
  },
  {
    id: "speed_demon",
    title: "Speed Demon",
    description: "Complete a quiz in under 50% of the time limit",
    icon: "⚡",
    category: "speed" as const,
    condition: (stats: any) => stats.hasSpeedBonus,
  },
  {
    id: "streak_5",
    title: "On Fire",
    description: "Complete 5 quizzes in consecutive days",
    icon: "🔥",
    category: "streak" as const,
    condition: (stats: any) => stats.currentStreak >= 5,
  },
  {
    id: "streak_10",
    title: "Unstoppable",
    description: "Complete 10 quizzes in consecutive days",
    icon: "🚀",
    category: "streak" as const,
    condition: (stats: any) => stats.currentStreak >= 10,
  },
  {
    id: "quiz_master",
    title: "Quiz Master",
    description: "Complete 50 quizzes",
    icon: "👑",
    category: "completion" as const,
    condition: (stats: any) => stats.quizzesCompleted >= 50,
  },
  {
    id: "technical_expert",
    title: "Technical Expert",
    description: "Complete 10 technical quizzes",
    icon: "💻",
    category: "category" as const,
    condition: (stats: any) => stats.categoryStats?.technical?.attempted >= 10,
  },
  {
    id: "sports_fan",
    title: "Sports Enthusiast",
    description: "Complete 10 sports quizzes",
    icon: "⚽",
    category: "category" as const,
    condition: (stats: any) => stats.categoryStats?.sports?.attempted >= 10,
  },
  {
    id: "gamer",
    title: "Gaming Guru",
    description: "Complete 10 gaming quizzes",
    icon: "🎮",
    category: "category" as const,
    condition: (stats: any) => stats.categoryStats?.games?.attempted >= 10,
  },
  {
    id: "high_scorer",
    title: "High Scorer",
    description: "Reach 5000 total points",
    icon: "🏆",
    category: "score" as const,
    condition: (stats: any) => stats.totalScore >= 5000,
  },
]

// Check and unlock achievements
export const checkAchievements = (userId: string, userStats: any): Achievement[] => {
  if (typeof window === "undefined") return []

  const ACHIEVEMENTS_KEY = `quiz_app_achievements_${userId}`
  const existingAchievements = localStorage.getItem(ACHIEVEMENTS_KEY)
  const unlockedAchievements: Achievement[] = existingAchievements ? JSON.parse(existingAchievements) : []

  const newAchievements: Achievement[] = []

  ACHIEVEMENTS.forEach((achievement) => {
    const alreadyUnlocked = unlockedAchievements.some((a) => a.id === achievement.id)

    if (!alreadyUnlocked && achievement.condition(userStats)) {
      const newAchievement: Achievement = {
        id: achievement.id,
        title: achievement.title,
        description: achievement.description,
        icon: achievement.icon,
        category: achievement.category,
        unlockedAt: new Date(),
      }

      newAchievements.push(newAchievement)
      unlockedAchievements.push(newAchievement)
    }
  })

  if (newAchievements.length > 0) {
    localStorage.setItem(ACHIEVEMENTS_KEY, JSON.stringify(unlockedAchievements))
  }

  return newAchievements
}

// Get user achievements
export const getUserAchievements = (userId: string): Achievement[] => {
  if (typeof window === "undefined") return []

  const ACHIEVEMENTS_KEY = `quiz_app_achievements_${userId}`
  const achievements = localStorage.getItem(ACHIEVEMENTS_KEY)

  if (achievements) {
    return JSON.parse(achievements).map((a: any) => ({
      ...a,
      unlockedAt: new Date(a.unlockedAt),
    }))
  }

  return []
}

// Process quiz completion with enhanced scoring
export const processQuizCompletion = (
  userId: string,
  quiz: Quiz,
  questions: Question[],
  answers: Record<string, string | string[]>,
  timeSpent: number,
): { scoreBreakdown: ScoreBreakdown; newAchievements: Achievement[]; levelInfo: LevelInfo } => {
  // Get current streak
  const currentStreak = getUserStreak(userId).currentStreak

  // Calculate detailed score
  const scoreBreakdown = calculateDetailedScore(quiz, questions, answers, timeSpent, currentStreak)

  // Update user stats in auth system
  updateUserStats(userId, scoreBreakdown.finalScore)

  // Update streak
  updateUserStreak(userId, true)

  // Get updated user stats for achievements
  const updatedStreak = getUserStreak(userId)
  const userStats = {
    quizzesCompleted: 1, // This would be fetched from actual user data
    totalScore: scoreBreakdown.finalScore,
    bestPercentage: Math.round((scoreBreakdown.baseScore / questions.reduce((sum, q) => sum + q.points, 0)) * 100),
    hasSpeedBonus: scoreBreakdown.timeBonus > 0,
    currentStreak: updatedStreak.currentStreak,
    categoryStats: {}, // This would be populated with actual category stats
  }

  // Check for new achievements
  const newAchievements = checkAchievements(userId, userStats)

  // Get level info
  const levelInfo = getUserLevel(scoreBreakdown.finalScore)

  return {
    scoreBreakdown,
    newAchievements,
    levelInfo,
  }
}
