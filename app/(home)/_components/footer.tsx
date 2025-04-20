'use client'
import React from 'react';
import { motion } from 'framer-motion';

function Footer() {
  return (
    <div className="bg-[#d7d1c6] text-black py-16 px-6 border-t border-[#D4A373]/20">
      <div className="container mx-auto">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-12">
          {/* Left Section */}
          <div className="md:col-span-5 lg:col-span-6">
            <div className="flex flex-col items-center md:items-start">
              <motion.p 
                whileHover={{ scale: 1.02 }}
                className="text-2xl md:text-3xl font-medium mb-6 text-center md:text-left"
              >
                WANT A <span className="font-bold text-[#D4A373]">LAWYER?</span>
              </motion.p>
              
              <div className="flex flex-col sm:flex-row items-center gap-6 mb-6">
                <motion.button
                  whileHover={{ 
                    backgroundColor: "#D4A373",
                    borderColor: "#D4A373",
                    color: "#fff"
                  }}
                  whileTap={{ scale: 0.95 }}
                  className="border-2 border-black px-8 py-3 rounded-full font-medium text-sm flex items-center gap-2 transition-all"
                >
                  CONTACT US
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </motion.button>
                
                <div className="text-center md:text-left">
                  <p className="text-lg font-medium">LET'S TALK</p>
                  <p className="text-lg font-medium text-[#D4A373]">HELLO@OFSPACE.CO</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Section */}
          <div className="md:col-span-7 lg:col-span-6">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
              {/* Brand Column */}
              <div>
                <motion.p 
                  whileHover={{ scale: 1.05 }}
                  className="text-3xl font-bold mb-4 text-[#D4A373]"
                >
                  LAW
                </motion.p>
                <p className="text-sm text-gray-600 mb-4">
                  Connecting clients with trusted legal professionals since 2023.
                </p>
              </div>
              
              {/* Navigation Column */}
              <div>
                <h4 className="text-sm font-semibold uppercase mb-4 text-gray-800">Navigation</h4>
                <ul className="space-y-3">
                  {['Home', 'Projects', 'Blog', 'Contacts'].map((item) => (
                    <motion.li 
                      key={item}
                      whileHover={{ x: 5 }}
                    >
                      <a href="#" className="text-sm hover:text-[#D4A373] transition-colors">
                        {item}
                      </a>
                    </motion.li>
                  ))}
                </ul>
              </div>
              
              {/* Legal Column */}
              <div>
                <h4 className="text-sm font-semibold uppercase mb-4 text-gray-800">Legal</h4>
                <ul className="space-y-3">
                  {['Privacy Policy', 'Terms of Service', 'Cookies'].map((item) => (
                    <motion.li 
                      key={item}
                      whileHover={{ x: 5 }}
                    >
                      <a href="#" className="text-sm hover:text-[#D4A373] transition-colors">
                        {item}
                      </a>
                    </motion.li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-[#D4A373]/20 my-8"></div>

        {/* Bottom Footer */}
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center gap-4 mb-4 md:mb-0">
            {/* Social icons would go here */}
          </div>
          
          <div className="text-center md:text-right">
            <p className="text-xs text-gray-600">
              © {new Date().getFullYear()} LAW. All rights reserved.
            </p>
            <p className="text-xs text-gray-600 mt-1">
              Designed and Powered by <span className="text-[#D4A373]">Opaque LLC</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Footer;