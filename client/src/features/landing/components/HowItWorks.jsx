import { motion } from "framer-motion";
import { MapPin, Wrench, CheckCircle } from "lucide-react";

export default function HowItWorks() {
  const steps = [
    {
      icon: MapPin,
      title: "Set Location",
      description: "Enter your address or share your live location so our mechanics can reach you.",
    },
    {
      icon: Wrench,
      title: "Choose Service",
      description: "Select the type of repair or maintenance your bike needs from our list.",
    },
    {
      icon: CheckCircle,
      title: "Get Fixed",
      description: "A nearby mechanic accepts your request, arrives, and fixes your bike.",
    },
  ];

  return (
    <section className="py-24 bg-slate-900 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            How It Works
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Get your bike fixed in three simple steps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.2 }}
                className="relative p-8 rounded-3xl bg-slate-950 border border-slate-800 text-center"
              >
                {/* Connecting Line (Desktop) */}
                {index !== steps.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 left-full w-full h-0.5 bg-slate-800 -translate-y-1/2 z-0" />
                )}
                
                <div className="relative z-10 w-16 h-16 mx-auto bg-primary/20 rounded-2xl flex items-center justify-center mb-6 border border-primary/30">
                  <Icon className="w-8 h-8 text-primary" />
                </div>
                
                <h3 className="text-xl font-bold text-white mb-3">{step.title}</h3>
                <p className="text-slate-400">{step.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
