// Die vier Aufnahmen laufen auf der Live-Uhr. Der Offline-Test in score.test.mjs misst die Partitur.
import { test } from "node:test";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { join } from "node:path";
import { launch, ROOT, serve, sleep } from "./lib/chrome.mjs";

async function game(url, file, run) {
  const b = await launch({ w: 1000, h: 700, file, args: ["--mute-audio"] }), p = b.page;
  try {
    // Auch beim Warten auf das erste Bild darf die Abfrage keine Eingabe vortäuschen.
    const send = p.c.send;
    p.c.send = (m, q) => send(m, m == "Runtime.evaluate" ? { ...q, userGesture: false } : q);
    await p.goto(url);
    await p.waitFor("window.frames_ > 5 && !!document.querySelector('#boot.off')", 45000);
    await run(p);
    assert.deepEqual(p.errors, []);
  } finally {
    await b.close();
  }
}

test("Doppelklick: Titel, Figuren, Planung, Gefecht und Wiedereinstieg laufen auf einem Mischpult", async () => {
  await game(pathToFileURL(join(ROOT, "tidewar/index.html")).href, true, async (p) => {
    await p.waitFor("Snd.live?.ctx.state == 'running'", 6000);
    await p.waitFor("Score.title == 'Keeper’s Point' && Score.at('title') > 0.3", 30000);
    assert.equal(await p.eval("Score.lab.cur.record.src.loop"), true);
    assert.ok(Math.abs((await p.eval("Score.lab.cur.record.src.buffer.duration")) - 92) < 0.1);
    // Vor den Effekten abhören: Eine falsche Leitung würde trotz korrektem Titel hier durchfallen.
    await p.eval(`{
      window.an = Snd.ctx.createAnalyser();
      Snd.live.bus.music.connect(an);
      window.sea = Snd.ctx.createAnalyser();
      Snd.live.bus.amb.connect(sea);
      window.peak = (meter = an) => {
        const a = new Float32Array(meter.fftSize);
        meter.getFloatTimeDomainData(a);
        return Math.max(...a.map(Math.abs));
      };
    }`);
    await p.waitFor("peak() > .001");
    const levels = () => p.eval("[...Snd.live.vol.amb, ...Snd.live.vol.sfx, ...Snd.live.vol.ui].map(n => n.gain.value)");
    assert.ok((await levels()).every((g) => g < .0001));
    assert.ok(await p.eval("Snd.volume('amb') > 0"));
    await p.eval("Snd.duck(.1, 1)");
    await sleep(180);
    assert.equal(await p.eval("Snd.live.duck.gain.value"), 1);
    await p.eval("Snd.volume('music', 0)");
    await p.waitFor("peak() < .00001");
    await p.eval("Snd.volume('music', 0.8)");
    await p.waitFor("peak() > .001");
    await p.eval("Score.ready().then(() => 1)");
    const heard = async (name, id, duration) => {
      await p.waitFor(`Score.lab.cur?.record?.id == "${id}" && Score.at("${name}") > .4 && peak() > .001`);
      assert.ok(Math.abs((await p.eval("Score.lab.cur.record.src.buffer.duration")) - duration) < 0.1);
    };
    // Die Vorführung würde mit ihrer nächsten Phase wieder das Titelstück verlangen.
    await p.eval("App.play({ mode: 'ai', map: 'k1', me: 1, lvl: 2, opt: Sim.tame({ seed: 5 }) }); 0");
    await p.waitFor("Game.phase == 'plan' && Score.title == 'Kurs Nordwest' && Score.at('plan') > .5");
    await p.waitFor("peak(sea) > .00001", 15000);
    const at = await p.eval("Score.at('plan')");
    await p.eval("Score.cue('battle')");
    await p.waitFor("Score.at('battle') > .3");
    await p.eval("Score.cue('plan')");
    await heard("plan", "course", 54);
    assert.ok((await p.eval("Score.lab.cur.record.offset")) >= at);
    // Mit derselben Phase, aber anderer Runde laden. Auch ohne Gefecht muss die Musik umschalten.
    await p.eval(`{
      const M = Gen.list.find((x) => x.make().T.some((t) => t.t == "P")).make();
      const S = Sim.create(M, Sim.tame({ seed: 5 }));
      S.rd = 2;
      void Game.start({ mode: "ai", S, me: 1, lvl: 2, name: "Quay" });
    }`);
    await heard("plan", "pilots", 52.5);
    await p.eval(`{
      const S = Sim.clone(Game.S);
      S.rd = 11;
      void Game.start({ mode: "ai", S, me: 1, lvl: 2, name: "Quay" });
    }`);
    await heard("night", "depth", 44.2);
    await p.eval("App.leave(); 0");
    await heard("title", "keeper", 92);
    await p.waitFor("peak(sea) < .000001");
    assert.ok(await p.eval("Snd.volume('amb') > 0"));
    await p.eval("Score.stop(0)");
    await p.waitFor("!Score.lab.ending.length && peak() < .0001");
  });
});

test("Webserver: stumm ohne Aufnahme, späte Antwort und unlesbare MP3 stören den Wechsel nicht", async () => {
  const asked = [];
  const srv = await serve(ROOT, { own(path) {
    if (path.includes("/music/")) asked.push(path);
    if (path.endsWith("/depth.js")) return 'document.currentScript.mp3 = "AAAA";';
    return null;
  } });
  try {
    await game(srv.url + "tidewar/index.html?quick=k1", false, async (p) => {
      await p.eval("Snd.volume('music', 0); Snd.on(); Score.ready().then(() => 1)");
      await p.waitFor("Score.at('plan') > .2");
      assert.deepEqual(asked, []);
      await p.eval("Snd.volume('music', .7)");
      await p.waitFor("Score.title == 'Kurs Nordwest'");
      await p.eval("Score.cue('title'); Score.cue('camp')");
      await p.waitFor("Score.at('camp') > .4 && Score.title == 'Die Lotsen'");
      await sleep(300);
      assert.equal(await p.eval("Score.title"), "Die Lotsen");
      await p.eval("Score.cue('night')");
      await p.waitFor("Score.at('night') > .3 && Score.title == 'Black Water'");
      assert.ok(asked.some((x) => x.endsWith("/depth.js")));
      assert.equal(await p.eval("document.querySelectorAll('script[src*=\"/music/\"]').length"), 0);
    });
  } finally {
    srv.close();
  }
});
