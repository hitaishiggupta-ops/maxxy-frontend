"use client";

import {
  useState,
  useEffect,
} from "react";

import { useAuth }
from "@/context/AuthContext";
import mini from "@/assets/home/mini.jpg";
import economy from "@/assets/home/economy.jpg";
import business from "@/assets/home/business.jpg";
import luxury from "@/assets/home/luxury.jpg";
import Image from "next/image";

export default function RideOptionsPage() {

  const { user } =
    useAuth();

  const [pickup, setPickup] =
    useState("");

  const [drop, setDrop] =
    useState("");

  const [
    showLoginModal,
    setShowLoginModal,
  ] = useState(false);

  useEffect(() => {

    const pickupLocation =
      localStorage.getItem(
        "pickup"
      );

    const dropLocation =
      localStorage.getItem(
        "drop"
      );

    if (pickupLocation) {
      setPickup(
        pickupLocation
      );
    }

    if (dropLocation) {
      setDrop(
        dropLocation
      );
    }

  }, []);

  const rides = [
  {
    id: 1,
    name: "Mini",
    image: mini,
    features: [
      "Budget friendly rides",
      "Perfect for daily travel",
      "Up to 4 passengers",
    ],
  },

  {
    id: 2,
    name: "Economy",
    image: economy,
    features: [
      "Extra comfort",
      "Spacious seating",
      "Ideal for city trips",
    ],
  },

  {
    id: 3,
    name: "Business",
    image: business,
    features: [
      "Premium vehicles",
      "Professional drivers",
      "Corporate travel",
    ],
  },

  {
    id: 4,
    name: "Luxury",
    image: luxury,
    features: [
      "Luxury experience",
      "Top-rated chauffeurs",
      "VIP comfort",
    ],
  },
];

  const handleBookRide =
    () => {

      if (!user) {

        setShowLoginModal(
          true
        );

        return;
      }

      window.location.href =
        "/dashboard/book-ride";
    };

  return (
    <>
      <div
        style={{
          display: "grid",

          gridTemplateColumns:
            "1fr 500px",

          gap: "30px",

          padding: "40px",

          background:
            "#F8FAFC",

          minHeight:
            "100vh",

          filter:
            showLoginModal
              ? "blur(4px)"
              : "none",
        }}
      >

        {/* LEFT */}

        <div>

          <div
            style={{
              background:
                "#fff",

              padding: "25px",

              borderRadius:
                "18px",

              marginBottom:
                "25px",

              boxShadow:
                "0 4px 15px rgba(0,0,0,.08)",
            }}
          >

            <h2
              style={{
                marginTop: 0,
              }}
            >
              Your Trip
            </h2>

            <p>
              📍 {pickup}
            </p>

            <p>
              🏁 {drop}
            </p>

          </div>

          <h1
            style={{
              marginBottom:
                "25px",
            }}
          >
            Choose a Ride
          </h1>

          {rides.map(
            (ride) => (

              <div
                key={ride.id}
                style={{
                  display:
                    "flex",

                  alignItems:
                    "center",

                  gap: "20px",

                  background:
                    "#fff",

                  borderRadius:
                    "18px",

                  padding:
                    "20px",

                  marginBottom:
                    "20px",

                  boxShadow:
                    "0 3px 12px rgba(0,0,0,.08)",

                  transition:
                    ".3s",
                }}
              >

                <Image
  src={ride.image}
  alt={ride.name}
  width={130}
  height={80}
  style={{
    objectFit: "cover",
    borderRadius: "10px",
  }}
/>

                <div>

                  <h2
                    style={{
                      margin:
                        "0 0 6px",
                    }}
                  >
                    {
                      ride.name
                    }
                  </h2>

                  <ul
  style={{
    margin: "10px 0 0",
    paddingLeft: "18px",
    color: "#64748B",
    lineHeight: "1.8",
  }}
>
  {ride.features.map(
    (feature, index) => (
      <li key={index}>
        {feature}
      </li>
    )
  )}
</ul>

                </div>

                <div
  style={{
    marginLeft: "auto",
  }}
>
  <button
    onClick={handleBookRide}
    style={{
      background: "#CE6A6C",
      color: "#fff",
      border: "none",
      padding: "12px 24px",
      borderRadius: "10px",
      cursor: "pointer",
      fontWeight: "600",
      minWidth: "120px",
    }}
  >
    Select
  </button>
</div>

              </div>

            )
          )}

        </div>

        {/* RIGHT MAP */}

        <div
          style={{
            background:
              "#fff",

            borderRadius:
              "20px",

            overflow:
              "hidden",

            height:
              "850px",

            boxShadow:
              "0 4px 15px rgba(0,0,0,.08)",
          }}
        >

          <iframe
            title="map"
            width="100%"
            height="100%"
            src="https://www.openstreetmap.org/export/embed.html"
            style={{
              border:
                "none",
            }}
          />

        </div>

      </div>

      {showLoginModal && (

        <div
          style={{
            position:
              "fixed",

            inset: 0,

            background:
              "rgba(0,0,0,.5)",

            display:
              "flex",

            justifyContent:
              "center",

            alignItems:
              "center",

            zIndex:
              9999,
          }}
        >

          <div
            style={{
              background:
                "#fff",

              width:
                "500px",

              padding:
                "30px",

              borderRadius:
                "18px",
            }}
          >

            <h2
  style={{
    textAlign: "center",
    color: "#1B3049",
  }}
>
  Continue Your Journey
</h2>

            <p
  style={{
    textAlign: "center",
    lineHeight: "1.8",
    color: "#64748B",
  }}
>
  Please login or sign up
  to book your ride and
  access ride tracking,
  payments and booking
  history.
</p>

            <div
  style={{
    display: "flex",
    gap: "15px",
    marginTop: "25px",
  }}
>

  <button
    style={{
      flex: 1,
      background: "#1B3049",
      color: "#fff",
      border: "none",
      padding: "14px",
      borderRadius: "10px",
      cursor: "pointer",
      fontWeight: "600",
    }}
    onClick={() => {
      window.location.href =
        "/login-otp";
    }}
  >
    Login
  </button>

  <button
    style={{
      flex: 1,
      background: "#00C853",
      color: "#fff",
      border: "none",
      padding: "14px",
      borderRadius: "10px",
      cursor: "pointer",
      fontWeight: "600",
    }}
    onClick={() => {
      window.location.href =
        "/register";
    }}
  >
    Register
  </button>

</div>

            <button
              style={{
                width:
                  "100%",

                marginTop:
                  "12px",

                padding:
                  "14px",

                border:
                  "1px solid #ddd",

                borderRadius:
                  "10px",

                background:
                  "#fff",

                cursor:
                  "pointer",
              }}
              onClick={() =>
                setShowLoginModal(
                  false
                )
              }
            >
              Cancel
            </button>

          </div>

        </div>

      )}

    </>
  );
}