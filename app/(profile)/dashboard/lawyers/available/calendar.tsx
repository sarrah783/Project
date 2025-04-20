'use client';
import React, { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Clock, Plus } from "lucide-react";

interface TimeSlot {
  start: string;
  end: string;
}

interface CustomCalendarProps {
  onTimeSlotSelect: (date: Date, timeSlot: TimeSlot) => void;
}

const CustomCalendar: React.FC<CustomCalendarProps> = ({ onTimeSlotSelect }) => {
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [timeSlots, setTimeSlots] = useState<TimeSlot[]>([]);
  const [newTimeSlot, setNewTimeSlot] = useState<TimeSlot>({ start: "09:00", end: "10:00" });

  const changeMonth = (direction: number) => {
    const newDate = new Date(currentDate);
    newDate.setMonth(currentDate.getMonth() + direction);
    setCurrentDate(newDate);
    setSelectedDate(null);
    setShowTimePicker(false);
  };

  const selectDay = (day: number) => {
    const selected = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      day
    );
    setSelectedDate(selected);
    setShowTimePicker(true);
    // Load saved time slots for this date (you would fetch from your API)
    setTimeSlots([
      { start: "09:00", end: "10:00" },
      { start: "11:00", end: "12:00" },
    ]);
  };

  const handleTimeSlotSelect = (slot: TimeSlot) => {
    if (selectedDate) {
      onTimeSlotSelect(selectedDate, slot);
    }
  };

  const addNewTimeSlot = () => {
    setTimeSlots([...timeSlots, newTimeSlot]);
    setNewTimeSlot({ start: "09:00", end: "10:00" });
  };

  const renderDays = () => {
    const firstDay = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth(),
      1
    );
    const lastDay = new Date(
      currentDate.getFullYear(),
      currentDate.getMonth() + 1,
      0
    );
    const totalDays = lastDay.getDate();
    const startingDay = firstDay.getDay();

    const days = [];
    // Empty cells for days of previous month
    for (let i = 0; i < startingDay; i++) {
      days.push(
        <div key={`empty-${i}`} className="h-24 p-1 border border-gray-100"></div>
      );
    }

    // Days of current month
    for (let i = 1; i <= totalDays; i++) {
      const dayDate = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        i
      );
      const isToday =
        dayDate.toDateString() === new Date().toDateString();
      const isSelected =
        selectedDate &&
        selectedDate.toDateString() === dayDate.toDateString();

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
          onClick={() => selectDay(i)}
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
          {isSelected && showTimePicker && (
            <div className="mt-1 space-y-1">
              {timeSlots.map((slot, idx) => (
                <div
                  key={idx}
                  className="text-xs p-1 bg-blue-100 text-blue-800 rounded cursor-pointer hover:bg-blue-200"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleTimeSlotSelect(slot);
                  }}
                >
                  {slot.start} - {slot.end}
                </div>
              ))}
              <div className="flex items-center gap-1 text-xs text-gray-500 cursor-pointer hover:text-blue-600">
                <Plus size={12} />
                <span>Add slot</span>
              </div>
            </div>
          )}
        </div>
      );
    }

    return days;
  };

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      {/* Calendar Header */}
      <div className="flex justify-between items-center p-4 border-b">
        <button
          className="p-2 rounded-full hover:bg-gray-100"
          onClick={() => changeMonth(-1)}
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h2 className="text-xl font-semibold">
          {currentDate.toLocaleString("default", { month: "long" })}{" "}
          {currentDate.getFullYear()}
        </h2>
        <button
          className="p-2 rounded-full hover:bg-gray-100"
          onClick={() => changeMonth(1)}
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Day Names */}
      <div className="grid grid-cols-7 bg-gray-50 border-b">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
          (day) => (
            <div
              key={day}
              className="py-2 text-center text-sm font-medium text-gray-500"
            >
              {day}
            </div>
          )
        )}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7">{renderDays()}</div>

      {/* Time Slot Editor */}
      {selectedDate && showTimePicker && (
        <div className="p-4 border-t">
          <h3 className="font-medium mb-2">
            Time slots for{" "}
            {selectedDate.toLocaleDateString("en-US", {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </h3>
          <div className="space-y-3">
            {timeSlots.map((slot, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 p-2 bg-gray-50 rounded"
              >
                <Clock className="h-4 w-4 text-gray-500" />
                <span className="text-sm">
                  {slot.start} - {slot.end}
                </span>
                <button
                  className="ml-auto text-xs text-blue-600 hover:text-blue-800"
                  onClick={() => handleTimeSlotSelect(slot)}
                >
                  Select
                </button>
              </div>
            ))}
            <div className="flex items-center gap-2">
              <input
                type="time"
                value={newTimeSlot.start}
                onChange={(e) =>
                  setNewTimeSlot({
                    ...newTimeSlot,
                    start: e.target.value,
                  })
                }
                className="text-sm border rounded p-1"
              />
              <span>-</span>
              <input
                type="time"
                value={newTimeSlot.end}
                onChange={(e) =>
                  setNewTimeSlot({
                    ...newTimeSlot,
                    end: e.target.value,
                  })
                }
                className="text-sm border rounded p-1"
              />
              <button
                onClick={addNewTimeSlot}
                className="ml-2 p-1 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomCalendar;