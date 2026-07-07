"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import Image from "next/image";
import bookingImage from "@/assets/home/booking-car.jpg";

export default function BookingSection() {

  const router = useRouter();

  const [pickup, setPickup] =
    useState("");

  const [drop, setDrop] =
    useState("");

  const [pickupQuery, setPickupQuery] =
    useState("");

  const [dropQuery, setDropQuery] =
    useState("");

  const [pickupSuggestions,
    setPickupSuggestions] =
    useState([]);

  const [dropSuggestions,
    setDropSuggestions] =
    useState([]);

  const searchLocation =
    async (query, type) => {

      if (!query) return;

      try {

        const response =
          await axios.get(
            "https://nominatim.openstreetmap.org/search",
            {
              params: {
                q: query,
                format: "json",
                countrycodes: "in",
                limit: 5,
              },
            }
          );

        if (type === "pickup") {

          setPickupSuggestions(
            response.data
          );

        } else {

          setDropSuggestions(
            response.data
          );

        }

      } catch (error) {

        console.log(error);

      }
    };

  useEffect(() => {

    if (pickupQuery.length < 2) {

      setPickupSuggestions([]);

      return;
    }

    const timer =
      setTimeout(() => {

        searchLocation(
          pickupQuery,
          "pickup"
        );

      }, 300);

    return () =>
      clearTimeout(timer);

  }, [pickupQuery]);

  useEffect(() => {

    if (dropQuery.length < 2) {

      setDropSuggestions([]);

      return;
    }

    const timer =
      setTimeout(() => {

        searchLocation(
          dropQuery,
          "drop"
        );

      }, 300);

    return () =>
      clearTimeout(timer);

  }, [dropQuery]);

  const handleFindFare = () => {

    if (!pickup || !drop) {

      alert(
        "Please select both locations"
      );

      return;
    }

    localStorage.setItem(
      "pickup",
      pickup
    );

    localStorage.setItem(
      "drop",
      drop
    );

    router.push(
      "/ride-options"
    );
  };

  return (
    <section
      id="booking"
      style={{
        padding: "80px",
        background:
          "#fff",
      }}
    >
      <h2
        style={{
          textAlign: "left",
          fontSize: "48px",
          color: "#1B3049",
          marginBottom: "60px",
          fontWeight: "800",
        }}
      >
        Book Your Ride
      </h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "60px",
          alignItems: "center",
          maxWidth: "1400px",
          margin: "0 auto",
        }}
      >



        {/* LEFT FORM */}

        <div
          style={{
            background: "linear-gradient(135deg,#FFF7F5 0%,#ffffff 100%)",
            padding: "40px",
            borderRadius: "24px",
            boxShadow:
              "0 20px 50px rgba(0,0,0,.08)",
            border:
              "1px solid rgba(0,0,0,.05)",
          }}
        >

          <h3
            style={{
              color: "#1B3049",
              fontSize: "28px",
              marginBottom: "10px",
            }}
          >
            Where are you going?
          </h3>

          <p
            style={{
              color: "#64748B",
              marginBottom: "30px",
            }}
          >
            Enter pickup and destination
            locations to get ride options.
          </p>

          {/* Pickup */}

          <input
            placeholder="Pickup Location"
            value={pickup}
            onChange={(e) => {

              setPickup(
                e.target.value
              );

              setPickupQuery(
                e.target.value
              );
            }}
            style={{
              width: "100%",
              padding: "16px",
              border: "2px solid #F1F5F9",
              borderRadius: "12px",
              fontSize: "15px",
              outline: "none",
            }}
          />

          {pickupSuggestions.length > 0 && (

            <div
              style={{
                border:
                  "1px solid #ddd",
                borderRadius:
                  "8px",
                marginTop: "5px",
                maxHeight: "200px",
                overflowY: "auto",
              }}
            >

              {pickupSuggestions.map(
                (location) => (

                  <div
                    key={
                      location.place_id
                    }
                    onClick={() => {

                      setPickup(
                        location.display_name
                      );

                      setPickupSuggestions(
                        []
                      );
                    }}
                    style={{
                      padding: "12px",
                      cursor: "pointer",
                      borderBottom:
                        "1px solid #eee",
                    }}
                  >
                    {
                      location.display_name
                    }
                  </div>

                )
              )}

            </div>

          )}

          <br />

          {/* Drop */}

          <input
            placeholder="Drop Location"
            value={drop}
            onChange={(e) => {

              setDrop(
                e.target.value
              );

              setDropQuery(
                e.target.value
              );
            }}
            style={{
              width: "100%",
              padding: "16px",
              border: "2px solid #F1F5F9",
              borderRadius: "12px",
              fontSize: "15px",
              outline: "none",
            }}
          />

          {dropSuggestions.length > 0 && (

            <div
              style={{
                border:
                  "1px solid #ddd",
                borderRadius:
                  "8px",
                marginTop: "5px",
                maxHeight: "200px",
                overflowY: "auto",
              }}
            >

              {dropSuggestions.map(
                (location) => (

                  <div
                    key={
                      location.place_id
                    }
                    onClick={() => {

                      setDrop(
                        location.display_name
                      );

                      setDropSuggestions(
                        []
                      );
                    }}
                    style={{
                      padding: "12px",
                      cursor: "pointer",
                      borderBottom:
                        "1px solid #eee",
                    }}
                  >
                    {
                      location.display_name
                    }
                  </div>

                )
              )}

            </div>

          )}

          <button
            onClick={
              handleFindFare
            }
            style={{
              width: "100%",
              marginTop: "25px",
              padding: "18px",
              border: "none",
              borderRadius: "14px",
              background: "#CE6A6C",
              color: "#fff",
              fontSize: "17px",
              fontWeight: "600",
              cursor: "pointer",
            }}
          >
            Find Fare
          </button>

        </div>

        {/* RIGHT IMAGE */}

        <div>

          <Image
            src={bookingImage}
            alt="Book Ride"
            style={{
              width: "80%",
              height: "auto",
            }}
          />

        </div>
      </div>

    </section>
  );
}