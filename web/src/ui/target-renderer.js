// SPDX-License-Identifier: LicenseRef-KRB-Source-Available
// Copyright (c) 2026 Khemraj Bhattarai
export function createTargetRenderer(document, target) {
  let renderedText = null;
  let renderedBlind = null;
  let spans = [];
  let previousClasses = [];

  return function renderTarget(text, states, typedUnitCount, blind) {
    const reset = text !== renderedText || blind !== renderedBlind;
    if (reset) {
      renderedText = text;
      renderedBlind = blind;
      spans = [];
      previousClasses = [];
      target.replaceChildren();
    }

    while (spans.length < states.length) {
      const span = document.createElement("span");
      span.textContent = blind ? "•" : states[spans.length].unit;
      spans.push(span);
      previousClasses.push(null);
      target.append(span);
    }
    while (spans.length > states.length) {
      target.removeChild(spans[spans.length - 1]);
      spans.pop();
      previousClasses.pop();
    }

    for (let i = 0; i < states.length; i += 1) {
      const state = states[i];
      const classes = ["unit"];
      if (!blind) {
        if (state.status === "correct") classes.push("done");
        if (state.status === "wrong") classes.push("wrong");
        if (i === typedUnitCount) classes.push("current");
      }
      const className = classes.join(" ");
      if (previousClasses[i] !== className) {
        spans[i].className = className;
        previousClasses[i] = className;
      }
    }
  };
}
