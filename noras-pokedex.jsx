import { useState, useEffect } from "react";

const TOTAL = 1025;
const BATCH = 50;

const GENERATIONS = [
  { label: "All",      start: 1,   end: 1025 },
  { label: "Gen I",    start: 1,   end: 151  },
  { label: "Gen II",   start: 152, end: 251  },
  { label: "Gen III",  start: 252, end: 386  },
  { label: "Gen IV",   start: 387, end: 493  },
  { label: "Gen V",    start: 494, end: 649  },
  { label: "Gen VI",   start: 650, end: 721  },
  { label: "Gen VII",  start: 722, end: 809  },
  { label: "Gen VIII", start: 810, end: 905  },
  { label: "Gen IX",   start: 906, end: 1025 },
];

const TYPE_COLORS = {
  normal: "#A8A878", fire: "#F08030", water: "#6890F0",
  electric: "#F8D030", grass: "#78C850", ice: "#98D8D8",
  fighting: "#C03028", poison: "#A040A0", ground: "#E0C068",
  flying: "#A890F0", psychic: "#F85888", bug: "#A8B820",
  rock: "#B8A038", ghost: "#705898", dragon: "#7038F8",
  dark: "#705848", steel: "#B8B8D0", fairy: "#EE99AC",
};

const TYPE_ICONS = {
  normal: "⚪", fire: "🔥", water: "💧", electric: "⚡",
  grass: "🌿", ice: "❄️", fighting: "🥊", poison: "☠️",
  ground: "🌍", flying: "🦅", psychic: "🔮", bug: "🐛",
  rock: "🪨", ghost: "👻", dragon: "🐉", dark: "🌑",
  steel: "⚙️", fairy: "✨",
};

const STAT_COLORS = {
  "hp": "#FF5959", "attack": "#F5AC78", "defense": "#FAE078",
  "special-attack": "#9DB7F5", "special-defense": "#A7DB8D", "speed": "#FA92B2",
};

const STAT_LABELS = {
  "hp": "HP", "attack": "ATK", "defense": "DEF",
  "special-attack": "SP.ATK", "special-defense": "SP.DEF", "speed": "SPD",
};

const SPECIAL_NAMES = {
  "nidoran-f": "Nidoran♀", "nidoran-m": "Nidoran♂",
  "mr-mime": "Mr. Mime", "farfetch-d": "Farfetch'd",
  "ho-oh": "Ho-Oh", "mime-jr": "Mime Jr.",
  "porygon-z": "Porygon-Z", "mr-rime": "Mr. Rime",
  "type-null": "Type: Null", "jangmo-o": "Jangmo-o",
  "hakamo-o": "Hakamo-o", "kommo-o": "Kommo-o",
  "tapu-koko": "Tapu Koko", "tapu-lele": "Tapu Lele",
  "tapu-bulu": "Tapu Bulu", "tapu-fini": "Tapu Fini",
  "flabebe": "Flabébé", "great-tusk": "Great Tusk",
  "scream-tail": "Scream Tail", "brute-bonnet": "Brute Bonnet",
  "flutter-mane": "Flutter Mane", "slither-wing": "Slither Wing",
  "sandy-shocks": "Sandy Shocks", "iron-treads": "Iron Treads",
  "iron-bundle": "Iron Bundle", "iron-hands": "Iron Hands",
  "iron-jugulis": "Iron Jugulis", "iron-moth": "Iron Moth",
  "iron-thorns": "Iron Thorns", "wo-chien": "Wo-Chien",
  "chien-pao": "Chien-Pao", "ting-lu": "Ting-Lu",
  "chi-yu": "Chi-Yu", "roaring-moon": "Roaring Moon",
  "iron-valiant": "Iron Valiant", "walking-wake": "Walking Wake",
  "iron-leaves": "Iron Leaves",
};

function formatName(raw) {
  if (SPECIAL_NAMES[raw]) return SPECIAL_NAMES[raw];
  return raw.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

function sprite(id) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
}

function artwork(id) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
}

function pad(id) {
  return "#" + String(id).padStart(4, "0");
}

async function fetchOne(id) {
  try {
    const r = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
    if (!r.ok) return null;
    const d = await r.json();
    return {
      id: d.id,
      name: formatName(d.name),
      raw: d.name,
      types: d.types.map(t => t.type.name),
      stats: d.stats.map(s => ({ name: s.stat.name, val: s.base_stat })),
    };
  } catch { return null; }
}

function flattenChain(node, depth = 0, out = []) {
  const id = parseInt(node.species.url.split("/").filter(Boolean).pop());
  if (!out[depth]) out[depth] = [];
  out[depth].push({ id, name: formatName(node.species.name) });
  node.evolves_to.forEach(n => flattenChain(n, depth + 1, out));
  return out;
}

// ─── Sub-components ────────────────────────────────────────────

function Pokeball({ size = 80, spin = false }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: "linear-gradient(180deg, #cc0000 50%, #fff 50%)",
      border: `${size * 0.07}px solid #000`,
      animation: spin ? "spin 0.8s linear infinite" : "none",
      position: "relative",
      boxShadow: "0 0 30px rgba(0,0,0,0.5)",
      flexShrink: 0,
    }}>
      <div style={{ position: "absolute", top: "50%", left: 0, right: 0, height: size * 0.07, background: "#000", transform: "translateY(-50%)" }} />
      <div style={{ position: "absolute", top: "50%", left: "50%", width: size * 0.27, height: size * 0.27, background: "#fff", border: `${size * 0.06}px solid #000`, borderRadius: "50%", transform: "translate(-50%, -50%)" }} />
    </div>
  );
}

function TypeBadge({ type }) {
  return (
    <span style={{
      padding: "7px 16px", borderRadius: 999,
      background: TYPE_COLORS[type] || "#888",
      color: "#fff", fontWeight: 900, fontSize: 13,
      display: "inline-flex", alignItems: "center", gap: 6,
      boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
    }}>
      {TYPE_ICONS[type]} {type.charAt(0).toUpperCase() + type.slice(1)}
    </span>
  );
}

function StatBar({ stat }) {
  const pct = Math.min((stat.val / 255) * 100, 100);
  const color = STAT_COLORS[stat.name] || "#4db8ff";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ color: "#888", fontSize: 9, width: 58, flexShrink: 0, textTransform: "uppercase" }}>
        {STAT_LABELS[stat.name] || stat.name}
      </div>
      <div style={{ color: "#4db8ff", fontSize: 11, fontWeight: 700, width: 28, textAlign: "right", flexShrink: 0 }}>
        {stat.val}
      </div>
      <div style={{ flex: 1, background: "#1a1a1a", borderRadius: 999, height: 8, overflow: "hidden" }}>
        <div style={{ height: "100%", borderRadius: 999, background: color, width: `${pct}%`, transition: "width 0.8s ease" }} />
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={{ background: "#2a2a2a", borderRadius: 12, padding: 16, border: "2px solid #444", marginTop: 14, boxShadow: "inset 0 2px 8px rgba(0,0,0,0.5)" }}>
      <div style={{ fontSize: 16, fontWeight: 900, textAlign: "center", marginBottom: 12, color: "#4db8ff", textShadow: "0 0 8px rgba(77,184,255,0.5)" }}>
        {title}
      </div>
      {children}
    </div>
  );
}

