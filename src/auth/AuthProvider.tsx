import { useMemo, useState } from 'react'
import type { Role, User } from '../types'
import { AuthContext, type Permissions } from './authContext'

type AuthProviderProps = {
  children: React.ReactNode
}

const defaultUser: User = {
  id: 'U-001',
  name: 'Case Analyst',
  role: 'Reviewer',
}

const isStorageAvailable = () =>
  typeof window !== 'undefined' &&
  typeof window.localStorage !== 'undefined' &&
  typeof window.localStorage.getItem === 'function'

const getStoredRole = (): Role | null => {
  if (!isStorageAvailable()) return null
  const stored = window.localStorage.getItem('compliance_role')
  if (!stored) return null
  if (stored === 'Reviewer' || stored === 'Approver' || stored === 'Admin' || stored === 'ReadOnly') {
    return stored
  }
  return null
}

const buildPermissions = (role: Role): Permissions => {
  const canApprove = role === 'Approver' || role === 'Admin'
  const canReject = canApprove
  const canEdit = role !== 'ReadOnly'
  const canComment = role !== 'ReadOnly'
  const canUpload = role !== 'ReadOnly'
  const canAdvanceWorkflow = role !== 'ReadOnly'

  return {
    canApprove,
    canReject,
    canEdit,
    canComment,
    canUpload,
    canAdvanceWorkflow,
  }
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User>(() => ({
    ...defaultUser,
    role: getStoredRole() || defaultUser.role,
  }))

  const permissions = useMemo(() => buildPermissions(user.role), [user.role])

  const setRole = (role: Role) => {
    setUser((prev) => ({ ...prev, role }))
    if (isStorageAvailable()) {
      window.localStorage.setItem('compliance_role', role)
    }
  }

  return (
    <AuthContext.Provider value={{ user, permissions, setRole }}>{children}</AuthContext.Provider>
  )
}
