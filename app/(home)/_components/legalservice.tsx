'use client'
import React from 'react';
import { FocusCards } from "@/components/ui/focus-cards";

function LegalServices() {
  const cards = [
    {
      title: "Case Study",
      src: "/home1-image.jpg",
      description: "If your case involves many details, contracts, attachments, and legal rulings that need to be studied in order to reach the answers you need."
    },
    {
      title: "Attending Sessions",
      src: "/session.jpg",
      description: "If you are busy, have a personal issue, or don't wish to attend the session for any reason. A lawyer will attend the session and represent you in court."
    },
    {
      title: "Representation and Authorization",
      src: "/home2-image.jpg",
      description: "Authorizing a lawyer to fully represent you in the case until the initial or final judgment is issued and submitting an execution request if necessary."
    },
    {
      title: "Legal Writings",
      src: "/home3-image.jpg",
      description: "Drafting legal memorandums, objections, responses, lawsuits, appeals, petitions, and other legal documents in a proper legal format."
    },
    {
      title: "Contracts and Agreements",
      src: "/home4-image.jpg",
      description: "Contracts are the law of the contracting parties. Drafting and reviewing contracts and agreements, studying contracts, and examining the possibility of their cancellation."
    },
    {
      title: "Execution Requests",
      src: "/home5-image.jpg",
      description: "Filing an execution request and/or following up on the procedures until the final action is taken against the defendant in the execution court."
    }
  ];

  return (
    <div className="content container mx-auto px-4">
      <div className="text-center mb-16">
        <h2 className="text-4xl font-bold mb-4 text-gray-800">Procedures and Legal Services</h2>
        <div className="w-20 h-1 bg-[#D4A373] mx-auto mb-6"></div>
        <p className="text-gray-600 max-w-2xl mx-auto text-lg">
          Cover all legal aspects, helping you protect your rights and achieve your goals with confidence and peace of mind.
        </p>
      </div>
      <FocusCards cards={cards} />
    </div>
  );
}

export default LegalServices;