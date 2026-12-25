// ET: Legacy quick messages in number order, with their letter shortcuts.
const menus = {
  "Message": [
    ["S", "Statements"],
    ["R", "Requests"],
    ["C", "Commands"],
    ["T", "Talk"],
    ["G", "Global"],
    ["F", "Function"],
    ["O", "Objectives"],
  ],
  "Statements": [
    ["P", "Path Cleared."],
    ["W", "Enemy Weak!"],
    ["C", "All Clear"],
    ["I", "Incoming"],
    ["F", "Fire In The Hole!"],
    ["D", "I'm Defending."],
    ["A", "I'm Attacking."],
    ["", "Taking Fire!"],
    ["M", "Mines Cleared"],
    ["E", "Enemy Disguised"],
  ],
  "Requests": [
    ["M", "Need Medic!"],
    ["A", "Need Ammo!"],
    ["B", "Need Backup!"],
    ["E", "Need Engineer!"],
    ["C", "Cover Me!"],
    ["H", "Hold Fire!"],
    ["W", "Where To?"],
    ["O", "Need Covert Ops!"],
  ],
  "Commands": [
    ["F", "Follow Me!"],
    ["G", "Let's Go!"],
    ["M", "Move!"],
    ["C", "Clear The Path!"],
    ["O", "Defend Objective!"],
    ["D", "Disarm Dynamite!"],
    ["N", "Clear Mines!"],
    ["R", "Reinforce Offense"],
    ["E", "Reinforce Defense"],
  ],
  "Talk": [
    ["Y", "Yes"],
    ["N", "No"],
    ["T", "Thanks"],
    ["W", "Welcome"],
    ["S", "Sorry"],
    ["O", "Oops"],
  ],
  "Global": [
    ["Y", "Yes"],
    ["N", "No"],
    ["W", "Enemy Weak"],
    ["H", "Hi"],
    ["B", "Bye"],
    ["S", "Great Shot"],
    ["C", "Cheer"],
    ["G", "More Globals"],
  ],
  "More Globals": [
    ["T", "Thanks"],
    ["W", "Welcome"],
    ["O", "Oops"],
    ["S", "Sorry"],
    ["H", "Hold Fire!"],
    ["G", "Good Game"],
  ],
  "Objectives": [
    ["A", "Command Acknowledged"],
    ["D", "Command Declined"],
    ["C", "Command Completed"],
    ["P", "Destroy Primary Objective"],
    ["S", "Destroy Secondary Objective"],
    ["X", "Destroy Construction"],
    ["M", "Commencing Construction"],
    ["R", "Repair Vehicle"],
    ["V", "Disable Vehicle"],
    ["E", "Escort Vehicle"],
  ],
};

const items = document.getElementById("voice-items");
const letters = document.getElementById("voice-letters");
const back = document.getElementById("voice-back");
const preview = document.getElementById("voice-preview");
const path = ["Message"];

function render() {
  const menu = path.at(-1);
  items.replaceChildren();
  items.setAttribute("role", "group");
  items.setAttribute("aria-label", menu);
  back.disabled = path.length === 1;
  menus[menu].forEach(([letter, label], index) => {
    // Taking Fire appears only in the numbered menu.
    const key = letters.checked ? letter : String((index + 1) % 10);
    if (!key) return;
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = key + ". " + label;
    button.setAttribute("aria-keyshortcuts", key);
    button.onclick = () => {
      if (Object.hasOwn(menus, label)) {
        path.push(label);
        preview.value = "";
      } else {
        const channel = path.includes("Global") ? "Global" : "Team";
        preview.value = channel + " — " + (label === "Function" ? "I'm a Medic!" : label);
        path.length = 1;
      }
      render();
      items.firstElementChild.focus();
    };
    items.append(button);
  });
}

back.onclick = () => {
  const previous = path.pop();
  render();
  const index = menus[path.at(-1)].findIndex(([, label]) => label === previous);
  items.children[index].focus();
};

items.addEventListener("keydown", event => {
  if (event.ctrlKey || event.altKey || event.metaKey || event.repeat) return;
  const key = event.key.toUpperCase();
  if (key === "ESCAPE") back.click();
  else if (/^[A-Z0-9]$/.test(key)) items.querySelector(`[aria-keyshortcuts="${key}"]`)?.click();
});

letters.onchange = render;
render();
