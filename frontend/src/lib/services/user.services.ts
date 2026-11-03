import { createServerFn } from '@tanstack/react-start'
import axiosInstance, { getApiErrorMessage } from '../axios'
import type { ChangePasswordResponse, DeleteAccountResponse, EditProfileResponse, GetMeResponse } from '../types/user.type'
import { getAuthHeader } from './helper'
import axios from 'axios'
import { changePasswordSchema, editProfileSchema, type ChangePasswordInput } from '../schema/user.schema'
export const getMe = createServerFn({ method: 'GET' }).handler(async () => {
  try {
    const headers = await getAuthHeader()

    const res = await axiosInstance<GetMeResponse>('/user/me', {
      method: 'GET',
      headers,
    })
    return res.data.data
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || error.message || 'Failed to fetch user',
    )
  }
})



export const editProfileFn = createServerFn({ method: 'POST' })
  .validator((data: unknown) => {
    if (!(data instanceof FormData)) throw new Error('Expected FormData')
    const avatar = data.get('avatar')
    return editProfileSchema.parse({
      username: data.get('username'),
      avatar: avatar instanceof File && avatar.size > 0 ? avatar : null,
    })
  })
  .handler(async ({ data }) => {
    const form = new FormData()
    form.append('username', data.username)
    if (data.avatar) form.append('avatar', data.avatar, data.avatar.name)

    const headers = await getAuthHeader() // don't set Content-Type; boundary is automatic

    try {
      const res = await axiosInstance.patch<EditProfileResponse>('/user/me', form, { headers })
      return res.data
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.error('edit profile error', error.response?.status, error.response?.data)
        throw new Error(error.response?.data?.message ?? 'Failed to edit profile')
      }
      throw error
    }
  })

  export const changePassword=createServerFn({method:"POST"})
  .validator((data:ChangePasswordInput)=>changePasswordSchema.parse(data))
  .handler(async({data})=>{
    try{
         const headers = await getAuthHeader()
        console.log("data",data)
     const res = await axiosInstance.patch<ChangePasswordResponse>(
        "/user/me/password",
        data,
        { headers }
      )
        return res.data
    }catch (error: unknown) {
        // console.error('change password', error) 
      throw new Error(getApiErrorMessage(error, 'Failed to create channel'))
    }
  })

    export const deleteAccount=createServerFn({method:"POST"})
  .handler(async({})=>{
    try{
        const headers = await getAuthHeader()
        const res =await axiosInstance.delete<DeleteAccountResponse>("/user/me",{
          method:"DELETE",
          headers
        })
        return res.data
    }catch (error: unknown) {
      throw new Error(getApiErrorMessage(error, 'Failed to create channel'))
    }
  })