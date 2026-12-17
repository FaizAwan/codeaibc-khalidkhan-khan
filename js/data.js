// Demo product catalogue for the STRIDE store.
// All data is sample data for learning — nothing here is a real product.

const PRODUCTS = [
  { id: 1,  name: "Velocity Racer 2.0", cat: "running",   type: "shoe",     price: 145, oldPrice: null, tag: "new",  color: "#0b0b0c", bg:  "#d9ff3d" },
  { id: 2,  name: "Cloudstride Daily",  cat: "running",   type: "shoe",     price: 110, oldPrice: null, tag: null,   color: "#f5f2ea", bg:  "#e9e6e0" },
  { id: 3,  name: "Grip Train Pro",     cat: "training",  type: "shoe",     price: 130, oldPrice: null, tag: null,   color: "#c0341d", bg:  "#f4f2ee" },
  { id: 4,  name: "Court Classic Low",  cat: "lifestyle", type: "shoe",     price: 90,  oldPrice: 115,  tag: "sale", color: "#f5f2ea", bg:  "#141416" },
  { id: 5,  name: "Everyday Tee",       cat: "lifestyle", type: "tee",      price: 32,  oldPrice: null, tag: null,   color: "#0b0b0c", bg:  "#f4f2ee" },
  { id: 6,  name: "Formline Hoodie",    cat: "lifestyle", type: "hoodie",   price: 78,  oldPrice: null, tag: "new",  color: "#31437a", bg:  "#e9e6e0" },
  { id: 7,  name: "Tempo Shorts 5in",   cat: "training",  type: "shorts",   price: 45,  oldPrice: null, tag: null,   color: "#0b0b0c", bg:  "#f4f2ee" },
  { id: 8,  name: "Windbreak Shell",    cat: "running",   type: "jacket",   price: 120, oldPrice: 150,  tag: "sale", color: "#d9ff3d", bg:  "#141416" },
  { id: 9,  name: "Studio Legging",     cat: "training",  type: "leggings", price: 55,  oldPrice: null, tag: null,   color: "#2a2a2e", bg:  "#e9e6e0" },
  { id: 10, name: "Field Cap",          cat: "lifestyle", type: "cap",      price: 28,  oldPrice: null, tag: null,   color: "#c0341d", bg:  "#f4f2ee" },
  { id: 11, name: "Pace Crew Tee",      cat: "running",   type: "tee",      price: 38,  oldPrice: null, tag: "new",  color: "#d9ff3d", bg:  "#141416" },
  { id: 12, name: "Trailhead GTX",      cat: "running",   type: "shoe",     price: 160, oldPrice: null, tag: null,   color: "#6b4f2a", bg:  "#e9e6e0" }
];

// Returns an inline SVG silhouette for a product type, filled with the product colour.
function svgFor(type, fill) {
  const s = 'stroke="#0b0b0c" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
  const shapes = {
    shoe: `<path d="M14 58 C14 44 22 38 36 35 L54 22 C59 18 66 19 70 24 L80 36 C96 40 108 46 108 55 L108 62 L14 62 Z" fill="${fill}" ${s}/><path d="M14 62 L108 62" ${s}/><path d="M56 30 L64 37 M63 26 L71 33" ${s}/>`,
    tee: `<path d="M42 16 L52 10 C55 16 65 16 68 10 L78 16 L94 26 L86 40 L78 35 L78 66 L42 66 L42 35 L34 40 L26 26 Z" fill="${fill}" ${s}/>`,
    hoodie: `<path d="M40 22 L50 13 C52 20 68 20 70 13 L80 22 L96 32 L88 45 L80 40 L80 68 L40 68 L40 40 L32 45 L24 32 Z" fill="${fill}" ${s}/><path d="M52 26 L52 36 M68 26 L68 36" ${s}/>`,
    shorts: `<path d="M34 14 L86 14 L92 60 L68 60 L60 34 L52 60 L28 60 Z" fill="${fill}" ${s}/><path d="M34 24 L86 24" ${s}/>`,
    jacket: `<path d="M42 18 L52 10 L60 16 L68 10 L78 18 L94 28 L86 41 L78 36 L78 66 L42 66 L42 36 L34 41 L26 28 Z" fill="${fill}" ${s}/><path d="M60 16 L60 66" ${s}/>`,
    leggings: `<path d="M38 12 L82 12 L86 68 L66 68 L60 30 L54 68 L34 68 Z" fill="${fill}" ${s}/><path d="M38 22 L82 22" ${s}/>`,
    cap: `<path d="M28 46 C28 28 42 18 60 18 C78 18 92 28 92 46 L96 46 L96 52 L28 52 Z" fill="${fill}" ${s}/><circle cx="60" cy="15" r="3" fill="#0b0b0c"/>`
  };
  return `<svg viewBox="0 0 120 80" aria-hidden="true" focusable="false">${shapes[type] || shapes.tee}</svg>`;
}