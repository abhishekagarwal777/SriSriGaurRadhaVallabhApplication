export default function FooterTop() {
  return (
    <>
      <div className=" relative container josefinSans-font text-black h-[300px] bg-[#fececf] mx-auto">
        <div className="flex h-full absolute z-20 items-center px-10 md:px-20">
          <div className="md:w-[60%] flex flex-col gap-6">
            <div className="flex items-center gap-3">

            <p className="md:text-md text-lg">Make an Impact Today!</p>
            <div className="flex gap-2">
            <div className="w-2 h-2 rounded-full bg-black/40"></div>
            <div className="w-2 h-2 rounded-full bg-black/40"></div>
            <div className="w-2 h-2 rounded-full bg-black/40"></div></div>
            </div>
            <h1 className="text-2xl md:text-4xl font-bold">
              Join our hands to support this initiative for keeping this
              distribution enduring.
            </h1>
            <div className="-skew-x-[12deg]">
              <button className=" text-lg md:text-lg text-white px-2 md:px-4 py-2 bg-[#6358c1] transform  hover:scale-105 transition-transform">
                <div className="skew-x-[12deg] font-bold flex items-center text-shadow-md gap-2 ">
              
                  Donate Now!
                </div>
              </button>
            </div>
          </div>
        </div>
        <img
          src="/wave-pattern-bg-2.svg"
          className="absolute max-md:scale-200 pointer-events-none w-full z-1 top-20 md:-top-40"
          alt="waves-bg"
          height={600}
          width={600}
        />
        <div className="absolute -bottom-20 h-[90px] w-full bg-[#fececf]"></div>
      </div>
    </>
  );
}
