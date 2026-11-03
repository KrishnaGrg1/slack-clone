import { createFileRoute, Link } from '@tanstack/react-router'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import { Button } from '#/components/ui/button'
import { slugRoute } from '.'
import EditWorkspaceForm from '#/components/workspace/editWorkspace'
export const Route = createFileRoute('/workspace/$slug/edit')({
  component: RouteComponent,
})

function RouteComponent() {
  const { slug } = Route.useParams()
  const { workspace } = slugRoute.useLoaderData()
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#0A0A0F] px-4 py-10 text-[#F5F0E8]">
      <Card className="w-full max-w-md border-[#2A2A3A] bg-[#16161F]">
        <CardHeader className="border-b border-[#2A2A3A] px-5 py-5 sm:px-6">
          <CardTitle>Edit Workspace</CardTitle>
          <CardDescription>
            Update your workspace name and details.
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
          <EditWorkspaceForm workspace={workspace.data.workspace} />
        </CardContent>
      </Card>
    </div>
  )
}
