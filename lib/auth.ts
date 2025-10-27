export interface AuthUser {
  id: string
  email: string
  name: string
  createdAt: Date
  totalScore: number
  quizzesCompleted: number
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface SignupCredentials {
  name: string
  email: string
  password: string
}

const AUTH_STORAGE_KEY = "quiz_app_auth_users"
const CURRENT_USER_KEY = "quiz_app_current_user"

// Initialize auth storage
export const initializeAuth = () => {
  if (typeof window === "undefined") return

  if (!localStorage.getItem(AUTH_STORAGE_KEY)) {
    // Create default users for demo
    const defaultUsers = [
      {
        id: "1",
        email: "john@example.com",
        name: "John Doe",
        password: "password123", // In real app, this would be hashed
        createdAt: new Date("2024-01-15"),
        totalScore: 850,
        quizzesCompleted: 12,
      },
      {
        id: "2",
        email: "jane@example.com",
        name: "Jane Smith",
        password: "password123",
        createdAt: new Date("2024-01-10"),
        totalScore: 920,
        quizzesCompleted: 15,
      },
    ]
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(defaultUsers))
  }
}

// Get all auth users (for internal use)
const getAuthUsers = () => {
  if (typeof window === "undefined") return []
  const users = localStorage.getItem(AUTH_STORAGE_KEY)
  return users ? JSON.parse(users) : []
}

// Save auth users
const saveAuthUsers = (users: any[]) => {
  if (typeof window === "undefined") return
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(users))
}

// Login function
export const login = async (
  credentials: LoginCredentials,
): Promise<{ user: AuthUser | null; error: string | null }> => {
  try {
    const users = getAuthUsers()
    const user = users.find((u: any) => u.email === credentials.email && u.password === credentials.password)

    if (!user) {
      return { user: null, error: "Invalid email or password" }
    }

    // Set current user
    localStorage.setItem(CURRENT_USER_KEY, user.id)

    // Return user without password
    const { password, ...userWithoutPassword } = user
    return { user: userWithoutPassword, error: null }
  } catch (error) {
    return { user: null, error: "Login failed. Please try again." }
  }
}

// Signup function
export const signup = async (
  credentials: SignupCredentials,
): Promise<{ user: AuthUser | null; error: string | null }> => {
  try {
    const users = getAuthUsers()

    // Check if user already exists
    const existingUser = users.find((u: any) => u.email === credentials.email)
    if (existingUser) {
      return { user: null, error: "User with this email already exists" }
    }

    // Create new user
    const newUser = {
      id: Date.now().toString(),
      email: credentials.email,
      name: credentials.name,
      password: credentials.password, // In real app, this would be hashed
      createdAt: new Date(),
      totalScore: 0,
      quizzesCompleted: 0,
    }

    users.push(newUser)
    saveAuthUsers(users)

    // Set current user
    localStorage.setItem(CURRENT_USER_KEY, newUser.id)

    // Return user without password
    const { password, ...userWithoutPassword } = newUser
    return { user: userWithoutPassword, error: null }
  } catch (error) {
    return { user: null, error: "Signup failed. Please try again." }
  }
}

// Logout function
export const logout = () => {
  if (typeof window === "undefined") return
  localStorage.removeItem(CURRENT_USER_KEY)
}

// Get current user
export const getCurrentAuthUser = (): AuthUser | null => {
  if (typeof window === "undefined") return null

  const userId = localStorage.getItem(CURRENT_USER_KEY)
  if (!userId) return null

  const users = getAuthUsers()
  const user = users.find((u: any) => u.id === userId)

  if (!user) return null

  // Return user without password
  const { password, ...userWithoutPassword } = user
  return userWithoutPassword
}

// Check if user is authenticated
export const isAuthenticated = (): boolean => {
  return getCurrentAuthUser() !== null
}

// Update user profile
export const updateUserProfile = async (
  updates: Partial<AuthUser>,
): Promise<{ success: boolean; error: string | null }> => {
  try {
    const currentUser = getCurrentAuthUser()
    if (!currentUser) {
      return { success: false, error: "Not authenticated" }
    }

    const users = getAuthUsers()
    const userIndex = users.findIndex((u: any) => u.id === currentUser.id)

    if (userIndex === -1) {
      return { success: false, error: "User not found" }
    }

    // Update user
    users[userIndex] = { ...users[userIndex], ...updates }
    saveAuthUsers(users)

    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Update failed. Please try again." }
  }
}

// Update user stats (called when quiz is completed)
export const updateUserStats = (userId: string, scoreIncrease: number) => {
  if (typeof window === "undefined") return

  const users = getAuthUsers()
  const userIndex = users.findIndex((u: any) => u.id === userId)

  if (userIndex !== -1) {
    users[userIndex].totalScore += scoreIncrease
    users[userIndex].quizzesCompleted += 1
    saveAuthUsers(users)
  }
}
