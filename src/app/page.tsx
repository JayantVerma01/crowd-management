"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";

export default function Home() {
  const { token, ready } = useAuth();
  const router = useRouter();
  useEffect(() => {
    if (ready) router.replace(token ? "/dashboard" : "/login");
  }, [ready, token, router]);
  return null;
}