function PokemonCard({ p, seen, fav, onClick }) {
  const [hovered, setHovered] = useState(false);
  const border = fav ? "#FFD700" : seen ? "#4db8ff" : "#333";
  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: "linear-gradient(to bottom, #1a1a1a, #0d0d0d)",
        borderRadius: 12, padding: 16, textAlign: "center",
        cursor: "pointer",
        transition: "all 0.3s cubic-bezier(0.4,0,0.2,1)",
        boxShadow: hovered ? "0 16px 32px rgba(0,0,0,0.4)" : "inset 0 2px 4px rgba(255,255,255,0.1), 0 8px 16px rgba(0,0,0,0.5)",
        border: `3px solid ${border}`,
        position: "relative",
        transform: hovered ? "translateY(-12px) rotate(-2deg) scale(1.1)" : "none",
      }}
    >
      <div style={{ position: "absolute", top: 8, left: 8, right: 8, bottom: 8, background: "#2a2a2a", borderRadius: 6, zIndex: 0 }} />
      {seen && <div style={{ position: "absolute", top: 5, right: 8, color: "#4db8ff", fontSize: 13, fontWeight: 900, zIndex: 2 }}>✓</div>}
      <div style={{ fontSize: 9, color: "#555", position: "relative", zIndex: 1, marginBottom: 2 }}>{pad(p.id)}</div>
      <img
        src={sprite(p.id)} alt={p.name} loading="lazy"
        onError={e => { e.target.onerror = null; e.target.src = artwork(p.id); }}
        style={{ width: 96, height: 96, imageRendering: "pixelated", objectFit: "contain", position: "relative", zIndex: 1, filter: "brightness(1.1)" }}
      />
      <div style={{ fontSize: 12, fontWeight: 700, color: "#4db8ff", marginTop: 6, position: "relative", zIndex: 1, textShadow: "0 0 5px rgba(77,184,255,0.5)", lineHeight: 1.3 }}>
        {p.name}
      </div>
    </div>
  );
}

function EvoStage({ p, seen, onSelect }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      onClick={() => onSelect(p.id)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        textAlign: "center", background: "#1a1a1a", borderRadius: 10,
        padding: "10px 12px", cursor: "pointer", transition: "all 0.3s",
        border: seen ? "3px solid #00ff00" : "2px solid #333",
        boxShadow: seen ? "0 0 15px rgba(0,255,0,0.5)" : hovered ? "0 8px 16px rgba(77,184,255,0.3)" : "none",
        transform: hovered ? "translateY(-5px) scale(1.05)" : "none",
        borderColor: seen ? "#00ff00" : hovered ? "#4db8ff" : "#333",
        position: "relative",
      }}
    >
      {seen && (
        <div style={{ position: "absolute", top: 4, right: 4, background: "#00ff00", color: "#000", width: 18, height: 18, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 900, fontSize: 11 }}>✓</div>
      )}
      <img
        src={sprite(p.id)} alt={p.name}
        onError={e => { e.target.onerror = null; e.target.src = artwork(p.id); }}
        style={{ width: 75, height: 75, imageRendering: "pixelated", objectFit: "contain" }}
      />
      <div style={{ color: "#4db8ff", fontSize: 11, fontWeight: 700, marginTop: 6 }}>{p.name}</div>
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────

