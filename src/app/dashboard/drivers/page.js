"use client";

import { useEffect, useState } from "react";

import { useRouter }
from "next/navigation";

import DashboardLayout
from "@/components/DashboardLayout";

import RoleProtected
from "@/components/RoleProtected";

import {
  getAllDrivers,
  approveDriver,
  rejectDriver,
} from "@/services/adminService";

export default function DriversPage() {

  const router = useRouter();

  const [drivers, setDrivers] =
    useState([]);

  useEffect(() => {
    fetchDrivers();
  }, []);

  const fetchDrivers =
    async () => {
      try {

        const response =
          await getAllDrivers();

        setDrivers(
          response.data.data
        );

      } catch (error) {
        console.log(error);
      }
    };

  const handleApprove =
    async (driverId) => {

      try {

        await approveDriver(
          driverId
        );

        fetchDrivers();

      } catch (error) {
        console.log(error);
      }
    };

  const handleReject =
    async (driverId) => {

      const reason =
        prompt(
          "Enter rejection reason"
        );

      if (!reason) return;

      try {

        await rejectDriver(
          driverId,
          reason
        );

        fetchDrivers();

      } catch (error) {
        console.log(error);
      }
    };

  return (
    <RoleProtected
      allowedRoles={["admin"]}
    >
      <DashboardLayout>

        <div
  style={{
    marginBottom: "25px",
  }}
>
  <h1
    style={{
      marginBottom: "5px",
    }}
  >
    Drivers
  </h1>

  <p
    style={{
      color: "#6B7280",
      margin: 0,
    }}
  >
    Manage driver approvals and monitor driver status
  </p>
</div>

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
    <p>Total Drivers</p>
    <h2>{drivers.length}</h2>
  </div>

  <div className="dashboard-card">
    <p>Approved</p>
    <h2>
      {
        drivers.filter(
          (d) =>
            d.verification_status ===
            "approved"
        ).length
      }
    </h2>
  </div>

  <div className="dashboard-card">
    <p>Pending</p>
    <h2>
      {
        drivers.filter(
          (d) =>
            d.verification_status ===
            "pending"
        ).length
      }
    </h2>
  </div>

  <div className="dashboard-card">
    <p>Rejected</p>
    <h2>
      {
        drivers.filter(
          (d) =>
            d.verification_status ===
            "rejected"
        ).length
      }
    </h2>
  </div>

</div>

<div
  style={{
    background: "#fff",
    border: "1px solid #ececec",
    borderRadius: "16px",
    padding: "20px",
  }}
>

        <table className="theme-table">

          <thead>

            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>

              <th>Status</th>

              <th>Actions</th>
            </tr>

          </thead>

          <tbody>

            {drivers.map(
              (driver) => (

                <tr
                  key={driver.id}
                >

                  <td>
                    {driver.id}
                  </td>

                  <td>
                    {driver.name}
                  </td>

                  <td>
                    {driver.email}
                  </td>

                  <td>
                    {driver.phone}
                  </td>

                  <td>
  <span
    className={`status-chip ${
      driver.verification_status ===
      "approved"
        ? "status-completed"
        : driver.verification_status ===
          "pending"
        ? "status-requested"
        : "status-cancelled"
    }`}
  >
    {driver.verification_status}
  </span>
</td>

                  <td
  style={{
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
  }}
>
  {driver.verification_status ===
  "pending" ? (
    <>
      <button
        className="primary-btn"
        onClick={() =>
          handleApprove(driver.id)
        }
      >
        Approve
      </button>

      <button
        className="danger-btn"
        onClick={() =>
          handleReject(driver.id)
        }
      >
        Reject
      </button>
    </>
  ) : null}

  <button
    className="secondary-btn"
    onClick={() =>
      router.push(
        `/dashboard/drivers/${driver.id}`
      )
    }
  >
    View Details
  </button>
</td>

                </tr>

              )
            )}

          </tbody>

          

        </table>
        </div>

      </DashboardLayout>
    </RoleProtected>
  );
}