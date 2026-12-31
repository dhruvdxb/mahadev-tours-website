"use client";

import { googleMapsProfile, officeAddress, primary, secondary, whatsapp } from "@/lib/contact";
import ContactForm from "./ContactForm";
import { motion } from "framer-motion";
import { MapPin, Phone, Mail, Clock } from "lucide-react";

export default function Contact() {
  return (
    <div className="min-h-screen bg-background pt-36 pb-16">
      <div className="page-wrap">
        
        {/* Page Header */}
        <div className="page-intro"><p className="page-kicker">Plan your journey</p>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-extrabold tracking-tight text-gray-900 mb-4"
          >
            Get in Touch
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-muted-foreground"
          >
            Have a question about our packages or need to plan a custom trip? We are here to help you every step of the way.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          
          {/* Contact Information Cards */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-1 space-y-6"
          >
            {/* Address Card */}
            <div className="editorial-card bg-card border border-border p-6 rounded-2xl shadow-sm flex items-start gap-4 hover:shadow-md transition-shadow group">
              <div className="bg-muted p-3 rounded-xl text-primary shrink-0 group-hover:bg-primary group-hover:text-white transition-colors">
                <MapPin className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-gray-900 text-lg mb-1">Office Address</h3>
                <address className="not-italic text-pretty text-muted-foreground leading-relaxed text-sm">
                  {officeAddress}
                </address>
                <a className="mt-2 inline-block text-sm font-semibold text-primary-dark hover:underline"
                  href={googleMapsProfile} target="_blank" rel="noopener noreferrer">
                  Open our Surat office in Google Maps
                </a>
              </div>
            </div>

            {/* Phone Card */}
            <div className="editorial-card bg-card border border-border p-6 rounded-2xl shadow-sm flex items-start gap-4 hover:shadow-md transition-shadow group">
              <div className="bg-muted p-3 rounded-xl text-primary shrink-0 group-hover:bg-primary group-hover:text-white transition-colors">
                <Phone className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-gray-900 text-lg mb-1">Call or WhatsApp</h3>
                <p className="text-muted-foreground text-sm mb-3">We are available 24/7 for support.</p>
                <div className="flex flex-col space-y-1.5">
                  <a href={primary.href} className="text-primary text-sm sm:text-base font-bold hover:underline">
                    {primary.label}
                  </a>
                  <a href={secondary.href} className="text-primary text-sm sm:text-base font-bold hover:underline">
                    {secondary.label}
                  </a>
                  <a href={whatsapp} target="_blank" rel="noreferrer" className="text-primary font-semibold text-sm hover:underline">
                    Chat on WhatsApp
                  </a>
                </div>
              </div>
            </div>

            {/* Email Card (FIXED: Reduced font size so whole email fits on one line without truncation) */}
            <div className="editorial-card bg-card border border-border p-6 rounded-2xl shadow-sm flex items-start gap-4 hover:shadow-md transition-shadow group">
              <div className="bg-muted p-3 rounded-xl text-primary shrink-0 group-hover:bg-primary group-hover:text-white transition-colors">
                <Mail className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-gray-900 text-lg mb-1">Email Us</h3>
                <p className="text-muted-foreground text-sm mb-2">Drop us a line anytime.</p>
                <a 
                  href="mailto:mahadevtourandtravels.surat@gmail.com" 
                  className="text-primary font-bold hover:underline text-xs sm:text-[13px] block wrap-anywhere"
                >
                  mahadevtourandtravels.surat@gmail.com
                </a>
              </div>
            </div>

            {/* Business Hours Card */}
            <div className="editorial-card bg-card border border-border p-6 rounded-2xl shadow-sm flex items-start gap-4 hover:shadow-md transition-shadow group">
              <div className="bg-muted p-3 rounded-xl text-primary shrink-0 group-hover:bg-primary group-hover:text-white transition-colors">
                <Clock className="w-6 h-6" />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-bold text-gray-900 text-lg mb-1">Business Hours</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Monday - Saturday<br />
                  10:00 AM - 8:00 PM<br />
                  <span className="text-xs font-semibold text-primary mt-1.5 inline-block bg-muted px-2 py-1 rounded">Sunday: Available on WhatsApp</span>
                </p>
              </div>
            </div>
          </motion.div>

          {/* Map and Form Section */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-2 space-y-8"
          >
            {/* Google Maps Embed */}
            <div className="w-full h-[350px] bg-muted rounded-2xl overflow-hidden border border-border shadow-sm relative group">
              <iframe 
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1461.9664062922468!2d72.77813978638339!3d21.20966645249794!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be04d70f233be9f%3A0x9c6cca38321ca64b!2sMAHADEV%20TOUR%20AND%20TRAVELS!5e0!3m2!1sen!2sin!4v1784701839084!5m2!1sen!2sin" 
                width="100%" 
                height="100%" 
                style={{ border: 0 }} 
                allowFullScreen={true} 
                loading="lazy" 
                referrerPolicy="no-referrer-when-downgrade"
                title="Mahadev Tour & Travels office location"
                className="absolute inset-0 transition-opacity duration-300"
              ></iframe>
            </div>

            <ContactForm />
          </motion.div>

        </div>
      </div>
    </div>
  );
}
