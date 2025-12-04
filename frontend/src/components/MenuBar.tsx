import { motion } from "motion/react";
import { useState } from "react";

export default function MenuBar() {
  const [toggle, setToggle] = useState<boolean>(false);
  const handletoggleMenu = () => {
    setToggle(!toggle);
  };

//  useEffect(() => {
//  toggle && console.log("Menu Clicked");
//  }, [toggle]);

  return (
    <motion.div
      className="flex flex-col gap-1 group cursor-pointer"
      onClick={handletoggleMenu}
    >
      <div className="flex justify-between">
        <div className="h-[4px] w-[26px] group-hover:w-[4px] rounded-full bg-white transition-all duration-500"></div>
        <div className="h-[4px] w-[4px] group-hover:w-[26px] rounded-full bg-white transition-all duration-500"></div>
      </div>
      <div className="h-[4px] w-8 rounded-full bg-white"></div>
      <div className="flex justify-between">
        <div className="h-[4px] w-[4px] group-hover:w-[26px] rounded-full bg-white transition-all duration-500"></div>
        <div className="h-[4px] w-[26px] group-hover:w-[4px] rounded-full bg-white transition-all duration-500"></div>
      </div>
    </motion.div>
  );
}
