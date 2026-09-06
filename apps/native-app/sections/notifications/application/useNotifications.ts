import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "react-query";
import { useApi } from "@/common/context/ApiContext";
import { useUserStore } from "@/user/store/useUserStore";
import { AppNotification } from "../domain/Notification";

export const useNotifications = () => {
  const { client, repo } = useApi();
  const { user } = useUserStore();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["notifications", user?.id],
    queryFn: () => repo.notification.list(user!.id as string),
    enabled: !!repo?.notification && !!user?.id,
  });

  const markRead = useMutation({
    mutationFn: (id: string) => repo.notification.markRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries(["notifications", user?.id]);
      queryClient.invalidateQueries(["notifications-unread", user?.id]);
    },
  });

  const markAllRead = useMutation({
    mutationFn: () => repo.notification.markAllRead(user!.id as string),
    onSuccess: () => {
      queryClient.invalidateQueries(["notifications", user?.id]);
      queryClient.invalidateQueries(["notifications-unread", user?.id]);
    },
  });

  useEffect(() => {
    if (!client || !user?.id) return;

    const channel = client
      .channel(`notifications:${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${user.id}`,
        },
        (payload) => {
          queryClient.setQueryData(
            ["notifications", user.id],
            (prev: AppNotification[] | undefined) => [payload.new as AppNotification, ...(prev || [])]
          );
          queryClient.invalidateQueries(["notifications-unread", user.id]);
        }
      )
      .subscribe();

    return () => {
      client.removeChannel(channel);
    };
  }, [client, user?.id, queryClient]);

  return {
    notifications: query.data || [],
    isLoading: query.isLoading,
    refetch: query.refetch,
    markRead: markRead.mutate,
    markAllRead: markAllRead.mutate,
    isMarkingAll: markAllRead.isLoading,
  };
};

export const useUnreadNotificationCount = () => {
  const { repo } = useApi();
  const { user } = useUserStore();

  return useQuery({
    queryKey: ["notifications-unread", user?.id],
    queryFn: () => repo.notification.unreadCount(user!.id as string),
    enabled: !!repo?.notification && !!user?.id,
    initialData: 0,
  });
};
