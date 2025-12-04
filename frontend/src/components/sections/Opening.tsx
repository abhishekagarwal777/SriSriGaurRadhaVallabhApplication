"use client";

import Image from "next/image";
import {motion} from "motion/react"
import { BiSolidPhoneCall } from "react-icons/bi";
import { BsYoutube } from "react-icons/bs";
import { MdLocationOn } from "react-icons/md";

export default function Opening() {
  return (
    <section className="bg-[#191b19] flex josefinSans-font items-center">
      <div className=" relative min-[1600]:h-fit pb-4 container overflow-hidden mx-auto flex md:flex-row flex-col items-center justify-center  md:gap-20">
        <div className="absolute inset-0">
          <motion.img
            src="/deity-bg-lotus.png"
            alt="floral corner"
             animate={{ rotate: 360 }} // Animates the 'rotate' CSS property to 360 degrees
            transition={{
              duration: 20,
              ease: "linear",
              repeat: Infinity,
            }}
            className="absolute opacity-50 top-0 md:w-[400px] w-[200px] translate-x-[50%] -translate-y-[50%] right-0"
          />
          <Image
            src="/curve-bg-dots.svg"
            width={600}
            height={600}
            alt="curve-dots"
            className="absolute opacity-50  md:w-[600px] md:-top-70 md:right-60 -top-40 right-16"
          />
        </div>
        <div className="relative max-h-[700px]">
          <motion.img
            alt="Lotus-Bg"
            className="md:translate-y-10 w-[800px]"
            height={1277}
            width={1330}
            animate={{ rotate: 360 }} // Animates the 'rotate' CSS property to 360 degrees
            transition={{
              duration: 20,
              ease: "linear",
              repeat: Infinity,
            }}
            src="/deity-bg-lotus.png"
          />
          <Image
            alt="Deity-img"
            className="absolute bottom-2 md:-bottom-12 w-[800px]"
            height={700}
            width={700}
            src="/Deity-img.png"
          />
          <div className="md:hidden absolute bottom-0 h-16 w-full bg-gradient-to-t to-transparent from-50%  from-[#191b19]">
          </div>
        </div>
        <div className="flex flex-col gap-6 px-10">
          <div className="flex flex-col gap-2">
            <div className="md:text-[30px] text-[16px] josefinSans-font font-bold drop-shadow-lg flex gap-[10px] mt-6 justify-center items-center">
              <div className="w-[14px]  h-[14px] rounded-full bg-[#42b319]"></div>
              <span className="text-shadow-md text-shadow-purple-400">OPEN - ONGOING RAJBHOG ARATI</span>
            </div>
            <div className="h-1  bg-white"></div>
          </div>
          <div className="flex flex-col text-center items-center text-xl">
            <span className="font-bold">Open all days from</span>
            <p>4:30 am - 1 pm | 4:15 pm - 9 pm IST</p>
          </div>
          <div className="flex gap-5 flex-wrap justify-center w-full items-center">
            <div className="-skew-x-[12deg]">
              <button className=" text-lg md:text-sm  text-white px-2 md:px-4 py-1 border-2 border-purple-400 transform  hover:scale-105 transition-transform">
                <div className="skew-x-[12deg] font-bold flex items-center text-shadow-md text-shadow-[#fec3c5] gap-2 ">
                  {/* <ArrowRight size={16} /> */}
                  Our Centers
                </div>
              </button>
            </div>
            <div className="-skew-x-[12deg]">
              <button className=" text-lg md:text-sm  text-white px-2 md:px-4 py-1 border-2 border-purple-400 transform  hover:scale-105 transition-transform">
                <div className="skew-x-[12deg] font-bold flex items-center text-shadow-md text-shadow-[#fec3c5] gap-2 ">
                  {/* <ArrowRight size={16} /> */}
                 Temple Schedule
                </div>
              </button>
            </div>
            
          </div>
          <div className="flex flex-wrap gap-5 justify-center w-full items-center">
            <div className="-skew-x-[12deg]">
              <button className=" bg-gradient-to-br text-xs md:text-sm from-[#605fa7] to-[#ffb1f2] text-white px-2 md:px-4 py-2  shadow-md transform  hover:scale-105 transition-transform">
                <div className="skew-x-[12deg] font-bold flex items-center gap-2 ">
                  <BiSolidPhoneCall size={16} />
                  Call Us
                </div>
              </button>
            </div>
            <div className="-skew-x-[12deg]">
              <button className="bg-gradient-to-br text-xs md:text-sm from-[#605fa7] to-[#ffb1f2] text-white px-2 md:px-4 py-2  shadow-md transform hover:scale-105 transition-transform">
                <div className="skew-x-[12deg] font-bold flex items-center gap-2 ">
                  <MdLocationOn size={16} />
                  Navigate
                </div>
              </button>
            </div>
            <div className="-skew-x-[12deg]">
              <button className="bg-gradient-to-br text-xs md:text-sm from-[#605fa7] to-[#ffb1f2] text-white px-2 md:px-4 py-2  shadow-md transform hover:scale-105 transition-transform">
                <div className="skew-x-[12deg] font-bold flex items-center gap-2 ">
                  
                  <BsYoutube size={16} />
                  Youtube
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
