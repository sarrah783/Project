'use client'
import React from 'react';
import { motion } from 'framer-motion';
import { CalendarDays } from "lucide-react";

function LegalInsights() {
  return (
    <div className="py-20 px-4 bg-gradient-to-b">
      <div className="container mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-4 text-gray-800">Legal Insights & News</h2>
          <div className="w-20 h-1 bg-[#D4A373] mx-auto mb-6"></div>
          <p className="text-gray-600 max-w-2xl mx-auto text-lg">
            Discover our latest articles and join our network of legal professionals
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 mb-16">
          {/* First Card */}
          <motion.div 
            whileHover="hover"
            className="h-[400px] perspective-1000"
          >
            <motion.div
              variants={{
                hover: { rotateY: 180 }
              }}
              transition={{ duration: 0.7 }}
              className="relative w-full h-full preserve-3d"
            >
              <div className="absolute w-full h-full backface-hidden bg-white rounded-xl shadow-lg overflow-hidden">
                <img src="/vint.jpg" alt="Legal Article" className="w-full h-48 object-cover"/>
                <div className="p-6">
                  <span className="text-xs font-semibold text-[#D4A373] tracking-wider">CIVIL LAW</span>
                  <h3 className="text-xl font-bold my-3">Navigating Contract Disputes</h3>
                  <p className="text-gray-600 text-sm">Essential strategies for resolving common contract conflicts.</p>
                  <div className="mt-4 flex items-center text-sm text-gray-500">
                    <CalendarDays size={14} className="mr-1"/> May 15, 2023
                  </div>
                </div>
              </div>
              
              <div className="absolute w-full h-full backface-hidden rounded-xl p-6 rotate-y-180 flex flex-col justify-between">
                <div>
                  <h3 className="text-white font-bold text-xl mb-3">Key Takeaways</h3>
                  <ul className="text-white text-sm space-y-2">
                    <li>• Document all communications</li>
                    <li>• Understand termination clauses</li>
                    <li>• Seek mediation before litigation</li>
                  </ul>
                </div>
                <button className="bg-white text-[#D4A373] py-2 px-4 rounded-lg text-sm font-semibold self-start">
                  Read Full Article
                </button>
              </div>
            </motion.div>
          </motion.div>

          {/* Second Card */}
          <div className="h-[400px] relative overflow-hidden rounded-xl shadow-lg">
            <motion.div 
              whileHover={{ scale: 1.1 }}
              className="absolute inset-0 bg-gray-800"
            >
              <img 
                src="/vint.jpg" 
                alt="Law Library" 
                className="w-full h-full object-cover opacity-70"
              />
            </motion.div>
            <div className="relative h-full flex flex-col justify-end p-6 bg-gradient-to-t from-black/80 to-transparent">
              <span className="text-xs font-semibold text-[#FEECE2] tracking-wider">LEGAL RESEARCH</span>
              <h3 className="text-white text-xl font-bold my-2">Modern Legal Research Techniques</h3>
              <p className="text-gray-300 text-sm mb-4">How technology is transforming case law analysis.</p>
              <button className="border border-white text-white py-2 px-4 rounded-lg text-sm font-medium self-start hover:bg-white hover:text-black transition-colors">
                Explore Methods
              </button>
            </div>
          </div>

          {/* Third Card */}
          <motion.div 
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            transition={{ 
              repeat: Infinity,
              repeatType: "reverse",
              duration: 2
            }}
            className="bg-white rounded-xl shadow-xl overflow-hidden border-2 border-[#D4A373] relative"
          >
            <div className="absolute -top-3 -right-3 bg-[#D4A373] text-white text-xs font-bold px-3 py-1 rounded-full shadow">
              NEW
            </div>
            <div className="p-6 h-full flex flex-col">
              <div className="flex-1">
                <h3 className="text-2xl font-bold text-gray-800 mb-3">Join Our Legal Network</h3>
                <p className="text-gray-600 mb-6">
                  Expand your practice with our platform connecting you to clients needing your expertise.
                </p>
                <ul className="space-y-2 mb-6">
                  <li className="flex items-center">
                    <svg className="w-5 h-5 text-[#D4A373] mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                    <span className="text-gray-700">Grow your client base</span>
                  </li>
                  <li className="flex items-center">
                    <svg className="w-5 h-5 text-[#D4A373] mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                    <span className="text-gray-700">Flexible scheduling</span>
                  </li>
                  <li className="flex items-center">
                    <svg className="w-5 h-5 text-[#D4A373] mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                    <span className="text-gray-700">Competitive compensation</span>
                  </li>
                </ul>
              </div>
              <motion.button
                whileHover={{ 
                  scale: 1.05,
                  boxShadow: "0 5px 15px rgba(212, 163, 115, 0.4)"
                }}
                whileTap={{ scale: 0.95 }}
                className="w-full bg-[#D4A373] text-white py-3 rounded-lg font-bold hover:bg-[#c1915a] transition-colors"
              >
                Join as Lawyer
              </motion.button>
            </div>
          </motion.div>
        </div>

        {/* View All Articles Button */}
        <div className="text-center">
          <motion.button
            whileHover={{ 
              backgroundColor: "#D4A373",
              color: "#fff"
            }}
            className="border-2 border-[#D4A373] text-[#D4A373] font-semibold px-8 py-3 rounded-full"
          >
            View All Articles
          </motion.button>
        </div>
      </div>
    </div>
  );
}

export default LegalInsights;