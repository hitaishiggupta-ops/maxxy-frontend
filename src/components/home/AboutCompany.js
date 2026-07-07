"use client";

import Image from "next/image";
import aboutImage from "@/assets/about/about-company.jpg";

export default function AboutCompany() {

  return (

    <section
      style={{
        padding: "120px 8%",
        background: "#fff",
      }}
    >

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "80px",
          alignItems: "center",
          maxWidth: "1400px",
          margin: "0 auto",
        }}
      >

        {/* LEFT IMAGE */}

        <div>

          <Image
            src={aboutImage}
            alt="About Maxxxy"
            style={{
              width: "100%",
              height: "600px",
              objectFit: "cover",
              borderRadius: "24px",
            }}
          />

        </div>

        {/* RIGHT CONTENT */}

        <div>

          <span
            style={{
              color: "#CE6A6C",
              fontWeight: "600",
              letterSpacing: "2px",
              textTransform: "uppercase",
            }}
          >
            About Maxxxy
          </span>

          <h2
            style={{
              fontSize: "52px",
              color: "#1B3049",
              marginTop: "20px",
              marginBottom: "25px",
              lineHeight: "1.2",
            }}
          >
            Smarter Mobility
            For Modern India
          </h2>

          <p
            style={{
              color: "#64748B",
              lineHeight: "2",
              fontSize: "17px",
              marginBottom: "25px",
            }}
          >
            Maxxxy is a technology-driven
            ride booking platform focused on
            providing safe, reliable and
            affordable transportation for
            everyday travelers.
          </p>

          <p
            style={{
              color: "#64748B",
              lineHeight: "2",
              fontSize: "17px",
              marginBottom: "40px",
            }}
          >
            From quick city commutes to
            premium business travel,
            Maxxxy connects riders with
            verified drivers through a
            seamless booking experience,
            real-time tracking and
            transparent pricing.
          </p>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "25px",
            }}
          >

            <div>
              <h3
                style={{
                  color: "#1B3049",
                  marginBottom: "10px",
                }}
              >
                Our Mission
              </h3>

              <p
                style={{
                  color: "#64748B",
                  lineHeight: "1.8",
                }}
              >
                Making transportation
                safer, smarter and more
                accessible for everyone.
              </p>
            </div>

            <div>
              <h3
                style={{
                  color: "#1B3049",
                  marginBottom: "10px",
                }}
              >
                Our Vision
              </h3>

              <p
                style={{
                  color: "#64748B",
                  lineHeight: "1.8",
                }}
              >
                Building the most trusted
                mobility platform across
                India.
              </p>
            </div>

          </div>

        </div>

      </div>

    </section>

  );
}