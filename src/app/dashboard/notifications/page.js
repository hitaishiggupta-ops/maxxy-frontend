"use client";

import { useEffect, useState } from "react";

import DashboardLayout
from "@/components/DashboardLayout";

import RoleProtected
from "@/components/RoleProtected";

import {
  getNotifications,
  markNotificationRead,
  deleteNotification,
}
from "@/services/notificationService";

export default function NotificationsPage() {

  const [notifications, setNotifications] =
    useState([]);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications =
    async () => {

      try {

        const response =
          await getNotifications();

        setNotifications(
          response.data.data
        );

      } catch (error) {
        console.log(error);
      }

    };

  const handleRead =
    async (id) => {

      try {

        await markNotificationRead(id);

        fetchNotifications();

      } catch (error) {
        console.log(error);
      }

    };

  const handleDelete =
    async (id) => {

      try {

        await deleteNotification(id);

        fetchNotifications();

      } catch (error) {
        console.log(error);
      }

    };

  return (
    <RoleProtected
      allowedRoles={[
        "admin",
        "driver",
        "customer",
      ]}
    >
      <DashboardLayout>

        <div className="page-header">

  <div>

    <div className="page-title">
      Notifications
    </div>

    <div className="page-subtitle">
      Stay updated with system activities
    </div>

  </div>

</div>

<div
  style={{
    display:"grid",
    gridTemplateColumns:
      "repeat(auto-fit,minmax(250px,1fr))",
    gap:"20px",
    marginBottom:"30px",
  }}
>

  <div className="dashboard-card">

    <div className="card-label">
      Total Notifications
    </div>

    <h2>
      {notifications.length}
    </h2>

  </div>

  <div className="dashboard-card">

    <div className="card-label">
      Unread
    </div>

    <h2>

      {
        notifications.filter(
          n => !n.is_read
        ).length
      }

    </h2>

  </div>

  <div className="dashboard-card">

    <div className="card-label">
      Read
    </div>

    <h2>

      {
        notifications.filter(
          n => n.is_read
        ).length
      }

    </h2>

  </div>

</div>

        <table className="theme-table">

          <thead>
            <tr>

              <th>ID</th>

              <th>Title</th>

              <th>Message</th>

              <th>Status</th>

              <th>Action</th>

            </tr>
          </thead>

          <tbody>

  {notifications.length === 0 ? (

    <tr>
      <td
        colSpan="5"
        align="center"
      >
        No notifications found
      </td>
    </tr>

  ) : (

    notifications.map((notification) => (

      <tr key={notification.id}>

        <td>{notification.id}</td>

        <td>{notification.title}</td>

        <td>{notification.message}</td>

        <td>

          <span
            className={`status-chip ${
              notification.is_read
                ? "status-completed"
                : "status-requested"
            }`}
          >
            {notification.is_read
              ? "Read"
              : "Unread"}
          </span>

        </td>

        <td>

          <div
            style={{
              display: "flex",
              gap: "10px",
            }}
          >

            {!notification.is_read && (

              <button
                className="primary-btn"
                onClick={() =>
                  handleRead(notification.id)
                }
              >
                Read
              </button>

            )}

            <button
              className="danger-btn"
              onClick={() =>
                handleDelete(notification.id)
              }
            >
              Delete
            </button>

          </div>

        </td>

      </tr>

    ))

  )}

</tbody>
        </table>

      </DashboardLayout>
    </RoleProtected>
  );
}