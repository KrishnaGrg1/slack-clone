import type { User } from './auth.type'

export interface GetMeResponse {
  success: boolean
  message: string
  data: User
}

export interface EditProfileResponse {
  success: boolean
  message: string
  data: {
    ID: string
    UserName: string
    Email: string
    AvatarUrl: string
    CreatedAt: string
  }
}

export interface ChangePasswordResponse {
  success: boolean
  message: string
  data: User
}
export interface DeleteAccountResponse {
  success: boolean
  message: string
}