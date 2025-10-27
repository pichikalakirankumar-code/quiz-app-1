"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Clock, CheckCircle, XCircle, ArrowLeft, ArrowRight, Trophy, Zap, Target, Award } from "lucide-react"
import type { Quiz, Question, QuizAttempt, QuizResult } from "@/lib/types"
import { getQuizById, getQuestionsByQuizId, saveQuizAttempt, saveQuizResult } from "@/lib/storage"
import { getCurrentAuthUser, isAuthenticated } from "@/lib/auth"
import { processQuizCompletion } from "@/lib/scoring"
import type { ScoreBreakdown, Achievement, LevelInfo } from "@/lib/scoring"

export default function QuizPage() {
  const params = useParams()
  const router = useRouter()
  const quizId = params.id as string

  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string | string[]>>({})
  const [timeLeft, setTimeLeft] = useState<number | null>(null)
  const [isCompleted, setIsCompleted] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const [results, setResults] = useState<QuizResult | null>(null)
  const [scoreBreakdown, setScoreBreakdown] = useState<ScoreBreakdown | null>(null)
  const [newAchievements, setNewAchievements] = useState<Achievement[]>([])
  const [levelInfo, setLevelInfo] = useState<LevelInfo | null>(null)
  const [startTime] = useState(Date.now())

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push("/auth/login")
      return
    }

    const loadQuiz = async () => {
      const quizData = getQuizById(quizId)
      const questionsData = getQuestionsByQuizId(quizId)

      if (quizData && questionsData.length > 0) {
        setQuiz(quizData)
        setQuestions(questionsData)

        if (quizData.timeLimit) {
          setTimeLeft(quizData.timeLimit * 60) // Convert minutes to seconds
        }
      }
    }

    loadQuiz()
  }, [quizId, router])

  // Timer effect
  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0 || isCompleted) return

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev && prev <= 1) {
          handleSubmitQuiz()
          return 0
        }
        return prev ? prev - 1 : null
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [timeLeft, isCompleted])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const handleAnswerChange = (questionId: string, answer: string | string[]) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: answer,
    }))
  }

  const calculateResults = (): QuizResult => {
    let score = 0
    let correctAnswers = 0
    const breakdown = questions.map((question) => {
      const userAnswer = answers[question.id]
      const isCorrect = Array.isArray(question.correctAnswer)
        ? JSON.stringify(userAnswer) === JSON.stringify(question.correctAnswer)
        : userAnswer === question.correctAnswer

      if (isCorrect) {
        score += question.points
        correctAnswers++
      }

      return {
        questionId: question.id,
        isCorrect,
        userAnswer: userAnswer || "",
        correctAnswer: question.correctAnswer,
        points: isCorrect ? question.points : 0,
      }
    })

    const totalPossibleScore = questions.reduce((sum, q) => sum + q.points, 0)
    const percentage = Math.round((score / totalPossibleScore) * 100)
    const timeSpent = Math.floor((Date.now() - startTime) / 1000)

    return {
      id: Date.now().toString(),
      attemptId: Date.now().toString(),
      userId: getCurrentAuthUser()?.id || "1",
      quizId,
      score,
      percentage,
      correctAnswers,
      totalQuestions: questions.length,
      timeSpent,
      breakdown,
    }
  }

  const handleSubmitQuiz = () => {
    const currentUser = getCurrentAuthUser()
    if (!currentUser || !quiz) return

    const timeSpent = Math.floor((Date.now() - startTime) / 1000)
    const totalPossibleScore = questions.reduce((sum, q) => sum + q.points, 0)

    // Calculate basic score for attempt
    let score = 0
    questions.forEach((question) => {
      const userAnswer = answers[question.id]
      const isCorrect = Array.isArray(question.correctAnswer)
        ? JSON.stringify(userAnswer) === JSON.stringify(question.correctAnswer)
        : userAnswer === question.correctAnswer

      if (isCorrect) {
        score += question.points
      }
    })

    // Save attempt
    const attempt: QuizAttempt = {
      id: Date.now().toString(),
      userId: currentUser.id,
      quizId,
      answers,
      score,
      totalPossibleScore,
      completedAt: new Date(),
      timeSpent,
      isCompleted: true,
    }

    saveQuizAttempt(attempt)

    // Process quiz completion with enhanced scoring
    const completionResult = processQuizCompletion(currentUser.id, quiz, questions, answers, timeSpent)

    setScoreBreakdown(completionResult.scoreBreakdown)
    setNewAchievements(completionResult.newAchievements)
    setLevelInfo(completionResult.levelInfo)

    // Calculate and save results
    const quizResults = calculateResults()
    saveQuizResult(quizResults)
    setResults(quizResults)
    setIsCompleted(true)
    setShowResults(true)
  }

  const nextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
    }
  }

  const prevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
    }
  }

  if (!quiz || questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <p>Loading quiz...</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (showResults && results && scoreBreakdown) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <div className="container mx-auto px-4 py-8">
          <Card className="max-w-4xl mx-auto bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader className="text-center pb-6">
              <div className="mx-auto mb-4 p-4 bg-green-100 dark:bg-green-900 rounded-full w-fit">
                <CheckCircle className="h-12 w-12 text-green-600 dark:text-green-400" />
              </div>
              <CardTitle className="text-3xl font-bold text-gray-900 dark:text-white">Quiz Completed!</CardTitle>
              <p className="text-gray-600 dark:text-gray-400 mt-2">Great job on completing "{quiz.title}"</p>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* New Achievements */}
              {newAchievements.length > 0 && (
                <Alert className="border-yellow-200 bg-yellow-50 dark:bg-yellow-900/20">
                  <Award className="h-4 w-4 text-yellow-600" />
                  <AlertDescription className="text-yellow-800 dark:text-yellow-300">
                    <strong>New Achievement{newAchievements.length > 1 ? "s" : ""} Unlocked!</strong>
                    <div className="mt-2 space-y-1">
                      {newAchievements.map((achievement) => (
                        <div key={achievement.id} className="flex items-center gap-2">
                          <span className="text-lg">{achievement.icon}</span>
                          <span className="font-medium">{achievement.title}</span>
                          <span className="text-sm opacity-75">- {achievement.description}</span>
                        </div>
                      ))}
                    </div>
                  </AlertDescription>
                </Alert>
              )}

              {/* Level Info */}
              {levelInfo && (
                <Card className="bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/20 dark:to-blue-900/20 border-0">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Trophy className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">
                            Level {levelInfo.level}: {levelInfo.title}
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Progress to next level: {levelInfo.progress}%
                          </p>
                        </div>
                      </div>
                      <Progress value={levelInfo.progress} className="w-24" />
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Enhanced Score Summary */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="text-center p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                  <Target className="h-6 w-6 text-indigo-600 dark:text-indigo-400 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{scoreBreakdown.baseScore}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Base Score</p>
                </div>

                {scoreBreakdown.timeBonus > 0 && (
                  <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                    <Zap className="h-6 w-6 text-yellow-600 dark:text-yellow-400 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                      +{scoreBreakdown.timeBonus}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Speed Bonus</p>
                  </div>
                )}

                {scoreBreakdown.difficultyMultiplier > 0 && (
                  <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                    <Trophy className="h-6 w-6 text-red-600 dark:text-red-400 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                      +{scoreBreakdown.difficultyMultiplier}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Difficulty Bonus</p>
                  </div>
                )}

                {scoreBreakdown.streakBonus > 0 && (
                  <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                    <Award className="h-6 w-6 text-orange-600 dark:text-orange-400 mx-auto mb-2" />
                    <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">
                      +{scoreBreakdown.streakBonus}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Streak Bonus</p>
                  </div>
                )}
              </div>

              {/* Final Score */}
              <div className="text-center p-6 bg-gradient-to-r from-green-100 to-blue-100 dark:from-green-900/20 dark:to-blue-900/20 rounded-lg">
                <Trophy className="h-12 w-12 text-green-600 dark:text-green-400 mx-auto mb-4" />
                <p className="text-4xl font-bold text-gray-900 dark:text-white mb-2">{scoreBreakdown.finalScore}</p>
                <p className="text-lg text-gray-600 dark:text-gray-400">Total Score Earned</p>
                <div className="flex items-center justify-center gap-4 mt-4 text-sm text-gray-600 dark:text-gray-400">
                  <span>
                    {results.correctAnswers}/{results.totalQuestions} correct
                  </span>
                  <span>{formatTime(results.timeSpent)}</span>
                  <span>{results.percentage}% accuracy</span>
                </div>
              </div>

              {/* Question Breakdown */}
              <div className="space-y-4">
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Question Breakdown</h3>
                {results.breakdown.map((item, index) => {
                  const question = questions.find((q) => q.id === item.questionId)
                  if (!question) return null

                  return (
                    <div
                      key={item.questionId}
                      className={`p-4 rounded-lg border-l-4 ${
                        item.isCorrect
                          ? "bg-green-50 dark:bg-green-900/20 border-green-500"
                          : "bg-red-50 dark:bg-red-900/20 border-red-500"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {item.isCorrect ? (
                          <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <p className="font-medium text-gray-900 dark:text-white">
                            Question {index + 1}: {question.question}
                          </p>
                          <div className="mt-2 space-y-1 text-sm">
                            <p className="text-gray-600 dark:text-gray-400">
                              Your answer:{" "}
                              <span className="font-medium">
                                {Array.isArray(item.userAnswer)
                                  ? item.userAnswer.join(", ")
                                  : item.userAnswer || "No answer"}
                              </span>
                            </p>
                            {!item.isCorrect && (
                              <p className="text-gray-600 dark:text-gray-400">
                                Correct answer:{" "}
                                <span className="font-medium text-green-600 dark:text-green-400">
                                  {Array.isArray(item.correctAnswer)
                                    ? item.correctAnswer.join(", ")
                                    : item.correctAnswer}
                                </span>
                              </p>
                            )}
                            {question.explanation && (
                              <p className="text-gray-500 dark:text-gray-500 italic">{question.explanation}</p>
                            )}
                          </div>
                        </div>
                        <Badge variant={item.isCorrect ? "default" : "destructive"}>{item.points} pts</Badge>
                      </div>
                    </div>
                  )
                })}
              </div>

              <div className="flex gap-4 justify-center pt-6">
                <Button onClick={() => router.push("/")} variant="outline">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Home
                </Button>
                <Button onClick={() => router.push(`/quiz/${quizId}`)}>Retake Quiz</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  const currentQuestion = questions[currentQuestionIndex]
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Button variant="outline" onClick={() => router.push("/")} className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Button>
          {timeLeft !== null && (
            <div className="flex items-center gap-2 bg-white dark:bg-gray-800 px-4 py-2 rounded-full shadow-sm">
              <Clock className="h-4 w-4 text-orange-600" />
              <span
                className={`font-mono font-medium ${timeLeft < 60 ? "text-red-600" : "text-gray-900 dark:text-white"}`}
              >
                {formatTime(timeLeft)}
              </span>
            </div>
          )}
        </div>

        {/* Quiz Info */}
        <Card className="mb-6 bg-white/80 backdrop-blur-sm border-0 shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">{quiz.title}</CardTitle>
              <Badge variant="secondary">
                Question {currentQuestionIndex + 1} of {questions.length}
              </Badge>
            </div>
            <Progress value={progress} className="mt-4" />
          </CardHeader>
        </Card>

        {/* Question Card */}
        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl font-semibold text-gray-900 dark:text-white text-balance">
              {currentQuestion.question}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Multiple Choice */}
            {currentQuestion.type === "multiple-choice" && currentQuestion.options && (
              <RadioGroup
                value={(answers[currentQuestion.id] as string) || ""}
                onValueChange={(value) => handleAnswerChange(currentQuestion.id, value)}
              >
                {currentQuestion.options.map((option, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <RadioGroupItem value={option} id={`option-${index}`} />
                    <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                      {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            )}

            {/* True/False */}
            {currentQuestion.type === "true-false" && (
              <div className="space-y-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-4">Select True or False:</p>
                <RadioGroup
                  value={(answers[currentQuestion.id] as string) || ""}
                  onValueChange={(value) => handleAnswerChange(currentQuestion.id, value)}
                >
                  <div className="flex gap-4">
                    <div
                      className="flex-1 flex items-center space-x-3 p-4 rounded-lg border-2 border-gray-200 dark:border-gray-700 hover:border-green-400 dark:hover:border-green-400 cursor-pointer transition-colors"
                      onClick={() => handleAnswerChange(currentQuestion.id, "true")}
                    >
                      <RadioGroupItem value="true" id="true" className="w-5 h-5" />
                      <Label htmlFor="true" className="cursor-pointer flex-1 font-medium text-lg">
                        True
                      </Label>
                    </div>
                    <div
                      className="flex-1 flex items-center space-x-3 p-4 rounded-lg border-2 border-gray-200 dark:border-gray-700 hover:border-red-400 dark:hover:border-red-400 cursor-pointer transition-colors"
                      onClick={() => handleAnswerChange(currentQuestion.id, "false")}
                    >
                      <RadioGroupItem value="false" id="false" className="w-5 h-5" />
                      <Label htmlFor="false" className="cursor-pointer flex-1 font-medium text-lg">
                        False
                      </Label>
                    </div>
                  </div>
                </RadioGroup>
              </div>
            )}

            {/* Short Answer & Fill in Blank */}
            {(currentQuestion.type === "short-answer" || currentQuestion.type === "fill-in-blank") && (
              <div className="space-y-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  {currentQuestion.type === "fill-in-blank"
                    ? "Fill in the blank with the correct word or phrase:"
                    : "Provide a short answer:"}
                </p>
                <Input
                  placeholder={
                    currentQuestion.type === "fill-in-blank" ? "Type the missing word..." : "Type your answer here..."
                  }
                  value={(answers[currentQuestion.id] as string) || ""}
                  onChange={(e) => handleAnswerChange(currentQuestion.id, e.target.value)}
                  className="w-full text-base p-3"
                />
                {currentQuestion.type === "fill-in-blank" && (
                  <p className="text-xs text-gray-500 dark:text-gray-400 italic">Note: Answers are case-insensitive</p>
                )}
              </div>
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between pt-6">
              <Button
                variant="outline"
                onClick={prevQuestion}
                disabled={currentQuestionIndex === 0}
                className="flex items-center gap-2 bg-transparent"
              >
                <ArrowLeft className="h-4 w-4" />
                Previous
              </Button>

              <div className="flex gap-2">
                {currentQuestionIndex === questions.length - 1 ? (
                  <Button onClick={handleSubmitQuiz} className="bg-green-600 hover:bg-green-700">
                    Submit Quiz
                  </Button>
                ) : (
                  <Button onClick={nextQuestion} className="flex items-center gap-2">
                    Next
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
