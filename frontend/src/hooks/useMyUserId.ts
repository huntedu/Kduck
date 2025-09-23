import { getMe } from "@/api/user";
import { useQuery } from "@tanstack/react-query";

export function useMyUserId() {
  const { data: me } = useQuery({
    queryKey: ['me'],
    queryFn: getMe,
    retry: false,
    staleTime: 5 * 60 * 1000, // 5분간 캐시
  });
  return me?.userId ?? null;
}
