import { z } from 'zod'

export const MAX_AVATAR_SIZE = 3 * 1024 * 1024
export const AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export const avatarFileSchema = z
  .instanceof(File)
  .refine((f) => f.size <= MAX_AVATAR_SIZE, 'Avatar must be at most 3MB')
  .refine((f) => AVATAR_TYPES.includes(f.type), 'Only JPEG, PNG or WebP')

export const editProfileSchema = z.object({
  username: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9_]{3,30}$/, '3–30 chars: letters, numbers, underscores'),
  avatar: avatarFileSchema.nullable(), // optional on edit
})

export const changePasswordSchema=z.object({
  currentpassword:z.string().min(8),
  newpassword:z.string().min(8),
})

export type EditProfileInput = z.infer<typeof editProfileSchema>
export type ChangePasswordInput=z.infer<typeof changePasswordSchema>