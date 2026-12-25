import { init } from "../src/greatshot.js";

const byId = id => document.getElementById(id);
const list = document.querySelector(".browser .gs-list");
const body = list.querySelector("tbody");
const selected = () => body.querySelector('[aria-selected="true"]');
const sources = document.querySelectorAll(".sources button");
const types = { SW: "Stopwatch", Obj: "Objective", Cmpgn: "Campaign", MpVote: "Map Voting", LMS: "LMS" };
// In server.features order. Captions are neutral, required and excluded.
const flags = [
  { symbol: "■", color: "#eee", captions: ["Full", "Full only", "Not full"] },
  { symbol: "🔒", color: "#ffc45c", captions: ["Password", "Requires password", "No password"] },
  { symbol: "FF", color: "#eee", captions: ["Friendly fire", "Friendly fire on", "No friendly fire"] },
  { symbol: "✚", color: "#aab571", captions: ["Max lives", "With max lives", "Without max lives"] },
  { symbol: "⊘", color: "#f54432", title: "Restricted weapons", captions: ["Restricted", "Weapon limits", "No weapon limits"] },
  { symbol: "➤", color: "#eee", captions: ["Antilag", "With antilag", "Without antilag"] },
  { symbol: "⚖", color: "#dec294", title: "Balanced teams", captions: ["Balanced", "Balanced only", "Unbalanced only"] },
  { symbol: "⚙", color: "#eee", captions: ["Bots", "With bots", "Without bots"] },
];

function flagIcon(symbol, color, title) {
  const icon = document.createElement("span");
  icon.className = "flag";
  if (symbol === "🔒") {
    icon.innerHTML = `<svg width="1em" height="1em" viewBox="0 0 16 16" fill="currentColor" role="img" aria-label="Password">
      <path d="M4 7V5a4 4 0 0 1 8 0v2h-2V5a2 2 0 0 0-4 0v2z"/>
      <path fill-rule="evenodd" d="M2 6h12v9H2zM7 9h2v3H7z"/>
    </svg>`;
  } else {
    icon.textContent = symbol;
  }
  icon.style.color = color;
  icon.title = title;
  return icon;
}

const filters = flags.map(({ symbol, color, captions, title = captions[0] }) => {
  const label = document.createElement("label");
  const input = document.createElement("input");
  const caption = document.createTextNode(captions[0]);
  input.type = "checkbox";
  input.className = "gs-check";
  input.dataset.gsTri = "0";
  const icon = flagIcon(symbol, color, title);
  icon.setAttribute("aria-hidden", "true");
  label.append(icon, input, caption);
  label.title = "Cycle through any, required and excluded";
  byId("flags").append(label);
  return { input, caption, captions };
});
init(byId("flags"));

// Demo server responses. Keep the plain table usable without the script.
const servers = new Map();
const mods = byId("mod").dataset.gsCycle.split("|").slice(1);
const colors = ["#54e7eb", "#ff5959", "#ff82e8", "#ffc451", "#76ec54", "#eee"];
for (const [i, row] of [...body.rows].entries()) {
  const [title, map, slots, mode, latency] = row.cells;
  const name = title.textContent;
  const [players, capacity] = slots.textContent.split("/").map(Number);
  const bots = Math.min(players, [0, 3, 5, 1, 0][i % 5]);
  const reserved = [5, 0, 2, 1][i % 4];
  const mod = i < mods.length ? mods[i] : "Legacy";
  const load = [22, 38, 51, 15, 20, 84, 18][i % 7];
  const features = [players === capacity, i % 7 === 3, i % 4 !== 2, i % 5 === 1,
    i % 3 !== 2, i % 6 !== 3, i % 3 === 0, bots > 0];

  const prefix = document.createElement("span");
  prefix.textContent = name.split(" ")[0];
  prefix.style.color = colors[i % colors.length];
  title.replaceChildren(prefix, name.slice(prefix.textContent.length));
  slots.innerHTML = `${players - bots}<small>(+${bots})/${capacity}</small>${reserved ? `<em>+${reserved}</em>` : ""}`;
  latency.style.color = load > 75 ? "#ff4646" : load > 40 ? "#ffe435" : "#51ff26";
  latency.title = `Server load: ${load}%`;
  const icons = row.insertCell();
  // The table shows the mod between max lives and weapon restrictions.
  for (let j = 1; j <= 6; j++) {
    if (j === 4) icons.append(flagIcon(mod[0], "#ff513b", mod));
    const { symbol, color, captions, title = captions[0] } = flags[j];
    const icon = flagIcon(symbol, color, title);
    if (!features[j]) icon.classList.add("flag-off");
    icons.append(icon);
  }
  const fav = document.createElement("input");
  fav.className = "gs-check";
  fav.type = "checkbox";
  fav.setAttribute("aria-label", `Favorite ${name}`);
  row.insertCell().append(fav);
  servers.set(row, { name, map: map.textContent, players, capacity, type: types[mode.textContent],
    mod, features, fav, local: i % 8 === 0, ping: Number(latency.textContent) });
}

