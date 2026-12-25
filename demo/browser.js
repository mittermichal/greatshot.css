import { init } from "../src/greatshot.js";

const byId = id => document.getElementById(id);
const list = document.querySelector(".browser .gs-list");
const body = list.querySelector("tbody");
const selected = () => body.querySelector('[aria-selected="true"]');
const sources = document.querySelectorAll(".sources button");
const types = { SW: "Stopwatch", Obj: "Objective", Cmpgn: "Campaign", MpVote: "Map Voting", LMS: "LMS" };
const flags = ["Full", "Password", "Friendly fire", "Max lives", "Restricted", "Antilag", "Balanced", "Bots"];
const filters = flags.map(name => {
  const label = document.createElement("label");
  const input = document.createElement("input");
  input.type = "checkbox";
  input.className = "gs-check";
  input.dataset.gsTri = "0";
  label.append(input, name);
  label.title = "Cycle through any, required and excluded";
  byId("flags").append(label);
  return input;
});
init(byId("flags"));

// Demo server responses. Keep the plain table usable without the script.
const servers = new Map();
const mods = byId("mod").dataset.gsCycle.split("|").slice(1);
const colors = ["#54e7eb", "#ff5959", "#ff82e8", "#ffc451", "#76ec54", "#eee"];
const symbols = ["◆", "FF", "✚", "", "⊘", "➤", "⚖"];
const descriptions = ["Password", "Friendly fire", "Max lives", "Mod", "Restricted weapons", "Antilag", "Balanced teams"];
const inks = ["#ffc45c", "#eee", "#aab571", "#ff513b", "#f54432", "#eee", "#dec294"];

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
  const enabled = [...features.slice(1, 4), true, ...features.slice(4, 7)];
  enabled.forEach((on, j) => {
    const icon = document.createElement("span");
    icon.className = on ? "flag" : "flag flag-off";
    icon.textContent = j === 3 ? mod[0] : symbols[j];
    icon.style.color = inks[j];
    icon.title = j === 3 ? mod : descriptions[j];
    icons.append(icon);
  });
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
      || filters.some((input, i) => input.indeterminate ? server.features[i] : input.checked && !server.features[i]);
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
  for (const input of filters) {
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

document.addEventListener("gs-activate", (e) => { byId("status").textContent = `Joining ${e.detail.value}`; });
const joinDialog = byId("join-server");
byId("show-join").onclick = () => {
  const row = selected();
  const name = row.cells[0].textContent;
  byId("join-message").textContent = `Join ${name} on ${row.cells[1].textContent}?`;
  joinDialog.returnValue = "";
  joinDialog.onclose = () => {
    if (joinDialog.returnValue === "join") byId("status").textContent = `Joining ${name}`;
  };
  joinDialog.showModal();
};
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
