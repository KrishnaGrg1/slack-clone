import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { changePassword, deleteAccount, editProfileFn } from '#/lib/services/user.services'
import type { EditProfileInput } from '#/lib/schema/user.schema'
import { useRouter } from '@tanstack/react-router'
import { useNavigate } from '@tanstack/react-router'


export function useEditProfile() {
    const router = useRouter()
    return useMutation({
        mutationFn: (input: EditProfileInput) => {
            const fd = new FormData()
            fd.append('username', input.username)
            if (input.avatar) fd.append('avatar', input.avatar)
            return editProfileFn({ data: fd })
        },
        onSuccess: async() => {
            await router.invalidate()
            toast.success('Profile updated successfully')            
        },
        onError: (err: Error) => {
            toast.error(err.message)
            console.error('[EDIT_PROFILE] Error:', err)
        },
    })
}

export function useChangePassword() {
    // const router = useRouter()
    return useMutation({
        mutationFn: changePassword,
        onSuccess: async(data) => {
            // await router.invalidate()
            toast.success(data.message)            
        },
        onError: (err: Error) => {
            toast.error(err.message)
            console.error('[CHANGE_PASSWORD] Error:', err)
        },
    })
}
export function useDeleteAccount() {
    const router = useRouter()
      const navigate = useNavigate()
    return useMutation({
        mutationFn: deleteAccount,
        onSuccess: async(data) => {
            await router.invalidate()
            navigate({
                to:'/'
            })
            toast.success(data.message)            
        },
        onError: (err: Error) => {
            toast.error(err.message)
            console.error('[EDIT_PROFILE] Error:', err)
        },
    })
}