import {
  Mail,
  MapPin,
  PhoneCall,
} from "lucide-react";
import Image from "next/image";
import FooterTop from "./FooterTop";

export default function Footer() {
  return (
    <footer className="bg-[#191b19] josefinSans-font">
      <FooterTop />
      <div className="relative z-20 container overflow-hidden mx-auto bg-transparent text-white h-[800px] md:h-[500px]">
        {/* Curve */}
        <div className="absolute rounded-t-[50%] z-[1] top-0 left-1/2 -translate-x-1/2 w-[200%] md:w-[140%] h-[800px] md:h-[500px] bg-gradient-to-tl to-[#6358c1] from-[#9182e1]"></div>
        {/* Background */}
        <div className="relative z-10 h-full w-full inset-0">
          <Image
            alt="linear-dots"
            src="rectangular-bg-dot.svg"
            className="absolute  top-10 right-10 md:top-0 md:right-40 w-[300px] md:w-[700px] brightness-[1000%]"
            width={600}
            height={600}
          />
          <Image
            alt="Lotus"
            className="absolute -right-10 -bottom-28 w-100 opacity-80"
            src="/deity-bg-lotus.png"
            width={1277}
            height={1330}
          />
        </div>

        {/* Content */}
        <div className="absolute pt-15 px-10 z-20 top-0 flex gap-4 flex-col items-center justify-center container">
          <div className="flex md:flex-row flex-col w-full items-center justify-around">
            <div className="map hidden md:block rounded-xl bg-white/60 h-30 w-100 shadow-xl"></div>
            <div className="bg-white/60 h-40 md:block hidden w-1"></div>
            <div className="logos w-50 ">
              <Image
                alt="Iskcon-Bhopal-Logo"
                src="/iskcon-logo.png"
                width={561}
                height={608}
              />
            </div>
            <div className="bg-white/60 h-40 md:block hidden w-1"></div>
            <div className="md:w-100  text-xl">
              Sri Gaura Radha Vallabha Temple is a ISKCON Temple situated in
              Patel Nagar, Raisen Road, Bhopal, M.P.
              <div className="flex gap-2 mt-2">
                Created with ❤️ by{" "}
                <a
                  className="underline hover:no-underline"
                  href="https://github.com/abhishekagarwal777"
                >
                  Abhishek
                </a>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-between md:justify-around container">
            {/* Explore */}
            <div>
              <h3 className="text-xl font-bold mb-2">Explore</h3>
              <ul className="space-y-1 text-sm">
                <li>
                  <a>• Home</a>
                </li>
                <li>
                  <a>• About</a>
                </li>
                <li>
                  <a>• Gallery</a>
                </li>
                <li>
                  <a>• Media</a>
                </li>
                <li>
                  <a>• Contact</a>
                </li>
              </ul>
            </div>
            {/* Support */}
            <div>
              <h3 className="text-xl font-bold mb-2">Support</h3>
              <ul className="space-y-1 text-sm">
                <li>
                  <a>• Donate</a>
                </li>
                <li>
                  <a>• Volunteer</a>
                </li>
                <li>
                  <a>• Seva</a>
                </li>
                <li>
                  <a>• Privacy Policy</a>
                </li>
                <li>
                  <a>• Terms & Conditions</a>
                </li>
              </ul>
            </div>

            {/* Contact */}
            <div className="max-md:mt-4">
              <h3 className="text-xl font-bold mb-2">Contact</h3>
              <ul className="space-y-2 text-sm">
                <li className="flex items-start gap-2">
                  <PhoneCall size={16} />
                  <span>+91-88155-63358</span>
                </li>
                <li className="flex items-start gap-2">
                  <Mail size={16} />
                  <span>iskconbhopal@gmail.com</span>
                </li>
                <li className="flex items-start text-wrap gap-2">
                  <MapPin size={16} />
                  <span>
                    Hare Krishna Land, ISKCON Bhopal, Raisen Road,
                    <br />
                    Patel Nagar, Bhopal, Madhya Pradesh - 462022
                  </span>
                </li>
              </ul>
            </div>

            <div className="w-40 md:block hidden"></div>
          </div>
        </div>
      </div>
    </footer>
  );
}
