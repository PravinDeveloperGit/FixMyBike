import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { useGetPublicReviewsQuery } from "../../booking/bookingApiSlice";

export default function Testimonials() {
  const { data: reviewsResponse, isLoading } = useGetPublicReviewsQuery();
  const dbReviews = reviewsResponse?.data || [];
  const reviews = [
    {
      name: "John Doe",
      role: "Commuter",
      content: "FixMyBike saved my morning commute! The mechanic arrived in 15 minutes and fixed my flat tire immediately.",
      rating: 5,
    },
    {
      name: "Sarah Smith",
      role: "Cycling Enthusiast",
      content: "I use them for all my regular maintenance. Very professional, transparent pricing, and excellent service.",
      rating: 5,
    },
    {
      name: "Mike Johnson",
      role: "Mountain Biker",
      content: "Broke my chain on a trail. The live tracking feature let me know exactly when help was arriving. Highly recommend!",
      rating: 4,
    },
  ];

  const displayReviews = dbReviews.length > 0 ? dbReviews.map(r => ({
    name: r.customer?.name || "Anonymous",
    role: "Verified Customer",
    content: r.review.text,
    rating: r.review.rating
  })) : reviews;

  return (
    <section className="py-24 bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Loved by Cyclists
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto">
            Don't just take our word for it. Here's what our users have to say.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {displayReviews.map((review, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="bg-slate-950 p-8 rounded-3xl border border-slate-800 relative"
            >
              <div className="flex text-primary mb-4">
                {[...Array(review.rating)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-current" />
                ))}
              </div>
              <p className="text-slate-300 mb-6 italic">"{review.content}"</p>
              <div>
                <p className="text-white font-bold">{review.name}</p>
                <p className="text-slate-500 text-sm">{review.role}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
