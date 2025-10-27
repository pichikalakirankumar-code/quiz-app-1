"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Clock, Trophy, Users, BookOpen, LogIn, UserPlus, TrendingUp } from "lucide-react"
import type { Quiz } from "@/lib/types"
import { getQuizzes, initializeStorage } from "@/lib/storage"
import { getCurrentAuthUser, isAuthenticated, initializeAuth } from "@/lib/auth"
import Link from "next/link"

export default function HomePage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [isAuth, setIsAuth] = useState(false)

  useEffect(() => {
    initializeStorage()
    initializeAuth()

    const authenticated = isAuthenticated()
    setIsAuth(authenticated)

    if (authenticated) {
      const user = getCurrentAuthUser()
      setCurrentUser(user)
    }

    setQuizzes(getQuizzes())
  }, [])

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "technical":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
      case "sports":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case "games":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-300"
      case "medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300"
      case "hard":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300"
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <div className="text-center flex-1">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4 text-balance">Quiz Master</h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto text-pretty">
              Challenge yourself with our collection of quizzes across technical, sports, and gaming topics. Earn points
              and track your progress!
            </p>
          </div>

          {/* Auth Buttons */}
          <div className="flex gap-3">
            {isAuth && currentUser ? (
              <>
                <Link href="/profile">
                  <Button variant="outline">
                    <Users className="h-4 w-4 mr-2" />
                    {currentUser.name}
                  </Button>
                </Link>
                <Link href="/progress">
                  <Button variant="outline">
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Progress
                  </Button>
                </Link>
                <Link href="/analytics">
                  <Button variant="outline">
                    <Trophy className="h-4 w-4 mr-2" />
                    Analytics
                  </Button>
                </Link>
                <Link href="/manage">
                  <Button className="bg-indigo-600 hover:bg-indigo-700">
                    <BookOpen className="h-4 w-4 mr-2" />
                    Manage Quizzes
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link href="/auth/login">
                  <Button variant="outline">
                    <LogIn className="h-4 w-4 mr-2" />
                    Sign In
                  </Button>
                </Link>
                <Link href="/auth/signup">
                  <Button className="bg-indigo-600 hover:bg-indigo-700">
                    <UserPlus className="h-4 w-4 mr-2" />
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Welcome Message for Authenticated Users */}
        {isAuth && currentUser && (
          <div className="mb-8 text-center">
            <div className="inline-flex items-center gap-2 bg-white dark:bg-gray-800 px-6 py-3 rounded-full shadow-sm">
              <Users className="h-5 w-5 text-indigo-600" />
              <span className="text-lg font-medium">Welcome back, {currentUser.name}!</span>
              <Badge variant="secondary">{currentUser.totalScore} points</Badge>
            </div>
          </div>
        )}

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-indigo-100 dark:bg-indigo-900 rounded-lg">
                  <BookOpen className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{quizzes.length}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Available Quizzes</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-emerald-100 dark:bg-emerald-900 rounded-lg">
                  <Trophy className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {isAuth && currentUser ? currentUser.totalScore : "---"}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Your Total Score</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-cyan-100 dark:bg-cyan-900 rounded-lg">
                  <Users className="h-6 w-6 text-cyan-600 dark:text-cyan-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {isAuth && currentUser ? currentUser.quizzesCompleted : "---"}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Quizzes Completed</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quiz Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quizzes.map((quiz) => (
            <Card
              key={quiz.id}
              className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between mb-2">
                  <Badge className={getCategoryColor(quiz.category)} variant="secondary">
                    {quiz.category}
                  </Badge>
                  <Badge className={getDifficultyColor(quiz.difficulty)} variant="secondary">
                    {quiz.difficulty}
                  </Badge>
                </div>
                <CardTitle className="text-xl font-bold text-gray-900 dark:text-white text-balance">
                  {quiz.title}
                </CardTitle>
                <CardDescription className="text-gray-600 dark:text-gray-400 text-pretty">
                  {quiz.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-4">
                  <div className="flex items-center gap-1">
                    <BookOpen className="h-4 w-4" />
                    <span>{quiz.totalQuestions} questions</span>
                  </div>
                  {quiz.timeLimit && (
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      <span>{quiz.timeLimit} min</span>
                    </div>
                  )}
                </div>
                {isAuth ? (
                  <Link href={`/quiz/${quiz.id}`}>
                    <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white">Start Quiz</Button>
                  </Link>
                ) : (
                  <Link href="/auth/login">
                    <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white">
                      Sign In to Start Quiz
                    </Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
