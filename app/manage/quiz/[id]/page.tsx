"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { ArrowLeft, Plus, Edit, Trash2, Save, Eye } from "lucide-react"
import type { Quiz, Question } from "@/lib/types"
import { getQuizById, getQuestionsByQuizId, saveQuestion, saveQuiz } from "@/lib/storage"
import Link from "next/link"

export default function ManageQuizPage() {
  const params = useParams()
  const router = useRouter()
  const quizId = params.id as string

  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [isQuestionDialogOpen, setIsQuestionDialogOpen] = useState(false)
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null)

  // Question form state
  const [questionForm, setQuestionForm] = useState({
    type: "multiple-choice" as Question["type"],
    question: "",
    options: ["", "", "", ""],
    correctAnswer: "",
    points: "10",
    explanation: "",
  })

  useEffect(() => {
    loadQuizData()
  }, [quizId])

  const loadQuizData = () => {
    const quizData = getQuizById(quizId)
    const questionsData = getQuestionsByQuizId(quizId)

    if (quizData) {
      setQuiz(quizData)
      setQuestions(questionsData)
    }
  }

  const resetQuestionForm = () => {
    setQuestionForm({
      type: "multiple-choice",
      question: "",
      options: ["", "", "", ""],
      correctAnswer: "",
      points: "10",
      explanation: "",
    })
    setEditingQuestion(null)
  }

  const handleCreateQuestion = () => {
    if (!quiz || !questionForm.question.trim()) return

    const newQuestion: Question = {
      id: Date.now().toString(),
      quizId: quiz.id,
      type: questionForm.type,
      question: questionForm.question.trim(),
      options: questionForm.type === "multiple-choice" ? questionForm.options.filter((opt) => opt.trim()) : undefined,
      correctAnswer: questionForm.correctAnswer,
      points: Number.parseInt(questionForm.points) || 10,
      explanation: questionForm.explanation.trim() || undefined,
      order: questions.length + 1,
    }

    saveQuestion(newQuestion)

    // Update quiz total questions count
    const updatedQuiz = { ...quiz, totalQuestions: questions.length + 1 }
    saveQuiz(updatedQuiz)

    loadQuizData()
    setIsQuestionDialogOpen(false)
    resetQuestionForm()
  }

  const handleEditQuestion = (question: Question) => {
    setEditingQuestion(question)
    setQuestionForm({
      type: question.type,
      question: question.question,
      options: question.options || ["", "", "", ""],
      correctAnswer: Array.isArray(question.correctAnswer) ? question.correctAnswer[0] : question.correctAnswer,
      points: question.points.toString(),
      explanation: question.explanation || "",
    })
    setIsQuestionDialogOpen(true)
  }

  const handleUpdateQuestion = () => {
    if (!editingQuestion || !questionForm.question.trim()) return

    const updatedQuestion: Question = {
      ...editingQuestion,
      type: questionForm.type,
      question: questionForm.question.trim(),
      options: questionForm.type === "multiple-choice" ? questionForm.options.filter((opt) => opt.trim()) : undefined,
      correctAnswer: questionForm.correctAnswer,
      points: Number.parseInt(questionForm.points) || 10,
      explanation: questionForm.explanation.trim() || undefined,
    }

    saveQuestion(updatedQuestion)
    loadQuizData()
    setIsQuestionDialogOpen(false)
    resetQuestionForm()
  }

  const handleDeleteQuestion = (questionId: string) => {
    if (confirm("Are you sure you want to delete this question?")) {
      const allQuestions = JSON.parse(localStorage.getItem("quiz_app_questions") || "[]")
      const filteredQuestions = allQuestions.filter((q: Question) => q.id !== questionId)
      localStorage.setItem("quiz_app_questions", JSON.stringify(filteredQuestions))

      // Update quiz total questions count
      if (quiz) {
        const updatedQuiz = { ...quiz, totalQuestions: Math.max(0, quiz.totalQuestions - 1) }
        saveQuiz(updatedQuiz)
      }

      loadQuizData()
    }
  }

  const updateOptionValue = (index: number, value: string) => {
    const newOptions = [...questionForm.options]
    newOptions[index] = value
    setQuestionForm({ ...questionForm, options: newOptions })
  }

  if (!quiz) {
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => router.push("/manage")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Management
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{quiz.title}</h1>
              <p className="text-gray-600 dark:text-gray-400">Manage questions and settings</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Link href={`/quiz/${quiz.id}`}>
              <Button variant="outline">
                <Eye className="h-4 w-4 mr-2" />
                Preview Quiz
              </Button>
            </Link>
            <Dialog open={isQuestionDialogOpen} onOpenChange={setIsQuestionDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-indigo-600 hover:bg-indigo-700" onClick={resetQuestionForm}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Question
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{editingQuestion ? "Edit Question" : "Add New Question"}</DialogTitle>
                  <DialogDescription>
                    {editingQuestion ? "Update the question details" : "Create a new question for your quiz"}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-6 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="questionType">Question Type</Label>
                    <Select
                      value={questionForm.type}
                      onValueChange={(value: Question["type"]) => setQuestionForm({ ...questionForm, type: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select question type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="multiple-choice">Multiple Choice</SelectItem>
                        <SelectItem value="true-false">True/False</SelectItem>
                        <SelectItem value="short-answer">Short Answer</SelectItem>
                        <SelectItem value="fill-in-blank">Fill in the Blank</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="questionText">Question</Label>
                    <Textarea
                      id="questionText"
                      placeholder="Enter your question"
                      value={questionForm.question}
                      onChange={(e) => setQuestionForm({ ...questionForm, question: e.target.value })}
                      rows={3}
                    />
                  </div>

                  {/* Multiple Choice Options */}
                  {questionForm.type === "multiple-choice" && (
                    <div className="space-y-4">
                      <Label>Answer Options</Label>
                      {questionForm.options.map((option, index) => (
                        <div key={index} className="flex items-center gap-3">
                          <Label className="w-16">Option {index + 1}:</Label>
                          <Input
                            placeholder={`Enter option ${index + 1}`}
                            value={option}
                            onChange={(e) => updateOptionValue(index, e.target.value)}
                            className="flex-1"
                          />
                        </div>
                      ))}
                      <div className="space-y-2">
                        <Label>Correct Answer</Label>
                        <RadioGroup
                          value={questionForm.correctAnswer}
                          onValueChange={(value) => setQuestionForm({ ...questionForm, correctAnswer: value })}
                        >
                          {questionForm.options.map((option, index) => (
                            <div key={index} className="flex items-center space-x-2">
                              <RadioGroupItem value={option} id={`correct-${index}`} disabled={!option.trim()} />
                              <Label htmlFor={`correct-${index}`} className="flex-1">
                                {option || `Option ${index + 1}`}
                              </Label>
                            </div>
                          ))}
                        </RadioGroup>
                      </div>
                    </div>
                  )}

                  {/* True/False */}
                  {questionForm.type === "true-false" && (
                    <div className="space-y-4">
                      <Label className="text-base font-semibold">Correct Answer</Label>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                        Select whether the statement is True or False
                      </p>
                      <RadioGroup
                        value={questionForm.correctAnswer}
                        onValueChange={(value) => setQuestionForm({ ...questionForm, correctAnswer: value })}
                      >
                        <div className="flex gap-4">
                          <div className="flex-1 flex items-center space-x-3 p-3 rounded-lg border-2 border-gray-200 dark:border-gray-700 hover:border-green-400 dark:hover:border-green-400 cursor-pointer transition-colors">
                            <RadioGroupItem value="true" id="true-option" />
                            <Label htmlFor="true-option" className="cursor-pointer font-medium">
                              True
                            </Label>
                          </div>
                          <div className="flex-1 flex items-center space-x-3 p-3 rounded-lg border-2 border-gray-200 dark:border-gray-700 hover:border-red-400 dark:hover:border-red-400 cursor-pointer transition-colors">
                            <RadioGroupItem value="false" id="false-option" />
                            <Label htmlFor="false-option" className="cursor-pointer font-medium">
                              False
                            </Label>
                          </div>
                        </div>
                      </RadioGroup>
                    </div>
                  )}

                  {/* Short Answer & Fill in Blank */}
                  {(questionForm.type === "short-answer" || questionForm.type === "fill-in-blank") && (
                    <div className="space-y-3">
                      <Label htmlFor="correctAnswer" className="text-base font-semibold">
                        Correct Answer
                      </Label>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {questionForm.type === "fill-in-blank"
                          ? "Enter the word or phrase that should fill the blank"
                          : "Enter the expected answer"}
                      </p>
                      <Input
                        id="correctAnswer"
                        placeholder={questionForm.type === "fill-in-blank" ? "e.g., Jupiter" : "e.g., Jane Austen"}
                        value={questionForm.correctAnswer}
                        onChange={(e) => setQuestionForm({ ...questionForm, correctAnswer: e.target.value })}
                        className="w-full"
                      />
                      {questionForm.type === "fill-in-blank" && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 italic">
                          Tip: Keep answers concise. Users' answers will be compared case-insensitively.
                        </p>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="points">Points</Label>
                      <Input
                        id="points"
                        type="number"
                        placeholder="10"
                        value={questionForm.points}
                        onChange={(e) => setQuestionForm({ ...questionForm, points: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="explanation">Explanation (Optional)</Label>
                    <Textarea
                      id="explanation"
                      placeholder="Provide an explanation for the correct answer"
                      value={questionForm.explanation}
                      onChange={(e) => setQuestionForm({ ...questionForm, explanation: e.target.value })}
                      rows={2}
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3">
                  <Button variant="outline" onClick={() => setIsQuestionDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={editingQuestion ? handleUpdateQuestion : handleCreateQuestion}>
                    <Save className="h-4 w-4 mr-2" />
                    {editingQuestion ? "Update Question" : "Add Question"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Quiz Info Card */}
        <Card className="mb-8 bg-white/80 backdrop-blur-sm border-0 shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl font-bold text-gray-900 dark:text-white">{quiz.title}</CardTitle>
                <CardDescription className="mt-2">{quiz.description}</CardDescription>
              </div>
              <div className="flex gap-2">
                <Badge variant="secondary">{quiz.category}</Badge>
                <Badge variant="secondary">{quiz.difficulty}</Badge>
                <Badge variant={quiz.isActive ? "default" : "secondary"}>{quiz.isActive ? "Active" : "Inactive"}</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-6 text-sm text-gray-600 dark:text-gray-400">
              <span>{questions.length} questions</span>
              {quiz.timeLimit && <span>{quiz.timeLimit} minutes</span>}
              <span>Total points: {questions.reduce((sum, q) => sum + q.points, 0)}</span>
            </div>
          </CardContent>
        </Card>

        {/* Questions List */}
        {questions.length === 0 ? (
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-12 text-center">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">No questions yet</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Start building your quiz by adding questions. You can create multiple choice, true/false, short answer,
                and fill-in-the-blank questions.
              </p>
              <Button onClick={() => setIsQuestionDialogOpen(true)} className="bg-indigo-600 hover:bg-indigo-700">
                <Plus className="h-4 w-4 mr-2" />
                Add Your First Question
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {questions.map((question, index) => (
              <Card key={question.id} className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Badge variant="outline">Question {index + 1}</Badge>
                        <Badge variant="secondary">{question.type}</Badge>
                        <Badge variant="outline">{question.points} pts</Badge>
                      </div>
                      <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white text-balance">
                        {question.question}
                      </CardTitle>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleEditQuestion(question)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDeleteQuestion(question.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  {question.type === "multiple-choice" && question.options && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">Options:</p>
                      <ul className="space-y-1">
                        {question.options.map((option, optIndex) => (
                          <li
                            key={optIndex}
                            className={`text-sm p-2 rounded ${
                              option === question.correctAnswer
                                ? "bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300 font-medium"
                                : "bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300"
                            }`}
                          >
                            {option} {option === question.correctAnswer && "✓"}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {question.type === "true-false" && (
                    <div className="text-sm">
                      <p className="text-gray-700 dark:text-gray-300">
                        Correct answer:{" "}
                        <span className="font-medium text-green-600 dark:text-green-400">{question.correctAnswer}</span>
                      </p>
                    </div>
                  )}

                  {(question.type === "short-answer" || question.type === "fill-in-blank") && (
                    <div className="text-sm">
                      <p className="text-gray-700 dark:text-gray-300">
                        Correct answer:{" "}
                        <span className="font-medium text-green-600 dark:text-green-400">{question.correctAnswer}</span>
                      </p>
                    </div>
                  )}

                  {question.explanation && (
                    <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <p className="text-sm text-blue-800 dark:text-blue-300">
                        <strong>Explanation:</strong> {question.explanation}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
