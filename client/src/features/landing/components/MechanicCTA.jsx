import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Wrench } from "lucide-react";

export default function MechanicCTA() {
  return (
    <section className="py-24 bg-dark relative overflow-hidden border-t border-slate-800">
      {/* Background Gradients */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="bg-slate-900 rounded-3xl p-8 md:p-16 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-12">
          <div className="flex-1">
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
              Are you a skilled mechanic?
            </h2>
            <p className="text-slate-400 text-lg mb-8 max-w-xl">
              Join the FixMyBike platform and turn your skills into a profitable business. 
              Be your own boss, choose your hours, and earn money fixing bikes in your area.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                to="/register?role=mechanic"
                className="bg-primary text-black px-8 py-4 rounded-xl font-bold text-center hover:bg-yellow-400 hover:scale-105 transition-all"
              >
                Apply as Mechanic
              </Link>
              <Link
                to="/mechanic-info"
                className="bg-slate-800 text-white px-8 py-4 rounded-xl font-bold text-center hover:bg-slate-700 transition-all"
              >
                Learn More
              </Link>
            </div>
          </div>
          
          <div className="flex-1 flex justify-center">
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="relative w-64 h-64 border-4 border-dashed border-primary/30 rounded-full flex items-center justify-center"
            >
              <div className="w-48 h-48 bg-slate-800 rounded-full flex items-center justify-center border border-slate-700">
                <Wrench className="w-20 h-20 text-primary" />
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
