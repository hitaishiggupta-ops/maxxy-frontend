"use client";

import { useEffect, useState } from "react";

import DashboardLayout from "@/components/DashboardLayout";
import RoleProtected from "@/components/RoleProtected";

import {
  getAllUsers,
  blockUser,
  activateUser,
} from "@/services/adminService";

export default function UsersPage() {

  const [users, setUsers] =
    useState([]);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers =
    async () => {
      try {

        const response =
          await getAllUsers();

        setUsers(
          response.data.data
        );

      } catch (error) {
        console.log(error);
      }
    };

    const handleBlockUser =
  async (userId) => {
    try {

      await blockUser(userId);

      fetchUsers();

    } catch (error) {
      console.log(error);
    }
  };

const handleActivateUser =
  async (userId) => {
    try {

      await activateUser(userId);

      fetchUsers();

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
    Customers
  </h1>

  <p
    style={{
      color: "#6B7280",
      margin: 0,
    }}
  >
    View and manage all registered customers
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
    <p>Total Customers</p>
    <h2>{users.length}</h2>
  </div>

  <div className="dashboard-card">
    <p>Active Users</p>
    <h2>
      {
        users.filter(
          (u) => u.status === "active"
        ).length
      }
    </h2>
  </div>

  <div className="dashboard-card">
    <p>Blocked Users</p>
    <h2>
      {
        users.filter(
          (u) => u.status === "blocked"
        ).length
      }
    </h2>
  </div>
</div>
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

            {users.map((user) => (
              
              <tr key={user.id}>
  <td>{user.id}</td>

  <td>{user.name}</td>

  <td>{user.email}</td>

  <td>{user.phone}</td>

  <td>
  <span
    className={`status-chip ${
      user.status === "active"
        ? "status-completed"
        : "status-cancelled"
    }`}
  >
    {user.status}
  </span>
</td>

  <td>

    {user.status === "active" ? (
      <button
  className="danger-btn"
  onClick={() =>
    handleBlockUser(user.id)
  }
>
  Block
</button>
    ) : (
      <button
  className="primary-btn"
  onClick={() =>
    handleActivateUser(user.id)
  }
>
  Activate
</button>
    )}

  </td>
</tr>

              
              
            ))}
          </tbody>
          

        </table>

      </DashboardLayout>
    </RoleProtected>
  );
}