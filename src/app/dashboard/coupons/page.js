"use client";

import { useEffect, useState } from "react";

import DashboardLayout from "@/components/DashboardLayout";
import RoleProtected from "@/components/RoleProtected";

import {
  getCoupons,
  createCoupon,
} from "@/services/couponService";

export default function CouponsPage() {
  const [coupons, setCoupons] = useState([]);

  const [form, setForm] = useState({
    coupon_code: "",
    title: "",
    description: "",

    discount_type: "percentage",
    discount_value: "",

    minimum_amount: "",
    maximum_discount: "",

    usage_limit: "",
    per_user_limit: "",

    start_date: "",
    expiry_date: "",
  });

  const loadCoupons = async () => {
    try {
      const res =
        await getCoupons();

      setCoupons(
        res.data.data || []
      );
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]:
        e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await createCoupon(form);

      alert(
        "Coupon created successfully"
      );

      setForm({
        coupon_code: "",
        title: "",
        description: "",

        discount_type: "percentage",
        discount_value: "",

        minimum_amount: "",
        maximum_discount: "",

        usage_limit: "",
        per_user_limit: "",

        start_date: "",
        expiry_date: "",
      });

      loadCoupons();
    } catch (err) {
      alert(
        err.response?.data?.message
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
              Coupons
            </div>

            <div className="page-subtitle">
              Create and manage promotional offers
            </div>
          </div>
        </div>

        <br />

        <div className="form-card">

          <form
            onSubmit={handleSubmit}
            className="coupon-form"
          >
            <input
              name="coupon_code"
              placeholder="Coupon Code"
              value={form.coupon_code}
              onChange={handleChange}
              required
            />

            <input
              name="title"
              placeholder="Title"
              value={form.title}
              onChange={handleChange}
              required
            />

            <input
              name="description"
              placeholder="Description"
              value={form.description}
              onChange={handleChange}
            />

            <select
              name="discount_type"
              value={form.discount_type}
              onChange={handleChange}
            >
              <option value="percentage">
                Percentage
              </option>

              <option value="fixed">
                Fixed
              </option>
            </select>

            <input
              type="number"
              name="discount_value"
              placeholder="Discount Value"
              value={form.discount_value}
              onChange={handleChange}
              required
            />

            <input
              type="number"
              name="minimum_amount"
              placeholder="Minimum Amount"
              value={form.minimum_amount}
              onChange={handleChange}
            />

            <input
              type="number"
              name="maximum_discount"
              placeholder="Maximum Discount"
              value={form.maximum_discount}
              onChange={handleChange}
            />

            <input
              type="number"
              name="usage_limit"
              placeholder="Usage Limit"
              value={form.usage_limit}
              onChange={handleChange}
            />

            <input
              type="number"
              name="per_user_limit"
              placeholder="Per User Limit"
              value={form.per_user_limit}
              onChange={handleChange}
            />

            <label>
              Start Date


              <input
                type="date"
                name="start_date"
                placeholder="Start Date"
                value={form.start_date}
                onChange={handleChange}
                required
              />
            </label>

            <label>
              Expiry Date

              <input
                type="date"
                name="expiry_date"
                value={form.expiry_date}
                onChange={handleChange}
                required
              />
            </label>


            <button
              type="submit"
              className="secondary-btn"
            >
              Create Coupon
            </button>
          </form>

        </div>


        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(auto-fit,minmax(250px,1fr))",
            gap: "20px",
            marginBottom: "25px",
          }}
        >

          <div className="dashboard-card">
            <div className="card-label">
              Total Coupons
            </div>

            <h2>{coupons.length}</h2>
          </div>

          <div className="dashboard-card">
            <div className="card-label">
              Active Coupons
            </div>

            <h2>
              {
                coupons.filter(
                  (c) => c.status === "active"
                ).length
              }
            </h2>
          </div>

          <div className="dashboard-card">
            <div className="card-label">
              Expired Coupons
            </div>

            <h2>
              {
                coupons.filter(
                  (c) =>
                    new Date(c.expiry_date)
                    < new Date()
                ).length
              }
            </h2>
          </div>

        </div>

        <div className="page-subheading">
          Active Coupon Library
        </div>


        <table className="theme-table">

          <thead>
            <tr>
              <th>Code</th>
              <th>Title</th>
              <th>Type</th>
              <th>Value</th>
              <th>Min Amount</th>
              <th>Expiry</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {coupons.map(
              (coupon) => (
                <tr key={coupon.id}>
                  <td>

                    <span
                      style={{
                        background: "#FFF1EE",
                        color: "#CE6A6C",

                        padding: "6px 12px",

                        borderRadius: "8px",

                        fontWeight: "600",
                      }}
                    >
                      {coupon.coupon_code}
                    </span>

                  </td>
                  <td>
                    {coupon.title}
                  </td>

                  <td>
                    {
                      coupon.discount_type
                    }
                  </td>

                  <td>

                    <strong>

                      {coupon.discount_type ===
                        "percentage"
                        ? `${coupon.discount_value}%`
                        : `₹${coupon.discount_value}`}

                    </strong>

                  </td>

                  <td>
                    {
                      coupon.minimum_amount
                    }
                  </td>

                  <td>
                    {new Date(
                      coupon.expiry_date
                    ).toLocaleDateString()}
                  </td>

                  <td>

                    <span
                      className={`status-chip ${coupon.status === "active"
                          ? "status-completed"
                          : "status-cancelled"
                        }`}
                    >
                      {coupon.status}
                    </span>

                  </td>
                </tr>
              )
            )}
          </tbody>
        </table>
      </DashboardLayout>
    </RoleProtected>
  );
}