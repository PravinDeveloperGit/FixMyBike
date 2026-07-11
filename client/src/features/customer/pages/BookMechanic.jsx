import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import toast from "react-hot-toast";
import { Loader2, Wrench, AlertTriangle, MapPin, Bike } from "lucide-react";
import { useCreateBookingMutation } from "../../../features/booking/bookingApiSlice";

import Input from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";
import Card from "../../../components/ui/Card";

const bookingSchema = z.object({
  serviceType: z.string().min(1, "Please select a service type"),
  bikeModel: z.string().min(2, "Please enter your bike model"),
  location: z.string().min(10, "Please enter a detailed address"),
  description: z.string().optional(),
});

const serviceTypes = [
  { id: "flat_tire", name: "Flat Tire Repair", icon: AlertTriangle, price: "$15-$25" },
  { id: "chain_issue", name: "Chain Replacement/Repair", icon: Wrench, price: "$20-$40" },
  { id: "brake_issue", name: "Brake Adjustment", icon: Bike, price: "$25-$50" },
  { id: "general_service", name: "General Maintenance", icon: Wrench, price: "$50-$80" },
];

export default function BookMechanic() {
  const navigate = useNavigate();
  const [selectedService, setSelectedService] = useState("");
  const [createBooking, { isLoading: isSubmitting }] = useCreateBookingMutation();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(bookingSchema),
  });

  const handleServiceSelect = (id) => {
    setSelectedService(id);
    setValue("serviceType", id, { shouldValidate: true });
  };

  const onSubmit = async (data) => {
    try {
      const response = await createBooking({
        serviceType: data.serviceType,
        bikeDetails: {
          model: data.bikeModel,
          issueDescription: data.description,
        },
        location: {
          address: data.location,
          coordinates: [0, 0] // Placeholder for map integration
        }
      }).unwrap();
      
      toast.success("Booking request sent successfully!");
      // Send them to tracking page with the new booking ID
      navigate(`/dashboard/tracking?id=${response.data._id}`);
    } catch (error) {
      toast.error(error?.data?.message || "Failed to create booking");
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">Book a Mechanic</h1>
        <p className="text-slate-400">Fill in the details below to find the nearest available mechanic.</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        
        {/* Service Type Selection */}
        <section>
          <h2 className="text-xl font-semibold text-white mb-4">1. Select Service Type</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {serviceTypes.map((service) => {
              const Icon = service.icon;
              const isSelected = selectedService === service.id;
              
              return (
                <div 
                  key={service.id}
                  onClick={() => handleServiceSelect(service.id)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all ${
                    isSelected 
                      ? "bg-primary/10 border-primary shadow-[0_0_15px_rgba(250,204,21,0.1)]" 
                      : "bg-slate-900 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl ${isSelected ? "bg-primary text-black" : "bg-slate-800 text-slate-400"}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className={`font-semibold ${isSelected ? "text-primary" : "text-white"}`}>{service.name}</h3>
                      <p className="text-sm text-slate-500">{service.price}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {errors.serviceType && (
            <p className="text-sm text-red-500 mt-2">{errors.serviceType.message}</p>
          )}
        </section>

        {/* Bike Details */}
        <section>
          <h2 className="text-xl font-semibold text-white mb-4">2. Bike Details</h2>
          <Card className="space-y-4">
            <Input
              label="Bike Model / Brand"
              placeholder="e.g. Trek Marlin 7, Specialized Allez"
              {...register("bikeModel")}
              error={errors.bikeModel?.message}
            />
            <div className="flex flex-col gap-1.5 w-full">
              <label className="text-sm font-medium text-slate-300 ml-1">Issue Description (Optional)</label>
              <textarea
                className="flex min-h-[100px] w-full rounded-xl border border-slate-800 bg-slate-900/50 px-4 py-3 text-sm placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-all duration-200"
                placeholder="Describe the problem in detail..."
                {...register("description")}
              />
            </div>
          </Card>
        </section>

        {/* Location Details (Text-based since maps are a future update) */}
        <section>
          <h2 className="text-xl font-semibold text-white mb-4">3. Location Details</h2>
          <Card className="space-y-4 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-6 opacity-5 pointer-events-none">
              <MapPin className="w-32 h-32" />
            </div>
            
            <div className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-200 p-4 rounded-xl text-sm mb-4">
              Note: Interactive map selection is coming in a future update. Please provide a detailed text address for now.
            </div>

            <div className="flex flex-col gap-1.5 w-full relative z-10">
              <label className="text-sm font-medium text-slate-300 ml-1">Detailed Address</label>
              <textarea
                className={`flex min-h-[100px] w-full rounded-xl border bg-slate-900/50 px-4 py-3 text-sm placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-all duration-200 ${errors.location ? "border-red-500" : "border-slate-800"}`}
                placeholder="e.g. 123 Main St, Near Central Park Entrance, New York, NY 10001"
                {...register("location")}
              />
              {errors.location && (
                <p className="text-sm text-red-500 mt-1 ml-1">{errors.location.message}</p>
              )}
            </div>
          </Card>
        </section>

        <div className="pt-6 border-t border-slate-800">
          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full flex justify-center items-center h-14 text-lg"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin mr-2" />
                Finding Mechanics...
              </>
            ) : (
              "Confirm Booking Request"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
