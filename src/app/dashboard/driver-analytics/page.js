"use client";

import { useEffect, useState } from "react";

import DashboardLayout
from "@/components/DashboardLayout";

import RoleProtected
from "@/components/RoleProtected";

import {
  getDriverAnalytics,
}
from "@/services/dashboardService";

export default function DriverAnalyticsPage() {

  const [drivers, setDrivers] =
    useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {

    try {

      const response =
        await getDriverAnalytics();

      setDrivers(
        response.data.data
      );

    } catch (error) {
      console.log(error);
    }

  };

  const sortedDrivers =
    [...drivers].sort(
      (a, b) =>
        b.total_earnings -
        a.total_earnings
    );

  const totalEarnings =
    drivers.reduce(
      (sum, driver) =>
        sum +
        Number(
          driver.total_earnings || 0
        ),
      0
    );

  const totalRides =
    drivers.reduce(
      (sum, driver) =>
        sum +
        Number(
          driver.total_rides || 0
        ),
      0
    );

  return (
    <RoleProtected
      allowedRoles={["admin"]}
    >
      <DashboardLayout>

        <div className="page-header">

          <div>

            <div className="page-title">
              Driver Analytics
            </div>

            <div className="page-subtitle">
              Track driver performance and earnings
            </div>

          </div>

        </div>

        {/* STATS */}

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit,minmax(220px,1fr))",
            gap: "20px",
            marginBottom: "25px",
          }}
        >

          <div className="dashboard-card">

            <p
              style={{
                margin: 0,
                color: "#64748B",
                fontSize: "14px",
              }}
            >
              Total Drivers
            </p>

            <h2>
              {drivers.length}
            </h2>

          </div>

          <div className="dashboard-card">

            <p
              style={{
                margin: 0,
                color: "#64748B",
                fontSize: "14px",
              }}
            >
              Total Earnings
            </p>

            <h2>
              ₹
              {totalEarnings.toLocaleString()}
            </h2>

          </div>

          <div className="dashboard-card">

            <p
              style={{
                margin: 0,
                color: "#64748B",
                fontSize: "14px",
              }}
            >
              Total Rides
            </p>

            <h2>
              {totalRides}
            </h2>

          </div>

        </div>

        {/* TABLE */}

        <table className="theme-table">

          <thead>

            <tr>

              <th>ID</th>

              <th>Driver</th>

              <th>Total Rides</th>

              <th>Total Earnings</th>

              <th>Rank</th>

            </tr>

          </thead>

          <tbody>

            {sortedDrivers.length === 0 ? (

              <tr>

                <td
                  colSpan="5"
                  align="center"
                >
                  No drivers found
                </td>

              </tr>

            ) : (

              sortedDrivers.map(
                (
                  driver,
                  index
                ) => (

                  <tr
                    key={driver.id}
                  >

                    <td>
                      {driver.id}
                    </td>

                    <td>

                      <div
                        className="driver-cell"
                      >

                        <div
                          className="driver-avatar"
                        >
                          {driver.name
                            ?.charAt(0)
                            ?.toUpperCase()}
                        </div>

                        <span>
                          {driver.name}
                        </span>

                      </div>

                    </td>

                    <td>
                      {driver.total_rides}
                    </td>

                    <td>

                      <strong>
                        ₹
                        {Number(
                          driver.total_earnings || 0
                        ).toLocaleString()}
                      </strong>

                    </td>

                    <td>
                      #{index + 1}
                    </td>

                  </tr>

                )
              )

            )}

          </tbody>

        </table>

      </DashboardLayout>
    </RoleProtected>
  );
}