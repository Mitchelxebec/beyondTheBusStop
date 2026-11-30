import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../contexts/AuthContext";
import {
  getNotifications,
  getUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
} from "../services/notifications";

export const NOTIFICATION_KEYS = {
  unread: ["notifications", "unread"] as const,
  list: ["notifications", "list"] as const,
};

/** Unread badge count. Refreshes on focus, every minute, and instantly when a push arrives. */
export function useUnreadCount() {
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const onMessage = (event: MessageEvent) => {
      if (event.data?.type === "notification") {
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
      }
    };
    navigator.serviceWorker.addEventListener("message", onMessage);
    return () => navigator.serviceWorker.removeEventListener("message", onMessage);
  }, [queryClient]);

  return useQuery({
    queryKey: NOTIFICATION_KEYS.unread,
    queryFn: getUnreadCount,
    enabled: isAuthenticated,
    refetchInterval: 60_000,
    refetchOnWindowFocus: true,
    staleTime: 15_000,
  });
}

export function useNotificationList() {
  const { isAuthenticated } = useAuth();
  return useQuery({
    queryKey: NOTIFICATION_KEYS.list,
    queryFn: () => getNotifications(1),
    enabled: isAuthenticated,
  });
}

export function useMarkRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string | "all") => (id === "all" ? markAllNotificationsRead() : markNotificationRead(id)),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });
}
