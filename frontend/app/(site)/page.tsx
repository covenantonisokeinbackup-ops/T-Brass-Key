import Hero from "@/components/Hero";
import Rooms from "@/components/Rooms";
import Gallery from "@/components/Gallery";
import Amenities from "@/components/Amenities";
import Testimonials from "@/components/Testimonials";
import Location from "@/components/Location";

export default function Home() {
  return (
    <>
      <Hero />
      <Rooms />
      <Gallery />
      <Amenities />
      <Testimonials />
      <Location />
    </>
  );
}
