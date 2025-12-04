"use client";

import { useIsMobile } from "../heroComponents/Hooks/useIsMobile";
import RevolvingMantra from "../heroComponents/InfiniteScroller/InfiniteScroller";
import Navbar from "../heroComponents/Navbar";

export default function HomePage() {
  const isMobile = useIsMobile();
  return (
    <div className=" relative w-full grid grid-rows-[auto_1fr_auto] min-[1600px]:h-fit max-[1600]:min-h-screen overflow-hidden">
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute bg-black top-0 left-0 w-full h-full object-cover z-[1]"
      >
        <source src="/iskconBhopal.mp4" type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      <Navbar />

      <div className=" container mx-auto  flex flex-col z-[2] items-center justify-center  text-white text-center pb-6 px-4">
        <h1
          className={`${
            isMobile ? "text-xl" : "text-3xl"
          } font-bold josefinSans-font text-shadow-lg`}
        >
          WELCOME TO
        </h1>
        <h1
          className={`${
            isMobile ? "text-[40px] " : "text-[80px]"
          }  font-bold berkshire-font mt-[20px] drop-shadow-lg `}
        >
          Sri Gaura Radha
        </h1>
        <h1 className="md:text-[80px] text-[40px] berkshire-font font-bold drop-shadow-lg">
          Vallabha Temple
        </h1>

        <div className="md:text-[25px] text-[16px] josefinSans-font font-bold drop-shadow-lg flex gap-[10px] mt-6 items-center">
          <div className="w-[20px]  h-[20px] rounded-full bg-[#42b319]"></div>
          04:10 - 13:00 (Temple Open)
        </div>
        <div className="flex items-center mt-10  w-18">
          <img alt="scroll-down-gif" src='/mouse-gif.gif'></img>
        </div>
      </div>
      <RevolvingMantra />
    </div>
  );
}
