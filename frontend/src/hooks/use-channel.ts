import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import {
  createChannel,
  getAllChannel,
  getChannelByID,
} from '#/lib/services/channel.service'
import { useNavigate } from '@tanstack/react-router'

export function useCreateChannel(workspaceSlug: string) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  return useMutation({
    mutationFn: createChannel,
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['workspace-channel', variables?.data?.workspace_id],
      })
      navigate({
        to: '/workspace/$slug/channel/$id',
        params: { slug: workspaceSlug, id: data.data.id },
      })
      toast.success(data.message)
    },
    onError: (err: Error) => {
      toast.error(err.message)
    },
  })
}

export function useGetChannels(workspace_id: string | undefined) {
  return useQuery({
    queryKey: ['workspace-channel', workspace_id],
    queryFn: () =>
      getAllChannel({
        data: {
          workspace_id: workspace_id!,
        },
      }),
    enabled: Boolean(workspace_id),
  })
}
export function useGetChannel(
  workspace_id: string | undefined,
  channel_id: string | undefined,
) {
  return useQuery({
    queryKey: ['workspace-channel', workspace_id, channel_id],

    queryFn: () =>
      getChannelByID({
        data: {
          workspace_id: workspace_id!,
          channel_id: channel_id!,
        },
      }),

    enabled: Boolean(workspace_id && channel_id),
  })
}
