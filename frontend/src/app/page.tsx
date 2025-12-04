"use client";

import HomePage from "@/components/sections/HomePage";
// import Hero from "@/components/sections/Hero";
import UpcomingFest from "@/components/sections/UpcomingFestivals";
import ActivitiesPage from "@/components/sections/Activities";
import Opening from "@/components/sections/Opening";
import Footer from "@/components/sections/Footer";
import LandingGallery from "@/components/sections/LandingGallery";

export default function Home() {
  return (
    <div className=" w-full flex overflow-hidden flex-col">
      {/* <Hero /> */}
      <HomePage />
      {/* <RevolvingMantra /> */}
      <Opening />
      <UpcomingFest />
      <ActivitiesPage />
      <LandingGallery />
      
      <Footer />
    </div>
  );
}