const scenes = {
  "Quarry Road": "road", "Salt Harbour": "coast", "Mill Bridge": "bridge", "Signal Hill": "hills",
  "Rail Depot": "depot", "River Bend": "bridge", "Frost Line": "hills", "Old Town": "town",
  "Hill 42": "hills", "Night Train": "depot", "Stone Crossing": "bridge", "Ridge Road": "road",
  "Steel Works": "depot", "East Gate": "town", "Lighthouse": "coast", "Dry Creek": "road"
};
function updatePreview() {
  const map = servers.get(selected())?.map;
  const scene = scenes[map];
  byId("map-scene").setAttribute("href", scene ? "#" + scene : "#hills");
  byId("preview-name").textContent = scene ? map : "greatshot.css";
  document.querySelector(".levelshot").classList.toggle("is-empty", !scene);
}
list.addEventListener("gs-change", updatePreview);

function updateList() {
  for (const { input, caption, captions } of filters) {
    caption.data = captions[input.dataset.gsTri];
  }
  const source = byId("source").textContent;
  const search = byId("map-filter").value.trim().toLowerCase();
  const mode = byId("game-type").textContent;
  const mod = byId("mod").textContent;
  byId("source").dataset.source = source;
  sources.forEach(button => button.setAttribute("aria-pressed", button.textContent === source));
  let count = 0, total = 0, hasFavorites = false;
  for (const [row, server] of servers) {
    hasFavorites ||= server.fav.checked;
    const inSource = source === "Internet" || (source === "Local" ? server.local : server.fav.checked);
    if (inSource) total++;
    row.hidden = !inSource || !server.map.toLowerCase().includes(search)
      || (mode !== "All" && mode !== server.type) || (mod !== "All" && mod !== server.mod)
      || filters.some(({ input }, i) => input.indeterminate ? server.features[i] : input.checked && !server.features[i]);
    if (!row.hidden) count++;
  }
  const current = selected();
  const target = current && !current.hidden ? current : body.querySelector("tr:not([hidden])");
  for (const row of body.rows) {
    row.setAttribute("aria-selected", row === target);
    row.tabIndex = row === target ? 0 : -1;
  }
  updatePreview();
  byId("server-count").textContent = `Filtered/Total: ${count}/${total}`;
  byId("no-servers").hidden = count !== 0;
  byId("show-info").disabled = byId("show-join").disabled = !count;
  byId("delete-favs").disabled = !hasFavorites;
  byId("status").textContent = "";
}
function resetFilters(source) {
  byId("source").textContent = source;
  byId("game-type").textContent = byId("mod").textContent = "All";
  byId("map-filter").value = "";
  for (const { input } of filters) {
    input.checked = input.indeterminate = false;
    input.dataset.gsTri = "0";
  }
  list.scrollTop = 0;
  updateList();
}
sources.forEach(button => button.onclick = () => resetFilters(button.textContent));
byId("reset-filters").onclick = () => resetFilters("Internet");
byId("map-filter").oninput = updateList;
document.querySelector(".filter-options").addEventListener("gs-change", updateList);
body.addEventListener("change", updateList);
byId("delete-favs").onclick = () => {
  for (const server of servers.values()) server.fav.checked = false;
  updateList();
};
byId("refresh").onclick = byId("refresh-list").onclick = () => {
  for (const [row, server] of servers) row.cells[4].textContent = server.ping + Math.floor(Math.random() * 8);
  const sorted = list.querySelector('th[aria-sort]');
  if (sorted?.cellIndex === 4) {
    sorted.setAttribute("aria-sort", sorted.getAttribute("aria-sort") === "ascending" ? "descending" : "ascending");
    sorted.querySelector("button").click();
  }
  updateList();
  byId("status").textContent = "Server list refreshed.";
};
const connect = byId("connect");
byId("connect-ip").onclick = () => {
  connect.returnValue = "";
  connect.showModal();
};
connect.onclose = () => {
  if (connect.returnValue === "connect") byId("status").textContent = `Joining ${connect.querySelector("input").value}`;
};
updateList();

