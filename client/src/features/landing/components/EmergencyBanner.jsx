import { motion } from "framer-motion";
import { AlertTriangle, PhoneCall } from "lucide-react";

export default function EmergencyBanner() {
  return (
    <section className="py-12 bg-red-600 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="emergency-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M0 40L40 0H20L0 20M40 40V20L20 40" stroke="white" strokeWidth="2" fill="none" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#emergency-pattern)" />
        </svg>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-6">
            <div className="bg-white/20 p-4 rounded-full animate-pulse">
              <AlertTriangle className="w-10 h-10 text-white" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">Stuck on the road?</h2>
              <p className="text-red-100 text-lg">
                Our emergency response team is available 24/7 for immediate roadside assistance.
              </p>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-3 bg-white text-red-600 px-8 py-4 rounded-full font-bold text-lg shadow-xl"
          >
            <PhoneCall className="w-5 h-5" />
            Call Now: 911-BIKE
          </motion.button>
        </div>
      </div>
    </section>
  );
}
