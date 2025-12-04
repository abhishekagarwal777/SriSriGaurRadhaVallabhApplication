"use client";

import CardCarousel from "@/components/CardCarousel";
import { useState } from "react";

export default function UpcomingFest() {
  const festivalCards = [
    {
      title: "Sri Narsimh Chaturdashi",
      image: "/Sri-Krishna-Janmashtami.webp",
      content: "May 15, 2025",
    },
    {
      title: "Sri Jagannath Yatra",
      image: "/Sri-Krishna-Janmashtami.webp",
      content: "May 15, 2025",
    },
    {
      title: "Sri Krishna Janmashtami",
      image: "/Sri-Krishna-Janmashtami.webp",
      content: "May 15, 2025",
    },
    {
      title: "Buddha Purnima",
      image: "/Sri-Krishna-Janmashtami.webp",
      content: "May 15, 2025",
    },
    {
      title: "Sri Ram Navami",
      image: "/Deity-img.png",
      content: "May 15, 2025",
    },
  ];

  const [bg, setBg] = useState<string>(festivalCards[0].image);

  const handleCurrent = (val: number) => {
    setBg(festivalCards[val].image);
  };
  return (
    <section
      className="w-full  z-0 bg-no-repeat bg-center "
      style={{ backgroundImage: `url(${bg})`, backgroundSize: "cover" }}
    >
      <div className="backdrop-blur-sm w-full  bg-black/40">
      <div className="py-12 container mx-auto flex gap-2 flex-col justify-center min-[1600px]:h-fit max-[1600px]:min-h-screen w-full">
        <h1 className="josefinSans-font text-shadow-lg text-shadow-amber-500 mx-auto leading-tight text-white w-fit text-[54px] md:text-7xl text-center font-extrabold">
          Upcoming Festivals
        </h1>
        <CardCarousel cards={festivalCards} onCurrentChange={handleCurrent} />
      </div>
      </div>
    </section>
  );
}
