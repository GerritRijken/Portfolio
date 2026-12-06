// Filters on the home page
const filterButtons = document.querySelectorAll(".filters button");
filterButtons.forEach(b => b.addEventListener("click", () => {
  filterButtons.forEach(x => x.setAttribute("aria-pressed", x === b));
  document.querySelector(".grid").classList.toggle("filtered", b.dataset.f !== "all");
  document.querySelectorAll(".piece").forEach(p => p.hidden = !(b.dataset.f === "all" || p.dataset.cat === b.dataset.f));
}));

// Copy email
const copyBtn = document.querySelector(".copy");
if (copyBtn) copyBtn.addEventListener("click", () => {
  navigator.clipboard.writeText("gerritrijken@gmail.com")
    .then(() => { copyBtn.textContent = "Copied"; setTimeout(() => copyBtn.textContent = "Copy email", 1600); })
    .catch(() => {});
});

// Lightbox on project pages: click an image to see it large, arrow keys to step through
const lb = document.getElementById("lightbox");
if (lb) {
  const shots = [...document.querySelectorAll(".shot button")];
  const lbImg = document.getElementById("lb-img"), lbCap = document.getElementById("lb-cap");
  let current = 0, opener = null;
  if (shots.length < 2) lb.classList.add("single");
  const show = i => {
    current = (i + shots.length) % shots.length;
    const img = shots[current].querySelector("img"), cap = shots[current].closest(".shot").querySelector("figcaption");
    lbImg.src = img.currentSrc || img.src; lbImg.alt = img.alt;
    lbCap.textContent = cap ? cap.textContent : "";
  };
  shots.forEach((btn, i) => btn.addEventListener("click", () => {
    opener = btn; show(i); lb.hidden = false; document.getElementById("lb-close").focus();
  }));
  const close = () => { lb.hidden = true; if (opener) opener.focus(); };
  document.getElementById("lb-close").addEventListener("click", close);
  document.getElementById("lb-prev").addEventListener("click", () => show(current - 1));
  document.getElementById("lb-next").addEventListener("click", () => show(current + 1));
  lb.addEventListener("click", e => { if (e.target === lb) close(); });
  document.addEventListener("keydown", e => {
    if (lb.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });
}

// Fade tiles and project images in as they scroll into view (the CSS skips this for visitors who prefer less motion).
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".piece, .project-body .shot").forEach(el => { el.classList.add("reveal"); io.observe(el); });
}
