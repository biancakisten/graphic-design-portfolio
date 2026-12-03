document.querySelectorAll("[data-project-carousel]").forEach((carousel) => {
  const viewport = carousel.querySelector(".carousel-viewport");
  const track = carousel.querySelector(".carousel-track");
  const cards = Array.from(carousel.querySelectorAll(".project-slide"));
  const previous = carousel.querySelector("[data-previous]");
  const next = carousel.querySelector("[data-next]");
  const count = carousel.querySelector("[data-count]");
  const dots = carousel.querySelector("[data-dots]");
  let current = 0;
  let animationFrame = 0;
  let dotCount = 0;

  if (!viewport || !track || !cards.length || !previous || !next || !count || !dots) return;

  carousel.dataset.projectCount = String(cards.length);

  function cardsPerView() {
    if (window.matchMedia("(max-width: 700px)").matches) return 1;
    if (window.matchMedia("(max-width: 900px)").matches) return Math.min(2, cards.length);
    return Math.min(3, cards.length);
  }

  function maxStartIndex() {
    return Math.max(0, cards.length - cardsPerView());
  }

  function setCurrent(index, behavior = "smooth") {
    current = Math.max(0, Math.min(index, maxStartIndex()));
    const left = cards[current].offsetLeft - cards[0].offsetLeft;
    viewport.scrollTo({ left, behavior });
    update(false);
  }

  function buildDots(visible) {
    const positions = maxStartIndex() + 1;
    if (positions === dotCount) return;
    dotCount = positions;
    dots.replaceChildren(...Array.from({ length: positions }, (_, index) => {
      const dot = document.createElement("button");
      const end = Math.min(cards.length, index + visible);
      dot.className = "carousel-dot";
      dot.type = "button";
      dot.setAttribute("aria-label", `Show projects ${index + 1}–${end}`);
      dot.addEventListener("click", () => setCurrent(index));
      return dot;
    }));
  }

  function update(readScroll = true) {
    const visible = cardsPerView();
    const maxStart = maxStartIndex();
    const step = cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : 0;
    if (readScroll && step > 0) current = Math.max(0, Math.min(Math.round(viewport.scrollLeft / step), maxStart));
    else if (step === 0) current = 0;

    buildDots(visible);
    const first = current + 1;
    const last = Math.min(cards.length, current + visible);
    count.textContent = first === last
      ? `${String(first).padStart(2, "0")} / ${String(cards.length).padStart(2, "0")}`
      : `${String(first).padStart(2, "0")}–${String(last).padStart(2, "0")} / ${String(cards.length).padStart(2, "0")}`;
    previous.disabled = current === 0;
    next.disabled = current >= maxStart;
    Array.from(dots.children).forEach((dot, index) => {
      dot.setAttribute("aria-current", String(index === current));
    });
  }

  previous.addEventListener("click", () => setCurrent(current - 1));
  next.addEventListener("click", () => setCurrent(current + 1));
  viewport.addEventListener("scroll", () => {
    if (animationFrame) cancelAnimationFrame(animationFrame);
    animationFrame = requestAnimationFrame(update);
  }, { passive: true });
  viewport.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      setCurrent(current - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      setCurrent(current + 1);
    }
  });
  window.addEventListener("resize", () => {
    current = Math.min(current, maxStartIndex());
    requestAnimationFrame(() => setCurrent(current, "auto"));
  });

  cards.forEach((card) => {
    card.removeAttribute("aria-hidden");
    card.removeAttribute("inert");
  });
  update();
});
