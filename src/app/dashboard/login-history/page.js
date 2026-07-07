"use client";

import { useEffect, useState } from "react";

import ProtectedRoute from "@/components/ProtectedRoute";
import DashboardLayout from "@/components/DashboardLayout";

import {
  getLoginHistory,
} from "@/services/userService";

export default function LoginHistoryPage() {

  const [history, setHistory] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory =
    async () => {

      try {

        const response =
          await getLoginHistory();

        setHistory(
          response.data.data
        );

      } catch (error) {

        console.log(error);

      } finally {

        setLoading(false);

      }

    };

  if (loading) {
    return <p>Loading...</p>;
  }

  return (
    <ProtectedRoute>
      <DashboardLayout>

        <div className="page-header">

          <div>

            <div className="page-title">
              Login History
            </div>

            <div className="page-subtitle">
              View your recent login activities
            </div>

          </div>

        </div>

        {/* SUMMARY CARDS */}

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit,minmax(250px,1fr))",
            gap: "20px",
            marginBottom: "30px",
          }}
        >

          <div className="dashboard-card">

            <div className="card-label">
              Total Logins
            </div>

            <h2>
              {history.length}
            </h2>

          </div>

          <div className="dashboard-card">

            <div className="card-label">
              Last Login
            </div>

            <h2
              style={{
                fontSize: "16px",
              }}
            >
              {history.length > 0
                ? new Date(
                    history[0].login_time
                  ).toLocaleDateString()
                : "-"}
            </h2>

          </div>

        </div>

        {/* TABLE */}

        <table className="theme-table">

          <thead>

            <tr>

              <th>
                Login Time
              </th>

              <th>
                IP Address
              </th>

              <th>
                Browser
              </th>

            </tr>

          </thead>

          <tbody>

            {history.length === 0 ? (

              <tr>

                <td
                  colSpan="3"
                  align="center"
                >
                  No login history found
                </td>

              </tr>

            ) : (

              history.map(
                (item) => (

                  <tr
                    key={item.id}
                  >

                    <td>

                      <span
                        style={{
                          background:
                            "#FFF1EE",
                          color:
                            "#CE6A6C",
                          padding:
                            "6px 12px",
                          borderRadius:
                            "8px",
                          fontWeight:
                            "600",
                        }}
                      >
                        {new Date(
                          item.login_time
                        ).toLocaleString()}
                      </span>

                    </td>

                    <td>
                      {item.ip_address}
                    </td>

                    <td
                      style={{
                        maxWidth:
                          "350px",
                        wordBreak:
                          "break-word",
                      }}
                    >
                      {item.user_agent}
                    </td>

                  </tr>

                )
              )

            )}

          </tbody>

        </table>

      </DashboardLayout>
    </ProtectedRoute>
  );
}