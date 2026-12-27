// Zanbil: a string of lanterns, one for each member of the house. A tap asks Claude about the person's topic.
const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const GROUND = "#0B3640", WELL = "#17596A", INK = "#FFFFFF", GRAY = "#FFFFFFC7", LAMP = "#FFCF6B", DARK = "#2B1D00";
const RIGHT = { textAlign: "trailing", maxWidth: "infinity", frameAlign: "trailing" };
const HOUSE = [
  { key: "invent", word: "فكرة", name: "المخترع", icon: "lightbulb", does: "فكرة جديدة تتنفذ اليوم", ask: "أعطني فكرة واحدة جديدة وغير متوقعة. النقاط: وش هي، وأول خطوة اليوم، وأكبر خطر عليها." },
  { key: "umda", word: "خطة", name: "العمدة", icon: "list-checks", does: "ثلاث خطوات مرتبة لليوم", ask: "رتب لي ثلاث خطوات محددة أسويها اليوم، الأهم أول." },
  { key: "write", word: "منشور", name: "الكاتبة", icon: "pencil-simple", does: "نص قصير جاهز للنشر", ask: "اكتبي منشوراً قصيراً جاهزاً للنشر: العنوان جملة تشد، والنقاط ثلاث جمل متتابعة منه." },
  { key: "review", word: "نقد", name: "المدقق", icon: "seal-check", does: "ثلاث أسئلة صعبة قبل ما تكمل", ask: "كن ناقداً صريحاً: أعطني أهم ثلاث نقاط ضعف أو أسئلة صعبة لازم أجاوبها قبل ما أكمل." },
];
const who = key => HOUSE.find(h => h.key === key);
const SYSTEM = "أنت واحد من أهل بيت الزنبيل، فريق صغير يساعد صاحب البيت. اكتب بالعربية بلهجة سعودية بيضاء، بدون إيموجي وبدون مقدمات. لا تخترع أرقاماً أو مصادر. لا تكرر أي كلمة مرور أو رقم سري أو رقم هوية أو بطاقة. رد بـ JSON فقط بهذا الشكل: {\"head\":\"عنوان لا يزيد عن 24 حرفاً\",\"points\":[\"جملة لا تزيد عن 55 حرفاً\",\"جملة\",\"جملة\"]}";
const settingsOf = ctx => ctx.settings ?? Object.fromEntries(Object.entries(widget.settings).map(([key, s]) => [key, s.default]));
const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: INK, lineLimit: 1, ...RIGHT, ...o });
const cut = (s, n) => { s = String(s ?? "").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s\S*$/, "") + "…" : s; };

// The motif: a lantern on a string, lit when its owner gave the answer on show.
const lantern = (h, lit, w, tall) => Button({ action: "ask", args: { who: h.key }, label: h.word + " من " + h.name + (lit ? "، جوابه معروض" : "") },
  VStack({ spacing: 6, width: w },
    ZStack({ align: "top", width: 52, height: tall },
      Capsule({ fill: lit ? LAMP : WELL, width: 20, height: 12 }),
      RoundedRectangle({ radius: 16, fill: lit ? LAMP : WELL, width: 52, height: tall - 6, offset: { x: 0, y: 6 } }),
      Icon(h.icon, { font: 28, color: lit ? DARK : INK, width: 52, height: tall - 6, offset: { x: 0, y: 6 } })),
    Text(h.word, { font: 13, weight: "semibold", color: INK, lineLimit: 1 })));
const string = (ctx, w, tall = 54) => ZStack({ align: "top", width: w, height: tall + 34 },
  Path({ d: [["M", 0, 0.1], ["Q", 0.5, 1.5, 1, 0.1]], stroke: GRAY, lineWidth: 2, width: w, height: 14 }),
  HStack({ spacing: 0, width: w, offset: { x: 0, y: 8 } }, [...HOUSE].reverse().map(h => lantern(h, ctx.state.who === h.key, w / 4, tall))));
