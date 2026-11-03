import { useMemo, useState } from 'react'
import { Check, Copy, Hash, Search, UserPlus } from 'lucide-react'

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '#/components/ui/dialog'
import { Separator } from '#/components/ui/separator'
import { Button } from '#/components/ui/button'
import { Badge } from '#/components/ui/badge'

import type { Channel, Channel_Members } from '#/lib/types/channel.type'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '#/components/ui/tabs'
import { Input } from '../ui/input'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import { getInitials } from '#/lib/initials'
import { useForm } from '@tanstack/react-form'

import { Label } from '../ui/label'
import { cn } from '#/lib/utils'

interface ChannelDetailsDialogProps {
  channel: Channel
  channelMembers: Channel_Members[]
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ChannelDetailsDialog({
  channel,
  channelMembers,
  open,
  onOpenChange,
}: ChannelDetailsDialogProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(channel.id)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard access may be unavailable.
    }
  }

  const createdAt = new Date(channel.created_at)
  const formattedDate = Number.isNaN(createdAt.getTime())
    ? channel.created_at
    : createdAt.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
  const [query, setQuery] = useState('')

  const filteredMembers = useMemo(() => {
    const search = query.trim().toLowerCase()

    if (!search) return channelMembers

    return channelMembers.filter(
      (member) =>
        member.username.toLowerCase().includes(search) ||
        member.email.toLowerCase().includes(search),
    )
  }, [channelMembers, query])
  const [addMemberDialog, setAddMemberDialog] = useState(false)
  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[85vh] [&>button]:hidden overflow-y-auto border-[#2A2A3A] bg-[#111118] text-[#F5F0E8] sm:max-w-lg">
          <Tabs defaultValue="about" className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-[#1C1C28]">
              <TabsTrigger value="about">About</TabsTrigger>
              <TabsTrigger value="members">
                Members
                <span className="ml-1.5 text-xs text-muted-foreground">
                  {channelMembers.length}
                </span>
              </TabsTrigger>
            </TabsList>

            {/* About tab */}
            <TabsContent value="about" className="mt-5 space-y-4">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2.5 text-lg">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Hash className="size-5" />
                  </span>
                  {channel.name}
                </DialogTitle>
                <DialogDescription>View channel information.</DialogDescription>
              </DialogHeader>

              <section className="rounded-xl border border-[#2A2A3A] bg-[#1C1C28] p-4">
                <p className="text-sm font-medium">Channel name</p>
                <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                  <Hash className="size-3.5" />
                  {channel.name}
                </p>
              </section>

              <section className="overflow-hidden rounded-xl border border-[#2A2A3A] bg-[#1C1C28]">
                <div className="flex items-center justify-between p-4">
                  <span className="text-sm font-medium">Channel type</span>
                  <Badge variant="secondary" className="capitalize">
                    {channel.channel_type}
                  </Badge>
                </div>

                <Separator className="bg-[#2A2A3A]" />

                <div className="p-4">
                  <p className="text-sm font-medium">Created by</p>
                  <p className="mt-1 break-all text-sm text-muted-foreground">
                    {channel.created_by}
                  </p>
                </div>

                <Separator className="bg-[#2A2A3A]" />

                <div className="p-4">
                  <p className="text-sm font-medium">Created on</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {formattedDate}
                  </p>
                </div>
              </section>

              <div className="flex min-w-0 items-center justify-between gap-3 px-1">
                <p className="truncate text-xs text-muted-foreground">
                  Channel ID: {channel.id}
                </p>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-7 shrink-0"
                  onClick={handleCopy}
                  aria-label="Copy channel ID"
                >
                  {copied ? (
                    <Check className="size-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="size-3.5" />
                  )}
                </Button>
              </div>
            </TabsContent>

            {/* Members tab */}
            <TabsContent value="members" className="mt-5 space-y-4">
              <DialogHeader>
                <DialogTitle>Channel members</DialogTitle>
                <DialogDescription>
                  {channelMembers.length}{' '}
                  {channelMembers.length === 1 ? 'person' : 'people'} in this
                  channel.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-3">
                {/* Search members */}
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                  <Input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Escape') setQuery('')
                    }}
                    placeholder="Find people"
                    aria-label="Search channel members"
                    className="h-9 border-[#2A2A3A] bg-[#1C1C28] pl-9 text-sm"
                  />
                </div>

                {/* Add people */}
                <Button
                  type="button"
                  variant="outline"
                  className="h-9 w-full justify-start gap-2 border-[#2A2A3A] bg-transparent text-sm hover:bg-[#1C1C28]"
                  onClick={() => {
                    setAddMemberDialog(true)
                  }}
                >
                  <UserPlus className="size-4 text-muted-foreground" />
                  Add people
                </Button>
              </div>

              <div className="max-h-72 overflow-y-auto rounded-xl border border-[#2A2A3A] bg-[#1C1C28]">
                {filteredMembers.length > 0 ? (
                  filteredMembers.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-[#252535]"
                    >
                      <Avatar className="size-9 rounded-lg">
                        <AvatarImage
                          src={member.avatar_url || undefined}
                          alt={member.username}
                        />
                        <AvatarFallback className="rounded-lg bg-primary/15 text-xs font-semibold text-primary">
                          {getInitials(member.username)}
                        </AvatarFallback>
                      </Avatar>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {member.username}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {member.email}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="px-4 py-10 text-center">
                    <Search className="mx-auto mb-2 size-5 text-muted-foreground" />
                    <p className="text-sm font-medium">No members found</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Try another name or email address.
                    </p>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
      <AddPeople open={addMemberDialog} onOpenChange={setAddMemberDialog} />
    </>
  )
}

function AddPeople({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const form = useForm({
    defaultValues: {
      email: '',
    },
    onSubmit: async ({ value }) => {
      // TODO: Call your add-channel-member mutation.
      console.log(value)

      onOpenChange(false)
      form.reset()
    },
  })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-[#2A2A3A] [&>button]:hidden bg-[#111118] text-[#F5F0E8] sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserPlus className="size-5 text-primary" />
            Add people to channel
          </DialogTitle>
          <DialogDescription>
            Enter the email of the person you want to add.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={(event) => {
            event.preventDefault()
            event.stopPropagation()
            form.handleSubmit()
          }}
          className="space-y-4"
        >
          <form.Field
            name="email"
            validators={{
              onChange: ({ value }) =>
                !value
                  ? 'Email is required'
                  : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
                    ? 'Invalid email format'
                    : undefined,
            }}
          >
            {(field) => {
              const hasError = field.state.meta.errors.length > 0

              return (
                <div className="space-y-2">
                  <Label htmlFor={field.name} className="text-sm">
                    Email
                  </Label>

                  <Input
                    id={field.name}
                    name={field.name}
                    type="email"
                    value={field.state.value}
                    placeholder="you@example.com"
                    autoComplete="email"
                    onChange={(event) => field.handleChange(event.target.value)}
                    onBlur={field.handleBlur}
                    aria-invalid={hasError}
                    className={cn(
                      'border-[#2A2A3A] bg-[#1C1C28]',
                      hasError && 'border-destructive',
                    )}
                  />

                  {hasError && (
                    <p className="text-xs text-destructive">
                      {field.state.meta.errors[0]}
                    </p>
                  )}
                </div>
              )
            }}
          </form.Field>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>

            <Button type="submit">
              <UserPlus className="mr-2 size-4" />
              Add member
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
