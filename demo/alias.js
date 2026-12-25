// ET: Legacy's g_color_table and ColorIndex (q_math.c and q_shared.h).
const palette = [
  "#000", "#f00", "#0f0", "#ff0", "#00f", "#0ff", "#f0f", "#fff",
  "#ff8000", "#808080", "#bfbfbf", "#bfbfbf", "#008000", "#808000", "#000080", "#800000",
  "#804000", "#ff991a", "#008080", "#800080", "#0080ff", "#8000ff", "#39c", "#cfc",
  "#063", "#ff0033", "#b31a1a", "#930", "#c93", "#993", "#ffffbf", "#ffff80",
];

const input = document.getElementById("name");
const preview = document.createElement("span");
preview.className = "gs-input alias-preview";
preview.setAttribute("aria-hidden", "true");
input.after(preview);

function syncScroll() {
  preview.scrollLeft = input.matches(":focus") ? input.scrollLeft : 0;
}

function renderAlias() {
  const parts = input.value.split(/(\^[!-\x5d_-~])/);
  preview.replaceChildren(parts[0]);
  for (let i = 1; i < parts.length; i += 2) {
    const code = document.createElement("span");
    code.className = "alias-code";
    code.textContent = parts[i];
    const run = document.createElement("span");
    const key = parts[i][1];
    if (key !== "*") run.style.color = palette[(key.charCodeAt(0) - 48) & 31];
    run.textContent = parts[i + 1];
    preview.append(code, run);
  }
  syncScroll();
}

input.addEventListener("input", renderAlias);
input.addEventListener("scroll", syncScroll);
input.addEventListener("focus", syncScroll);
input.addEventListener("blur", syncScroll);
renderAlias();
