"use client";

import React, { useEffect, useState } from "react";
import { motion } from "motion/react";
import { Heart } from "lucide-react";
import Image from "next/image";

interface Card {
  title: string;
  image: string;
  content: string;
}

interface CardCarouselProps {
  cards: Card[];
  onCurrentChange: (val: number) => void;
}

const CardCarousel: React.FC<CardCarouselProps> = ({
  cards,
  onCurrentChange,
}) => {
  const [current, setCurrent] = useState<number>(0);

  useEffect(() => {
    onCurrentChange(current);
  }, [current, onCurrentChange]);

  useEffect(() => {
    const interval = setInterval(() => {
      nextCard();
    }, 5000);
    return () => clearInterval(interval);
  });

  if (!Array.isArray(cards) || cards.length === 0) {
    return (
      <div className="text-center py-10 text-white">
        <p>No cards available to display.</p>
      </div>
    );
  }

  const prevCard = () => {
    setCurrent((prev) => (prev - 1 + cards.length) % cards.length);
  };

  const nextCard = () => {
    setCurrent((prev) => (prev + 1) % cards.length);
  };

  const handleCardClick = (index: number) => {
    setCurrent(index);
  };

  const getCardStyles = (index: number) => {
    let offset = index - current;

    if (offset > cards.length / 2) {
      offset -= cards.length;
    } else if (offset < -cards.length / 2) {
      offset += cards.length;
    }
    const x = offset * 200;
    const scale = 1 - Math.abs(offset) * 0.15;
    const zIndex = cards.length - Math.abs(offset);

    return { x, scale, zIndex };
  };

  return (
    <div className="relative flex items-center justify-center overflow-hidden w-full">
      {/* <button onClick={prevCard} className="md:block hidden text-3xl px-4 z-50">
        <ArrowLeft size={35} />
      </button> */}
      <div className="relative flex items-center justify-center h-[410px] md:h-[500px] w-4/5">
        {/* <AnimatePresence initial={false}> */}
        {cards.map((card, index) => {
          const { x, scale, zIndex } = getCardStyles(index);
          return (
            <motion.div
              key={index}
              onClick={() => handleCardClick(index)}
              className="absolute bg-slate-200 md:w-[350px] w-[300px] h-[350px] md:h-[400px] rounded-4xl bg-cover bg-center shadow-lg cursor-pointer"
              style={{ backgroundImage: `url(${card.image})`, zIndex }}
              animate={{
                x,
                scale,
                // index === current ? "brightness(1.1)" : "brightness(0.7)",
              }}
              drag={index === current ? "x" : false} // Only allow front card to be draggable
              dragConstraints={{ left: 0, right: 0 }} // No need to keep it dragged
              onDragEnd={(event, info) => {
                if (index !== current) return;

                if (info.offset.x < -100) {
                  nextCard(); // Swipe Left
                } else if (info.offset.x > 100) {
                  prevCard(); // Swipe Right
                }
              }}
              transition={{ duration: 0.7 }}
            >
              <div className="text-white p-5 text-shadow-slate-900/80 text-shadow-sm h-full gap-1 flex flex-col justify-end">
                <h3 className="text-3xl text-center  berkshire-font">
                  {card.title}
                </h3>
                <div className="h-px w-[70%] mx-auto bg-white" />
                <p className="text-md text-center font-black text-md mt-1">
                  {card.content}
                </p>
                <div className="flex justify-between">
                  {/* <button className="bg-purple-800 text-white px-4 py-1 rounded">
                    Read More
                  </button> */}
                  {/* <button className="bg-pink-500 text-white px-4 py-1 rounded">
                    Donate Now
                  </button> */}

                  <div className="flex gap-5 justify-center w-full items-center mt-4">
                    <div className="-skew-x-[12deg]">
                      <button className=" bg-gradient-to-br text-xs md:text-sm from-[#605fa7] to-[#ffb1f2] text-white px-2 md:px-4 py-2  shadow-md transform  hover:scale-105 transition-transform">
                        <div className="skew-x-[12deg] font-bold flex items-center gap-2 ">
                          {/* <ArrowRight size={16} /> */}
                          <Image alt="left" src="/left.svg" width={16} height={16} />
                          Read More
                        </div>
                      </button>
                    </div>
                    <div className="-skew-x-[12deg]">
                      <button className="bg-gradient-to-br text-xs md:text-sm from-[#605fa7] to-[#ffb1f2] text-white px-2 md:px-4 py-2  shadow-md transform hover:scale-105 transition-transform">
                        <div className="skew-x-[12deg] font-bold flex items-center gap-2 ">
                          <Heart size={16} />
                          Donate Now
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
        {/* </AnimatePresence> */}
      </div>

      {/* <div> */}

      {/* <button onClick={nextCard} className="md:block hidden text-3xl px-4 z-50">
        <ArrowRight size={35} />
      </button> */}
    </div>
  );
};

export default CardCarousel;