export default function NoraDex() {
  const [allPokemon, setAllPokemon]     = useState([]);
  const [loading, setLoading]           = useState(true);
  const [progress, setProgress]         = useState({ count: 0, frac: 0 });
  const [seen, setSeen]                 = useState({});
  const [favorites, setFavorites]       = useState({});
  const [search, setSearch]             = useState("");
  const [selectedGen, setSelectedGen]   = useState(0);
  const [modal, setModal]               = useState(null);       // pokemon obj
  const [details, setDetails]           = useState(null);       // { desc, stages }
  const [detailsLoading, setDL]         = useState(false);

  // Inject fonts + keyframes once
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Press+Start+2P&display=swap');
      @keyframes spin    { to { transform: rotate(360deg); } }
      @keyframes float   { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
      @keyframes fadeIn  { from { opacity: 0; } to { opacity: 1; } }
      @keyframes bounceIn {
        0%   { transform: scale(0); opacity: 0; }
        55%  { transform: scale(1.08); }
        100% { transform: scale(1); opacity: 1; }
      }
      * { box-sizing: border-box; }
      ::-webkit-scrollbar       { width: 10px; }
      ::-webkit-scrollbar-track { background: #0d0d0d; }
      ::-webkit-scrollbar-thumb { background: #4db8ff; border-radius: 10px; }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  // Fetch all Pokémon in batches
  useEffect(() => {
    let cancelled = false;
    async function load() {
      const result = [];
      for (let start = 1; start <= TOTAL; start += BATCH) {
        if (cancelled) return;
        const end = Math.min(start + BATCH - 1, TOTAL);
        const ids = Array.from({ length: end - start + 1 }, (_, i) => start + i);
        const batch = await Promise.all(ids.map(fetchOne));
        result.push(...batch.filter(Boolean));
        if (!cancelled) {
          setProgress({ count: end, frac: end / TOTAL });
          setAllPokemon(prev => {
            // merge and sort
            const map = new Map(prev.map(p => [p.id, p]));
            batch.filter(Boolean).forEach(p => map.set(p.id, p));
            return Array.from(map.values()).sort((a, b) => a.id - b.id);
          });
        }
      }
      if (!cancelled) setLoading(false);
    }
    load();
    return () => { cancelled = true; };
  }, []);

  // Keyboard close
  useEffect(() => {
    const handler = e => { if (e.key === "Escape") setModal(null); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // Open modal + fetch details
  async function openModal(p) {
    setModal(p);
    setDetails(null);
    setDL(true);
    try {
      const sr = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${p.id}`);
      const sp = await sr.json();
      const entry = sp.flavor_text_entries.find(e => e.language.name === "en");
      const desc  = entry ? entry.flavor_text.replace(/[\f\n\r]/g, " ").replace(/\s+/g, " ").trim() : "";
      let stages = null;
      if (sp.evolution_chain?.url) {
        const er = await fetch(sp.evolution_chain.url);
        const ed = await er.json();
        stages = flattenChain(ed.chain);
      }
      setDetails({ desc, stages });
    } catch { setDetails({ desc: "", stages: null }); }
    setDL(false);
  }

  function toggleSeen(id) {
    setSeen(prev => { const n = { ...prev }; n[id] ? delete n[id] : (n[id] = true); return n; });
  }
  function toggleFav(id) {
    setFavorites(prev => { const n = { ...prev }; n[id] ? delete n[id] : (n[id] = true); return n; });
  }

  // Filter + sort
  const g = GENERATIONS[selectedGen];
  let filtered = allPokemon.filter(p => p.id >= g.start && p.id <= g.end);
  if (search) {
    const q = search.toLowerCase().replace(/^#/, "");
    filtered = filtered.filter(p => p.name.toLowerCase().includes(q) || String(p.id) === q || String(p.id).padStart(4,"0") === q);
  }
  filtered = [...filtered].sort((a, b) => {
    const af = favorites[a.id] ? 1 : 0, bf = favorites[b.id] ? 1 : 0;
    if (af !== bf) return bf - af;
    const as = seen[a.id] ? 1 : 0, bs = seen[b.id] ? 1 : 0;
    if (as !== bs) return bs - as;
    return a.id - b.id;
  });

  const seenCount = Object.values(seen).filter(Boolean).length;

  // ── Loading screen ──────────────────────────────────────────
  if (loading && allPokemon.length === 0) {
    return (
      <div style={{ background: "#8b0000", minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 24, fontFamily: "Orbitron, sans-serif" }}>
        <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: 20, color: "#fff", textShadow: "4px 4px 0 #000", textAlign: "center", padding: "0 20px" }}>
          Nora's Pokédex
        </div>
        <Pokeball size={80} spin />
        <div style={{ width: 300, maxWidth: "80vw", background: "#1a1a1a", borderRadius: 999, height: 16, border: "3px solid #000", overflow: "hidden" }}>
          <div style={{ height: "100%", background: "linear-gradient(90deg, #4db8ff, #0066cc)", borderRadius: 999, width: `${progress.frac * 100}%`, transition: "width 0.3s ease" }} />
        </div>
        <div style={{ color: "#4db8ff", fontSize: 12 }}>
          {progress.count > 0 ? `${progress.count} / ${TOTAL} Pokémon loaded` : "Starting up…"}
        </div>
      </div>
    );
  }

  // ── Main UI ─────────────────────────────────────────────────
  return (
    <div style={{ background: "#cc0000", minHeight: "100vh", fontFamily: "Orbitron, sans-serif", paddingBottom: 40 }}>

      {/* ── Header ── */}
      <div style={{ background: "#8b0000", borderBottom: "8px solid #000", padding: "14px 24px", position: "sticky", top: 0, zIndex: 100, display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>

        <div style={{ display: "flex", alignItems: "center", width: "100%", maxWidth: 1400, gap: 16 }}>
          <Pokeball size={60} />
          <h1 style={{ flex: 1, textAlign: "center", fontFamily: "'Press Start 2P', cursive", fontSize: 22, color: "#fff", textShadow: "4px 4px 0 #000", margin: 0 }}>
            Nora's Pokédex
          </h1>
          <div style={{ fontFamily: "'Press Start 2P', cursive", fontSize: 9, color: "#4db8ff", textShadow: "1px 1px 0 #000", textAlign: "right", lineHeight: 1.9, flexShrink: 0 }}>
            {seenCount} / {allPokemon.length}<br />seen
          </div>
        </div>

        {/* Search */}
        <div style={{ display: "flex", gap: 10, width: "100%", maxWidth: 1400 }}>
          <input
            type="text" value={search} placeholder="Search by name or number…"
            onChange={e => setSearch(e.target.value)}
            style={{ flex: 1, padding: "10px 18px", borderRadius: 999, border: "3px solid #000", background: "#1a1a1a", color: "#4db8ff", fontFamily: "Orbitron, sans-serif", fontSize: 13, outline: "none", boxShadow: "inset 0 2px 8px rgba(0,0,0,0.5)" }}
          />
          <button onClick={() => setSearch("")} style={{ padding: "10px 16px", borderRadius: 999, border: "3px solid #000", background: "#333", color: "#4db8ff", fontFamily: "Orbitron, sans-serif", fontSize: 11, fontWeight: 700, cursor: "pointer" }}>
            Clear
          </button>
        </div>

        {/* Gen filters */}
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "center", width: "100%", maxWidth: 1400 }}>
          {GENERATIONS.map((gen, i) => (
            <button key={i} onClick={() => setSelectedGen(i)} style={{
              padding: "6px 11px", borderRadius: 8,
              border: `3px solid ${selectedGen === i ? "#000" : "#333"}`,
              background: selectedGen === i ? "#4db8ff" : "#1a1a1a",
              color: selectedGen === i ? "#000" : "#666",
              fontFamily: "Orbitron, sans-serif", fontSize: 9, fontWeight: 700, cursor: "pointer", transition: "all 0.2s",
            }}>
              {gen.label}
            </button>
          ))}
        </div>

        {/* Progress bar while still loading */}
        {loading && (
          <div style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", maxWidth: 1400 }}>
            <div style={{ flex: 1, height: 8, background: "#1a1a1a", borderRadius: 999, overflow: "hidden", border: "2px solid #000" }}>
              <div style={{ height: "100%", background: "linear-gradient(90deg, #4db8ff, #0066cc)", width: `${progress.frac * 100}%`, transition: "width 0.3s ease", borderRadius: 999 }} />
            </div>
            <div style={{ color: "#4db8ff", fontSize: 9, flexShrink: 0 }}>{progress.count} / {TOTAL}</div>
          </div>
        )}
      </div>

      {/* ── Grid ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(130px, 1fr))", gap: 20, maxWidth: 1400, margin: "30px auto", padding: "0 20px" }}>
        {filtered.length === 0
          ? <div style={{ gridColumn: "1/-1", textAlign: "center", color: "#555", fontFamily: "'Press Start 2P', cursive", fontSize: 14, padding: "80px 20px" }}>No Pokémon found</div>
          : filtered.map(p => (
            <PokemonCard key={p.id} p={p} seen={!!seen[p.id]} fav={!!favorites[p.id]} onClick={() => openModal(p)} />
          ))
        }
      </div>

      {/* ── Modal ── */}
      {modal && (
        <div
          onClick={e => { if (e.target === e.currentTarget) setModal(null); }}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", animation: "fadeIn 0.3s ease" }}
        >
          <div style={{ background: "linear-gradient(to bottom, #1a1a1a, #0d0d0d)", borderRadius: 20, border: "6px solid #333", padding: "28px 25px 25px", maxWidth: 660, width: "96vw", maxHeight: "94vh", overflowY: "auto", overflowX: "hidden", position: "relative", animation: "bounceIn 0.4s cubic-bezier(0.68,-0.55,0.265,1.55)", boxShadow: "0 20px 50px rgba(0,0,0,0.9)" }}>

            {/* Close */}
            <button onClick={() => setModal(null)} style={{ position: "absolute", top: 14, right: 14, width: 44, height: 44, borderRadius: "50%", background: "#cc0000", color: "#fff", border: "3px solid #000", fontSize: 26, fontWeight: 900, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 10 }}>
              ×
            </button>

            {/* Favorite star */}
            <button onClick={() => toggleFav(modal.id)} style={{ position: "absolute", top: 14, left: 14, width: 48, height: 48, background: "transparent", border: "none", fontSize: 34, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: favorites[modal.id] ? "#FFD700" : "#555", filter: favorites[modal.id] ? "drop-shadow(0 0 8px rgba(255,215,0,0.8))" : "none", transition: "all 0.3s", zIndex: 10 }}>
              {favorites[modal.id] ? "⭐" : "☆"}
            </button>

            {/* Floating sprite */}
            <img
              src={sprite(modal.id)} alt={modal.name}
              onError={e => { e.target.onerror = null; e.target.src = artwork(modal.id); }}
              style={{ width: 160, height: 160, display: "block", margin: "0 auto 12px", imageRendering: "pixelated", objectFit: "contain", animation: "float 3s ease-in-out infinite" }}
            />

            <div style={{ textAlign: "center", color: "#555", fontSize: 11, marginBottom: 4 }}>{pad(modal.id)}</div>
            <div style={{ fontSize: 28, fontWeight: 900, textAlign: "center", color: "#4db8ff", marginBottom: 12, textShadow: "0 0 10px rgba(77,184,255,0.5), 2px 2px 4px #000" }}>
              {modal.name}
            </div>

            {/* Types */}
            <div style={{ display: "flex", justifyContent: "center", gap: 10, flexWrap: "wrap", marginBottom: 14 }}>
              {modal.types.map(t => <TypeBadge key={t} type={t} />)}
            </div>

            {/* Seen row */}
            <div
              onClick={() => toggleSeen(modal.id)}
              style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12, margin: "8px 0 16px", padding: 12, background: "#1a1a1a", border: "2px solid #444", borderRadius: 10, cursor: "pointer", transition: "all 0.2s" }}
            >
              <div style={{ width: 28, height: 28, border: "3px solid #4db8ff", borderRadius: 5, display: "flex", alignItems: "center", justifyContent: "center", background: seen[modal.id] ? "#4db8ff" : "#0d0d0d", boxShadow: seen[modal.id] ? "0 0 15px rgba(77,184,255,0.5)" : "none", transition: "all 0.2s", fontWeight: 900, fontSize: 18, color: "#000" }}>
                {seen[modal.id] ? "✓" : ""}
              </div>
              <div style={{ color: "#4db8ff", fontSize: 14, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1 }}>
                {seen[modal.id] ? "Seen!" : "Mark as Seen"}
              </div>
            </div>

            {/* Stats */}
            <Section title="Base Stats">
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {modal.stats.map(s => <StatBar key={s.name} stat={s} />)}
              </div>
            </Section>

            {/* Details */}
            {detailsLoading
              ? <div style={{ textAlign: "center", color: "#4db8ff", fontSize: 12, padding: 24 }}>Loading details…</div>
              : details && <>
                  {details.desc && (
                    <Section title="Pokédex Entry">
                      <div style={{ background: "#1a1a1a", borderRadius: 10, border: "2px solid #444", padding: 14 }}>
                        <p style={{ color: "#4db8ff", fontSize: 13, lineHeight: 1.7, textAlign: "center" }}>{details.desc}</p>
                      </div>
                    </Section>
                  )}
                  {details.stages && details.stages.length > 1 && (
                    <Section title="Evolution Chain">
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, flexWrap: "wrap" }}>
                        {details.stages.map((group, i) => (
                          <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            {i > 0 && <div style={{ color: "#4db8ff", fontSize: 24, fontWeight: 900 }}>→</div>}
                            <div style={{ display: "flex", flexDirection: "column", gap: 8, alignItems: "center" }}>
                              {group.map(p => (
                                <EvoStage key={p.id} p={p} seen={!!seen[p.id]} onSelect={id => {
                                  const found = allPokemon.find(x => x.id === id);
                                  if (found) openModal(found);
                                }} />
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </Section>
                  )}
                </>
            }
          </div>
        </div>
      )}
    </div>
  );
}
