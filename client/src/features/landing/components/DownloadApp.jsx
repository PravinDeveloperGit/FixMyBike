import { Smartphone, Apple } from "lucide-react";
import { FaGooglePlay } from "react-icons/fa";

export default function DownloadApp() {
  return (
    <section className="py-24 bg-slate-950 relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-[3rem] p-8 md:p-16 flex flex-col md:flex-row items-center justify-between border border-slate-700/50 shadow-2xl">
          <div className="flex-1 mb-10 md:mb-0">
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
              Get the FixMyBike App
            </h2>
            <p className="text-slate-400 text-lg mb-8 max-w-lg">
              Book mechanics on the go, track them in real-time, and manage your bike's service history all from your phone.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <button className="flex items-center justify-center gap-3 bg-black text-white px-6 py-3 rounded-xl border border-white/10 hover:bg-slate-900 transition-colors">
                <Apple className="w-8 h-8" />
                <div className="text-left">
                  <p className="text-[10px] uppercase tracking-wider text-slate-400">Download on the</p>
                  <p className="text-sm font-bold">App Store</p>
                </div>
              </button>
              <button className="flex items-center justify-center gap-3 bg-black text-white px-6 py-3 rounded-xl border border-white/10 hover:bg-slate-900 transition-colors">
                <FaGooglePlay className="w-7 h-7" />
                <div className="text-left">
                  <p className="text-[10px] uppercase tracking-wider text-slate-400">Get it on</p>
                  <p className="text-sm font-bold">Google Play</p>
                </div>
              </button>
            </div>
          </div>
          
          <div className="flex-1 flex justify-center md:justify-end">
            <div className="w-64 h-[500px] bg-black rounded-[3rem] border-[8px] border-slate-800 relative overflow-hidden shadow-2xl transform rotate-12">
              {/* Mockup screen */}
              <div className="absolute inset-0 bg-slate-900 p-4 pt-8">
                <div className="w-1/2 h-4 bg-slate-800 mx-auto rounded-b-xl absolute top-0 left-1/2 -translate-x-1/2" />
                <div className="w-full h-32 bg-primary/20 rounded-2xl mb-4" />
                <div className="w-3/4 h-6 bg-slate-800 rounded-lg mb-2" />
                <div className="w-1/2 h-6 bg-slate-800 rounded-lg mb-6" />
                <div className="space-y-3">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="w-full h-16 bg-slate-800/50 rounded-xl" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
