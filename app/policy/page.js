import MotionProvider from "../components/MotionProvider";
import Navbar from "../components/Navbar";
import PolicyRefund from "../components/PolicyRefund";
import Footer from "../components/Footer";

export const metadata = {
  title: "Policy & Refund — Fleet Finance Flow",
  description: "14-day free trial, 30-day full refund guarantee, month-to-month terms, and full shop data ownership.",
};

export default function PolicyPage() {
  return (
    <MotionProvider>
      <main>
        <Navbar />
        <PolicyRefund />
        <Footer />
      </main>
    </MotionProvider>
  );
}
