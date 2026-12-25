import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Inspired from "@/components/Inspired";
import Categories from "@/components/Categories";
import NewCollection from "@/components/NewCollection";
import Bestsellers from "@/components/Bestsellers";
import Blog from "@/components/Blog";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-white text-[#111111] overflow-hidden">
      <Header />
      <Hero />
      <Bestsellers />
      <Inspired />
      <Categories />
      <NewCollection />
      <Blog />
      <Footer />
    </div>
  );
}
