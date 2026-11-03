import {
  createFileRoute,
  Outlet,
  redirect,
  getRouteApi,
} from '@tanstack/react-router'
import { getMe } from '#/lib/services/user.services'
import { GetUserWorkspaces } from '#/lib/services/workspace.service'

export const Route = createFileRoute('/workspace')({
  loader: async () => {
    try {
      const [user, workspaces] = await Promise.all([
        getMe(),
        GetUserWorkspaces(),
      ])

      return {
        user,
        workspaces,
      }
    } catch {
      throw redirect({ to: '/login' })
    }
  },
  component: RouteComponent,
})

export const parentRoute = getRouteApi('/workspace')
function RouteComponent() {
  return <Outlet />
}

{
  /* {showSearchBar && (
              <div className="relative mt-4">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={input}
                  onChange={(e) => handleChange(e.target.value)}
                  placeholder="Search workspaces…"
                  aria-label="Search workspaces"
                  className={cn(
                    'h-10 w-full rounded-lg border border-border bg-popover pl-9 pr-9 text-sm text-foreground',
                    'placeholder:text-muted-foreground',
                    'focus:outline-none focus-visible:ring-1 focus-visible:ring-[#E8A838]',
                  )}
                />
                {isSearching && isFetching ? (
                  <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
                ) : input ? (
                  <button
                    type="button"
                    onClick={clear}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                ) : null}
              </div>
            )} */
}
