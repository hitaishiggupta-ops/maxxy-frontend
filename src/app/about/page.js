"use client";

import AboutCompany from "@/components/home/AboutCompany";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import StatisticsSection from "@/components/home/StatisticsSection";
import FAQSection from "@/components/home/FAQSection";
import Footer from "@/components/home/Footer";
import Navbar from "@/components/home/Navbar";
export default function AboutPage() {

  return (

    <main>
        <Navbar />

      <AboutCompany />

      <WhyChooseUs />

      <StatisticsSection />

      <FAQSection />

      <Footer />

    </main>

  );
}