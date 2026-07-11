import HeroSection from "../components/HeroSection";
import ServicesSection from "../components/ServicesSection";
import HowItWorks from "../components/HowItWorks";
import LiveTrackingPreview from "../components/LiveTrackingPreview";
import EmergencyBanner from "../components/EmergencyBanner";
import WhyChooseUs from "../components/WhyChooseUs";
import MechanicCTA from "../components/MechanicCTA";
import Testimonials from "../components/Testimonials";
import DownloadApp from "../components/DownloadApp";
import FAQSection from "../components/FAQSection";

function LandingPage() {
  return (
    <>
      <HeroSection />
      <ServicesSection />
      <HowItWorks />
      <LiveTrackingPreview />
      <EmergencyBanner />
      <WhyChooseUs />
      <MechanicCTA />
      <Testimonials />
      <DownloadApp />
      <FAQSection />
    </>
  );
}

export default LandingPage;