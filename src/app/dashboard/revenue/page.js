"use client";

import { useEffect, useState } from "react";

import DashboardLayout from "@/components/DashboardLayout";
import RoleProtected from "@/components/RoleProtected";

import {
  getRevenueAnalytics,
  getRideAnalytics,
} from "@/services/dashboardService";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";

import { Bar, Pie } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend
);

export default function AnalyticsPage() {
  const [revenueData, setRevenueData] =
    useState([]);

  const [rideData, setRideData] =
    useState([]);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      const revenue =
        await getRevenueAnalytics();

      const rides =
        await getRideAnalytics();

      setRevenueData(
        revenue.data.data
      );

      setRideData(
        rides.data.data
      );
    } catch (error) {
      console.log(error);
    }
  };

  const revenueChartData = {
    labels: revenueData.map(
      (item) => item.date
    ),

    datasets: [
      {
        label: "Revenue",

        data: revenueData.map(
          (item) => item.revenue
        ),
      },
    ],
  };

  const rideChartData = {
    labels: rideData.map(
      (item) => item.ride_status
    ),

    datasets: [
      {
        data: rideData.map(
          (item) => item.total
        ),
      },
    ],
  };

  return (
    <RoleProtected
      allowedRoles={["admin"]}
    >
      <DashboardLayout>

        <h1>
          Analytics Dashboard
        </h1>

        <div
          style={{
            width: "800px",
            marginBottom: "40px",
          }}
        >
          <h2>
            Revenue Analytics
          </h2>

          <Bar
            data={revenueChartData}
          />
        </div>

        <div
          style={{
            width: "500px",
          }}
        >
          <h2>
            Ride Status Analytics
          </h2>

          <Pie
            data={rideChartData}
          />
        </div>

      </DashboardLayout>
    </RoleProtected>
  );
}