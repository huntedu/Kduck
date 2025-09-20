import { useEffect, useState } from "react";
import { getMe } from "@/api/user";

export function useMyUserId() {
  const [userId, setUserId] = useState<number | null>(null);
  useEffect(() => {
    getMe().then((me) => setUserId(me.userId)).catch(() => setUserId(null));
  }, []);
  return userId;
}