// The same lantern with its word inside, where height is short.
const small = (ctx, h) => { const lit = ctx.state.who === h.key, c = lit ? DARK : INK; return Button({ action: "ask", args: { who: h.key }, label: h.word + " من " + h.name + (lit ? "، جوابه معروض" : "") },
  ZStack({ align: "top", width: 64, height: 59 }, Capsule({ fill: lit ? LAMP : WELL, width: 24, height: 12 }), RoundedRectangle({ radius: 16, fill: lit ? LAMP : WELL, width: 64, height: 53, offset: { x: 0, y: 6 } }),
    VStack({ spacing: 2, width: 64, height: 53, offset: { x: 0, y: 6 } }, Icon(h.icon, { font: 17, color: c }), Text(h.word, { font: 13, weight: "semibold", color: c, lineLimit: 1, minScale: 0.8 })))); };

const HELLO = "ولّع فانوس";
const title = ctx => ctx.state.fail ? "ما وصل الجواب" : ctx.state.head || HELLO;
const topicOf = ctx => String(settingsOf(ctx).topic || "").trim();
const about = ctx => topicOf(ctx) ? "عن: " + topicOf(ctx) : "كل فانوس واحد من أهل البيت";
const lines = ctx => ctx.state.fail ? ["جرّب مرة ثانية بعد شوي"] : ctx.state.points;
const meta = ctx => { const h = who(ctx.state.who); return h && !ctx.state.fail ? h.name + (topicOf(ctx) ? " · " + topicOf(ctx) : "") : about(ctx); };
const roles = (font, gap, spread, brief) => VStack({ spacing: gap, maxWidth: "infinity", ...(spread ? { maxHeight: "infinity" } : {}) }, HOUSE.flatMap((h, i) => [i && spread ? Spacer({ minLength: 0 }) : null, HStack({ spacing: 12, maxWidth: "infinity" },
  brief ? t(h.does, font, "regular", { color: GRAY }) : VStack({ spacing: 6, maxWidth: "infinity" }, t(h.name, font, "semibold"), t(h.does, font, "regular", { color: GRAY })),
  Icon(h.icon, { font: 17, color: LAMP, width: 24 }))]));
const points = (ctx, font, gap, max) => VStack({ spacing: gap, maxWidth: "infinity" }, lines(ctx).map((p, i) => HStack({ align: "top", spacing: 12, maxWidth: "infinity" },
  t(p, font, "regular", { lineLimit: max, minScale: 0.86 }), ctx.state.fail ? null : Text(String(i + 1), { font, weight: "bold", color: LAMP, width: 12 }))));
const answer = (ctx, size) => VStack({ spacing: 6, maxWidth: "infinity" }, t(meta(ctx), 15, "regular", { color: GRAY }), t(title(ctx), size, "bold", { lineLimit: 2, minScale: 0.8, accentable: true }));
const past = (ctx, n) => VStack({ spacing: 8, maxWidth: "infinity" }, t("أجوبة قبلها", 17, "semibold"),
  ctx.state.log.slice(0, n).map((a, i) => Button({ action: "back", args: { i }, label: "الجواب " + (i + 1) + " من السابقة: " + a.head + " من " + (who(a.who)?.name ?? "") }, HStack({ spacing: 12, height: 32, maxWidth: "infinity" },
    t(a.head, 15, "regular"), Icon(who(a.who)?.icon ?? "lightbulb", { font: 17, color: LAMP, width: 24 })))));

