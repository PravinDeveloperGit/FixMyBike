import { Disclosure } from "@headlessui/react";
import { ChevronUp } from "lucide-react";

export default function FAQSection() {
  const faqs = [
    {
      question: "How fast can a mechanic reach me?",
      answer: "Our average arrival time is under 30 minutes, depending on traffic and your exact location within our service zones.",
    },
    {
      question: "How do I pay for the service?",
      answer: "You can pay securely through the app using credit/debit cards, digital wallets, or pay in cash directly to the mechanic after the service is completed.",
    },
    {
      question: "Are the mechanics certified?",
      answer: "Yes, every mechanic on the FixMyBike platform undergoes a rigorous screening process, background check, and skill verification before they can accept bookings.",
    },
    {
      question: "What if my bike cannot be fixed on the spot?",
      answer: "If the issue requires major repairs or specific parts not immediately available, the mechanic can help arrange to transport your bike to one of our partnered service centers.",
    },
  ];

  return (
    <section className="py-24 bg-dark">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-slate-400">
            Got questions? We've got answers.
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <Disclosure key={index} as="div" className="bg-slate-900 border border-slate-800 rounded-2xl p-6">
              {({ open }) => (
                <>
                  <Disclosure.Button className="flex w-full justify-between items-center text-left text-lg font-medium text-white focus:outline-none focus-visible:ring focus-visible:ring-primary focus-visible:ring-opacity-75">
                    <span>{faq.question}</span>
                    <ChevronUp
                      className={`${
                        open ? "rotate-180 transform text-primary" : "text-slate-500"
                      } h-5 w-5 transition-transform duration-200`}
                    />
                  </Disclosure.Button>
                  <Disclosure.Panel className="pt-4 text-slate-400">
                    {faq.answer}
                  </Disclosure.Panel>
                </>
              )}
            </Disclosure>
          ))}
        </div>
      </div>
    </section>
  );
}
