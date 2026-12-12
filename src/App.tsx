/**
 * Bachelor Food — Main App
 * @license SPDX-License-Identifier: Apache-2.0
 */
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect, useState, ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Lenis from '@studio-freight/lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Features from './components/Features';
import RecipeShowcase from './components/RecipeShowcase';
import Testimonials from './components/Testimonials';
import CTA from './components/CTA';
import Footer from './components/Footer';
import RecipeDetailPage from './components/RecipeDetailPage';
import OurChefsPage from './components/OurChefsPage';
import CommunityPage from './components/CommunityPage';
import TermsPage from './components/TermsPage';
import AdminAccountsPage from './components/AdminAccountsPage';
import SettingsPage from './components/SettingsPage';
import { BrandMark } from './components/BrandLogo';
import { hideNativeSplash, setupBackButton } from './native';

gsap.registerPlugin(ScrollTrigger);

/* ── Lenis smooth scroll — properly wired to GSAP ticker ── */
function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    (window as any).lenis = lenis;

    const update = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);

    lenis.on('scroll', ScrollTrigger.update);

    return () => {
      gsap.ticker.remove(update);
      lenis.destroy();
      (window as any).lenis = undefined;
    };
  }, []);

  // Scroll to #hash targets on any route (e.g. /#menu, /terms#refunds).
  // The target may not exist yet while the page transition is running, so retry briefly.
  useEffect(() => {
    if (!hash) return;
    let tries = 0;
    let timer: ReturnType<typeof setTimeout>;
    const attempt = () => {
      let el: Element | null = null;
      try { el = document.querySelector(decodeURIComponent(hash)); } catch { el = null; }
      if (el) {
        // Compute an absolute target from the real window scroll: after a route change the
        // document height changes and Lenis's cached position can be stale.
        const y = el.getBoundingClientRect().top + window.scrollY - 90;
        const lenis = (window as any).lenis;
        if (lenis) {
          lenis.resize?.();
          lenis.scrollTo(y, { duration: 1.2 });
        } else {
          window.scrollTo({ top: y, behavior: 'smooth' });
        }
      } else if (tries++ < 20) {
        timer = setTimeout(attempt, 100);
      }
    };
    timer = setTimeout(attempt, 150);
    return () => clearTimeout(timer);
  }, [pathname, hash]);

  return <>{children}</>;
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
      (window as any).lenis?.scrollTo(0, { immediate: true });
    }
  }, [pathname, hash]);
  return null;
}

const fade = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number,number,number,number] } },
  exit:    { opacity: 0,        transition: { duration: 0.25 } },
};

function Page({ children }: { children: ReactNode }) {
  return <motion.div variants={fade} initial="initial" animate="animate" exit="exit">{children}</motion.div>;
}

function LandingPage() {
  return (
    <Page>
      <Hero />
      <Features />
      <RecipeShowcase />
      <Testimonials />
      <CTA />
    </Page>
  );
}

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <motion.div key={location.pathname} className="flex flex-col flex-1">
        <Routes location={location}>
          <Route path="/"           element={<LandingPage />} />
          <Route path="/recipe/:id" element={<Page><RecipeDetailPage /></Page>} />
          <Route path="/chefs"      element={<Page><OurChefsPage /></Page>} />
          <Route path="/community"  element={<Page><CommunityPage /></Page>} />
          <Route path="/terms"      element={<Page><TermsPage /></Page>} />
          <Route path="/admin/edit" element={<Page><AdminAccountsPage /></Page>} />
          <Route path="/setting"    element={<Page><SettingsPage /></Page>} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

/* ── Interactive Circular Wipe Splash Screen Loader ── */
function SplashLoader() {
  return (
    <motion.div
      initial={{ clipPath: 'circle(150% at 50% 50%)' }}
      exit={{ 
        clipPath: 'circle(0% at 50% 50%)',
        transition: { duration: 0.75, ease: [0.76, 0, 0.24, 1] } 
      }}
      className="fixed inset-0 bg-bf-orange z-[99999] flex flex-col items-center justify-center text-white"
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="flex flex-col items-center gap-5"
      >
        {/* Pulsing White Logo */}
        <motion.div
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
          className="filter drop-shadow-xl"
        >
          <BrandMark size={104} title="" shadow />
        </motion.div>

        <div className="text-center">
          <p className="font-serif text-4xl font-black tracking-tight mb-2">Bachelor Food</p>
          <p className="text-white/75 text-xs font-bold uppercase tracking-widest">India's #1 Home Kitchen Platform</p>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function App() {
  const [loading, setLoading] = useState(true);

  // Native app: swap the native splash for the identical web splash, and handle Android back.
  useEffect(() => {
    hideNativeSplash();
    return setupBackButton();
  }, []);

  useEffect(() => {
    // Keep splash open for a moment to let the initial page render fully under it
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1400);

    return () => clearTimeout(timer);
  }, []);

  return (
    <Router>
      <AnimatePresence>
        {loading && <SplashLoader />}
      </AnimatePresence>
      <SmoothScrollProvider>
        <ScrollToTop />
        <div className="min-h-screen flex flex-col bg-bf-cream">
          <Navbar />
          <main className="flex-grow">
            <AnimatedRoutes />
          </main>
          <Footer />
        </div>
      </SmoothScrollProvider>
    </Router>
  );
}