widget = {
  layout: 2,
  settings: { topic: { title: "الموضوع", type: "text", default: "" } },
  initialState: { who: null, head: "", points: [], fail: false, log: [], n: 0 },
  leftOut: { small: ["back"], medium: ["back"], large: ["back"] },
  actions: {
    async ask(ctx, args) {
      const h = who(args?.who) ?? HOUSE[0], s = ctx.state, topic = topicOf(ctx);
      try {
        const old = [s.head, ...s.log.map(a => a.head)].filter(Boolean).slice(0, 6);
        const text = await claude.ask(h.ask + "\nالموضوع: " + (topic || "مشاريع ومحتوى لشخص يشتغل من جواله") + (old.length ? "\nلا تكرر هذي: " + old.join("، ") : ""), { system: SYSTEM, maxTokens: 500 });
        let r; try { r = JSON.parse(text.match(/\{[\s\S]*\}/)[0]); } catch { r = { head: h.word + " " + h.name, points: text.replace(/[{}\[\]"#*]/g, "").split("\n") }; }   // plain text still shows
        const pts = (Array.isArray(r.points) ? r.points : []).map(p => cut(p, 70)).filter(Boolean).slice(0, 3);
        if (!r.head || !pts.length) throw new Error("no answer in the reply");
        if (s.head) s.log = [{ who: s.who, head: s.head, points: s.points }, ...s.log].slice(0, 5);
        Object.assign(s, { who: h.key, head: cut(r.head, 34), points: pts, fail: false, n: s.n + 1 });
      } catch (e) { console.log(String(e?.message ?? e)); s.fail = true; }
    },
    async back(ctx, args) {
      const s = ctx.state, a = s.log[args?.i ?? 0];
      if (!a) return;
      s.log = [{ who: s.who, head: s.head, points: s.points }, ...s.log.filter(x => x !== a)].filter(x => x.head).slice(0, 5);
      Object.assign(s, { who: a.who, head: a.head, points: a.points, fail: false });
    },
  },
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const f = ctx.family, w = ctx.width - 40, s = ctx.state, fresh = !s.head && !s.fail;
    const root = { containerBackground: { linear: [GROUND, GROUND] }, tint: LAMP, color: INK, lineGap: 3, padding: 4, spacing: 0, ...FULL };
    if (f === "small") return VStack(root,
      t(fresh ? "فكرة لليوم" : title(ctx), 17, "bold", { lineLimit: 3, minScale: 0.8, accentable: true }), Spacer({ minLength: 0 }),
      Button({ action: "ask", args: { who: "invent" }, label: "فكرة من المخترع", margin: { horizontal: -4, bottom: -4 }, maxWidth: "infinity" },
        HStack({ spacing: 6, height: 36, maxWidth: "infinity", background: LAMP, cornerRadius: 12 }, Text(s.n ? "فكرة " + (s.n + 1) : "فكرة", { font: 15, weight: "semibold", color: DARK, lineLimit: 1 }), Icon("lamp-pendant", { font: 17, style: "fill", color: DARK }))));
    if (f === "medium") return HStack({ ...root, spacing: 16 },
      VStack({ spacing: 0, width: 132, height: 122, margin: { leading: -4 } }, HStack({ spacing: 4 }, small(ctx, HOUSE[1]), small(ctx, HOUSE[0])), Spacer({ minLength: 0 }), HStack({ spacing: 4 }, small(ctx, HOUSE[3]), small(ctx, HOUSE[2]))),
      VStack({ spacing: 6, maxWidth: "infinity", maxHeight: "infinity" }, t(title(ctx), 20, "bold", { lineLimit: 2, minScale: 0.8, accentable: true }), t(fresh ? about(ctx) : lines(ctx)[0], 15, "regular", { color: GRAY, lineLimit: 3, minScale: 0.86 }), Spacer({ minLength: 0 })));
    if (f === "extraWide") { const c = (w - 32) / 2; return HStack({ ...root, spacing: 32, align: "top" },
      VStack({ width: c, maxHeight: "infinity", spacing: 0 }, s.log.length > 1 ? past(ctx, 5) : roles(15, 0, true)),
      VStack({ width: c, maxHeight: "infinity", spacing: 0 }, string(ctx, c, 72), Spacer({ minLength: 8 }), answer(ctx, 28), Spacer({ minLength: 8 }), fresh ? t("الجواب ينزل هنا", 17, "regular", { color: GRAY }) : points(ctx, 15, 8, 2))); }
    if (f === "large") return VStack(root, string(ctx, w), Spacer({ minLength: 8 }), answer(ctx, 20), Spacer({ minLength: 8 }), fresh ? roles(15, 12, false, true) : points(ctx, lines(ctx).some(p => p.length > 54) ? 13 : 15, 8, 2), Spacer({ minLength: 0 }));
    return VStack(root, string(ctx, w, 64), Spacer({ minLength: 12 }), answer(ctx, 28), Spacer({ minLength: 12 }), fresh ? roles(15, 20) : points(ctx, 15, 12, 3), Spacer({ minLength: 12 }), s.log.length ? past(ctx, 3) : null);
  },
};
