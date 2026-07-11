import { Outlet, Link } from "react-router-dom";
import { Wrench } from "lucide-react";
import { motion } from "framer-motion";

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-dark flex flex-col md:flex-row relative overflow-hidden">
      {/* Abstract Background for left side */}
      <div className="absolute inset-0 z-0 pointer-events-none md:w-1/2">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-primary/20 rounded-full blur-[100px]" />
        <div className="absolute top-1/3 left-1/4 w-72 h-72 bg-blue-500/10 rounded-full blur-[100px]" />
      </div>

      {/* Left Content */}
      <div className="w-full md:w-1/2 p-8 md:p-16 flex flex-col justify-between relative z-10 border-r border-white/5">
        <Link to="/" className="flex items-center gap-2 max-w-fit">
          <div className="bg-primary p-2 rounded-xl">
            <Wrench className="w-6 h-6 text-black" />
          </div>
          <span className="text-2xl font-bold text-white tracking-tight">
            FixMy<span className="text-primary">Bike</span>
          </span>
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="my-16 md:my-0"
        >
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
            Get your bike fixed <br />
            <span className="text-primary">in minutes.</span>
          </h1>
          <p className="text-slate-400 text-lg max-w-md">
            Join the largest network of professional bike mechanics. Real-time
            tracking, transparent pricing, and instant service.
          </p>
        </motion.div>

        <div className="text-sm text-slate-500 hidden md:block">
          &copy; {new Date().getFullYear()} FixMyBike. All rights reserved.
        </div>
      </div>

      {/* Right Content - The Form Outlet */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-8 relative z-10 bg-slate-950/50 backdrop-blur-xl">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
