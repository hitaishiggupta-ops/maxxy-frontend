"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function RoleProtected({
  allowedRoles,
  children,
}) {
  const { user, loading } =
    useAuth();

  const router = useRouter();

  useEffect(() => {

    if (!loading && user) {

      if (
        !allowedRoles.includes(
          user.type
        )
      ) {
        router.push(
          "/dashboard"
        );
      }

    }

  }, [
    user,
    loading,
    router,
    allowedRoles,
  ]);

  if (loading) {
    return <p>Loading...</p>;
  }

  if (
    !allowedRoles.includes(
      user?.type
    )
  ) {
    return null;
  }

  return children;
}