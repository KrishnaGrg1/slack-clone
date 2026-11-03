import { createFileRoute, Link } from '@tanstack/react-router'
import { ChevronRight, Globe, Lock, Pencil } from 'lucide-react'
import { parentRoute } from '../../route'
import { Avatar, AvatarFallback, AvatarImage } from '#/components/ui/avatar'
import { Badge } from '#/components/ui/badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { Separator } from '#/components/ui/separator'
import { Typography } from '#/components/ui/typography'
import { slugRoute } from '..'
import type { Workspace } from '#/lib/types/workspace.type'

export const Route = createFileRoute('/workspace/$slug/profile/')({
  component: RouteComponent,
})

const cardClass =
  'gap-0 rounded-2xl border-[#2A2A3A] bg-[#16161F] py-0 text-[#F5F0E8] shadow-none'

function RouteComponent() {
  const { workspace } = slugRoute.useLoaderData()
  const { user, workspaces } = parentRoute.useLoaderData()

  const currentSlug = workspace.data.workspace.slug
  const workspaceList: Array<Workspace> = workspaces?.workspaces ?? []

  const joined = new Date(user.created_at).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  const avatarSrc = user.avatar_url
    ? user.avatar_url.startsWith('http')
      ? user.avatar_url
      : `http://${user.avatar_url}`
    : undefined

  return (
    <div className="relative min-h-screen w-full bg-[#0A0A0F] px-4 py-6 text-[#F5F0E8] sm:py-12">
      <div className="relative mx-auto w-full max-w-2xl space-y-4">
        {/* ── Identity ────────────────────────────────────────────────── */}
        <Card className={`${cardClass} overflow-hidden`}>
          <CardHeader className="gap-0 px-5 pt-6 pb-0 sm:px-6">
            <div className="flex items-start justify-between gap-4">
              <Avatar className="size-20 ring-4 ring-[#16161F] sm:size-24">
                <AvatarImage src={avatarSrc} alt={user.username} />
                <AvatarFallback className="bg-[#2A2A3A] text-2xl font-semibold text-[#F5F0E8]">
                  {user.username?.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>

              <Link
                to="/workspace/$slug/profile/edit"
                params={{ slug: currentSlug }}
                className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-[#383847] bg-[#20202B] px-3.5 text-[13px] font-medium text-[#F5F0E8] transition-colors hover:border-amber-500/40 hover:bg-[#2A2932]"
              >
                <Pencil className="size-3.5" />
                Edit profile
              </Link>
            </div>

            <div className="mt-4 space-y-2">
              <Typography variant="overline">Profile</Typography>
              <CardTitle className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <Typography variant="h1" className="break-all text-[#F5F0E8]">
                  {user.username}
                </Typography>
                <Badge className="gap-1.5 border-amber-500/30 bg-amber-500/10 text-amber-400 hover:bg-amber-500/10">
                  <span className="size-1.5 rounded-full bg-amber-400" />
                  Active
                </Badge>
              </CardTitle>
              <CardDescription>
                <Typography
                  variant="body"
                  className="break-all text-[#F5F0E8]/60"
                >
                  {user.email}
                </Typography>
              </CardDescription>
            </div>
          </CardHeader>

          <CardFooter className="mt-6 flex-wrap gap-x-6 gap-y-3 border-t border-[#2A2A3A] px-5 py-4 sm:px-6">
            <div>
              <Typography variant="overline">Workspaces</Typography>
              <Typography variant="h2" className="mt-1 text-[#F5F0E8]">
                {workspaceList.length}
              </Typography>
            </div>
            <Separator
              orientation="vertical"
              className="hidden h-10 bg-[#2A2A3A] sm:block"
            />
            <div>
              <Typography variant="overline">Member since</Typography>
              <Typography variant="h2" className="mt-1 text-[#F5F0E8]">
                {joined}
              </Typography>
            </div>
          </CardFooter>
        </Card>

        {/* ── Workspaces ──────────────────────────────────────────────── */}
        <Card className={cardClass}>
          <CardHeader className="gap-1 px-5 pt-6 pb-4 sm:px-6">
            <CardTitle>
              <Typography variant="h3" className="text-[#F5F0E8]">
                Workspaces joined
              </Typography>
            </CardTitle>
            <CardDescription>
              <Typography variant="body-sm" className="text-[#F5F0E8]/50">
                Jump into any workspace you belong to.
              </Typography>
            </CardDescription>
          </CardHeader>
          <Separator className="bg-[#2A2A3A]" />
          <CardContent className="px-4 py-5 sm:px-6 sm:py-6">
            {workspaceList.length === 0 ? (
              <div className="py-6 text-center">
                <Typography variant="h4" className="text-[#F5F0E8]">
                  No workspaces yet
                </Typography>
                <Typography
                  variant="body-sm"
                  className="mt-1 text-[#F5F0E8]/50"
                >
                  Workspaces you join will show up here.
                </Typography>
              </div>
            ) : (
              <ul className="space-y-2">
                {workspaceList.map((w) => (
                  <li key={w.id}>
                    <WorkspaceRow
                      workspace={w}
                      isCurrent={w.slug === currentSlug}
                    />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function WorkspaceRow({
  workspace: w,
  isCurrent,
}: {
  workspace: Workspace
  isCurrent: boolean
}) {
  return (
    <Link
      to="/workspace/$slug"
      params={{ slug: w.slug }}
      className="group block"
    >
      <Card className="gap-0 rounded-xl border-[#2A2A3A] bg-[#0A0A0F] py-0 shadow-none transition-colors group-hover:border-amber-500/40 group-hover:bg-[#1A1A24]">
        <CardContent className="p-0">
          <div className="flex w-full flex-row items-center gap-3 p-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-[#2A2A3A] bg-[#16161F]">
              <Typography variant="h3" className="text-amber-400">
                {w.name.charAt(0).toUpperCase()}
              </Typography>
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <Typography
                  variant="h4"
                  className="min-w-0 truncate text-[#F5F0E8]"
                >
                  {w.name}
                </Typography>
                {isCurrent && (
                  <Typography variant="overline" className="shrink-0">
                    Current
                  </Typography>
                )}
              </div>
              <Typography
                variant="caption"
                className="block truncate text-[#F5F0E8]/50"
              >
                /{w.slug}
              </Typography>
            </div>

            {w.is_private ? (
              <Lock className="size-3.5 shrink-0 text-[#F5F0E8]/40" />
            ) : (
              <Globe className="size-3.5 shrink-0 text-[#F5F0E8]/40" />
            )}
            <ChevronRight className="size-4 shrink-0 text-[#F5F0E8]/30 transition-transform group-hover:translate-x-0.5 group-hover:text-amber-400" />
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}
