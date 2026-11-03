import { createFileRoute } from '@tanstack/react-router'
import { parentRoute } from '../../route'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '#/components/ui/alert-dialog'
import { Button } from '#/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '#/components/ui/tabs'
import { Input } from '#/components/ui/input'
import { Label } from '#/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '#/components/ui/avatar'
import {
  Badge,
  CheckCircle2,
  Eye,
  EyeOff,
  ImagePlus,
  LogOut,
  Trash2,
  X,
} from 'lucide-react'
import { useForm } from '@tanstack/react-form'
import {
  avatarFileSchema,
  changePasswordSchema,
  editProfileSchema,
} from '#/lib/schema/user.schema'
// import { editProfile } from '#/lib/services/user.services'
import { Typography } from '#/components/ui/typography'
import { cn } from '#/lib/utils'
import { useEffect, useRef, useState } from 'react'
import {
  useChangePassword,
  useDeleteAccount,
  useEditProfile,
} from '#/hooks/use-user'
import { useLogOut } from '#/hooks/use-auth'
export const Route = createFileRoute('/workspace/$slug/profile/edit')({
  component: RouteComponent,
})

function RouteComponent() {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [confirmText, setConfirmText] = useState('')
  const { user } = parentRoute.useLoaderData()
  const {
    mutateAsync: editProfile,
    isPending: editProfilePending,
    error: editProfileError,
  } = useEditProfile()
  const {
    mutateAsync: changePassword,
    isPending: changePasswordPending,
    error: changePasswordError,
  } = useChangePassword()
  const {
    mutateAsync: deleteAccount,
    isPending: deleteAccountPending,
    error: deleteAccountError,
  } = useDeleteAccount()
  const { mutate: logOut } = useLogOut()
  const avatarSrc = user.avatar_url?.startsWith('http')
    ? user.avatar_url
    : `http://${user.avatar_url}`

  const joined = new Date(user.created_at).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  const form = useForm({
    defaultValues: { username: user.username, avatar: null as File | null },
    validators: { onSubmit: editProfileSchema },
    onSubmit: async ({ value }) => {
      await editProfile(value)
      // navigate({
      //   to: '/workspace/$slug/profile',
      //   params: { slug: workspace.data.workspace.slug },
      // })
    },
  })
  const changePasswordForm = useForm({
    defaultValues: {
      currentpassword: '',
      newpassword: '',
    },
    validators: { onSubmit: changePasswordSchema },
    onSubmit: async ({ value }) => {
      await changePassword({ data: value })
    },
  })
  const deleteAccountForm = useForm({
    onSubmit: async ({}) => {
      await deleteAccount()
    },
  })
  const inputClass =
    'border-[#2A2A3A] bg-[#0D0D15] text-[#F5F0E8] placeholder:text-[#F5F0E8]/35 focus:border-[#E8A838] focus:ring-1 focus:ring-[#E8A838]/25 focus-visible:ring-[#E8A838]/25'
  const primaryBtn =
    'bg-[#F7B955] text-[#111118] hover:bg-[#FFC76A] disabled:opacity-60'
  const outlineBtn =
    'border-[#2A2A3A] bg-transparent text-[#F5F0E8] hover:bg-[#2A2A3A] hover:text-[#F5F0E8]'

  return (
    <div className="flex min-h-screen w-full flex-col items-center bg-[#0A0A0F] px-4 py-8 text-[#F5F0E8] sm:px-6 lg:py-12">
      <div className="w-full max-w-3xl space-y-5">
        <Card className="overflow-hidden border-[#2A2A3A] bg-[#16161F] shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
          <CardContent className="flex flex-col items-center gap-5 px-5 py-5 sm:flex-row sm:px-6">
            <div className="relative">
              <Avatar className="size-24 border border-[#2A2A3A] bg-[#0D0D15] shadow-lg shadow-[#0A0A0F]/40 ring-2 ring-[#2A2A3A]">
                <AvatarImage src={avatarSrc} alt={user.username} />
                <AvatarFallback className="bg-[#2A2A3A] text-2xl font-semibold text-[#F5F0E8]">
                  {user.username?.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </div>

            <div className="min-w-0 flex-1 space-y-2 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                <h1 className="truncate text-2xl font-semibold tracking-tight text-[#F5F0E8]">
                  {user.username}
                </h1>
                <Badge className="gap-1.5 border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/10">
                  <span className="size-1.5 rounded-full bg-amber-400" />
                  Active
                </Badge>
              </div>
              <p className="truncate text-sm text-[#F5F0E8]/60">{user.email}</p>
              <p className="text-xs text-[#F5F0E8]/45">Member since {joined}</p>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="profile" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3 gap-1 rounded-xl border border-[#2A2A3A] bg-[#16161F] p-1.5">
            <TabsTrigger
              value="profile"
              className="rounded-lg text-sm font-medium text-[#F5F0E8]/65 data-[state=active]:bg-[#2A2A3A] data-[state=active]:text-[#F5F0E8]"
            >
              Profile
            </TabsTrigger>
            <TabsTrigger
              value="security"
              className="rounded-lg text-sm font-medium text-[#F5F0E8]/65 data-[state=active]:bg-[#2A2A3A] data-[state=active]:text-[#F5F0E8]"
            >
              Security
            </TabsTrigger>
            <TabsTrigger
              value="account"
              className="rounded-lg text-sm font-medium text-[#F5F0E8]/65 data-[state=active]:bg-[#2A2A3A] data-[state=active]:text-[#F5F0E8]"
            >
              Account
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <Card className="border-[#2A2A3A] bg-[#16161F]">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl text-[#F5F0E8]">
                  Profile details
                </CardTitle>
                <CardDescription className="text-[#F5F0E8]/60">
                  Personalize the way your profile appears across the workspace.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5 pb-6">
                <form
                  role="form"
                  onSubmit={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    form.handleSubmit()
                  }}
                  className="space-y-5"
                >
                  <form.Field
                    name="username"
                    validators={{
                      onChange: ({ value }) =>
                        !value
                          ? 'Username is required'
                          : value.length < 3
                            ? 'Username must be at least 3 characters'
                            : undefined,
                    }}
                  >
                    {(field) => {
                      const errors = field.state.meta.errors
                      const hasError = errors.length > 0
                      const firstError = errors[0]
                      const errorMessage =
                        typeof firstError === 'string'
                          ? firstError
                          : firstError && 'message' in firstError
                            ? String(firstError.message)
                            : undefined

                      return (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <Label
                              htmlFor={field.name}
                              className="text-sm text-[#B8B5C5]"
                            >
                              Username
                            </Label>
                          </div>
                          <Input
                            id={field.name}
                            name={field.name}
                            type="text"
                            value={field.state.value}
                            placeholder="johndoe"
                            autoComplete="username"
                            onChange={(e) => field.handleChange(e.target.value)}
                            onBlur={field.handleBlur}
                            aria-describedby={
                              hasError ? `error-${field.name}` : undefined
                            }
                            className={cn(
                              'w-full rounded-xl border px-3 py-2.5 text-sm text-[#F5F0E8] placeholder:text-[#F5F0E8]/35',
                              hasError
                                ? 'border-[#E05555]/60 bg-[#140D0D] focus:border-[#E05555] focus:ring-1 focus:ring-[#E05555]/20'
                                : inputClass,
                            )}
                          />
                          {hasError && errorMessage && (
                            <Typography
                              as="p"
                              id={`error-${field.name}`}
                              variant="caption"
                              className="text-left text-[#E05555]"
                            >
                              {errorMessage}
                            </Typography>
                          )}
                        </div>
                      )
                    }}
                  </form.Field>

                  <form.Field name="avatar">
                    {(field) => (
                      <AvatarPicker
                        file={field.state.value}
                        currentUrl={avatarSrc}
                        fallback={user.username?.slice(0, 2).toUpperCase()}
                        onChange={field.handleChange}
                      />
                    )}
                  </form.Field>

                  {editProfileError && (
                    <Typography variant="caption" className="text-[#E05555]">
                      {editProfileError.message}
                    </Typography>
                  )}

                  <div className="flex justify-end pt-2">
                    <Button
                      type="submit"
                      disabled={editProfilePending}
                      className={cn(
                        primaryBtn,
                        'h-10 px-4 text-sm font-medium',
                      )}
                    >
                      {editProfilePending ? 'Saving…' : 'Save changes'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="security">
            <Card className="border-[#2A2A3A] bg-[#16161F]">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl text-[#F5F0E8]">
                  Change password
                </CardTitle>
                <CardDescription className="text-[#F5F0E8]/60">
                  Keep your account protected with a stronger password.
                </CardDescription>
              </CardHeader>
              <CardContent className="pb-6">
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    changePasswordForm.handleSubmit()
                  }}
                  className="space-y-5"
                >
                  <changePasswordForm.Field
                    name="currentpassword"
                    validators={{
                      onChange: ({ value }) =>
                        !value
                          ? 'Current password is required'
                          : value.length < 6
                            ? 'Password must be at least 6 characters'
                            : undefined,
                    }}
                  >
                    {(field) => {
                      const hasError = field.state.meta.errors.length > 0
                      const firstError = field.state.meta.errors[0]
                      const errorMessage =
                        typeof firstError === 'string'
                          ? firstError
                          : firstError && 'message' in firstError
                            ? String(firstError.message)
                            : undefined

                      return (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <Label
                              htmlFor={field.name}
                              className="text-sm text-[#B8B5C5]"
                            >
                              Current password
                            </Label>
                            <a
                              href="/forgot-password"
                              className="text-[11px] text-[#F5F0E8]/45 transition-colors hover:text-[#E8A838]"
                            >
                              Forgot password?
                            </a>
                          </div>

                          <div className="relative">
                            <Input
                              id={field.name}
                              name={field.name}
                              type={showCurrentPassword ? 'text' : 'password'}
                              value={field.state.value}
                              placeholder="••••••••"
                              autoComplete="current-password"
                              onChange={(e) =>
                                field.handleChange(e.target.value)
                              }
                              onBlur={field.handleBlur}
                              aria-describedby={
                                hasError ? `error-${field.name}` : undefined
                              }
                              className={cn(
                                'w-full rounded-xl border bg-[#0D0D15] px-3 py-2.5 pr-10 text-sm text-[#F5F0E8] placeholder:text-[#F5F0E8]/35',
                                hasError
                                  ? 'border-[#E05555]/60 focus:border-[#E05555] focus:ring-1 focus:ring-[#E05555]/20'
                                  : 'border-[#2A2A3A] focus:border-[#E8A838] focus:ring-1 focus:ring-[#E8A838]/30',
                              )}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setShowCurrentPassword((value) => !value)
                              }
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#F5F0E8]/45 transition-colors hover:text-[#F5F0E8]"
                              aria-label={
                                showCurrentPassword
                                  ? 'Hide password'
                                  : 'Show password'
                              }
                            >
                              {showCurrentPassword ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </button>
                          </div>

                          {hasError && errorMessage && (
                            <p
                              id={`error-${field.name}`}
                              className="text-left text-xs text-[#E05555]"
                            >
                              {errorMessage}
                            </p>
                          )}
                        </div>
                      )
                    }}
                  </changePasswordForm.Field>

                  <changePasswordForm.Field
                    name="newpassword"
                    validators={{
                      onChange: ({ value }) =>
                        !value
                          ? 'New password is required'
                          : value.length < 6
                            ? 'New password must be at least 6 characters'
                            : undefined,
                    }}
                  >
                    {(field) => {
                      const hasError = field.state.meta.errors.length > 0
                      const firstError = field.state.meta.errors[0]
                      const errorMessage =
                        typeof firstError === 'string'
                          ? firstError
                          : firstError && 'message' in firstError
                            ? String(firstError.message)
                            : undefined

                      return (
                        <div className="space-y-2">
                          <Label
                            htmlFor={field.name}
                            className="text-sm text-[#B8B5C5]"
                          >
                            New password
                          </Label>

                          <div className="relative">
                            <Input
                              id={field.name}
                              name={field.name}
                              type={showNewPassword ? 'text' : 'password'}
                              value={field.state.value}
                              placeholder="••••••••"
                              autoComplete="new-password"
                              onChange={(e) =>
                                field.handleChange(e.target.value)
                              }
                              onBlur={field.handleBlur}
                              aria-describedby={
                                hasError ? `error-${field.name}` : undefined
                              }
                              className={cn(
                                'w-full rounded-xl border bg-[#0D0D15] px-3 py-2.5 pr-10 text-sm text-[#F5F0E8] placeholder:text-[#F5F0E8]/35',
                                hasError
                                  ? 'border-[#E05555]/60 focus:border-[#E05555] focus:ring-1 focus:ring-[#E05555]/20'
                                  : 'border-[#2A2A3A] focus:border-[#E8A838] focus:ring-1 focus:ring-[#E8A838]/30',
                              )}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setShowNewPassword((value) => !value)
                              }
                              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#F5F0E8]/45 transition-colors hover:text-[#F5F0E8]"
                              aria-label={
                                showNewPassword
                                  ? 'Hide password'
                                  : 'Show password'
                              }
                            >
                              {showNewPassword ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </button>
                          </div>

                          {hasError && errorMessage && (
                            <p
                              id={`error-${field.name}`}
                              className="text-left text-xs text-[#E05555]"
                            >
                              {errorMessage}
                            </p>
                          )}
                        </div>
                      )
                    }}
                  </changePasswordForm.Field>

                  {changePasswordError && (
                    <Typography variant="caption" className="text-[#E05555]">
                      {changePasswordError.message}
                    </Typography>
                  )}

                  <div className="flex justify-end pt-2">
                    <Button
                      type="submit"
                      disabled={changePasswordPending}
                      className={cn(
                        primaryBtn,
                        'h-10 px-4 text-sm font-medium',
                      )}
                    >
                      {changePasswordPending
                        ? 'Changing password…'
                        : 'Update password'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="account" className="space-y-4">
            <Card className="border-[#2A2A3A] bg-[#16161F]">
              <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium text-[#F5F0E8]">Sign out</p>
                  <p className="text-sm text-[#F5F0E8]/60">
                    End your active session on this device.
                  </p>
                </div>
                <Button
                  variant="outline"
                  className={cn(outlineBtn, 'h-10 px-4 text-sm font-medium')}
                  onClick={() => logOut()}
                >
                  <LogOut className="size-4" />
                  Sign out
                </Button>
              </CardContent>
            </Card>

            <Card className="border-red-500/30 bg-[#16161F]">
              <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium text-red-400">Delete account</p>
                  <p className="text-sm text-[#F5F0E8]/60">
                    Permanently remove your account and data. This cannot be
                    undone.
                  </p>
                </div>

                <form
                  role="form"
                  onSubmit={(e) => {
                    e.preventDefault()
                    e.stopPropagation()
                    deleteAccountForm.handleSubmit()
                  }}
                  className="sm:ml-auto"
                >
                  <AlertDialog>
                    <AlertDialogTrigger>
                      <Button
                        variant="outline"
                        className="h-10 border-red-500/40 bg-transparent px-4 text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300"
                      >
                        <Trash2 className="size-4" />
                        Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="border-[#2A2A3A] bg-[#16161F] text-[#F5F0E8]">
                      <AlertDialogHeader>
                        <AlertDialogTitle className="text-[#F5F0E8]">
                          Delete your account?
                        </AlertDialogTitle>
                        <AlertDialogDescription className="text-[#F5F0E8]/60">
                          Type{' '}
                          <span className="font-mono text-[#F5F0E8]">
                            {user.username}
                          </span>{' '}
                          to confirm.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <Input
                        value={confirmText}
                        onChange={(e) => setConfirmText(e.target.value)}
                        className={inputClass}
                        placeholder={user.username}
                      />
                      <AlertDialogFooter>
                        <AlertDialogCancel className={cn(outlineBtn, 'mt-0')}>
                          Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                          disabled={confirmText !== user.username}
                          onClick={() => deleteAccount()}
                          className="bg-red-500 text-white hover:bg-red-600 disabled:opacity-50"
                        >
                          Delete account
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}

function AvatarPicker({
  file,
  currentUrl,
  fallback,
  onChange,
}: {
  file: File | null
  currentUrl?: string
  fallback?: string
  onChange: (f: File | null) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [error, setError] = useState<string>()
  const [preview, setPreview] = useState<string>()

  useEffect(() => {
    if (!file) {
      setPreview(undefined)
      return
    }

    const url = URL.createObjectURL(file)
    setPreview(url)

    return () => URL.revokeObjectURL(url)
  }, [file])

  const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0]
    e.target.value = ''

    if (!picked) return

    const result = avatarFileSchema.safeParse(picked)

    if (!result.success) {
      setError(
        result.error.issues[0]?.message ?? 'Please select a valid image.',
      )
      return
    }

    setError(undefined)
    onChange(picked)
  }

  const handleRemove = () => {
    onChange(null)
    setError(undefined)
  }
  const formatFileSize = (bytes: number) => {
    if (bytes < 1024 * 1024) {
      return `${(bytes / 1024).toFixed(1)} KB`
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
  }

  return (
    <div className="rounded-2xl border border-[#2A2A3A] bg-[#0D0D15] p-4 sm:p-5">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="relative w-fit shrink-0">
          <Avatar className="size-24 border-2 border-[#16161F] bg-[#2A2A3A] shadow-md shadow-[#0A0A0F]/30 ring-1 ring-[#3A3948]">
            <AvatarImage src={preview ?? currentUrl} className="object-cover" />
            <AvatarFallback className="text-2xl font-semibold text-[#F5F0E8]">
              {fallback}
            </AvatarFallback>
          </Avatar>

          {file && (
            <span className="absolute -bottom-1 -right-1 flex size-7 items-center justify-center rounded-full border-2 border-[#0D0D15] bg-emerald-500 text-white">
              <CheckCircle2 className="size-4" />
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-[#F5F0E8]">
              Profile photo
            </h3>
            <p className="text-sm text-[#F5F0E8]/60">
              Upload a photo to personalize your profile.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              hidden
              onChange={onPick}
            />

            <Button
              type="button"
              variant="outline"
              size="sm"
              className={cn('h-9 rounded-lg')}
              onClick={() => inputRef.current?.click()}
            >
              <ImagePlus className="mr-2 size-4" />
              {file ? 'Change photo' : 'Upload photo'}
            </Button>

            {file && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-9 rounded-lg text-[#F5F0E8]/65 hover:text-[#F5F0E8]"
                onClick={handleRemove}
              >
                <X className="mr-2 size-4" />
                Remove
              </Button>
            )}
          </div>

          {file ? (
            <div className="flex min-w-0 items-center gap-2 text-xs text-emerald-400">
              <CheckCircle2 className="size-3.5 shrink-0" />
              <span className="truncate">
                {file.name} · {formatFileSize(file.size)}
              </span>
            </div>
          ) : (
            <p className="text-xs text-[#F5F0E8]/45">
              JPG, PNG or WebP. Choose a clear image for your profile.
            </p>
          )}

          {error && (
            <p role="alert" className="text-xs font-medium text-[#E05555]">
              {error}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
