import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { Button } from '#/components/ui/button'
import { createFileRoute, getRouteApi, Link } from '@tanstack/react-router'
import CreateChannelForm from '#/components/channel/createChannel'

const workspaceRoute = getRouteApi('/workspace/$slug')

export const Route = createFileRoute('/workspace/$slug/channel/create')({
  component: RouteComponent,
})

function RouteComponent() {
  const { workspace } = workspaceRoute.useLoaderData()
  const { slug } = Route.useParams()

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#0A0A0F] px-4 py-10 text-[#F5F0E8]">
      <Card className="w-full max-w-md border-[#2A2A3A] bg-[#16161F]">
        <CardHeader className="border-b border-[#2A2A3A] px-5 py-5 sm:px-6">
          <CardTitle>Create channel</CardTitle>
          <CardDescription>
            Channels keep conversations organized by topic.
          </CardDescription>
          <CardAction>
            <Button variant="ghost" size="sm">
              <Link to="/workspace/$slug" params={{ slug }}>
                Cancel
              </Link>
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent className="px-5 py-5 sm:px-6">
          <CreateChannelForm workspace={workspace.data.workspace} />
        </CardContent>
      </Card>
    </div>
  )
}
