import BestSellers from '../components/sections/BestSellers';
import DeliveryPartners from '../components/sections/DeliveryPartners';
import Hero from '../components/sections/Hero';
import Reviews from '../components/sections/Reviews';
import Visit from '../components/sections/Visit';

export default function HomePage() {
  return (
    <>
      <Hero />
      <BestSellers />
      <DeliveryPartners />
      <Reviews />
      <Visit />
    </>
  );
}