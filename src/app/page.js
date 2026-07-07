import "@/styles/home.css";

import Navbar from "@/components/home/Navbar";
import HeroSection from "@/components/home/HeroSection";
import ServicesSection from "@/components/home/ServicesSection";
import StatisticsSection from "@/components/home/StatisticsSection";
import HowItWorks from "@/components/home/HowItWorks";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import BecomeDriver from "@/components/home/BecomeDriver";
import ContactSection from "@/components/home/ContactSection";
import Footer from "@/components/home/Footer";

export default function HomePage() {
  return (
    <div className="home-page">
      <Navbar />
      <HeroSection />
      <ServicesSection />
      <HowItWorks />
      <WhyChooseUs />
      <BecomeDriver />
      <ContactSection />
      <Footer />
    </div>
  );
}
