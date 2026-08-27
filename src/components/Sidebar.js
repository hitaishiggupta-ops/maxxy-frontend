"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function Sidebar() {
    const { user, logout } = useAuth();
    const router = useRouter();
    const pathname = usePathname();

    const handleLogout = () => {
        logout();

        router.push("/");
    };

    const linkClass = (href) =>
        `sidebar-link${pathname === href ? " active" : ""}`;

    return (
        <div className="sidebar">
            <h2 className="sidebar-title">
                MAXXXY
            </h2>

            <ul className="sidebar-menu">

                <li>
                    <Link
                        href="/dashboard"
                        className={linkClass("/dashboard")}
                    >
                        Dashboard
                    </Link>
                </li>

                {/* ADMIN MENU */}
                {user?.type === "admin" && (
                    <>
                        <li>
                            <Link
                                href="/dashboard/users"
                                className={linkClass("/dashboard/users")}
                            >
                                Users
                            </Link>
                        </li>

                        <li>
                            <Link
                                href="/dashboard/drivers"
                                className={linkClass("/dashboard/drivers")}
                            >
                                Drivers
                            </Link>
                        </li>

                        <li>
                            <Link
                                href="/dashboard/vehicles"
                                className={linkClass("/dashboard/vehicles")}
                            >
                                Vehicles
                            </Link>
                        </li>

                        <li>
                            <Link href="/dashboard/rides"
                                className={linkClass("/dashboard/rides")}
                            >
                                Rides
                            </Link>
                        </li>

                        <li>
                            <Link href="/dashboard/revenue"
                                className={linkClass("/dashboard/revenue")}
                            >
                                Analytics
                            </Link>
                        </li>

                        <li>
                            <Link href="/dashboard/driver-analytics"
                                className={linkClass("/dashboard/driver-analytics")}
                            >
                                Driver Analytics
                            </Link>
                        </li>

                        <li>
                            <Link href="/dashboard/payments"
                                className={linkClass("/dashboard/payments")}
                            >
                                Payments
                            </Link>
                        </li>

                        <li>
                            <Link href="/dashboard/coupons"
                                className={linkClass("/dashboard/coupons")}
                            >
                                Coupons
                            </Link>
                        </li>

                        <li>
                            <Link href="/dashboard/notifications"
                                className={linkClass("/dashboard/notifications")}
                            >
                                Notifications
                            </Link>
                        </li>
                    </>
                )}

                {/* CUSTOMER MENU */}
                {user?.type === "customer" && (
                    <>
                        <li>
                            <Link href="/dashboard/book-ride"
                                className={linkClass("/dashboard/book-ride")}
                            >
                                Book Ride
                            </Link>
                        </li>

                        <li>
                            <Link href="/dashboard/my-rides"
                                className={linkClass("/dashboard/my-rides")}
                            >
                                My Rides
                            </Link>
                        </li>

                        <li>
                            <Link href="/dashboard/my-coupons"
                                className={linkClass("/dashboard/my-coupons")}
                            >
                                My coupons
                            </Link>
                        </li>

                        <li>
                            <Link href="/dashboard/wallet"
                                className={linkClass("/dashboard/wallet")}
                            >
                                Wallet
                            </Link>
                        </li>

                        <li>
                            <Link href="/dashboard/payments"
                                className={linkClass("/dashboard/payments")}
                            >
                                Payments
                            </Link>
                        </li>
                    </>
                )}

                {/* DRIVER MENU */}
                {user?.type === "driver" && (
                    <>
                        <li>
                            <Link href="/dashboard/ride-requests"
                                className={linkClass("/dashboard/ride-requests")}
                            >
                                Ride Requests
                            </Link>
                        </li>

                        <li>
                            <Link href="/dashboard/my-trips"
                                className={linkClass("/dashboard/my-trips")}
                            >
                                My Trips
                            </Link>
                        </li>

                        <li>
                            <Link href="/dashboard/earnings"
                                className={linkClass("/dashboard/earnings")}
                            >
                                Earnings
                            </Link>
                        </li>

                        <li>
                            <Link href="/dashboard/vehicle-details"
                                className={linkClass("/dashboard/vehicle-details")}
                            >
                                Vehicle Details
                            </Link>
                        </li>
                    </>
                )}

                <hr
                    style={{
                        borderColor: "rgba(255,255,255,0.12)",
                        margin: "20px 0",
                    }}
                />

                <li>
                    <Link href="/dashboard/profile"
                        className={linkClass("/dashboard/profile")}
                    >
                        Profile
                    </Link>
                </li>

                <li>
                    <Link href="/dashboard/login-history"
                        className={linkClass("/dashboard/login-history")}
                    >
                        Login History
                    </Link>
                </li>

                <li>
                    <button
                        className="logout-btn"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                </li>

            </ul>
        </div>
    );
}