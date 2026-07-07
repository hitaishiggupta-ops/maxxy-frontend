"use client";

import { useAuth } from "@/context/AuthContext";

export default function Test() {
  const { user } = useAuth();

  return (
    <div>
      User:
      {user?.name}
    </div>
  );
}