"use client";

import { useEffect, useState } from "react";

import DashboardLayout from "@/components/DashboardLayout";
import RoleProtected from "@/components/RoleProtected";

import { getAllPayments } from "@/services/paymentService";

export default function PaymentsPage() {

  const [payments, setPayments] = useState([]);

  useEffect(() => {
    loadPayments();
  }, []);

  const loadPayments = async () => {
    try {

      const res =
        await getAllPayments();

      setPayments(res.data.data);

    } catch (error) {
      console.log(error);
    }
  };

  return (
    <RoleProtected allowedRoles={["admin"]}>
      <DashboardLayout>

        <div className="page-header">

  <div>

    <div className="page-title">
      Payments
    </div>

    <div className="page-subtitle">
      Track revenue, commissions and driver earnings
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
      Total Revenue
    </div>

    <h2>
      ₹
      {payments
        .reduce(
          (sum,p)=>
            sum +
            Number(
              p.final_payable_amount || 0
            ),
          0
        )
        .toLocaleString()}
    </h2>

  </div>

  <div className="dashboard-card">

    <div className="card-label">
      Driver Earnings
    </div>

    <h2>
      ₹
      {payments
        .reduce(
          (sum,p)=>
            sum +
            Number(
              p.driver_earning || 0
            ),
          0
        )
        .toLocaleString()}
    </h2>

  </div>

  <div className="dashboard-card">

    <div className="card-label">
      Company Commission
    </div>

    <h2>
      ₹
      {payments
        .reduce(
          (sum,p)=>
            sum +
            Number(
              p.company_commission || 0
            ),
          0
        )
        .toLocaleString()}
    </h2>

  </div>

</div>

        <table className="theme-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Ride</th>
              <th>Customer</th>
              <th>Driver</th>
              <th>Amount</th>
              <th>Driver Earning</th>
              <th>Commission</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>

            {payments.map((payment) => (
              <tr key={payment.id}>

                <td>{payment.id}</td>

                <td>

  <span
    style={{
      background:"#FFF1EE",
      color:"#CE6A6C",
      padding:"6px 10px",
      borderRadius:"8px",
      fontWeight:"600",
    }}
  >
    {payment.ride_number}
  </span>

</td>

                <td>
                  {payment.customer_name}
                </td>

                <td>
                  {payment.driver_name}
                </td>

                <td>
                  ₹{payment.final_payable_amount}
                </td>

                <td>
                  ₹{payment.driver_earning}
                </td>

                <td>
                  ₹{payment.company_commission}
                </td>

                <td>

  <span
    className={`status-chip ${
      payment.payment_status === "paid"
        ? "status-completed"
        : "status-requested"
    }`}
  >
    {payment.payment_status}
  </span>

</td>

              </tr>
            ))}

          </tbody>

        </table>

      </DashboardLayout>
    </RoleProtected>
  );
}