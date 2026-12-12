import { useEffect, useState, type MouseEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu, X } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import BrandLogo, { BrandMark } from './BrandLogo';
import { CLOSE_OVERLAY_EVENT } from '../native';

const NAV_LINKS = [
  { label: 'Home',          href: '/' },
  { label: 'Menu',          href: '#menu' },
  { label: 'Our Chefs',     href: '/chefs' },
  { label: 'How It Works',  href: '#how-it-works' },
  { label: 'Community',     href: '/community' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [rippleActive, setRippleActive] = useState(false);
  const [rippleCoords, setRippleCoords] = useState({ x: 0, y: 0 });
  
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  // Android back button closes the open menu instead of leaving the page
  useEffect(() => {
    if (!mobileOpen) return;
    const onClose = (e: Event) => { e.preventDefault(); setMobileOpen(false); };
    window.addEventListener(CLOSE_OVERLAY_EVENT, onClose);
    return () => window.removeEventListener(CLOSE_OVERLAY_EVENT, onClose);
  }, [mobileOpen]);

  // Close menu on route change
  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  // Lock scroll when mobile menu is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
      (window as any).lenis?.stop();
    } else {
      document.body.style.overflow = '';
      (window as any).lenis?.start();
    }
    return () => {
      document.body.style.overflow = '';
      (window as any).lenis?.start();
    };
  }, [mobileOpen]);

  const scrollTo = (href: string, e: MouseEvent) => {
    if (!href.startsWith('#')) return;
    e.preventDefault();
    setMobileOpen(false);

    if (location.pathname !== '/') {
      navigate('/' + href);
      return;
    }
    // Lenis is stopped while the mobile menu is open; restart it before scrolling,
    // otherwise the scroll request is silently ignored.
    document.body.style.overflow = '';
    const lenis = (window as any).lenis;
    lenis?.start();
    const el = document.querySelector(href);
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { duration: 1.2, offset: -80 });
    else el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleLogoClick = (e: MouseEvent<HTMLAnchorElement>) => {
    // Let ctrl/cmd/middle clicks open a new tab as normal.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    
    setRippleCoords({ x, y });
    setRippleActive(true);

    gsap.fromTo(e.currentTarget.querySelector('.logo-wrap'),
      { scale: 0.95, rotate: -4 },
      { scale: 1.25, rotate: 4, duration: 0.15, yoyo: true, repeat: 1, ease: 'power2.out' }
    );

    e.preventDefault();

    setTimeout(() => {
      navigate('/');
      window.scrollTo({ top: 0, behavior: 'instant' });
      (window as any).lenis?.scrollTo(0, { immediate: true });
    }, 450);

    setTimeout(() => {
      setRippleActive(false);
    }, 1000);
  };

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled
            ? 'bg-white/96 backdrop-blur-xl shadow-sm border-b border-bf-border-light py-3'
            : 'bg-white/80 backdrop-blur-md py-4'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex items-center justify-between">

          {/* Logo */}
          <Link to="/" onClick={handleLogoClick} className="flex items-center group" aria-label="Bachelor Food — home">
            <BrandLogo size={42} tone="light" />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center lg:gap-4 xl:gap-7">
            {NAV_LINKS.map(link => (
              link.href.startsWith('#') ? (
                <a key={link.label} href={link.href} onClick={(e) => scrollTo(link.href, e)} className="nav-link">{link.label}</a>
              ) : (
                <Link key={link.label} to={link.href} className="nav-link">{link.label}</Link>
              )
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden lg:flex items-center lg:gap-2 xl:gap-3">
            <a href="#menu" className="btn btn-outline btn-sm" onClick={(e) => scrollTo('#menu', e)}>View Menu</a>
            <a href="#download" className="btn btn-primary btn-sm" onClick={(e) => scrollTo('#download', e)}>
              Get the App
            </a>
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setMobileOpen(v => !v)}
            className="lg:hidden w-10 h-10 rounded-2xl bg-bf-surface border border-bf-border flex items-center justify-center text-bf-ink hover:border-bf-orange transition-colors"
            aria-label="Toggle menu"
          >
            <AnimatePresence mode="wait" initial={false}>
              {mobileOpen
                ? <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}><X size={18} /></motion.div>
                : <motion.div key="m" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}><Menu size={18} /></motion.div>
              }
            </AnimatePresence>
          </button>
        </div>
      </motion.header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-white flex flex-col pt-20 overflow-y-auto pb-10"
          >
            {/* Decorative top strip */}
            <div className="h-1 w-full" style={{ background: 'linear-gradient(90deg, #F4601A, #E8A020)' }} />

            <div className="px-6 py-6 flex-1 flex flex-col">
              <nav className="flex flex-col">
                {NAV_LINKS.map((link, i) => (
                  <motion.div
                    key={link.label}
                    initial={{ opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.07, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  >
                    {link.href.startsWith('#') ? (
                      <a href={link.href} onClick={(e) => scrollTo(link.href, e)}
                        className="block py-4 text-2xl font-serif font-bold text-bf-ink border-b border-bf-border-light hover:text-bf-orange transition-colors">
                        {link.label}
                      </a>
                    ) : (
                      <Link to={link.href} onClick={() => setMobileOpen(false)}
                        className="block py-4 text-2xl font-serif font-bold text-bf-ink border-b border-bf-border-light hover:text-bf-orange transition-colors">
                        {link.label}
                      </Link>
                    )}
                  </motion.div>
                ))}
              </nav>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mt-8 flex flex-col gap-3"
              >
                <a href="#download" className="btn btn-primary btn-lg justify-center" onClick={(e) => scrollTo('#download', e)}>
                  Download Bachelor Food — Free
                </a>
                <a href="#menu" className="btn btn-outline btn-lg justify-center" onClick={(e) => scrollTo('#menu', e)}>
                  Browse Menu
                </a>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Brand Page Transition Wipe Ripple ── */}
      <AnimatePresence>
        {rippleActive && (
          <motion.div
            initial={{ 
              clipPath: `circle(0px at ${rippleCoords.x}px ${rippleCoords.y}px)` 
            }}
            animate={{ 
              clipPath: `circle(150% at ${rippleCoords.x}px ${rippleCoords.y}px)` 
            }}
            exit={{ 
              opacity: 0,
              transition: { duration: 0.4, ease: 'easeInOut' }
            }}
            transition={{ 
              duration: 0.55, 
              ease: [0.76, 0, 0.24, 1] 
            }}
            className="fixed inset-0 bg-bf-orange z-[9999] pointer-events-none flex items-center justify-center"
          >
            {/* Pulsing White Logo in the center of the screen during wipe */}
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1.1, opacity: 1 }}
              exit={{ scale: 1.3, opacity: 0 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="flex flex-col items-center gap-4 text-white"
            >
              <BrandMark size={84} title="" shadow className="filter drop-shadow-lg" />
              <p className="font-serif text-3xl font-black tracking-tight">Bachelor Food</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
