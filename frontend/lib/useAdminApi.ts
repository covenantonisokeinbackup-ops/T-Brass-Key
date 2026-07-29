"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export function useAdminApi() {
  const router = useRouter();

  return useCallback(
    async (path: string, init?: RequestInit) => {
      const token = localStorage.getItem("adminToken");
      if (!token) {
        router.push("/admin/login");
        return null;
      }
      const res = await fetch(`${API_URL}${path}`, {
        ...init,
        headers: {
          ...(init?.headers || {}),
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (res.status === 401) {
        localStorage.removeItem("adminToken");
        router.push("/admin/login");
        return null;
      }
      return res;
    },
    [router]
  );
}
