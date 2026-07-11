import { motion } from "framer-motion";
import { Shield, Clock, ThumbsUp, Zap } from "lucide-react";

export default function WhyChooseUs() {
  const features = [
    {
      icon: Clock,
      title: "Lightning Fast",
      description: "Mechanics reach you within 30 minutes on average.",
    },
    {
      icon: Shield,
      title: "Verified Mechanics",
      description: "Every mechanic goes through a strict background check and skill assessment.",
    },
    {
      icon: Zap,
      title: "Transparent Pricing",
      description: "No hidden fees. You know the cost before confirming the booking.",
    },
    {
      icon: ThumbsUp,
      title: "Guaranteed Satisfaction",
      description: "If you're not happy with the service, we will make it right.",
    },
  ];

  return (
    <section className="py-24 bg-slate-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Why Choose FixMyBike
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            We are the fastest, most reliable way to get your bike back on the road.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="p-6 rounded-3xl bg-slate-900 border border-slate-800 hover:border-primary/50 transition-colors group"
              >
                <div className="w-14 h-14 bg-slate-800 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-black transition-colors">
                  <Icon className="w-7 h-7 text-primary group-hover:text-black transition-colors" />
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-slate-400">{feature.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
