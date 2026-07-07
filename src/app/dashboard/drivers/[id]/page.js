"use client";

import {
  useEffect,
  useState,
} from "react";

import { useParams }
from "next/navigation";

import DashboardLayout
from "@/components/DashboardLayout";

import RoleProtected
from "@/components/RoleProtected";

import {
  getDriverDetails,
} from "@/services/adminService";

export default function DriverDetailsPage() {

  const { id } =
    useParams();

  const [driver, setDriver] =
    useState(null);

  useEffect(() => {
    fetchDriver();
  }, []);

  const fetchDriver =
    async () => {

      try {

        const response =
          await getDriverDetails(id);

        setDriver(
          response.data.data
        );

      } catch (error) {
        console.log(error);
      }

    };

  if (!driver) {
    return <p>Loading...</p>;
  }

  return (
    <RoleProtected
      allowedRoles={["admin"]}
    >
      <DashboardLayout>

        <div
  style={{
    marginBottom: "30px",
  }}
>
  <h1>{driver.name}</h1>

  <p
    style={{
      color: "#6B7280",
    }}
  >
    Driver Profile & Performance
  </p>
</div>

        <hr />

        <div
  style={{
    display: "grid",
    gap: "20px",
  }}
>

  <div className="dashboard-card">
    <h1>Basic Information</h1>

    <p><b>Email:</b> {driver.email}</p>
    <p><b>Phone:</b> {driver.phone}</p>
    <p><b>Status:</b> {driver.status}</p>
    <p>
      <b>Verification:</b>{" "}
      {driver.verification_status}
    </p>
  </div>

  <div className="dashboard-card">
    <h1>Vehicle Information</h1>

    <p>
      <b>Vehicle Number:</b>
      {" "}
      {driver.vehicle_number}
    </p>

    <p>
      <b>Model:</b>
      {" "}
      {driver.vehicle_model}
    </p>

    <p>
      <b>Company:</b>
      {" "}
      {driver.vehicle_company}
    </p>

    <p>
      <b>Color:</b>
      {" "}
      {driver.vehicle_color}
    </p>
  </div>

  <div className="dashboard-card">
    <h1>Performance Analytics</h1>

    <p>
      <b>Total Rides:</b>
      {" "}
      {driver.total_rides}
    </p>

    <p>
      <b>Completed Rides:</b>
      {" "}
      {driver.completed_rides}
    </p>

    <p>
      <b>Total Earnings:</b>
      ₹{driver.total_earnings}
    </p>

    <p>
      <b>Online Status:</b>
      {driver.is_online
        ? " Online"
        : " Offline"}
    </p>
  </div>

</div>

      </DashboardLayout>
    </RoleProtected>
  );
}