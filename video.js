// Plays the promo video only when it is almost on screen.
// Until then nothing is downloaded (preload="none"), so the top of the page opens faster on phones.
// Visitors who turned on "Reduce motion" can press the play button themselves.

const promoVideo = document.querySelector(".promo-video");
const lessMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (promoVideo && !lessMotion && "IntersectionObserver" in window) {
  const videoWatcher = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      videoWatcher.disconnect(); // start it once; after that the visitor is in control
      promoVideo.play().catch(() => {}); // some phones block autoplay (battery saver): the play button still works
    },
    { rootMargin: "200px 0px" }
  );

  // Start watching only after site.js has filled the page (it then removes "is-loading").
  // Before that the page is short, so the video would wrongly look close to the screen.
  const page = document.documentElement;
  const startWatching = () => videoWatcher.observe(promoVideo);
  if (page.classList.contains("is-loading")) {
    const ready = new MutationObserver(() => {
      if (page.classList.contains("is-loading")) return;
      ready.disconnect();
      startWatching();
    });
    ready.observe(page, { attributes: true, attributeFilter: ["class"] });
  } else {
    startWatching();
  }
}
