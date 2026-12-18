// components/ScrollToTop.tsx
"use client";

import { useState, useEffect } from "react";
import { prefersReducedMotion } from "@/lib/motionPreferences";

export default function ScrollToTop({ afterId }: { afterId?: string }) {
  const [isVisible, setIsVisible] = useState(false);

  // Keep the floating button clear of controls that wrap on small screens.
  useEffect(() => {
    const controls = afterId ? document.getElementById(afterId) : null;
    if (controls && "IntersectionObserver" in window) {
      const observer = new IntersectionObserver(([entry]) => {
        setIsVisible(entry.boundingClientRect.bottom <= 0);
      });
      observer.observe(controls);
      return () => observer.disconnect();
    }

    const toggleVisibility = () => setIsVisible(window.scrollY > 300);
    window.addEventListener("scroll", toggleVisibility);
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, [afterId]);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  return (
    <>
      {isVisible && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-40 rounded-full bg-stone-800 p-3 text-white shadow-lg transition-all duration-200 hover:bg-stone-900 motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-500 focus-visible:ring-offset-2"
          aria-label="Scroll to top"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 10l7-7m0 0l7 7m-7-7v18"
            />
          </svg>
        </button>
      )}
    </>
  );
}
