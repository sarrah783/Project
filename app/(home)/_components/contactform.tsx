'use client';
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Clock, User, Calendar, MessageSquare } from 'lucide-react';

export function ContactForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    service: '',
    time: '',
    message: ''
  });

  const services = [
    "Legal Consultation",
    "Contract Review",
    "Court Representation",
    "Document Drafting",
    "Other Legal Service"
  ];

  const availableTimes = [
    "9:00 AM - 10:00 AM",
    "11:00 AM - 12:00 PM",
    "2:00 PM - 3:00 PM",
    "4:00 PM - 5:00 PM"
  ];


  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Handle form submission
    console.log(formData);
  };

  return (
    <div className="relative overflow-hidden  py-16 px-4 sm:px-6 lg:px-8 rounded-2xl ">
      {/* Animated floating icons in background */}
      <motion.div 
        animate={{
          y: [0, -15, 0],
          rotate: [0, 5, 0]
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="absolute top-20 left-20 text-[#D4A373]/20"
      >
        <Mail size={60} />
      </motion.div>
      <motion.div 
        animate={{
          y: [0, 15, 0],
          rotate: [0, -5, 0]
        }}
        transition={{
          duration: 7,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 0.5
        }}
        className="absolute bottom-20 right-20 text-[#D4A373]/20"
      >
        <Phone size={60} />
      </motion.div>
      <motion.div 
        animate={{
          x: [0, 10, 0],
          rotate: [0, 10, 0]
        }}
        transition={{
          duration: 9,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 1
        }}
        className="absolute top-1/3 right-1/4 text-[#D4A373]/20"
      >
        <MapPin size={60} />
      </motion.div>

      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-2xl font-semibold text-[#D4A373] uppercase tracking-widest mb-2"
          >
            Get in Touch
          </motion.h2>
          <motion.h3 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-4xl md:text-5xl font-bold text-gray-800"
          >
            Request A Free Consultation
          </motion.h3>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto"
          >
            Fill out the form below and our legal team will get back to you within 24 hours.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="flex items-start">
              <motion.div 
                whileHover={{ scale: 1.1 }}
                className="flex-shrink-0 bg-[#D4A373] p-3 rounded-full text-white mr-4"
              >
                <Mail className="h-6 w-6" />
              </motion.div>
              <div>
                <h4 className="text-lg font-semibold text-gray-800">Email Us</h4>
                <p className="text-gray-600">contact@legalservice.com</p>
              </div>
            </div>

            <div className="flex items-start">
              <motion.div 
                whileHover={{ scale: 1.1 }}
                className="flex-shrink-0 bg-[#D4A373] p-3 rounded-full text-white mr-4"
              >
                <Phone className="h-6 w-6" />
              </motion.div>
              <div>
                <h4 className="text-lg font-semibold text-gray-800">Call Us</h4>
                <p className="text-gray-600">+1 (555) 123-4567</p>
              </div>
            </div>

            <div className="flex items-start">
              <motion.div 
                whileHover={{ scale: 1.1 }}
                className="flex-shrink-0 bg-[#D4A373] p-3 rounded-full text-white mr-4"
              >
                <MapPin className="h-6 w-6" />
              </motion.div>
              <div>
                <h4 className="text-lg font-semibold text-gray-800">Visit Us</h4>
                <p className="text-gray-600">123 Legal Street, Suite 100<br />Lawville, LV 12345</p>
              </div>
            </div>

            <div className="flex items-start">
              <motion.div 
                whileHover={{ scale: 1.1 }}
                className="flex-shrink-0 bg-[#D4A373] p-3 rounded-full text-white mr-4"
              >
                <Clock className="h-6 w-6" />
              </motion.div>
              <div>
                <h4 className="text-lg font-semibold text-gray-800">Working Hours</h4>
                <p className="text-gray-600">Mon-Fri: 9AM - 6PM<br />Sat: 10AM - 2PM</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="relative"
            >
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#D4A373]">
                <User className="h-5 w-5" />
              </div>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Full Name"
                className="pl-10 w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#D4A373] focus:border-[#D4A373] outline-none transition duration-200"
                required
              />
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.7 }}
              className="relative"
            >
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#D4A373]">
                <Mail className="h-5 w-5" />
              </div>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Email Address"
                className="pl-10 w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#D4A373] focus:border-[#D4A373] outline-none transition duration-200"
                required
              />
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.8 }}
              className="relative"
            >
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#D4A373]">
                <Calendar className="h-5 w-5" />
              </div>
              <select
                name="service"
                value={formData.service}
                onChange={handleChange}
                className="pl-10 w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#D4A373] focus:border-[#D4A373] outline-none appearance-none bg-white transition duration-200"
                required
              >
                <option value="">Select a Service</option>
                {services.map((service, index) => (
                  <option key={index} value={service}>{service}</option>
                ))}
              </select>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.9 }}
              className="relative"
            >
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#D4A373]">
                <Clock className="h-5 w-5" />
              </div>
              <select
                name="time"
                value={formData.time}
                onChange={handleChange}
                className="pl-10 w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#D4A373] focus:border-[#D4A373] outline-none appearance-none bg-white transition duration-200"
                required
              >
                <option value="">Select Available Time</option>
                {availableTimes.map((time, index) => (
                  <option key={index} value={time}>{time}</option>
                ))}
              </select>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 1.0 }}
              className="relative"
            >
              <div className="absolute top-3 left-3 text-[#D4A373]">
                <MessageSquare className="h-5 w-5" />
              </div>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Your Message"
            
                className="pl-10 w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#D4A373] focus:border-[#D4A373] outline-none transition duration-200"
                required
              />
            </motion.div>

            <motion.button
              whileHover={{ 
                scale: 1.02,
                boxShadow: "0 5px 15px rgba(212, 163, 115, 0.4)"
              }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              className="w-full bg-[#D4A373] hover:bg-[#C1915A] text-white font-semibold py-3 px-6 rounded-lg transition duration-200 flex items-center justify-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 1.1 }}
            >
              <Mail className="mr-2 h-5 w-5" />
              Book Appointment
            </motion.button>
          </form>
        </div>
      </div>
    </div>
  );
}