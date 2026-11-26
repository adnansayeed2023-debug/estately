import Hero from "@/components/home/Hero";
import { Agents, Categories, CtaBanner, Featured, Locations, Neighborhoods, NewsletterSection, Recent, Testimonials, WhyChoose } from "@/components/home/Sections";

export default function HomePage() {
  return (
    <>
      <Hero />
      <Featured />
      <Categories />
      <WhyChoose />
      <Locations />
      <Recent />
      <Neighborhoods />
      <Agents />
      <Testimonials />
      <CtaBanner />
      <NewsletterSection />
    </>
  );
}
