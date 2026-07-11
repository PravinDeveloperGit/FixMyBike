import {
  Wrench,
  Fuel,
  BatteryCharging,
  CircleDot,
} from "lucide-react";

import Card from "../../../components/ui/Card";

const services = [
  {
    title: "Flat Tire Repair",
    icon: CircleDot,
  },
  {
    title: "Engine Repair",
    icon: Wrench,
  },
  {
    title: "Battery Jumpstart",
    icon: BatteryCharging,
  },
  {
    title: "Fuel Delivery",
    icon: Fuel,
  },
];

function ServicesSection() {
  return (
    <section className="py-24">
      <div className="max-w-7xl mx-auto px-6">

        <h2 className="text-5xl font-bold text-center mb-16">
          Our Services
        </h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {services.map((service, index) => {
            const Icon = service.icon;

            return (
              <Card
                key={index}
                className="hover:-translate-y-2 transition-all"
              >
                <Icon className="w-12 h-12 text-yellow-400 mb-4" />

                <h3 className="text-2xl font-bold">
                  {service.title}
                </h3>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default ServicesSection;