'use client'
import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

function AboutUs() {
  const [isInView, setIsInView] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.5 }
    );
    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }
    return () => {
      if (sectionRef.current) {
        observer.unobserve(sectionRef.current);
      }
    };
  }, []);

  return (
    <motion.div
      ref={sectionRef}
      className="container w-full mx-auto px-4 flex flex-col lg:flex-row items-center mb-8 lg:mb-16"
      initial={{ opacity: 0, x: -100 }}
      animate={{ opacity: isInView ? 1 : 0, x: isInView ? 0 : -100 }}
      transition={{ duration: 1 }}
    >
      <div className="w-70 lg:w-150 mb-8 overflow-hidden rounded-lg">
        <img
          src="/blog.jpg"
          alt="Justice Statue"
          className="w-full h-auto max-h-[700px] lg:h-[700px] object-cover lg:translate-x-40 shadow-lg"
        />
      </div>

      <div className="w-full lg:w-1/2 lg:pl-8">
        <div className="lg:border-l-2 lg:border-gray-400 lg:pl-6">
          <h4 className="text-sm font-semibold uppercase text-gray-600 mb-2">About Us</h4>
          <h2 className="text-3xl lg:text-4xl font-bold leading-tight mb-4 text-gray-900">
            <span className="lg:block">Helping To</span>
            <span className="lg:block">Overcome And</span>
            <span className="lg:block">Ease The Legal</span>
            <span className="lg:block">Burden</span>
          </h2>
          <p className="text-gray-700 mb-6 text-base lg:text-inherit">
            Lorem ipsum dolor sit amet consectetur. Commodo pulvinar molestie pellentesque urna libero velit porta.
          </p>
          <a className="px-6 py-2 text-white bg-black rounded-lg hover:bg-gray-800">
            See detail
          </a>
        </div>
      </div>
    </motion.div>
  );
}

export default AboutUs;