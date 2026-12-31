// Nur die Anzeige wechselt die Sprache. Lokale Spielstände, Briefe und Wiederholungen bleiben sprachneutral.
(() => {
  const key = "tidewar-lang", url = new URL(location.href);
  let pref;
  try { pref = localStorage.getItem(key); } catch {}
  const lang = url.searchParams.get("lang");
  I18n.de = (lang == "de" || lang == "en" ? lang : pref) == "de";
  document.documentElement.lang = I18n.de ? "de" : "en";
  if (I18n.de) {
    document.title = "Tidewar – Taktik im Wechsel der Gezeiten";
    document.querySelector('meta[name="description"]').content = "Rundenbasierte Taktik auf See. Eine Seite zieht, die andere greift an. Die Gezeiten entscheiden, wer heimkommt.";
    document.getElementById("c").setAttribute("aria-label", "Schlachtfeld. Mit Q E A D Z C den Cursor bewegen, mit Eingabe auswählen.");
  }
  I18n.change = (next) => {
    if (next != "de" && next != "en" || next == document.documentElement.lang) return;
    const dest = new URL(location.href);
    // Ein Wechsel auf dem Titel darf einen früheren Sofortstart nicht erneut auslösen.
    for (const k of ["quick", "mission", "intro", "film", "lang"]) dest.searchParams.delete(k);
    try {
      localStorage.setItem(key, next);
      if (localStorage.getItem(key) != next) dest.searchParams.set("lang", next);
    } catch { dest.searchParams.set("lang", next); }
    // Die Menüseiten und das Handbuch legen viele Texte beim Laden einmalig an.
    location.replace(dest.href);
  };

  // Auch ältere Speicherstände enthalten bereits eingesetzte Einheiten, Namen und Zahlen.
  // Nur die festen Vorlagen der Kampagne sind Muster. Variablen werden nie als RegExp gelesen.
  if (!I18n.de) return;
  const dict = Object.assign(Object.create(null), DE_CAMPAIGN),
    templates = [],
    slot = /\{(nm|n|u|a|b)\}/g;
  for (const [en, de] of Object.entries(dict)) {
    const parts = en.split(slot);
    if (parts.length == 1) continue;
    const keys = [], pattern = parts.map((p, i) => {
      if (!(i % 2)) return p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      keys.push(p);
      return "(.{1,100}?)";
    }).join("");
    templates.push({ start: parts[0], re: new RegExp("^" + pattern + "$"), keys, de });
  }
  I18n.t = (s) => {
    if (!s || typeof s != "string") return s;
    const exact = dict[s] ?? DE_DATA[s] ?? DE_GAME[s];
    if (typeof exact == "string") return exact;
    for (const { start, re, keys, de } of templates) {
      if (!s.startsWith(start)) continue;
      const match = re.exec(s);
      if (match) return de.replace(slot, (_, key) => {
        const val = match[keys.indexOf(key) + 1];
        if (key == "u") {
          const unit = Object.values(UN).find((u) => u.n.toLowerCase() == val);
          return unit ? DE_DATA[unit.n] || unit.n : val;
        }
        return dict[val] ?? (Object.hasOwn(DE_DATA, val) ? DE_DATA[val] : val);
      });
    }
    return s;
  };
})();
