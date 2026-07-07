"use client";

import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user } = useAuth();

  return (
    <header
      style={{
        height: "72px",
        background: "#FFFFFF",
        borderBottom: "1px solid #ECECEC",

        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",

        padding: "0 32px",
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}
    >
      {/* LEFT */}

      <div>
        <h2
          style={{
            margin: 0,
            color: "#1B3049",
            fontSize: "22px",
            fontWeight: "700",
          }}
        >
          Maxxxy Rides
        </h2>

        <p
          style={{
            margin: "4px 0 0",
            color: "#8A8A8A",
            fontSize: "13px",
          }}
        >
          Welcome back, {user?.name}
        </p>
      </div>

      {/* RIGHT */}

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "16px",
        }}
      >
        {/* Role Badge */}

        <div
          style={{
            background: "#FFF1EE",
            color: "#CE6A6C",

            padding: "8px 14px",
            borderRadius: "999px",

            fontSize: "13px",
            fontWeight: "600",

            textTransform: "capitalize",
          }}
        >
          {user?.type}
        </div>

        {/* Avatar */}

        <div
          style={{
            width: "42px",
            height: "42px",

            borderRadius: "50%",

            background: "#CE6A6C",

            color: "#FFF",

            display: "flex",
            alignItems: "center",
            justifyContent: "center",

            fontWeight: "700",
            fontSize: "16px",
          }}
        >
          {user?.name?.charAt(0)?.toUpperCase()}
        </div>
      </div>
    </header>
  );
}