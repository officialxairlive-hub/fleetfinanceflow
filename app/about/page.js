import MotionProvider from "../components/MotionProvider";
import Navbar from "../components/Navbar";
import AboutUs from "../components/AboutUs";
import Footer from "../components/Footer";

export const metadata = {
  title: "About Us — Fleet Finance Flow",
  description: "Built with heavy-duty truck shop foremen, service writers, and fleet owners.",
};

export default function AboutPage() {
  return (
    <MotionProvider>
      <main>
        <Navbar />
        <AboutUs />
        <Footer />
      </main>
    </MotionProvider>
  );
}
