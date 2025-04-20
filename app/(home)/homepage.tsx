import { TypewriterEffectSmooth } from "@/components/ui/typewriter-effect";
import { getSession } from "@/lib/session";

import Link from "next/link";
import React from "react";

export default async function HomePage() {
  const session = await getSession();

console.log(session)
  const defaultWords = [
    { text: "Help" },
    { text: "you" },
    { text: "to" },
    { text: "Reclaim" },
    { text: "your" },
    { text: "Life" },
    { text: "and" },
    { text: "Freedom" },
  ];

  const getWords = () => {
    if (!session?.user.id) return defaultWords;
    
    return [
      { text: "Welcome" },
      { text: "Back," },
      { 
        text: session.user.firstname || "", 
        
      },
      { 
        text: session.user.lastname || "", 
       
      },
    ];
  };

  const words = getWords();

  return (
    <div className="relative h-screen w-full flex items-center justify-center">

      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: "url('/h1.jpg')",
          filter: "brightness(80%) blur(3px)",
        }}
      ></div>


      <div className="relative flex flex-col items-center justify-center text-center p-6">
        <p className="text-white dark:text-neutral-200 sm:text-base">
          {session ? "The road to justice continues here" : "The road to justice starts here"}
        </p>
        
        <TypewriterEffectSmooth words={session ? words : defaultWords} />
        
        <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4 mt-4">
          {session ? (
            <button className="w-40 h-10 rounded-xl bg-white border text-black border border-black text-sm">
              <Link href="/dashboard">Go to Dashboard</Link>
            </button>
          ) : (
            <>
              <button className="w-40 h-10 rounded-xl bg-white border text-black border border-black text-sm">
                <Link href="/signin">Join now</Link>
              </button>
              <button className="w-40 h-10 rounded-xl bg-white text-black border border-black text-sm">
                <Link href="/signup/lawyer">Sign UP</Link>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}