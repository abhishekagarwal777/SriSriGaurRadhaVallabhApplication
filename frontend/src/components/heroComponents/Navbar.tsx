'use client'
import Image from 'next/image'
import { IoSunny } from "react-icons/io5";
import { FaUserAlt } from "react-icons/fa";
import { useIsMobile } from './Hooks/useIsMobile';
import MenuBar from '../MenuBar';


const Navbar = () => {
  const isMobile = useIsMobile();
  return (
    <div className="flex container mx-auto justify-between items-center z-[2] px-4 md:px-[30px]">
      <div className="">
        <Image
          src="/iskcon-logo.png"
          alt="Iskcon Bhopal Logo"
          width={80}
          height={80}
        />
      </div>
     <div className={`flex gap-[10px] md:gap-[20px] justify-center text-white items-center`}>
     <div className={`rounded-[10px] h-10 md:h-auto flex items-center hover:bg-white/40 cursor-pointer p-[8px] border-2 border-white`}>
        <IoSunny className={`${isMobile?'h-[20px] w-[20px]':'h-[25px] w-[25px]'} text-white`}/>
      </div>
      <div className={`border-2 md:p-[8px] text-nowrap h-10 md:h-auto flex items-center p-[6px] text-sm text-center rounded-[10px] border-white text-white hover:bg-white/40 cursor-pointer`}>
        Prashadam Coupon
      </div>
      <div className='md:block hidden'>
      <FaUserAlt className={`${isMobile?'h-[20px] w-[20px]':'h-[25px] w-[25px]'}`}/>
      </div>
      {/* <div> */}
        {/* <TiThMenu className={`${isMobile?'h-[20px] w-[20px]':'h-[25px] w-[25px]'}`}/> */}
        <MenuBar/>
      {/* </div> */}
     </div>
    </div>
  )
}

export default Navbar