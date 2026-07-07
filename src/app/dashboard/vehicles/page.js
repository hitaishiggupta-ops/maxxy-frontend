"use client";

import { useEffect, useState } from "react";

import DashboardLayout from "@/components/DashboardLayout";
import RoleProtected from "@/components/RoleProtected";

import {
  getVehicles,
  approveVehicle,
  rejectVehicle,
} from "@/services/vehicleService";

export default function VehiclesPage() {
  const [vehicles, setVehicles] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    loadVehicles();
  }, []);

  const loadVehicles = async () => {
    try {
      const res =
        await getVehicles();

      setVehicles(
        res.data.data || []
      );
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove =
    async (vehicleId) => {
      try {
        await approveVehicle(
          vehicleId
        );

        alert(
          "Vehicle approved successfully"
        );

        loadVehicles();
      } catch (error) {
        console.error(error);

        alert(
          "Failed to approve vehicle"
        );
      }
    };

  const handleReject =
    async (vehicleId) => {
      try {
        await rejectVehicle(
          vehicleId
        );

        alert(
          "Vehicle rejected successfully"
        );

        loadVehicles();
      } catch (error) {
        console.error(error);

        alert(
          "Failed to reject vehicle"
        );
      }
    };

  return (
    <RoleProtected
      allowedRoles={["admin"]}
    >
      <DashboardLayout>
       <div className="page-header">

  <div>
    <div className="page-title">
      Vehicles
    </div>

    <div className="page-subtitle">
      Manage and verify all registered vehicles
    </div>
  </div>

</div>
        {loading ? (
          <p>Loading...</p>
        ) : (
          <table className="theme-table">
            <thead>
              <tr>
                <th>ID</th>

                <th>
                  Vehicle Number
                </th>

                <th>Model</th>

                <th>Company</th>

                <th>Color</th>

                <th>Driver</th>

                <th>Phone</th>

                <th>Category</th>

                <th>Status</th>

                <th>
                  Approval Status
                </th>

                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {vehicles.length ===
              0 ? (
                <tr>
                  <td
                    colSpan="11"
                    align="center"
                  >
                    No vehicles found
                  </td>
                </tr>
              ) : (
                vehicles.map(
                  (vehicle) => (
                    <tr
                      key={
                        vehicle.id
                      }
                    >
                      <td>
                        {
                          vehicle.id
                        }
                      </td>

                      <td>
                        {
                          vehicle.vehicle_number
                        }
                      </td>

                      <td>
                        {
                          vehicle.vehicle_model
                        }
                      </td>

                      <td>
                        {
                          vehicle.vehicle_company
                        }
                      </td>

                      <td>
                        {
                          vehicle.vehicle_color
                        }
                      </td>

                      <td>
                        {
                          vehicle.driver_name
                        }
                      </td>

                      <td>
                        {
                          vehicle.driver_phone
                        }
                      </td>

                      <td>
                        {
                          vehicle.category_name
                        }
                      </td>

                      <td>
  <span
    className={`status-chip ${
      vehicle.status === "active"
        ? "status-completed"
        : "status-cancelled"
    }`}
  >
    {vehicle.status}
  </span>
</td>

                      <td>
  <span
    className={`status-chip ${
      vehicle.approval_status === "approved"
        ? "status-completed"
        : vehicle.approval_status === "rejected"
        ? "status-cancelled"
        : "status-requested"
    }`}
  >
    {vehicle.approval_status || "pending"}
  </span>
</td>

                      <td>
                        <button
                        className="primary-btn"
                          onClick={() =>
                            handleApprove(
                              vehicle.id
                            )
                          }
                        >
                          Approve
                        </button>

                        {" "}
                        {" "}

                        <button
                        className="danger-btn"
                          onClick={() =>
                            handleReject(
                              vehicle.id
                            )
                          }
                        >
                          Reject
                        </button>
                      </td>


                      
                    </tr>
                  )
                )
              )}
            </tbody>
          </table>
        )}
      </DashboardLayout>
    </RoleProtected>
  );
}