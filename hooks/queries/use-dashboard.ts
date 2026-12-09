import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query-keys";
import { dashboardService } from "@/services/dashboard.service";

export function useDashboardStats() {
  return useQuery({
    queryKey: queryKeys.dashboard.stats,
    queryFn: () => dashboardService.getDashboardStats(),
  });
}

export function useDashboardAnalytics() {
  return useQuery({
    queryKey: queryKeys.dashboard.analytics,
    queryFn: () => dashboardService.getDashboardAnalytics(),
  });
}

export function useRecentActivities(limit = 12) {
  return useQuery({
    queryKey: queryKeys.dashboard.activities(limit),
    queryFn: () => dashboardService.getRecentActivities(limit),
  });
}

export function useMyAssignedTasks() {
  return useQuery({
    queryKey: queryKeys.dashboard.myAssigned,
    queryFn: () => dashboardService.getMyAssignedTasks(),
  });
}
