// app/activities/page.tsx
"use client";

import Image from "next/image";
import { motion } from "framer-motion";

const activities = [
  {
    id: 1,
    title: "Simple Living, High Thinking",
    description:
      "Embrace the timeless principle of simple living and high thinking — a life of minimalism, inner peace, and deep spiritual purpose rooted in Krishna consciousness.",
    imageUrl: "/deity-bg-lotus.png",
  },
  // Add 7 more similar objects with different imageUrls
  {
    id: 2,
    title: "Simple Living, High Thinking",
    description:
      "Embrace the timeless principle of simple living and high thinking — a life of minimalism, inner peace, and deep spiritual purpose rooted in Krishna consciousness.",
    imageUrl: "/deity-bg-lotus.png",
  },
  {
    id: 3,
    title: "Simple Living, High Thinking",
    description:
      "Embrace the timeless principle of simple living and high thinking — a life of minimalism, inner peace, and deep spiritual purpose rooted in Krishna consciousness.",
    imageUrl: "/deity-bg-lotus.png",
  },
  {
    id: 4,
    title: "Simple Living, High Thinking",
    description:
      "Embrace the timeless principle of simple living and high thinking — a life of minimalism, inner peace, and deep spiritual purpose rooted in Krishna consciousness.",
    imageUrl: "/deity-bg-lotus.png",
  },
  {
    id: 5,
    title: "Simple Living, High Thinking",
    description:
      "Embrace the timeless principle of simple living and high thinking — a life of minimalism, inner peace, and deep spiritual purpose rooted in Krishna consciousness.",
    imageUrl: "/deity-bg-lotus.png",
  },
  {
    id: 6,
    title: "Simple Living, High Thinking",
    description:
      "Embrace the timeless principle of simple living and high thinking — a life of minimalism, inner peace, and deep spiritual purpose rooted in Krishna consciousness.",
    imageUrl: "/deity-bg-lotus.png",
  },
  {
    id: 7,
    title: "Simple Living, High Thinking",
    description:
      "Embrace the timeless principle of simple living and high thinking — a life of minimalism, inner peace, and deep spiritual purpose rooted in Krishna consciousness.",
    imageUrl: "/deity-bg-lotus.png",
  },
  {
    id: 8,
    title: "Simple Living, High Thinking",
    description:
      "Embrace the timeless principle of simple living and high thinking — a life of minimalism, inner peace, and deep spiritual purpose rooted in Krishna consciousness.",
    imageUrl: "/deity-bg-lotus.png",
  },
];

export default function ActivitiesPage() {
  return (
    <section className="bg-[#191b19] z-10">
      <main className="min-[1600]:h-fit max-[1600]:min-h-screen container flex flex-col justify-center mx-auto relative overflow-hidden josefinSans-font  text-white px-4 py-20">
        <div className="absolute inset-0 w-full h-full z-0 pointer-event-none">
          <motion.img
            src="/deity-bg-lotus.png"
            alt="floral corner"
            animate={{ rotate: 360 }} // Animates the 'rotate' CSS property to 360 degrees
            transition={{
              duration: 20,
              ease: "linear",
              repeat: Infinity,
            }}
            className="absolute top-0 md:w-[400px] w-[200px] translate-[-50%] left-0"
          />
          <motion.img
            src="/deity-bg-lotus.png"
            alt="floral corner"
            animate={{ rotate: 360 }} // Animates the 'rotate' CSS property to 360 degrees
            transition={{
              duration: 20,
              ease: "linear",
              repeat: Infinity,
            }}
            className="absolute top-0 md:w-[400px] w-[200px] translate-x-[50%] -translate-y-[50%] right-0"
          />
          <motion.img
            src="/deity-bg-lotus.png"
            alt="floral corner"
            animate={{ rotate: 360 }} // Animates the 'rotate' CSS property to 360 degrees
            transition={{
              duration: 20,
              ease: "linear",
              repeat: Infinity,
            }}
            className="absolute bottom-0 md:w-[400px] w-[200px] translate-[50%] -translate-x-[50%] left-0"
          />

          <motion.img
            src="/deity-bg-lotus.png"
            alt="floral corner"
            className="absolute bottom-0 md:w-[400px] w-[200px] translate-[50%] right-0"
            animate={{ rotate: 360 }} // Animates the 'rotate' CSS property to 360 degrees
            transition={{
              duration: 20,
              ease: "linear",
              repeat: Infinity,
            }}
          />
          <Image
            src="/deity-bg-lotus.png"
            alt="floral corner"
            width={800}
            height={800}
            className="absolute top-[50%] left-[50%] translate-[-50%] opacity-10"
          />
        </div>{" "}
        <div className="text-center relative items-center mb-10 flex z-10 flex-col gap-2">
          <h3 className="text-shadow-lg text-shadow-purple-400 text-white text-3xl font-semibold">
            Our Activities
          </h3>
          <div className="flex gap-2 w-fit mx-auto items-center justify-center">
            <div className="rounded-full h-2 w-2 bg-white"></div>
            <div className="rounded-full h-2 w-2 bg-white"></div>
            <div className="rounded-full h-2 w-2 bg-white"></div>
            <div className="rounded-full h-2 w-2 bg-white"></div>
          </div>
          <h1 className="text-4xl font-bold">
            Spiritual Engagements at{" "}
            <span className="text-white">ISKCON Bhopal</span>
          </h1>
          <div className="h-1 w-[80%] md:w-[40%] bg-white/20"></div>
          <p className=" text-xl text-gray-300 max-w-xl mx-auto">
            Immerse in devotional activities that strengthen your connection
            with Lord Krishna.
          </p>
        </div>
        <div className="flex relative overflow-x-auto overflow-y-visible md:overflow-visible md:flex-wrap md:justify-center z-10 gap-6">
          {activities.map(({ id, title, description, imageUrl }) => (
            <motion.div
              key={id}
              className="rounded-4xl border-3 w-[320px] h-[250px] border-purple-400 p-4 bg-black/30 hover:bg-black/40 transition-all duration-300 cursor-pointer shadow-md"
              whileHover={{ scale: 1.03, boxShadow: "-0px 0px 40px #c27aff8f" }}
            >
              <div className="mb-3 w-[320px] flex gap-4 items-center">
                <Image
                  src={imageUrl}
                  alt="activity image"
                  // layout="fill"
                  className="rounded-2xl border-3 border-white object-contain w-20 h-20"
                  width={70}
                  height={64}
                />
                <h1 className="font-bold text-lg w-[140px] josefinSans-font text-white">
                  {title}
                </h1>{" "}
              </div>
              <p className="text-lg leading-tight josefinSans-font">
                {description}
              </p>
            </motion.div>
          ))}
        </div>
      </main>
    </section>
  );
}
