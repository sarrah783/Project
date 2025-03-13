import React from 'react';
import { FocusCards } from "@/components/ui/focus-cards";

function Secondparty() {
  const cards = [
    {
      title: "Forest Adventure",
      src: "/vint.jpg",
    },
    {
      title: "Valley of life",
      src: "/vint.jpg",
    },
    {
      title: "Sala behta hi jayega",
      src: "/vint.jpg",
    },
   
  ];

  return (
    <div className="second-party bg-custom text-black dark:bg-background dark:text-primary-foreground">
      <div className="info text-center mb-16">
        <h3 className="text-3xl font-semibold mb-6">What Benefits Will You Get From Us?</h3>
        <p className="text-lg leading-relaxed">
          We provide high-quality legal services for the best results. Get advice from our expert lawyers.
        </p>
      </div>

      {/* Content Section with Vintage Style */}
      <div className="container mx-auto px-4 flex flex-col md:flex-row items-center mb-16">
        {/* Left Side: Paragraph and Button */}
        <div className="md:w-1/2 text-left md:pr-8">
          <p className="text-lg leading-relaxed font-serif italic">
            Experience timeless legal expertise and guidance. Our attorneys are here to help you navigate complex legal matters with confidence and care. Whether you're seeking advice, representation, or support, we have you covered.
          </p>
          <button className="mt-4 border border-black px-6 py-2 text-sm rounded-full text-white bg-black hover:bg-gray-800">
            CONTACT US
          </button>
        </div>

        {/* Right Side: Image Block */}
        <div className="md:w-1/2 mt-6 md:mt-0">
          <img src="/vint.jpg" alt="Vintage Image" className="w-full h-auto rounded-lg shadow-lg" />
        </div>
      </div>
      {/* Content Section with Image on the Left and Text + Button on the Right */}
      <div className="container mx-auto px-4 flex flex-col md:flex-row-reverse items-center mb-16">
        {/* Right Side: Paragraph and Button */}
        <div className="md:w-1/2 text-left md:pl-8">
          <p className="text-lg leading-relaxed font-serif italic">
            Experience timeless legal expertise and guidance. Our attorneys are here to help you navigate complex legal matters with confidence and care. Whether you're seeking advice, representation, or support, we have you covered.
          </p>
          <button className="mt-4 border border-black px-6 py-2 text-sm rounded-full text-white bg-black hover:bg-gray-800">
            CONTACT US
          </button>
        </div>

        {/* Left Side: Image Block */}
        <div className="md:w-1/2 mt-6 md:mt-0">
          <img src="/vint.jpg" alt="Vintage Image" className="w-full h-auto rounded-lg shadow-lg" />
        </div>
      </div>

      <div className="content container mx-auto px-4">
        <h2 className="text-4xl font-bold leading-tight text-center mb-12">
          MEET OUR MOST TALENTED AND QUALIFIED ATTORNEYS
        </h2>
        <FocusCards cards={cards} />
      </div>

      {/* Footer Section */}
      <div className="bg-[#F5EEE3] text-black py-10 px-6">
        <div className="container mx-auto flex flex-col md:flex-row justify-between items-center">
          {/* Main text */}
          <div className="text-center md:text-left">
            <p className="text-lg md:text-xl font-medium">
              WANT A <span className="font-bold">LAWYER?</span>
            </p>
            <div className="flex items-center justify-center md:justify-start mt-2">
              <button className="border border-black px-4 py-1 text-sm rounded-full">
                CONTACT US
              </button>
              <span className="mx-4 text-lg">→</span>
              <p className="text-lg md:text-xl font-medium">LET’S TALK</p>
            </div>
            <p className="mt-2 text-lg md:text-xl font-medium">HELLO@OFSPACE.CO</p>
          </div>

          {/* Name and Navigation */}
          <div className="mt-6 md:mt-0 text-center md:text-right">
            <p className="text-xl font-bold">LAW</p>
            <div className="flex justify-center md:justify-end gap-6 mt-2">
              <a href="#" className="text-sm hover:underline">Home</a>
              <a href="#" className="text-sm hover:underline">Projects</a>
              <a href="#" className="text-sm hover:underline">Blog</a>
              <a href="#" className="text-sm hover:underline">Contacts</a>
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="text-center text-xs mt-6 text-gray-600">
          <p>© 2023 Designed by Opaque LLC</p>
          <p>Powered by Opaque LLC</p>
        </div>
      </div>
    </div>
  );
}

export default Secondparty;
