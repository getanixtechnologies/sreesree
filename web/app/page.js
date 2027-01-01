import '@/styles/home.css';
import HomeEffects from '@/components/home/HomeEffects';
import FloatingRegister from '@/components/FloatingRegister';
import Hero from '@/components/home/Hero';
import Battery from '@/components/home/Battery';
import FiveVibes from '@/components/home/FiveVibes';
import Trail from '@/components/home/Trail';
import Gurudev from '@/components/home/Gurudev';
import Route from '@/components/home/Route';
import Watch from '@/components/home/Watch';
import Faq from '@/components/home/Faq';
import LockDate from '@/components/home/LockDate';
import Reach from '@/components/home/Reach';
import Join from '@/components/home/Join';
import Footer from '@/components/home/Footer';

export default function HomePage() {
  return (
    <div className="home">
      <Hero />
      <main>
        <Battery />
        <FiveVibes />
        <Trail />
        <Gurudev />
        <Route />
        <Watch />
        <Faq />
        <LockDate />
        <Reach />
        <Join />
      </main>
      <Footer />
      <FloatingRegister />
      <canvas id="petals" aria-hidden="true" />
      <HomeEffects />
    </div>
  );
}
