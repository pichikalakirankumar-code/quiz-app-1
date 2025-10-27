"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart,
} from "recharts"
import { Trophy, TrendingUp, Clock, Calendar, Award, BookOpen, BarChart3, PieChartIcon, Activity } from "lucide-react"
import type { QuizResult } from "@/lib/types"
import { getUserResults, getUserAttempts, getCurrentUser, getQuizzes } from "@/lib/storage"
import Link from "next/link"

interface AnalyticsData {
  totalQuizzes: number
  totalScore: number
  averageScore: number
  bestScore: number
  totalTimeSpent: number
  categoryStats: Record<string, { attempted: number; averageScore: number; bestScore: number }>
  recentResults: QuizResult[]
  performanceOverTime: { date: string; score: number; percentage: number }[]
  difficultyStats: { difficulty: string; attempted: number; averageScore: number }[]
  categoryDistribution: { category: string; count: number; percentage: number }[]
}

export default function AnalyticsPage() {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [timeRange, setTimeRange] = useState("all")
  const [selectedCategory, setSelectedCategory] = useState("all")

  useEffect(() => {
    const user = getCurrentUser()
    setCurrentUser(user)
    if (user) {
      loadAnalyticsData(user.id)
    }
  }, [])

  const loadAnalyticsData = (userId: string) => {
    const results = getUserResults(userId)
    const attempts = getUserAttempts(userId)
    const quizzes = getQuizzes()

    // Calculate analytics
    const totalQuizzes = results.length
    const totalScore = results.reduce((sum, result) => sum + result.score, 0)
    const averageScore = totalQuizzes > 0 ? Math.round(totalScore / totalQuizzes) : 0
    const bestScore = results.length > 0 ? Math.max(...results.map((r) => r.percentage)) : 0
    const totalTimeSpent = attempts.reduce((sum, attempt) => sum + attempt.timeSpent, 0)

    // Category stats
    const categoryStats: Record<string, { attempted: number; averageScore: number; bestScore: number }> = {}
    results.forEach((result) => {
      const quiz = quizzes.find((q) => q.id === result.quizId)
      if (quiz) {
        if (!categoryStats[quiz.category]) {
          categoryStats[quiz.category] = { attempted: 0, averageScore: 0, bestScore: 0 }
        }
        categoryStats[quiz.category].attempted++
        categoryStats[quiz.category].averageScore += result.percentage
        categoryStats[quiz.category].bestScore = Math.max(categoryStats[quiz.category].bestScore, result.percentage)
      }
    })

    // Calculate averages
    Object.keys(categoryStats).forEach((category) => {
      categoryStats[category].averageScore = Math.round(
        categoryStats[category].averageScore / categoryStats[category].attempted,
      )
    })

    // Performance over time
    const performanceOverTime = results
      .sort((a, b) => new Date(a.attemptId).getTime() - new Date(b.attemptId).getTime())
      .map((result, index) => ({
        date: `Quiz ${index + 1}`,
        score: result.score,
        percentage: result.percentage,
      }))

    // Difficulty stats
    const difficultyStats: Record<string, { attempted: number; totalScore: number }> = {}
    results.forEach((result) => {
      const quiz = quizzes.find((q) => q.id === result.quizId)
      if (quiz) {
        if (!difficultyStats[quiz.difficulty]) {
          difficultyStats[quiz.difficulty] = { attempted: 0, totalScore: 0 }
        }
        difficultyStats[quiz.difficulty].attempted++
        difficultyStats[quiz.difficulty].totalScore += result.percentage
      }
    })

    const difficultyStatsArray = Object.entries(difficultyStats).map(([difficulty, stats]) => ({
      difficulty,
      attempted: stats.attempted,
      averageScore: Math.round(stats.totalScore / stats.attempted),
    }))

    // Category distribution
    const categoryCount: Record<string, number> = {}
    results.forEach((result) => {
      const quiz = quizzes.find((q) => q.id === result.quizId)
      if (quiz) {
        categoryCount[quiz.category] = (categoryCount[quiz.category] || 0) + 1
      }
    })

    const categoryDistribution = Object.entries(categoryCount).map(([category, count]) => ({
      category,
      count,
      percentage: Math.round((count / totalQuizzes) * 100),
    }))

    setAnalyticsData({
      totalQuizzes,
      totalScore,
      averageScore,
      bestScore,
      totalTimeSpent,
      categoryStats,
      recentResults: results.slice(-10).reverse(),
      performanceOverTime,
      difficultyStats: difficultyStatsArray,
      categoryDistribution,
    })
  }

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    if (hours > 0) {
      return `${hours}h ${minutes}m`
    }
    return `${minutes}m`
  }

  const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6", "#06B6D4"]

  if (!analyticsData || !currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <p>Loading analytics...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Analytics Dashboard</h1>
            <p className="text-gray-600 dark:text-gray-400">Track your quiz performance and progress</p>
          </div>
          <div className="flex gap-3">
            <Link href="/">
              <Button variant="outline">Back to Home</Button>
            </Link>
          </div>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
                  <BookOpen className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{analyticsData.totalQuizzes}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Quizzes Completed</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
                  <Trophy className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{analyticsData.averageScore}%</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Average Score</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                  <Award className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{analyticsData.bestScore}%</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Best Score</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
                  <Clock className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {formatTime(analyticsData.totalTimeSpent)}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Time Spent</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Analytics */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="categories">Categories</TabsTrigger>
            <TabsTrigger value="recent">Recent Results</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Performance Over Time */}
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Performance Trend
                  </CardTitle>
                  <CardDescription>Your quiz scores over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={analyticsData.performanceOverTime}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Area type="monotone" dataKey="percentage" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.3} />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Category Distribution */}
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChartIcon className="h-5 w-5" />
                    Quiz Categories
                  </CardTitle>
                  <CardDescription>Distribution of quizzes by category</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={analyticsData.categoryDistribution}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ category, percentage }) => `${category} (${percentage}%)`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="count"
                      >
                        {analyticsData.categoryDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Difficulty Performance */}
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Performance by Difficulty
                </CardTitle>
                <CardDescription>How you perform across different difficulty levels</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analyticsData.difficultyStats}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="difficulty" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="averageScore" fill="#10B981" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="performance" className="space-y-6">
            {/* Detailed Performance Chart */}
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Detailed Performance Analysis
                </CardTitle>
                <CardDescription>Score progression across all quiz attempts</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={analyticsData.performanceOverTime}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="percentage" stroke="#3B82F6" strokeWidth={2} />
                    <Line type="monotone" dataKey="score" stroke="#10B981" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Performance Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg">Consistency Score</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-3xl font-bold text-blue-600">
                      {analyticsData.performanceOverTime.length > 1
                        ? Math.round(
                            100 -
                              (Math.max(...analyticsData.performanceOverTime.map((p) => p.percentage)) -
                                Math.min(...analyticsData.performanceOverTime.map((p) => p.percentage))),
                          )
                        : 100}
                      %
                    </div>
                    <Progress
                      value={
                        analyticsData.performanceOverTime.length > 1
                          ? 100 -
                            (Math.max(...analyticsData.performanceOverTime.map((p) => p.percentage)) -
                              Math.min(...analyticsData.performanceOverTime.map((p) => p.percentage)))
                          : 100
                      }
                    />
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      How consistent your performance is across quizzes
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg">Improvement Rate</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-3xl font-bold text-green-600">
                      {analyticsData.performanceOverTime.length > 1
                        ? Math.round(
                            ((analyticsData.performanceOverTime[analyticsData.performanceOverTime.length - 1]
                              .percentage -
                              analyticsData.performanceOverTime[0].percentage) /
                              analyticsData.performanceOverTime[0].percentage) *
                              100,
                          )
                        : 0}
                      %
                    </div>
                    <Progress
                      value={Math.min(
                        100,
                        Math.max(
                          0,
                          analyticsData.performanceOverTime.length > 1
                            ? 50 +
                                ((analyticsData.performanceOverTime[analyticsData.performanceOverTime.length - 1]
                                  .percentage -
                                  analyticsData.performanceOverTime[0].percentage) /
                                  analyticsData.performanceOverTime[0].percentage) *
                                  50
                            : 50,
                        ),
                      )}
                    />
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Your improvement from first to latest quiz
                    </p>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader>
                  <CardTitle className="text-lg">Quiz Frequency</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-3xl font-bold text-purple-600">
                      {analyticsData.totalQuizzes > 0
                        ? Math.round(analyticsData.totalQuizzes / Math.max(1, Math.ceil(Date.now() / 86400000) - 30))
                        : 0}
                    </div>
                    <Progress
                      value={Math.min(
                        100,
                        (analyticsData.totalQuizzes > 0
                          ? analyticsData.totalQuizzes / Math.max(1, Math.ceil(Date.now() / 86400000) - 30)
                          : 0) * 20,
                      )}
                    />
                    <p className="text-sm text-gray-600 dark:text-gray-400">Average quizzes per day (last 30 days)</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="categories" className="space-y-6">
            {/* Category Performance */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Object.entries(analyticsData.categoryStats).map(([category, stats]) => (
                <Card key={category} className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle className="capitalize">{category}</CardTitle>
                    <CardDescription>{stats.attempted} quizzes completed</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Average Score</span>
                      <span className="font-semibold">{stats.averageScore}%</span>
                    </div>
                    <Progress value={stats.averageScore} />

                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Best Score</span>
                      <span className="font-semibold">{stats.bestScore}%</span>
                    </div>
                    <Progress value={stats.bestScore} />

                    <div className="pt-2">
                      <Badge
                        variant={
                          stats.averageScore >= 80 ? "default" : stats.averageScore >= 60 ? "secondary" : "outline"
                        }
                      >
                        {stats.averageScore >= 80
                          ? "Excellent"
                          : stats.averageScore >= 60
                            ? "Good"
                            : "Needs Improvement"}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="recent" className="space-y-6">
            {/* Recent Results */}
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Recent Quiz Results
                </CardTitle>
                <CardDescription>Your latest quiz performances</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analyticsData.recentResults.map((result) => {
                    const quiz = getQuizzes().find((q) => q.id === result.quizId)
                    return (
                      <div
                        key={result.id}
                        className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg"
                      >
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 dark:text-white">
                            {quiz?.title || "Unknown Quiz"}
                          </h4>
                          <div className="flex items-center gap-4 mt-1 text-sm text-gray-600 dark:text-gray-400">
                            <span>
                              {result.correctAnswers}/{result.totalQuestions} correct
                            </span>
                            <span>{formatTime(result.timeSpent)}</span>
                            {quiz && (
                              <>
                                <Badge variant="outline" className="text-xs">
                                  {quiz.category}
                                </Badge>
                                <Badge variant="outline" className="text-xs">
                                  {quiz.difficulty}
                                </Badge>
                              </>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-gray-900 dark:text-white">{result.percentage}%</div>
                          <Badge
                            variant={
                              result.percentage >= 80 ? "default" : result.percentage >= 60 ? "secondary" : "outline"
                            }
                          >
                            {result.percentage >= 80 ? "Excellent" : result.percentage >= 60 ? "Good" : "Poor"}
                          </Badge>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