const passwordDialog = byId("password-required");
const passwordInput = passwordDialog.querySelector("input");
const passwordMask = passwordInput.nextElementSibling;
// Keep native password editing and render only the character count in ET's style.
passwordInput.oninput = () => { passwordMask.textContent = "*".repeat(passwordInput.value.length); };
passwordInput.onscroll = () => { passwordMask.scrollLeft = passwordInput.scrollLeft; };
passwordDialog.querySelector('button[type="button"]').onclick = () => passwordDialog.close();
const joinDialog = byId("join-server");
function joinServer(confirm) {
  const row = selected();
  const { name, features } = servers.get(row);
  const join = () => { byId("status").textContent = `Joining ${name}`; };
  if (features[1]) {
    passwordDialog.returnValue = "";
    passwordDialog.onclose = () => {
      passwordInput.value = passwordMask.textContent = "";
      if (passwordDialog.returnValue === "connect") join();
    };
    passwordDialog.showModal();
    return;
  }
  if (!confirm) return join();
  byId("join-message").textContent = `Join ${name} on ${row.cells[1].textContent}?`;
  joinDialog.returnValue = "";
  joinDialog.onclose = () => {
    if (joinDialog.returnValue === "join") join();
  };
  joinDialog.showModal();
}
list.addEventListener("gs-activate", () => joinServer(false));
byId("show-join").onclick = () => joinServer(true);
const info = byId("server-info");
const favorite = byId("favorite");
const names = ["Rook", "Marmot", "Ember", "Rye", "Bramble", "Ash", "Nightjar", "Quartz",
  "Kestrel", "Reed", "Pine", "Finch", "Radar", "Moss", "Piper", "Birch", "Swift", "Wren"];

// Simulate the server status response for the selected demo row.
function refreshInfo() {
  const row = selected();
  const { name, map, players, capacity, type, mod, features, fav } = servers.get(row);
  const ping = row.cells[4].textContent;
  const balance = Number(features[6]), password = Number(features[1]);
  byId("mod-version").textContent = mod === "Legacy" ? "v2.86.0" : "—";
  byId("mod-url").textContent = mod === "Legacy" ? "www.etlegacy.com" : "—";
  const address = name.toLowerCase().replaceAll(" ", "-") + ".example:27960";
  for (const [key, value] of Object.entries({ name, address, map, players, capacity, type, mod, balance, password })) {
    byId("server-" + key).textContent = value;
  }
  const roster = info.querySelector("tbody");
  roster.replaceChildren();
  names.slice(0, Number(players)).forEach((player, i) => {
    const tr = roster.insertRow();
    const latency = Number(ping) + Math.floor(Math.random() * 20);
    for (const value of [i, 80 - i * 4, latency, player]) tr.insertCell().textContent = value;
  });
  favorite.setAttribute("aria-pressed", fav.checked);
}
byId("show-info").onclick = () => {
  refreshInfo();
  info.showModal();
  info.querySelector(".gs-dialog__body").scrollTop = 0;
};
byId("info-refresh").onclick = () => {
  refreshInfo();
  const button = byId("info-refresh");
  button.textContent = "Updated";
  setTimeout(() => { button.textContent = "Refresh"; }, 900);
};
favorite.onclick = () => {
  const fav = servers.get(selected()).fav;
  fav.checked = !fav.checked;
  favorite.setAttribute("aria-pressed", fav.checked);
};
info.addEventListener("close", updateList);
