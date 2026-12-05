import Image from "next/image";
import Navbar from "@/components/landing/Navbar";
import Hero from "@/components/landing/Hero";
import HowltWorks from "@/components/landing/HowItWorks";
import Solutions from "@/components/landing/Solutions";
import Pricing from "@/components/landing/Pricing";
import Testimonials from "@/components/landing/Testimonials";
import FAQ from "@/components/landing/FAQ";
import CTA from "@/components/landing/CTA";
import Footer from "@/components/landing/Footer";

export default function Home() {
  return (
    <>
      <main>
        <Navbar />
        <Hero />
        <HowltWorks />
        <Solutions />
        <Pricing />
        <Testimonials />
        <FAQ />
        {/*
        <CTA />
        <Footer /> */}
      </main>
    </>
  );
}
