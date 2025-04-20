'use client';

import React, { useState, useEffect } from 'react';
import { Toaster } from '@/components/ui/sonner';
import { getSession } from '@/lib/session';
import { ChevronLeft, ChevronRight, Clock, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { createAvailability, deleteAvailability, getAvailabilitiesByDate } from '@/lib/lawyer';

interface Availability {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
}

function AvailablePage() {
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [availabilities, setAvailabilities] = useState<Availability[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const formatDate = (date: Date) => {
    return date.toDateString();
  };

  const handleDateClick = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (date < today) {
      setError('You cannot select a past date.');
      setSelectedDate(null);
      toast.error('You cannot select a past date.');
    } else {
      setError(null);
      setSelectedDate(date);
    }
  };

  const handleTimeSlotSelect = (date: Date, timeSlot: { start: string; end: string }) => {
    handleAddAvailability(timeSlot.start, timeSlot.end);
  };

  useEffect(() => {
    const fetchSession = async () => {
      const session = await getSession();
      if (session) {
        setUserId(session.user.id);
      }
    };

    fetchSession();
  }, []);

  useEffect(() => {
    if (!selectedDate || !userId) return;

    const fetchAvailabilities = async () => {
      setLoading(true);
      try {
        const formattedDate = formatDate(selectedDate);
        const data = await getAvailabilitiesByDate(formattedDate, userId);
        setAvailabilities(data);
      } catch (error) {
        console.error('Error fetching availabilities:', error);
        setError('Failed to fetch availabilities.');
      } finally {
        setLoading(false);
      }
    };

    fetchAvailabilities();
  }, [selectedDate, userId]);

  const handleAddAvailability = async (start: string, end: string) => {
    if (!selectedDate) return toast.error('Please select a date.');
    if (start >= end) return toast.error('Start time must be before end time.');
    if (!userId) return toast.error('You must be logged in to add availability.');
    
    const isSameSlot = availabilities.some(
      availability => 
        (start >= availability.startTime && start < availability.endTime) ||
        (end > availability.startTime && end <= availability.endTime) ||
        (start <= availability.startTime && end >= availability.endTime)
    );
  
    if (isSameSlot) {
      return toast.error('This time slot overlaps with an existing availability.');
    }
  
    try {
      const newAvailability = await createAvailability(
        formatDate(selectedDate),
        start,
        end,
        userId
      );

      setAvailabilities([...availabilities, newAvailability]);
      toast.success('Availability added successfully!');
    } catch (error) {
      console.error('Error:', error);
      toast.error('Failed to add availability.');
    }
  };

  const formatTimeDisplay = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hourNum = parseInt(hours);
    const period = hourNum >= 12 ? 'PM' : 'AM';
    const displayHour = hourNum % 12 || 12;
    return `${displayHour}:${minutes} ${period}`;
  };

  const renderCalendar = () => {
    const [currentDate, setCurrentDate] = useState<Date>(new Date());

    const changeMonth = (direction: number) => {
      const newDate = new Date(currentDate);
      newDate.setMonth(currentDate.getMonth() + direction);
      setCurrentDate(newDate);
    };

    const renderDays = () => {
      const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
      const totalDays = lastDay.getDate();
      const startingDay = firstDay.getDay();

      const days = [];
      // Empty cells for days of previous month
      for (let i = 0; i < startingDay; i++) {
        days.push(<div key={`empty-${i}`} className="h-24 p-1 border border-gray-100"></div>);
      }

      // Days of current month
      for (let i = 1; i <= totalDays; i++) {
        const dayDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), i);
        const isToday = dayDate.toDateString() === new Date().toDateString();
        const isSelected = selectedDate && selectedDate.toDateString() === dayDate.toDateString();
        const dayAvailabilities = availabilities.filter(
          avail => new Date(avail.date).toDateString() === dayDate.toDateString()
        );

        const dayClass = `h-24 p-1 border border-gray-100 overflow-y-auto ${
          isSelected
            ? "bg-blue-50 border-blue-200"
            : isToday
            ? "bg-gray-50"
            : "hover:bg-gray-50"
        }`;

        days.push(
          <div
            key={i}
            className={dayClass}
            onClick={() => handleDateClick(dayDate)}
          >
            <div
              className={`flex items-center justify-center w-6 h-6 rounded-full mx-auto text-sm ${
                isSelected
                  ? "bg-blue-600 text-white"
                  : isToday
                  ? "bg-gray-200"
                  : ""
              }`}
            >
              {i}
            </div>
            {dayAvailabilities.length > 0 && (
              <div className="mt-1 space-y-1">
                {dayAvailabilities.slice(0, 2).map((slot, idx) => (
                  <div
                    key={idx}
                    className="text-xs p-1 bg-blue-100 text-blue-800 rounded truncate"
                  >
                    {formatTimeDisplay(slot.startTime)}-{formatTimeDisplay(slot.endTime)}
                  </div>
                ))}
                {dayAvailabilities.length > 2 && (
                  <div className="text-xs text-gray-500">+{dayAvailabilities.length - 2} more</div>
                )}
              </div>
            )}
          </div>
        );
      }

      return days;
    };

    return (
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b">
          <button
            className="p-2 rounded-full hover:bg-gray-100"
            onClick={() => changeMonth(-1)}
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <h2 className="text-xl font-semibold">
            {currentDate.toLocaleString("default", { month: "long" })} {currentDate.getFullYear()}
          </h2>
          <button
            className="p-2 rounded-full hover:bg-gray-100"
            onClick={() => changeMonth(1)}
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        <div className="grid grid-cols-7 bg-gray-50 border-b">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
            <div key={day} className="py-2 text-center text-sm font-medium text-gray-500">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7">{renderDays()}</div>
      </div>
    );
  };

  return (
    <div className='overflow-auto flex flex-col items-center justify-start min-h-screen p-6 gap-6'>
      <h1 className='text-2xl font-bold text-black dark:text-white mb-4 w-full max-w-6xl'>Schedule Management</h1>
      <div className='w-full max-w-6xl grid grid-cols-1 lg:grid-cols-3 gap-6'> 
        <div className='lg:col-span-2 space-y-6'>
          {renderCalendar()}

          {selectedDate && (
            <div className='bg-white p-6 rounded-lg shadow'>
              <h2 className='text-xl font-bold mb-4'>Add New Availability</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-1'>Start Time:</label>
                  <input
                    type="time"
                    className='border p-2 rounded w-full'
                    defaultValue="09:00"
                    onChange={(e) => {
                      const start = e.target.value;
                      const end = document.querySelector<HTMLInputElement>('input[type="time"]:last-of-type')?.value || "10:00";
                      if (start && end) {
                        handleAddAvailability(start, end);
                      }
                    }}
                  />
                </div>
                <div>
                  <label className='block text-sm font-medium text-gray-700 mb-1'>End Time:</label>
                  <input
                    type="time"
                    className='border p-2 rounded w-full'
                    defaultValue="10:00"
                    onChange={(e) => {
                      const start = document.querySelector<HTMLInputElement>('input[type="time"]:first-of-type')?.value || "09:00";
                      const end = e.target.value;
                      if (start && end) {
                        handleAddAvailability(start, end);
                      }
                    }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        <div className='lg:col-span-1'>
          {selectedDate && (
            <div className="w-full bg-white p-6 rounded-lg shadow h-full">
              <h2 className="text-xl font-bold mb-4">
                Availabilities for {selectedDate?.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </h2>
              
              {loading ? (
                <div className="flex justify-center items-center h-32">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                </div>
              ) : availabilities.length > 0 ? (
                <div className="space-y-3 max-h-[500px] overflow-y-auto">
                  {availabilities.map((availability) => (
                    <div key={availability.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <Clock className="h-5 w-5 text-gray-500" />
                        <span className="font-medium">
                          {formatTimeDisplay(availability.startTime)} - {formatTimeDisplay(availability.endTime)}
                        </span>
                      </div>
                      <button 
                        onClick={async () => {
                          try {
                            await deleteAvailability(availability.id);
                            setAvailabilities(availabilities.filter(a => a.id !== availability.id));
                            toast.success('Availability deleted successfully!');
                          } catch (error) {
                            toast.error('Failed to delete availability.');
                          }
                        }}
                        className="text-red-500 hover:text-red-700 p-1"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 space-y-2">
                  <Clock className="h-8 w-8 mx-auto text-gray-400" />
                  <p className="text-gray-500">No availabilities for this date</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      
      <Toaster position="top-right" richColors />
    </div>
  );
}

export default AvailablePage;