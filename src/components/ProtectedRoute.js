"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function ProtectedRoute({
  children,
}) {
  const router = useRouter();

  const {
    token,
    loading,
  } = useAuth();

  useEffect(() => {
    if (!loading && !token) {
      router.push("/login-otp");
    }
  }, [token, loading, router]);

  if (loading) {
    return <p>Loading...</p>;
  }

  if (!token) {
    return null;
  }

  return children;
}