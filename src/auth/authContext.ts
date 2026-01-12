import { createContext, useContext } from 'react'
import type { Role, User } from '../types'

export type Permissions = {
  canApprove: boolean
  canReject: boolean
  canEdit: boolean
  canComment: boolean
  canUpload: boolean
  canAdvanceWorkflow: boolean
}

export type AuthContextValue = {
  user: User
  permissions: Permissions
  setRole: (role: Role) => void
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
