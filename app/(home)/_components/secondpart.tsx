'use client'
import React from 'react';

import { ContactForm } from './contactform';
import HowItWorks from './howitworks';
import AboutUs from './aboutus';
import LegalInsights from './legalinsights';
import LegalServices from './legalservice';
import Footer from './footer';

function Secondparty() {
  return (
    <div className="second-party bg-custom text-black dark:bg-background dark:text-primary-foreground">
      <HowItWorks />
      <AboutUs />
      <LegalInsights />
      <LegalServices />
      <div className="mb-20"></div>
      <ContactForm />
      <div className="mb-20"></div>
      <Footer />
    </div>
  );
}

export default Secondparty;