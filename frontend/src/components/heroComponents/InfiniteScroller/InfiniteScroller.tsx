"use client";
import React from "react";
import { motion } from "motion/react";

const RevolvingMantra = () => {
  const mantra =
    "Hare Krishna Hare Krishna Krishna Krishna Hare Hare Hare Rama Hare Rama Rama Rama Hare Hare";

  return (
    <div className="w-full  z-[14] mx-auto box-border josefinSans-font  overflow-hidden bg-gradient-to-r text-white from-[#605fa7] to-[#ffb1f2] py-3">
    {/* <div className="z-[14] w-[99.9%] box-border josefinSans-font absolute top-[90vh] overflow-hidden bg-gradient-to-r text-white from-[#605fa7] to-[#ffb1f2] py-5"> */}
      {/* <div className="h-[40px] bg-red-500"> */}
        <motion.div
          className="relative flex gap-2 whitespace-nowrap"
          animate={{
            x: ["0%", "-50%"],
          }}
          transition={{
            repeat: Infinity,
            duration: 12,
            ease: "linear",
          }}
        >
          {/* Two identical spans for seamless infinite scroll */}
          <span className=" text-[30px] font-bold ">
            {mantra}
          </span>
          <span className="text-[30px] font-bold ">
            {mantra}
          </span>
        </motion.div>
      </div>
    // </div>
  );
};

export default RevolvingMantra;
