import MotionProvider from "./components/MotionProvider";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import InteractiveShowcase from "./components/InteractiveShowcase";
import ROICalculator from "./components/ROICalculator";
import Testimonials from "./components/Testimonials";
import FAQ from "./components/FAQ";
import Footer from "./components/Footer";

export default function Home() {
  return (
    <MotionProvider>
      <main>
        <Navbar />
        <Hero />
        <InteractiveShowcase />
        <ROICalculator />
        <Testimonials />
        <FAQ />
        <Footer />
      </main>
    </MotionProvider>
  );
}
