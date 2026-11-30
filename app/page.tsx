import Hero from "./components/Hero";
import Services from "./components/Services";
import CollectionCard from "./components/CollectionCard";
import Gallery from "./components/Gallery";
import MeasurementCard from "./components/MeasurementCard";
import ReviewCard from "./components/ReviewCard";
import FAQ from "./components/FAQS";

export default function Home() {
  return (
    <main>
      <Hero />
      <Services />
      <CollectionCard />
      <Gallery />
      <MeasurementCard />
      <ReviewCard />
      <FAQ />
    </main>
  );
}
