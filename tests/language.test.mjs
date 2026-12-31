// Anzeige und gespeicherter Spielzustand dürfen nie voneinander abhängen.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { scene } from "./lib/player.mjs";
import { sleep } from "./lib/chrome.mjs";

const source = (k) => readFileSync(new URL("../tidewar/js/" + k + ".js", import.meta.url), "utf8");
const init = (lang) => {
  const scripts = ["data", "de-campaign", "de-game", "lang", "de-data", "hex", "rules", "map", "mapgen",
    "sim", "plan", "ai", "campaign", "net"].map(source).join("\n");
  const boot = new Function("document", "location", "localStorage",
    scripts + "\nreturn { I18n, UN, CO, TR, WX, Net, Campaign, Sim, DE_CAMPAIGN };");
  return boot({ documentElement: {}, querySelector: () => ({}), getElementById: () => ({ setAttribute() {} }) },
    { href: "file:///tidewar/index.html?lang=" + lang }, null);
};

test("Beide Sprachen lesen dieselben Missionen und erzeugen dieselben Netzprüfsummen", () => {
  const a = init("en"), b = init("de"), t = b.I18n.t;
  assert.equal(a.I18n.t("Low Light"), "Low Light");
  assert.equal(t("Low Light"), "Dämmerlicht");
  assert.equal(t("Borrowed Road"), "Geliehene Straße");
  assert.equal(t("The trooper crew painted a name on the side. Echo. Is that allowed?"),
    "Schütze: Da steht jetzt ein Name an der Seite. Echo. Ist das erlaubt?");
  assert.match(t("Clear the battery (two squads still there)"), /zwei Trupps/);
  assert.match(t("Skylifters to the headland, then. It's sand all the way, and it's dry from round 4 to 7."), /Runde 4 bis 7/);
  for (const m of a.Campaign.list) {
    const make = (g) => {
      const { M, opt } = g.Campaign.get(m.id).make({});
      return g.Sim.create(M, { ...opt, seed: 777 });
    };
    const en = make(a), de = make(b);
    assert.equal(a.Net.print(en), b.Net.print(de), m.id);
    assert.equal(de.n, en.n);
    assert.ok(Object.hasOwn(b.DE_CAMPAIGN, m.n), m.n);
    for (const lines of [m.brief, ...Object.values(m.talk || {}), m.lose, m.win])
      if (Array.isArray(lines))
        for (const row of lines) {
          const [who, line] = Array.isArray(row) ? row : [row.who, row.t];
          if (typeof line == "string" && !["@", "?"].includes(who) && line.includes(" "))
            assert.ok(Object.hasOwn(b.DE_CAMPAIGN, line) || t(line) != line, line);
        }
  }
  assert.equal(t("unbekannter Name"), "unbekannter Name");
});

scene("Sprachwahl auf dem Titel bleibt lokal erhalten und lässt die Partie unangetastet", { file: true }, async (P) => {
  await P.open("view=2d");
  const swap = async (k) => {
    await P.click('.m-lang [data-k="' + k + '"]');
    await sleep(350);
    await P.until(`document.documentElement.lang == "${k}" && window.frames_ > 3 && Menu.page == "title"`, 12000);
    assert.equal(await P.eval('document.querySelector(".m-lang [aria-pressed=true]").dataset.k'), k);
  };
  const motto = () => P.text(".m-mast p");
  assert.equal(await motto(), "Twice a day the sea leaves the door open.");
  await swap("de");
  assert.equal(await motto(), "Zweimal am Tag macht das Meer den Weg frei.");
  await P.open("view=2d&mission=light");
  await P.plan();
  assert.equal(await P.eval("I18n.de"), true);
  assert.match(await P.text("#hud"), /Runde/);
  const state = "JSON.stringify(Save.last().S)";
  await P.until("!!Save.last()");
  const old = await P.eval(state);
  await P.open("view=2d");
  assert.match(await P.text(".m-toc"), /Dämmerlicht/);
  await swap("en");
  assert.match(await P.text(".m-toc"), /Low Light/);
  assert.equal(await P.eval(state), old);
});
