// SPDX-License-Identifier: LicenseRef-KRB-Source-Available
// Copyright (c) 2026 Khemraj Bhattarai
// Gentle 3D tilt + light glare for cards. Disabled for reduced motion, touch and high contrast.
export function enableDepth(root, isReduced) {
  const max = 4;
  const systemReduce = typeof matchMedia === "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null;
  const off = () => isReduced() || systemReduce?.matches;
  for (const card of root.querySelectorAll(".card")) {
    let frame = 0;
    card.addEventListener("pointermove", event => {
      if (event.pointerType !== "mouse" || off()) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const box = card.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width, y = (event.clientY - box.top) / box.height;
        card.style.setProperty("--ry", ((x - 0.5) * max).toFixed(2) + "deg");
        card.style.setProperty("--rx", ((0.5 - y) * max).toFixed(2) + "deg");
        card.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      });
    });
    card.addEventListener("pointerleave", () => {
      cancelAnimationFrame(frame);
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  }
}
