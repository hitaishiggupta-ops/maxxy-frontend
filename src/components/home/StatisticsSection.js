"use client";

import {
  useEffect,
  useState,
} from "react";

import {
  getWebsiteStats,
} from "@/services/websiteService";

export default function StatisticsSection() {

  const [stats, setStats] =
    useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats =
    async () => {

      try {

        const response =
          await getWebsiteStats();

        setStats(
          response.data.data
        );

      } catch (error) {

        console.log(error);

      }

    };

  if (!stats) return null;

  const statistics = [
    {
      value: stats.total_rides,
      label: "Completed Rides",
    },
    {
      value: stats.total_drivers,
      label: "Verified Drivers",
    },
    {
      value: stats.total_customers,
      label: "Happy Customers",
    },
    // {
    //   value: stats.total_cities,
    //   label: "Cities Covered",
    // },
  ];

  return (

    <section
      style={{
        padding: "120px 8%",
        background: "#fff",
      }}
    >

      <div
        style={{
          textAlign: "center",
          marginBottom: "70px",
        }}
      >

        <h2
          style={{
            fontSize: "48px",
            color: "#1B3049",
            marginBottom: "15px",
          }}
        >
          Trusted By Thousands
        </h2>

        <p
          style={{
            color: "#64748B",
            maxWidth: "650px",
            margin: "0 auto",
            lineHeight: "1.8",
            fontSize: "17px",
          }}
        >
          Delivering reliable transportation
          experiences with trusted drivers,
          seamless booking and growing coverage.
        </p>

      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(3,1fr)",
          borderTop:
            "1px solid #E2E8F0",
          borderBottom:
            "1px solid #E2E8F0",
        }}
      >

        {statistics.map(
          (item, index) => (

            <div
              key={index}
              style={{
                padding:
                  "45px 20px",
                textAlign:
                  "center",
                borderRight:
                  index !== 2
                    ? "1px solid #E2E8F0"
                    : "none",
              }}
            >

              <h3
                style={{
                  fontSize: "56px",
                  fontWeight: "700",
                  color: "#1B3049",
                  margin: 0,
                }}
              >
                {item.value-1}+
              </h3>

              <p
                style={{
                  color: "#64748B",
                  marginTop: "12px",
                  fontSize: "15px",
                  letterSpacing:
                    "0.5px",
                }}
              >
                {item.label}
              </p>

            </div>

          )
        )}

      </div>

    </section>

  );
}