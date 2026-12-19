import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

// Page changes scroll to the top inside PageTransition (once the old page has faded out).
// This handles the first load and links with a #section, which glide to the section once it exists.
export default function ScrollManager() {
  const { pathname, hash } = useLocation();
  const firstRun = useRef(true);

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      if (!hash) window.scrollTo({ top: 0, behavior: 'instant' });
    }
    if (!hash) return undefined;

    // The target may live on a page that is still fading in, so retry for a moment.
    let tries = 0;
    let timer;
    const scrollToTarget = () => {
      const target = document.getElementById(hash.slice(1));
      if (target) target.scrollIntoView({ behavior: 'smooth' });
      else if ((tries += 1) < 30) timer = setTimeout(scrollToTarget, 60);
    };
    timer = setTimeout(scrollToTarget, 0);
    return () => clearTimeout(timer);
  }, [pathname, hash]);

  return null;
}