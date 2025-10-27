"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Trophy, Award, Flame, Target, Calendar, TrendingUp, ArrowLeft } from "lucide-react"
import { getCurrentAuthUser, isAuthenticated } from "@/lib/auth"
import { getUserStreak, getUserLevel, getUserAchievements } from "@/lib/scoring"
import type { Achievement, LevelInfo, UserStreak } from "@/lib/scoring"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function ProgressPage() {
  const router = useRouter()
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [userStreak, setUserStreak] = useState<UserStreak | null>(null)
  const [levelInfo, setLevelInfo] = useState<LevelInfo | null>(null)
  const [achievements, setAchievements] = useState<Achievement[]>([])

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push("/auth/login")
      return
    }

    const user = getCurrentAuthUser()
    if (user) {
      setCurrentUser(user)
      setUserStreak(getUserStreak(user.id))
      setLevelInfo(getUserLevel(user.totalScore))
      setAchievements(getUserAchievements(user.id))
    }
  }, [router])

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "score":
        return <Trophy className="h-5 w-5" />
      case "streak":
        return <Flame className="h-5 w-5" />
      case "speed":
        return <TrendingUp className="h-5 w-5" />
      case "completion":
        return <Target className="h-5 w-5" />
      case "category":
        return <Award className="h-5 w-5" />
      default:
        return <Award className="h-5 w-5" />
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "score":
        return "text-yellow-600 dark:text-yellow-400"
      case "streak":
        return "text-red-600 dark:text-red-400"
      case "speed":
        return "text-blue-600 dark:text-blue-400"
      case "completion":
        return "text-green-600 dark:text-green-400"
      case "category":
        return "text-purple-600 dark:text-purple-400"
      default:
        return "text-gray-600 dark:text-gray-400"
    }
  }

  if (!currentUser || !userStreak || !levelInfo) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <p>Loading progress...</p>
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
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Home
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Progress Tracking</h1>
              <p className="text-gray-600 dark:text-gray-400">Track your learning journey and achievements</p>
            </div>
          </div>
        </div>

        {/* Level and Streak Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Level Card */}
          <Card className="bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/20 dark:to-blue-900/20 border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Trophy className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                Current Level
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="text-4xl font-bold text-gray-900 dark:text-white mb-2">Level {levelInfo.level}</div>
                <div className="text-xl text-purple-600 dark:text-purple-400 font-semibold">{levelInfo.title}</div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Progress to next level</span>
                  <span className="font-medium">{levelInfo.progress}%</span>
                </div>
                <Progress value={levelInfo.progress} className="h-3" />
                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-500">
                  <span>{levelInfo.minScore} pts</span>
                  <span>
                    {levelInfo.maxScore === Number.MAX_SAFE_INTEGER ? "Max Level" : `${levelInfo.maxScore} pts`}
                  </span>
                </div>
              </div>
              <div className="text-center pt-2">
                <Badge variant="secondary" className="text-lg px-4 py-2">
                  {currentUser.totalScore} Total Points
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Streak Card */}
          <Card className="bg-gradient-to-r from-orange-100 to-red-100 dark:from-orange-900/20 dark:to-red-900/20 border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Flame className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                Quiz Streak
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
                    {userStreak.currentStreak}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Current Streak</div>
                </div>
                <div>
                  <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
                    {userStreak.longestStreak}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Best Streak</div>
                </div>
              </div>
              {userStreak.lastQuizDate && (
                <div className="text-center pt-2">
                  <div className="flex items-center justify-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <Calendar className="h-4 w-4" />
                    Last quiz: {userStreak.lastQuizDate.toLocaleDateString()}
                  </div>
                </div>
              )}
              <div className="text-center">
                <Badge variant={userStreak.currentStreak >= 5 ? "default" : "secondary"} className="text-lg px-4 py-2">
                  {userStreak.currentStreak >= 10
                    ? "🔥 On Fire!"
                    : userStreak.currentStreak >= 5
                      ? "🚀 Great Streak!"
                      : userStreak.currentStreak >= 1
                        ? "💪 Keep Going!"
                        : "🎯 Start Your Streak!"}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Achievements */}
        <Tabs defaultValue="unlocked" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="unlocked">Unlocked Achievements ({achievements.length})</TabsTrigger>
            <TabsTrigger value="all">All Achievements</TabsTrigger>
          </TabsList>

          <TabsContent value="unlocked" className="space-y-4">
            {achievements.length === 0 ? (
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                <CardContent className="p-12 text-center">
                  <Award className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No achievements yet</h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    Complete quizzes to unlock achievements and track your progress!
                  </p>
                  <Link href="/">
                    <Button className="bg-indigo-600 hover:bg-indigo-700">Start Taking Quizzes</Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {achievements.map((achievement) => (
                  <Card key={achievement.id} className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                    <CardHeader className="pb-4">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${getCategoryColor(achievement.category)} bg-opacity-10`}>
                          {getCategoryIcon(achievement.category)}
                        </div>
                        <div className="flex-1">
                          <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">
                            {achievement.icon} {achievement.title}
                          </CardTitle>
                          <CardDescription className="text-sm">{achievement.description}</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex items-center justify-between">
                        <Badge
                          variant="default"
                          className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
                        >
                          Unlocked
                        </Badge>
                        <span className="text-xs text-gray-500 dark:text-gray-500">
                          {achievement.unlockedAt.toLocaleDateString()}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="all" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Sample achievements - in a real app, these would come from the scoring system */}
              {[
                {
                  id: "first_quiz",
                  title: "Getting Started",
                  description: "Complete your first quiz",
                  icon: "🎯",
                  category: "completion",
                  unlocked: achievements.some((a) => a.id === "first_quiz"),
                },
                {
                  id: "perfect_score",
                  title: "Perfect Score",
                  description: "Get 100% on any quiz",
                  icon: "💯",
                  category: "score",
                  unlocked: achievements.some((a) => a.id === "perfect_score"),
                },
                {
                  id: "speed_demon",
                  title: "Speed Demon",
                  description: "Complete a quiz in under 50% of the time limit",
                  icon: "⚡",
                  category: "speed",
                  unlocked: achievements.some((a) => a.id === "speed_demon"),
                },
                {
                  id: "streak_5",
                  title: "On Fire",
                  description: "Complete 5 quizzes in consecutive days",
                  icon: "🔥",
                  category: "streak",
                  unlocked: achievements.some((a) => a.id === "streak_5"),
                },
                {
                  id: "streak_10",
                  title: "Unstoppable",
                  description: "Complete 10 quizzes in consecutive days",
                  icon: "🚀",
                  category: "streak",
                  unlocked: achievements.some((a) => a.id === "streak_10"),
                },
                {
                  id: "quiz_master",
                  title: "Quiz Master",
                  description: "Complete 50 quizzes",
                  icon: "👑",
                  category: "completion",
                  unlocked: achievements.some((a) => a.id === "quiz_master"),
                },
                {
                  id: "technical_expert",
                  title: "Technical Expert",
                  description: "Complete 10 technical quizzes",
                  icon: "💻",
                  category: "category",
                  unlocked: achievements.some((a) => a.id === "technical_expert"),
                },
                {
                  id: "sports_fan",
                  title: "Sports Enthusiast",
                  description: "Complete 10 sports quizzes",
                  icon: "⚽",
                  category: "category",
                  unlocked: achievements.some((a) => a.id === "sports_fan"),
                },
                {
                  id: "gamer",
                  title: "Gaming Guru",
                  description: "Complete 10 gaming quizzes",
                  icon: "🎮",
                  category: "category",
                  unlocked: achievements.some((a) => a.id === "gamer"),
                },
                {
                  id: "high_scorer",
                  title: "High Scorer",
                  description: "Reach 5000 total points",
                  icon: "🏆",
                  category: "score",
                  unlocked: achievements.some((a) => a.id === "high_scorer"),
                },
              ].map((achievement) => (
                <Card
                  key={achievement.id}
                  className={`bg-white/80 backdrop-blur-sm border-0 shadow-lg ${!achievement.unlocked ? "opacity-60" : ""}`}
                >
                  <CardHeader className="pb-4">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${getCategoryColor(achievement.category)} bg-opacity-10`}>
                        {getCategoryIcon(achievement.category)}
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">
                          {achievement.icon} {achievement.title}
                        </CardTitle>
                        <CardDescription className="text-sm">{achievement.description}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <Badge variant={achievement.unlocked ? "default" : "secondary"}>
                      {achievement.unlocked ? "Unlocked" : "Locked"}
                    </Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
