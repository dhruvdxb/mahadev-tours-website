"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { Star, X } from "lucide-react";

import type { Review } from "@/lib/showcase";

const colours = ["bg-purple-600","bg-green-700","bg-blue-500","bg-slate-800","bg-orange-500","bg-pink-600","bg-teal-600","bg-red-500"];
const colour = (r: Review) => colours[(r.id - 1) % colours.length];

export default function Reviews({ reviews, home = false, unavailable }: {
  reviews: Review[]; home?: boolean; unavailable?: boolean;
}) {
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  if (home && !reviews.length) return null;
  const Wrapper = home ? "section" : "main";
  const Heading = home ? "h2" : "h1";
  return (
    <Wrapper className={home ? "py-16 bg-background" : "min-h-screen bg-background pt-36 pb-24 relative"}>
      <div className="container mx-auto px-4 lg:px-8 max-w-7xl">
        <div className="flex items-center justify-between mb-10">
          <Heading className="text-3xl md:text-4xl font-extrabold text-foreground tracking-tight">Reviews</Heading>
          {home && <a href="/reviews" className="text-sm font-bold text-foreground hover:underline">View All</a>}
        </div>
        {!reviews.length && <p className="text-muted-foreground">{unavailable ? "Reviews are temporarily unavailable. Please try again." : "No reviews have been published yet."}</p>}

        {/* Combined Review Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {reviews.map((review, index) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(index, 5) * 0.05 }}
              className="bg-card rounded-2xl overflow-hidden border border-border shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col h-full"
            >
              {/* Top Photo */}
              {review.image && <div className="relative h-48 w-full bg-muted">
                <Image
                  src={review.image}
                  unoptimized={review.image.startsWith("https://")}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  alt={review.tripName}
                  fill
                  className="object-cover"
                />
              </div>}

              {/* Bottom Content */}
              <div className="p-5 flex flex-col flex-grow">
                {/* Star Rating */}
                <div className="flex gap-1 mb-3">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${i < review.rating ? "text-amber-400 fill-amber-400" : "text-muted-foreground/30 fill-transparent"}`}
                    />
                  ))}
                </div>

                {/* Review Text */}
                <div className="mb-4 flex-grow">
                  <p className="text-sm text-foreground leading-relaxed line-clamp-4">
                    {review.text}
                  </p>
                  <button
                    // Open the modal when clicked
                    onClick={() => setSelectedReview(review)}
                    className="text-xs text-muted-foreground font-medium mt-1 hover:text-emerald-500 transition-colors"
                  >
                    Read more...
                  </button>
                </div>

                {/* User Profile Footer */}
                <div className="flex items-center gap-3 mt-4 pt-4 border-t border-border/40">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg shrink-0 ${colour(review)}`}>
                    {review.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <h4 className="font-bold text-foreground text-sm leading-tight">
                      {review.name}
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {review.tripName}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* --- MODAL OVERLAY --- */}
      <AnimatePresence>
        {selectedReview && (
          <>
            {/* Dark Background Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedReview(null)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4 md:p-6"
            >
              {/* Modal Box (Forced Light Theme) */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-white w-full max-w-xl max-h-[85vh] rounded-[2rem] p-6 md:p-8 shadow-2xl relative flex flex-col"
              >
                {/* Close Button */}
                <button
                  aria-label="Close review"
                  onClick={() => setSelectedReview(null)}
                  className="absolute top-6 right-6 text-slate-400 hover:text-slate-800 transition-colors bg-slate-100 hover:bg-slate-200 p-2 rounded-full"
                >
                  <X className="w-5 h-5" />
                </button>

                {/* Modal Header: User Info */}
                <div className="flex items-center gap-4 mb-6 pr-12">
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center text-white font-bold text-xl shrink-0 ${colour(selectedReview)}`}>
                    {selectedReview.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-lg leading-tight">
                      {selectedReview.name}
                    </h3>
                    <p className="text-sm text-slate-500">
                      {selectedReview.tripName}
                    </p>
                  </div>
                </div>

                {/* Modal Stars */}
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${i < selectedReview.rating ? "text-amber-400 fill-amber-400" : "text-slate-200 fill-slate-200"}`}
                    />
                  ))}
                </div>

                {/* Scrollable Full Review Text */}
                <div className="overflow-y-auto pr-2 custom-scrollbar">
                  <p className="text-slate-700 leading-relaxed text-[15px]">
                    {selectedReview.text}
                  </p>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </Wrapper>
  );
}
