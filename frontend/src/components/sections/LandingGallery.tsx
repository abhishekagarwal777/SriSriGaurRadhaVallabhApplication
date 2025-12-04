const activities: {
  title: string;
  image: string;
  width: string;
  height: string;
}[][] = [
  [
    {
      title: "Bhakti Kirtan",
      image: "/other/bhakti-kirtan.png",
      width: "331px",
      height: "253px",
    },
    {
      title: "Sunday Program",
      image: "/other/sunday-program.png",
      width: "331px",
      height: "320px",
    },
  ],
  [
    {
      title: "Mahaprasadam",
      image: "/other/mahaprasadam.jpg",
      width: "282px",
      height: "155px",
    },
    {
      title: "Deities",
      image: "/other/deity.jpg",
      width: "282px",
      height: "217px",
    },
    {
      title: "Temple Photos",
      image: "/other/temple-photos.png",
      width: "282px",
      height: "185px",
    },
  ],
  [
    {
      title: "Saturday Youth Program",
      image: "/other/saturday-youth-program.png",
      width: "332px",
      height: "185px",
    },
    {
      title: "ICF Summer Camp",
      image: "/other/icf-summer-camp.jpg",
      width: "332px",
      height: "177px",
    },

    // {
    //   title: "Book Distribution",
    //   image: "/other/book-distribution-3.png",
    //   width: "182px",
    //   height: "195px",
    // },
    // {
    //   title: "Festivals",
    //   image: "/other/festivals.png",
    //   width: "134px",
    //   height: "195px",
    // },
  ],
];
export default function LandingGallery() {
  return (
    <section className="bg-[#191b19] flex josefinSans-font items-center">
      <div className="bg-[radial-gradient(at_0%_0%,#191b19,#2d1d33)] relative min-[1600px]:h-fit max-[1600px]:min-h-screen py-6 pt-14 container overflow-hidden mx-auto flex flex-col items-center gap-10">
        <div className="absolute inset-0 flex items-center justify-between">
          <img src="/tringular-bg-dot.svg" alt="Left" />
          <img src="/tringular-bg-dot.svg" className="rotate-180" alt="Left" />
        </div>
        <div className="text-center relative items-center flex z-10 flex-col gap-2">
          <h3 className="text-shadow-lg text-shadow-purple-400 text-white text-3xl font-semibold">
            Explore Gallery
          </h3>
          <div className="flex gap-2 w-fit mx-auto items-center justify-center">
            <div className="rounded-full h-2 w-2 bg-white"></div>
            <div className="rounded-full h-2 w-2 bg-white"></div>
            <div className="rounded-full h-2 w-2 bg-white"></div>
            <div className="rounded-full h-2 w-2 bg-white"></div>
          </div>
          <h1 className="text-4xl font-bold">
            Moments of Devotion
          </h1>
          <div className="h-1 w-[80%] md:w-[40%] bg-white/20"></div>
          <p className=" text-xl text-gray-300 max-w-xl mx-auto">
            Finding Peace in everyday life.
          </p>
        </div>
        <div className="justify-center flex flex-wrap max-md:h-[500px] max-md:overflow-y-scroll gap-4">
          {activities.map((item, indx) => (
            <div className="flex flex-col gap-4" key={indx}>
              {item.map((item, indx) => (
                <div
                  key={indx}
                  className="relative overflow-hidden hover:scale-105 transition-all cursor-pointer rounded-xl shadow-md"
                >
                  <img
                    src={item.image}
                    height={item.height}
                    width={item.width}
                    alt={item.title}
                    style={{ height: item.height, width: item.width }}
                    className="w-full h-auto object-cover"
                  />
                  <div className="absolute bottom-0 w-full bg-gradient-to-t from-black/70 to-transparent text-white p-4 font-semibold">
                    {item.title}
                  </div>
                </div>
              ))}
              {indx == 2 && (
                <div className="flex gap-4">
                  <div className="relative overflow-hidden rounded-xl hover:scale-105 transition-all cursor-pointer shadow-md">
                    <img
                      src="/other/book-distribution-3.png"
                      height="195px"
                      width="182px"
                      alt="Book Distribution"
                      style={{ height: "195px", width: "182px" }}
                      className="w-full h-auto object-cover"
                    />
                    <div className="absolute bottom-0 w-full bg-gradient-to-t from-black/70 to-transparent text-white p-4 font-semibold">
                      Book Distribution
                    </div>
                  </div>
                  {/* {
      title: "Festivals",
      image: "/other/festivals.png",
      width: "134px",
      height: "195px",
    }, */}
                  <div className="relative overflow-hidden rounded-xl hover:scale-105 transition-all cursor-pointer shadow-md">
                    <img
                      src="/other/festivals.png"
                      height="195px"
                      width="134px"
                      alt="Festivals"
                      style={{ height: "195px", width: "134px" }}
                      className="w-full h-auto object-cover"
                    />
                    <div className="absolute bottom-0 w-full bg-gradient-to-t from-black/70 to-transparent text-white p-4 font-semibold">
                      Festivals
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
