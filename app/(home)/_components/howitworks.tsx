'use client'
import React from 'react';
import { CalendarDays, MessagesSquare, Search } from "lucide-react";

function HowItWorks() {
  return (
    <div className="p-44 container mx-auto px-4 text-center mb-16">
      <h2 className="text-4xl font-bold mb-4 text-gray-800">How it works</h2>
      <p className="text-gray-600 max-w-2xl mx-auto text-lg">
        Everything you need to know when you're looking to get Legal Advice, Book Lawyer, or Meet — all in one place.
      </p>
      
      <div className="flex flex-col md:flex-row justify-center items-start gap-8">
        {/* Step 1 */}
        <div className="flex flex-col items-center w-64">
          <div className="w-24 h-24 flex items-center justify-center bg-[#FEECE2] rounded-full mb-4 shadow-md">
            <Search size={48} className="text-[#D4A373]" />
          </div>
          <h3 className="text-xl font-semibold mb-2 text-gray-800">Search Lawyer</h3>
          <p className="text-gray-600 text-sm">
            Search Lawyer by putting your location and Legal Topic.
          </p>
        </div>

        {/* Step 2 */}
        <div className="flex flex-col items-center w-64">
          <div className="w-24 h-24 flex items-center justify-center bg-[#FEECE2] rounded-full mb-4 shadow-md">
            <CalendarDays size={48} className="text-[#D4A373]" />
          </div>
          <h3 className="text-xl font-semibold mb-2 text-gray-800">Book Lawyer</h3>
          <p className="text-gray-600 text-sm">
            Check the lawyer's availability and book an appointment from the calendar.
          </p>
        </div>

        {/* Step 3 */}
        <div className="flex flex-col items-center w-64">
          <div className="w-24 h-24 flex items-center justify-center bg-[#FEECE2] rounded-full mb-4 shadow-md">
            <MessagesSquare size={48} className="text-[#D4A373]" />
          </div>
          <h3 className="text-xl font-semibold mb-2 text-gray-800">Meet Lawyer</h3>
          <p className="text-gray-600 text-sm">
            Discuss your issue with the lawyer by meeting online or via chat.
          </p>
        </div>
      </div>
    </div>
  );
}

export default HowItWorks;