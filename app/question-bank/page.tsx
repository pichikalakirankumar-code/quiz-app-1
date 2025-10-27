"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
import { Separator } from "@/components/ui/separator"
import { Plus, Edit, Trash2, Save, Search, Filter, BookOpen, Tag, Copy } from "lucide-react"
import type { QuestionBankItem, QuestionBankFilter } from "@/lib/types"
import {
  getQuestionBank,
  saveQuestionBankItem,
  deleteQuestionBankItem,
  searchQuestionBank,
  getCurrentUser,
} from "@/lib/storage"
import Link from "next/link"

export default function QuestionBankPage() {
  const [questionBank, setQuestionBank] = useState<QuestionBankItem[]>([])
  const [filteredQuestions, setFilteredQuestions] = useState<QuestionBankItem[]>([])
  const [isQuestionDialogOpen, setIsQuestionDialogOpen] = useState(false)
  const [editingQuestion, setEditingQuestion] = useState<QuestionBankItem | null>(null)
  const [currentUser, setCurrentUser] = useState<any>(null)

  // Filter state
  const [filters, setFilters] = useState<QuestionBankFilter>({ category: "", difficulty: "", type: "" })
  const [searchTerm, setSearchTerm] = useState("")
  const [showFilters, setShowFilters] = useState(false)

  // Question form state
  const [questionForm, setQuestionForm] = useState({
    type: "multiple-choice" as QuestionBankItem["type"],
    question: "",
    options: ["", "", "", ""],
    correctAnswer: "",
    points: "10",
    explanation: "",
    category: "general" as QuestionBankItem["category"],
    difficulty: "medium" as QuestionBankItem["difficulty"],
    tags: "",
  })

  useEffect(() => {
    const user = getCurrentUser()
    setCurrentUser(user)
    loadQuestionBank()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [questionBank, filters, searchTerm])

  const loadQuestionBank = () => {
    const bank = getQuestionBank()
    setQuestionBank(bank)
  }

  const applyFilters = () => {
    const filterObj: QuestionBankFilter = {
      ...filters,
      searchTerm: searchTerm.trim() || undefined,
    }
    const filtered = searchQuestionBank(filterObj)
    setFilteredQuestions(filtered)
  }

  const resetQuestionForm = () => {
    setQuestionForm({
      type: "multiple-choice",
      question: "",
      options: ["", "", "", ""],
      correctAnswer: "",
      points: "10",
      explanation: "",
      category: "general",
      difficulty: "medium",
      tags: "",
    })
    setEditingQuestion(null)
  }

  const handleCreateQuestion = () => {
    if (!currentUser || !questionForm.question.trim()) return

    const newQuestion: QuestionBankItem = {
      id: Date.now().toString(),
      type: questionForm.type,
      question: questionForm.question.trim(),
      options: questionForm.type === "multiple-choice" ? questionForm.options.filter((opt) => opt.trim()) : undefined,
      correctAnswer: questionForm.correctAnswer,
      points: Number.parseInt(questionForm.points) || 10,
      explanation: questionForm.explanation.trim() || undefined,
      category: questionForm.category,
      difficulty: questionForm.difficulty,
      tags: questionForm.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag),
      createdBy: currentUser.id,
      createdAt: new Date(),
      usageCount: 0,
    }

    saveQuestionBankItem(newQuestion)
    loadQuestionBank()
    setIsQuestionDialogOpen(false)
    resetQuestionForm()
  }

  const handleEditQuestion = (question: QuestionBankItem) => {
    setEditingQuestion(question)
    setQuestionForm({
      type: question.type,
      question: question.question,
      options: question.options || ["", "", "", ""],
      correctAnswer: Array.isArray(question.correctAnswer) ? question.correctAnswer[0] : question.correctAnswer,
      points: question.points.toString(),
      explanation: question.explanation || "",
      category: question.category,
      difficulty: question.difficulty,
      tags: question.tags.join(", "),
    })
    setIsQuestionDialogOpen(true)
  }

  const handleUpdateQuestion = () => {
    if (!editingQuestion || !questionForm.question.trim()) return

    const updatedQuestion: QuestionBankItem = {
      ...editingQuestion,
      type: questionForm.type,
      question: questionForm.question.trim(),
      options: questionForm.type === "multiple-choice" ? questionForm.options.filter((opt) => opt.trim()) : undefined,
      correctAnswer: questionForm.correctAnswer,
      points: Number.parseInt(questionForm.points) || 10,
      explanation: questionForm.explanation.trim() || undefined,
      category: questionForm.category,
      difficulty: questionForm.difficulty,
      tags: questionForm.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag),
    }

    saveQuestionBankItem(updatedQuestion)
    loadQuestionBank()
    setIsQuestionDialogOpen(false)
    resetQuestionForm()
  }

  const handleDeleteQuestion = (questionId: string) => {
    if (confirm("Are you sure you want to delete this question from the bank?")) {
      deleteQuestionBankItem(questionId)
      loadQuestionBank()
    }
  }

  const updateOptionValue = (index: number, value: string) => {
    const newOptions = [...questionForm.options]
    newOptions[index] = value
    setQuestionForm({ ...questionForm, options: newOptions })
  }

  const copyQuestionToClipboard = (question: QuestionBankItem) => {
    const questionText = `Question: ${question.question}\nType: ${question.type}\nCategory: ${question.category}\nDifficulty: ${question.difficulty}\nPoints: ${question.points}`
    navigator.clipboard.writeText(questionText)
  }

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
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Question Bank</h1>
            <p className="text-gray-600 dark:text-gray-400">Manage your reusable question repository</p>
          </div>
          <div className="flex gap-3">
            <Link href="/">
              <Button variant="outline">Back to Home</Button>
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
                  <DialogTitle>{editingQuestion ? "Edit Question" : "Add Question to Bank"}</DialogTitle>
                  <DialogDescription>
                    {editingQuestion ? "Update the question details" : "Create a reusable question for your bank"}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-6 py-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="questionType">Question Type</Label>
                      <Select
                        value={questionForm.type}
                        onValueChange={(value: QuestionBankItem["type"]) =>
                          setQuestionForm({ ...questionForm, type: value })
                        }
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
                      <Label htmlFor="category">Category</Label>
                      <Select
                        value={questionForm.category}
                        onValueChange={(value: QuestionBankItem["category"]) =>
                          setQuestionForm({ ...questionForm, category: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="technical">Technical</SelectItem>
                          <SelectItem value="sports">Sports</SelectItem>
                          <SelectItem value="games">Games</SelectItem>
                          <SelectItem value="general">General</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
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
                    <div className="space-y-2">
                      <Label>Correct Answer</Label>
                      <RadioGroup
                        value={questionForm.correctAnswer}
                        onValueChange={(value) => setQuestionForm({ ...questionForm, correctAnswer: value })}
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="true" id="true" />
                          <Label htmlFor="true">True</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="false" id="false" />
                          <Label htmlFor="false">False</Label>
                        </div>
                      </RadioGroup>
                    </div>
                  )}

                  {/* Short Answer & Fill in Blank */}
                  {(questionForm.type === "short-answer" || questionForm.type === "fill-in-blank") && (
                    <div className="space-y-2">
                      <Label htmlFor="correctAnswer">Correct Answer</Label>
                      <Input
                        id="correctAnswer"
                        placeholder="Enter the correct answer"
                        value={questionForm.correctAnswer}
                        onChange={(e) => setQuestionForm({ ...questionForm, correctAnswer: e.target.value })}
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="difficulty">Difficulty</Label>
                      <Select
                        value={questionForm.difficulty}
                        onValueChange={(value: QuestionBankItem["difficulty"]) =>
                          setQuestionForm({ ...questionForm, difficulty: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select difficulty" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="easy">Easy</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="hard">Hard</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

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
                    <Label htmlFor="tags">Tags (comma-separated)</Label>
                    <Input
                      id="tags"
                      placeholder="javascript, functions, arrays"
                      value={questionForm.tags}
                      onChange={(e) => setQuestionForm({ ...questionForm, tags: e.target.value })}
                    />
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
                    {editingQuestion ? "Update Question" : "Add to Bank"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-indigo-100 dark:bg-indigo-900 rounded-lg">
                  <BookOpen className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{questionBank.length}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Questions</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-green-100 dark:bg-green-900 rounded-lg">
                  <Tag className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {new Set(questionBank.flatMap((q) => q.tags)).size}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Unique Tags</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-lg">
                  <Copy className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {questionBank.reduce((sum, q) => sum + q.usageCount, 0)}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Total Usage</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-orange-100 dark:bg-orange-900 rounded-lg">
                  <Filter className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">{filteredQuestions.length}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">Filtered Results</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filters */}
        <Card className="mb-8 bg-white/80 backdrop-blur-sm border-0 shadow-lg">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white">Search & Filter</CardTitle>
              <Button variant="outline" size="sm" onClick={() => setShowFilters(!showFilters)}>
                <Filter className="h-4 w-4 mr-2" />
                {showFilters ? "Hide Filters" : "Show Filters"}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Search questions, tags, or content..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                />
              </div>
              <Button onClick={applyFilters}>
                <Search className="h-4 w-4 mr-2" />
                Search
              </Button>
            </div>

            {showFilters && (
              <>
                <Separator />
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Select
                      value={filters.category}
                      onValueChange={(value) => setFilters({ ...filters, category: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="All categories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All categories</SelectItem>
                        <SelectItem value="technical">Technical</SelectItem>
                        <SelectItem value="sports">Sports</SelectItem>
                        <SelectItem value="games">Games</SelectItem>
                        <SelectItem value="general">General</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Difficulty</Label>
                    <Select
                      value={filters.difficulty}
                      onValueChange={(value) => setFilters({ ...filters, difficulty: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="All difficulties" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All difficulties</SelectItem>
                        <SelectItem value="easy">Easy</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="hard">Hard</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Question Type</Label>
                    <Select value={filters.type} onValueChange={(value) => setFilters({ ...filters, type: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="All types" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">All types</SelectItem>
                        <SelectItem value="multiple-choice">Multiple Choice</SelectItem>
                        <SelectItem value="true-false">True/False</SelectItem>
                        <SelectItem value="short-answer">Short Answer</SelectItem>
                        <SelectItem value="fill-in-blank">Fill in Blank</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-end">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setFilters({ category: "", difficulty: "", type: "" })
                        setSearchTerm("")
                      }}
                      className="w-full"
                    >
                      Clear Filters
                    </Button>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Questions List */}
        {filteredQuestions.length === 0 ? (
          <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardContent className="p-12 text-center">
              <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                {questionBank.length === 0 ? "No questions in bank yet" : "No questions match your filters"}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                {questionBank.length === 0
                  ? "Start building your question repository by adding reusable questions."
                  : "Try adjusting your search terms or filters to find more questions."}
              </p>
              {questionBank.length === 0 && (
                <Button onClick={() => setIsQuestionDialogOpen(true)} className="bg-indigo-600 hover:bg-indigo-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Question
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredQuestions.map((question) => (
              <Card key={question.id} className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <Badge className={getCategoryColor(question.category)} variant="secondary">
                          {question.category}
                        </Badge>
                        <Badge className={getDifficultyColor(question.difficulty)} variant="secondary">
                          {question.difficulty}
                        </Badge>
                        <Badge variant="outline">{question.type}</Badge>
                        <Badge variant="outline">{question.points} pts</Badge>
                        {question.usageCount > 0 && <Badge variant="secondary">Used {question.usageCount}x</Badge>}
                      </div>
                      <CardTitle className="text-lg font-semibold text-gray-900 dark:text-white text-balance">
                        {question.question}
                      </CardTitle>
                      {question.tags.length > 0 && (
                        <div className="flex items-center gap-1 mt-2 flex-wrap">
                          <Tag className="h-3 w-3 text-gray-400" />
                          {question.tags.map((tag, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => copyQuestionToClipboard(question)}>
                        <Copy className="h-4 w-4" />
                      </Button>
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
