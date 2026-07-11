import { motion } from "framer-motion";
import CountUp from "react-countup";

import Button from "../../../components/ui/Button";

function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">

      <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/20 via-orange-500/10 to-transparent" />

      <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">

        <motion.div
          initial={{ opacity: 0, y: 60 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="inline-flex px-4 py-2 rounded-full glass mb-6">
            Emergency Roadside Assistance
          </div>

          <h1 className="text-5xl lg:text-7xl font-black leading-tight">
            Bike Breakdown?
            <span className="gradient-text">
              {" "}
              Get a Mechanic Anywhere, Anytime.
            </span>
          </h1>

          <p className="mt-6 text-xl text-gray-300">
            Real-time mechanic booking with fast roadside assistance.
          </p>

          <div className="mt-10 flex flex-wrap gap-4">
            <Button>Book Mechanic</Button>

            <Button variant="outline">
              Become Mechanic
            </Button>
          </div>

          <div className="mt-12 flex gap-10">
            <div>
              <h2 className="text-4xl font-bold">
                <CountUp end={1200} />+
              </h2>
              <p className="text-gray-400">Mechanics</p>
            </div>

            <div>
              <h2 className="text-4xl font-bold">
                <CountUp end={5000} />+
              </h2>
              <p className="text-gray-400">Bookings</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative"
        >
          <div className="glass p-6 rounded-3xl border border-white/10">
            <img
              src="https://images.unsplash.com/photo-1558981806-ec527fa84c39"
              alt="bike"
              className="rounded-2xl"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}

export default HeroSection;