import React, { useEffect, useMemo, useRef, useState } from "react";

/* =======================
   ASSETS
======================= */
const IMG = {
  tacosBoard: "https://i.postimg.cc/L6PtVg3W/tacos_board_jpg.jpg",
  sandwichNaan: "https://i.postimg.cc/BZk5DB2s/sandwich_naan_jpg.jpg",
  burgersBoard: "https://i.postimg.cc/2jMdv7nD/burgers_board_jpg.jpg",
  texmexBoard: "https://i.postimg.cc/CL8G4nst/texmex_board_jpg.jpg",
  boxFrites: "https://i.postimg.cc/NGS8TkRq/box_frites_jpg.jpg",
  chickenFamily: "https://i.postimg.cc/Vsp9MWXc/chicken_family_jpg.jpg",
  logo: 
    "data:image/svg+xml;utf8," +
    encodeURIComponent(`
      <svg xmlns='http://www.w3.org/2000/svg' width='96' height='96' viewBox='0 0 96 96'>
        <defs>
          <linearGradient id='g' x1='0' x2='1' y1='0' y2='1'>
            <stop offset='0' stop-color='#ef4444'/><stop offset='1' stop-color='#b91c1c'/>
          </linearGradient>
        </defs>
        <rect rx='18' width='96' height='96' fill='url(#g)'/>
        <path d='M14 40l16 10 10-14 12 18 14-18 16 8-7 30H20z' fill='white' fill-opacity='.9'/>
        <text x='48' y='70' text-anchor='middle' font-family='Inter, system-ui, Arial' font-size='28' font-weight='900' fill='white'>KSF</text>
      </svg>
    `),
};

/* =======================
   OPTIONS
======================= */
const CRUDITES = ["Salade", "Tomate", "Oignons"];

const SAUCES = [
  "Mayonnaise",
  "Ketchup",
  "Biggy Burger",
  "Algérienne",
  "Samouraï",
  "Blanche",
  "Harissa",
  "Barbecue",
  "Curry",
  "Moutarde",
  "Sauce fromagère",
];

const VIANDES_TACOS = [
  "Kebab",
  "Escalope",
  "Tenders",
  "Cordon bleu",
  "Steak",
  "Nuggets",
  "Curry",
  "Tandoori",
  "Merguez",
  "Falafel",
  "Boursin ou Suisse (+1€)",
];

/* =======================
   TYPES
======================= */
type Option = { key: string; label: string; price?: number };
type Group =
  | {
      key: string;
      label: string;
      type: "multi";
      required?: boolean;
      max?: number;
      options: Option[];
    }
  | {
      key: string;
      label: string;
      type: "single";
      required?: boolean;
      options: Option[];
    };

type ProductConfig = {
  key: string;
  name: string;
  desc?: string;
  base: number; // seul (ou prix unique)
  menu?: number; // menu si existant
  steps?: Group[]; // configurateur en étapes
};

type CartItem = {
  id: string;
  name: string;
  variant: "Seul" | "Menu";
  unitPrice: number;
  selections: { label: string; value: string }[];
  comment?: string;
  qty: number;
};

/* =======================
   HELPERS
======================= */
function euros(n: number) {
  return n.toFixed(2).replace(".", ",") + " €";
}

function baseSteps(): Group[] {
  return [
    {
      key: "crudites",
      label: "Choisis tes crudités",
      type: "multi",
      max: 3,
      options: CRUDITES.map((c) => ({ key: c, label: c })),
    },
    {
      key: "sauces",
      label: "Choisis ta/tes sauces",
      type: "multi",
      required: true,
      options: SAUCES.map((s) => ({ key: s, label: s })),
    },
  ];
}

function simpleCardClasses(dark: boolean) {
  return `rounded-2xl p-5 shadow border ${
    dark ? "bg-white/5 border-white/10" : "bg-white border-stone-200"
  }`;
}

/* =======================
   DATA
======================= */
const MENU = {
  tacos: [
    {
      key: "tacos-1",
      name: "Tacos • 1 viande",
      desc: "Tacos gratiné (frites + sauce fromagère).",
      base: 7.0,
      menu: 8.0,
      steps: [
        {
          key: "crudites",
          label: "Choisis tes crudités (facultatif)",
          type: "multi",
          max: 3,
          options: CRUDITES.map((c) => ({ key: c, label: c })),
        },
        {
          key: "viandes",
          label: "Choisis 1 viande",
          type: "multi",
          required: true,
          max: 1,
          options: VIANDES_TACOS.map((v) => ({ key: v, label: v })),
        },
        {
          key: "sauces",
          label: "Choisis tes sauces (au moins 1)",
          type: "multi",
          required: true,
          options: SAUCES.map((s) => ({ key: s, label: s })),
        },
      ],
    },
    {
      key: "tacos-2",
      name: "Tacos • 2 viandes",
      desc: "Tacos gratiné (frites + sauce fromagère).",
      base: 8.5,
      menu: 9.5,
      steps: [
        {
          key: "crudites",
          label: "Choisis tes crudités (facultatif)",
          type: "multi",
          max: 3,
          options: CRUDITES.map((c) => ({ key: c, label: c })),
        },
        {
          key: "viandes",
          label: "Choisis 2 viandes",
          type: "multi",
          required: true,
          max: 2,
          options: VIANDES_TACOS.map((v) => ({ key: v, label: v })),
        },
        {
          key: "sauces",
          label: "Choisis tes sauces (au moins 1)",
          type: "multi",
          required: true,
          options: SAUCES.map((s) => ({ key: s, label: s })),
        },
      ],
    },
    {
      key: "tacos-3",
      name: "Tacos • 3 viandes",
      desc: "Tacos gratiné (frites + sauce fromagère).",
      base: 9.5,
      menu: 10.5,
      steps: [
        {
          key: "crudites",
          label: "Choisis tes crudités (facultatif)",
          type: "multi",
          max: 3,
          options: CRUDITES.map((c) => ({ key: c, label: c })),
        },
        {
          key: "viandes",
          label: "Choisis 3 viandes",
          type: "multi",
          required: true,
          max: 3,
          options: VIANDES_TACOS.map((v) => ({ key: v, label: v })),
        },
        {
          key: "sauces",
          label: "Choisis tes sauces (au moins 1)",
          type: "multi",
          required: true,
          options: SAUCES.map((s) => ({ key: s, label: s })),
        },
      ],
    },
  ] as ProductConfig[],

  bowls: [
    {
      key: "bowl-1",
      name: "Bowl • 1 viande",
      desc: "Base frites + sauce fromagère, viande au choix.",
      base: 7.0,
      menu: 7.99,
      steps: [
        {
          key: "viandes",
          label: "Choisis 1 viande",
          type: "multi",
          required: true,
          max: 1,
          options: VIANDES_TACOS.map((v) => ({ key: v, label: v })),
        },
        {
          key: "sauces",
          label: "Choisis tes sauces (au moins 1)",
          type: "multi",
          required: true,
          options: SAUCES.map((s) => ({ key: s, label: s })),
        },
      ],
    },
  ] as ProductConfig[],

  burgersSimple: [
    { key: "burger-cheese", name: "Cheese", desc: "Steak + fromage.", base: 4.5, menu: 5.5, steps: baseSteps() },
    { key: "burger-chicken", name: "Chicken", desc: "Poulet pané + fromage.", base: 4.5, menu: 5.5, steps: baseSteps() },
    { key: "burger-double-cheese", name: "Double Cheese", desc: "Double steak + double fromage.", base: 5.5, menu: 6.5, steps: baseSteps() },
  ] as ProductConfig[],

  burgersSpecial: [
    { key: "burger-mega-chicken", name: "Mega Chicken", base: 8.0, desc: "Recette spéciale." },
    { key: "burger-royal", name: "Royal (2 steaks, œuf, bacon, double fromage)", base: 9.0, desc: "Très généreux." },
    { key: "burger-kansas", name: "Kansas Bacon Burger", base: 8.0, desc: "Bacon + sauce." },
    { key: "burger-bbq", name: "BBQ Burger", base: 8.0, desc: "Sauce BBQ." },
    { key: "burger-las-vegas", name: "Las Vegas Burger", base: 8.0, desc: "Recette spéciale." },
    { key: "burger-chicago", name: "Chicago Burger", base: 8.5, desc: "Recette spéciale." },
    { key: "burger-miami", name: "Miami Burger", base: 8.0, desc: "Recette spéciale." },
  ] as ProductConfig[],

  sandwichs: [
    { key: "sand-kebab", name: "Sandwich Kebab", base: 7.0, menu: 8.0, desc: "Pain maison / baguette / galette.", steps: baseSteps() },
    { key: "sand-tandoori", name: "Sandwich Tandoori", base: 7.0, menu: 8.0, desc: "Poulet tandoori.", steps: baseSteps() },
    { key: "sand-curry", name: "Sandwich Curry", base: 7.0, menu: 8.0, desc: "Poulet curry.", steps: baseSteps() },
    { key: "sand-steak", name: "Sandwich Steak", base: 6.0, menu: 7.0, desc: "Steak haché.", steps: baseSteps() },
    { key: "sand-escalope", name: "Sandwich Escalope", base: 7.0, menu: 8.0, desc: "Escalope.", steps: baseSteps() },
    { key: "sand-merguez", name: "Sandwich Merguez", base: 7.0, menu: 8.0, desc: "Merguez.", steps: baseSteps() },
    { key: "sand-cordon", name: "Sandwich Cordon Bleu", base: 7.0, menu: 8.0, desc: "Cordon bleu.", steps: baseSteps() },
    { key: "sand-tenders", name: "Sandwich Tenders", base: 7.5, menu: 8.5, desc: "Tenders.", steps: baseSteps() },
    { key: "sand-suisse", name: "Sandwich Suisse", base: 8.0, menu: 9.0, desc: "Suisse.", steps: baseSteps() },
    { key: "sand-boursin", name: "Sandwich Boursin", base: 8.0, menu: 9.0, desc: "Boursin.", steps: baseSteps() },
  ] as ProductConfig[],

  naan: [
    { key: "naan-donner", name: "Cheese Naan Doner", base: 7.5, menu: 8.5, desc: "Cheese naan.", steps: baseSteps() },
    { key: "naan-steak", name: "Cheese Naan Steak", base: 6.5, menu: 7.5, desc: "Cheese naan.", steps: baseSteps() },
    { key: "naan-tenders", name: "Cheese Naan Tenders", base: 7.5, menu: 8.5, desc: "Cheese naan.", steps: baseSteps() },
    { key: "naan-curry", name: "Cheese Naan Curry", base: 7.5, menu: 8.5, desc: "Cheese naan.", steps: baseSteps() },
    { key: "naan-tandoori", name: "Cheese Naan Tandoori", base: 7.5, menu: 8.5, desc: "Cheese naan.", steps: baseSteps() },
    { key: "naan-suisse", name: "Cheese Naan Suisse", base: 8.5, menu: 9.5, desc: "Cheese naan.", steps: baseSteps() },
    { key: "naan-escalope", name: "Cheese Naan Escalope", base: 7.5, menu: 8.5, desc: "Cheese naan.", steps: baseSteps() },
    { key: "naan-cordon", name: "Cheese Naan Cordon Bleu", base: 7.5, menu: 8.5, desc: "Cheese naan.", steps: baseSteps() },
    { key: "naan-boursin", name: "Cheese Naan Boursin", base: 8.5, menu: 9.5, desc: "Cheese naan.", steps: baseSteps() },
    { key: "naan-vege", name: "Cheese Naan Végétarien", base: 7.5, menu: 8.5, desc: "Cheese naan.", steps: baseSteps() },
  ] as ProductConfig[],

  assiettes: [
    { key: "a-kebab", name: "Assiette Kebab", base: 9.0 },
    { key: "a-tandoori", name: "Assiette Tandoori", base: 9.0 },
    { key: "a-curry", name: "Assiette Curry", base: 9.0 },
    { key: "a-steak", name: "Assiette Steak", base: 8.0 },
    { key: "a-escalope", name: "Assiette Escalope", base: 9.0 },
    { key: "a-merguez", name: "Assiette Merguez", base: 9.0 },
    { key: "a-cordon", name: "Assiette Cordon bleu", base: 9.0 },
    { key: "a-tenders", name: "Assiette Tenders", base: 9.5 },
    { key: "a-nuggets", name: "Assiette Nuggets", base: 9.5 },
    { key: "a-vege", name: "Assiette Végétarien", base: 9.5 },
    { key: "a-suisse", name: "Assiette Suisse", base: 10.0 },
    { key: "a-boursin", name: "Assiette Boursin", base: 10.0 },
  ] as ProductConfig[],

  kids: [
    { key: "kids", name: "Menu Kids ", base: 4.2, desc: "Burger ou Nuggets x4 + frites + capri-sun" },
    { key: "kids-Boisson", name: "Menu Kids ", base: 4.9, desc: "Nuggets x4 ou Burger + frites + boisson" },
  ] as ProductConfig[],

  sides: [
    { key: "bf-cheddar", name: "Box Frites Cheddar", base: 2.5 },
    { key: "bf-oignons", name: "Box Frites Cheddar + oignons frits", base: 2.8 },
    { key: "bf-lardons", name: "Box Frites Cheddar + lardons", base: 3.0 },
    { key: "bf-bacon", name: "Box Frites Cheddar + bacon", base: 3.0 },
  ] as ProductConfig[],

  chicken: {
    mega: [
      { key: "mega-1", name: "Mega 1 (10 tenders + 15 wings + 4 frites + boisson 1.5L)", base: 23.9, menu: 26.9 },
      { key: "mega-2", name: "Mega 2 (6 pilons + 8 tenders + 12 wings + 4 frites + boisson 1.5L)", base: 26.9, menu: 29.9 },
    ] as ProductConfig[],

    mixtes: [
      { key: "mixte-1", name: "Mixte 1 (1 pilon + 3 wings + 1 frites + boisson 33cl)", base: 5.0, menu: 6.0 },
      { key: "mixte-2", name: "Mixte 2 (4 wings + 2 pilons + 1 frites + boisson 33cl)", base: 6.5, menu: 7.5 },
      { key: "mixte-3", name: "Mixte 3 (1 pilon + 3 tenders + boisson 33cl)", base: 6.5, menu: 7.5 },
    ] as ProductConfig[],

    wings: [
      { key: "w-l", name: "Wings L (x6)", base: 5.0, menu: 6.0 },
      { key: "w-xl", name: "Wings XL (x12)", base: 8.0, menu: 9.0 },
      { key: "w-xxl", name: "Wings XXL (x30)", base: 20.99, menu: 23.99 },
    ] as ProductConfig[],

    nuggets: [
      { key: "n-l", name: "Nuggets L (x6)", base: 4.5, menu: 5.5 },
      { key: "n-xl", name: "Nuggets XL (x12)", base: 7.5, menu: 8.5 },
      { key: "n-xxl", name: "Nuggets XXL (x30)", base: 20.0, menu: 22.5 },
    ] as ProductConfig[],

    buckets: [
      { key: "b-l", name: "Bucket L (x4)", base: 5.5, menu: 5.99 },
      { key: "b-xl", name: "Bucket XL (x8)", base: 9.99, menu: 10.99 },
      { key: "b-xxl", name: "Bucket XXL (x20 + bouteille 1.5L + 4 frites)", base: 19.99, menu: 22.99 },
    ] as ProductConfig[],

    texmex: [
      { key: "tx-mini", name: "Tex-Mex Mini Box", base: 7.0, desc: "2 onion rings, 2 jalapeños, 2 mozzistick, 2 wings, 2 tenders" },
      { key: "tx-maxi", name: "Tex-Mex Maxi Box", base: 14.0, desc: "4 onion rings, 4 jalapeños, 4 mozzistick, 3 wings, 2 tenders" },
      { key: "nem-x2", name: "Nems x2", base: 2.5 },
      { key: "4-nems-menu", name: "4 Nems + frites + boisson", base: 6.0 },
    ] as ProductConfig[],
  },
};

/* =======================
   UI
======================= */
function useReveal() {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.opacity = "0";
    el.style.transform = "translateY(10px)";
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.style.transition = "opacity .5s, transform .5s";
          el.style.opacity = "1";
          el.style.transform = "translateY(0)";
          io.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return ref;
}

function SectionTitle(props: { kicker?: string; title: string; subtitle?: string; dark: boolean }) {
  const ref = useReveal();
  return (
    <div ref={ref}>
      {props.kicker && (
        <span
          className={`inline-block text-xs font-semibold tracking-widest uppercase px-3 py-1 rounded-full border ${
            props.dark ? "bg-red-500/10 border-red-500/20 text-red-200" : "bg-red-50 border-red-200 text-red-900"
          }`}
        >
          {props.kicker}
        </span>
      )}
      <h2 className={`mt-3 text-3xl md:text-4xl font-extrabold ${props.dark ? "text-white" : "text-slate-900"}`}>{props.title}</h2>
      {props.subtitle && <p className={`mt-2 ${props.dark ? "text-white/70" : "text-slate-600"}`}>{props.subtitle}</p>}
    </div>
  );
}

function Pill(props: { active: boolean; onClick: () => void; children: React.ReactNode; dark: boolean }) {
  return (
    <button
      onClick={props.onClick}
      className={`px-3 py-2 rounded-xl border transition ${
        props.active
          ? props.dark
            ? "bg-red-500/15 border-red-500/30 text-white"
            : "bg-red-50 border-red-200 text-red-900"
          : props.dark
          ? "border-white/15 hover:bg-white/5 text-white"
          : "border-stone-200 hover:bg-stone-50"
      }`}
    >
      {props.children}
    </button>
  );
}

function Modal(props: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  if (!props.open) return null;
  return (
    <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-end md:items-center md:justify-center">
      <div className="w-full md:max-w-2xl bg-white rounded-t-2xl md:rounded-2xl shadow-2xl ring-1 ring-stone-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-3 border-b border-stone-200">
          <strong>{props.title}</strong>
          <button onClick={props.onClose} className="rounded-lg px-2 py-1 text-slate-600 hover:bg-stone-100">
            Fermer
          </button>
        </div>
        <div className="p-5">{props.children}</div>
      </div>
    </div>
  );
}

/* =======================
   BUILDER
======================= */
function ProductBuilder(props: {
  open: boolean;
  onClose: () => void;
  product: ProductConfig | null;
  onAdd: (item: Omit<CartItem, "id" | "qty">) => void;
}) {
  const p = props.product;
  const [step, setStep] = useState(0);
  const [sel, setSel] = useState<Record<string, string[]>>({});
  const [variant, setVariant] = useState<"Seul" | "Menu">("Menu");
  const [comment, setComment] = useState("");

  useEffect(() => {
    if (props.open) {
      setStep(0);
      setSel({});
      setComment("");
      setVariant(p?.menu ? "Menu" : "Seul");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.open]);

  const steps = p?.steps ?? [];
  const hasSteps = steps.length > 0;

  const basePrice = useMemo(() => {
    if (!p) return 0;
    if (variant === "Menu" && p.menu) return p.menu;
    return p.base;
  }, [p, variant]);

  function toggleMulti(groupKey: string, key: string, max?: number) {
    const curr = sel[groupKey] || [];
    if (curr.includes(key)) setSel({ ...sel, [groupKey]: curr.filter((x) => x !== key) });
    else {
      if (max && curr.length >= max) return;
      setSel({ ...sel, [groupKey]: [...curr, key] });
    }
  }

  function canNext(i: number) {
    const g = steps[i];
    if (!g?.required) return true;
    const v = sel[g.key] || [];
    return v.length > 0;
  }

  function recapSelections() {
    return steps.map((g) => {
      const v = sel[g.key] || [];
      return { label: g.label, value: v.length ? v.join(", ") : "—" };
    });
  }

  function addToCartNow() {
    if (!p) return;
    props.onAdd({
      name: p.name,
      variant,
      unitPrice: basePrice,
      selections: recapSelections(),
      comment: comment.trim() ? comment.trim() : undefined,
    });
    props.onClose();
  }

  if (!p) return null;

  return (
    <Modal open={props.open} onClose={props.onClose} title={p.name}>
      <div className="space-y-4">
        {p.desc && <p className="text-sm text-slate-600">{p.desc}</p>}

        <div className="flex flex-wrap gap-2">
          <Pill dark={false} active={variant === "Seul"} onClick={() => setVariant("Seul")}>
            Seul {euros(p.base)}
          </Pill>
          {p.menu && (
            <Pill dark={false} active={variant === "Menu"} onClick={() => setVariant("Menu")}>
              Menu {euros(p.menu)}
            </Pill>
          )}
        </div>

        {!hasSteps ? (
          <div className="rounded-xl border border-stone-200 p-4 bg-stone-50 flex items-center justify-between">
            <div className="text-sm text-slate-600">Prix</div>
            <div className="font-bold text-lg">{euros(basePrice)}</div>
            <button onClick={addToCartNow} className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white">
              Ajouter au panier
            </button>
          </div>
        ) : step < steps.length ? (
          <div className="grid gap-4">
            <div className="font-semibold">{steps[step].label}</div>

            <div className="flex flex-wrap gap-2">
              {steps[step].options.map((o) => (
                <Pill
                  key={o.key}
                  dark={false}
                  active={(sel[steps[step].key] || []).includes(o.key)}
                  onClick={() => toggleMulti(steps[step].key, o.key, (steps[step] as any).max)}
                >
                  {o.label}
                </Pill>
              ))}
            </div>

            <div className="mt-3 flex items-center justify-between">
              <div className="text-sm text-slate-600">
                Base <b>{euros(basePrice)}</b>
              </div>

              <div className="flex gap-2">
                {step > 0 && (
                  <button onClick={() => setStep(step - 1)} className="px-4 py-2 rounded-xl border border-stone-200">
                    Retour
                  </button>
                )}
                <button
                  disabled={!canNext(step)}
                  onClick={() => setStep(step + 1)}
                  className={`px-4 py-2 rounded-xl ${
                    canNext(step) ? "bg-red-600 hover:bg-red-700 text-white" : "bg-stone-200 text-stone-500"
                  }`}
                >
                  Valider
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid gap-3">
            <div className="rounded-xl border border-stone-200 p-4 bg-stone-50">
              <div className="font-semibold">Commentaire (facultatif)</div>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Ex: sans oignons, sauce à part..."
                className="mt-2 w-full min-h-[88px] rounded-xl border border-stone-200 p-3 outline-none focus:ring-2 focus:ring-red-200"
              />
            </div>

            <div className="rounded-xl border border-stone-200 p-4 bg-white">
              <div className="font-semibold">Récapitulatif</div>
              <ul className="text-sm mt-2 space-y-1">
                {recapSelections().map((x) => (
                  <li key={x.label}>
                    <b>{x.label} :</b> {x.value}
                  </li>
                ))}
                {comment.trim() ? (
                  <li>
                    <b>Commentaire :</b> {comment.trim()}
                  </li>
                ) : null}
              </ul>

              <div className="mt-3 flex items-center justify-between">
                <div className="text-sm text-slate-600">
                  Total <b>{euros(basePrice)}</b>
                </div>
                <button onClick={addToCartNow} className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white">
                  Ajouter au panier
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

/* =======================
   CART
======================= */
function CartDrawer(props: {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  onInc: (id: string) => void;
  onDec: (id: string) => void;
  onRemove: (id: string) => void;
  onClear: () => void;
}) {
  const total = props.items.reduce((s, it) => s + it.unitPrice * it.qty, 0);
  if (!props.open) return null;

  return (
    <div className="fixed inset-0 z-[120] bg-black/50 backdrop-blur-sm flex justify-end">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
        <div className="p-4 border-b border-stone-200 flex items-center justify-between">
          <strong>Votre panier</strong>
          <button onClick={props.onClose} className="px-2 py-1 rounded-lg hover:bg-stone-100 text-slate-600">
            Fermer
          </button>
        </div>

        <div className="p-4 flex-1 overflow-auto">
          {props.items.length === 0 ? (
            <div className="text-slate-600">Panier vide.</div>
          ) : (
            <div className="space-y-3">
              {props.items.map((it) => (
                <div key={it.id} className="rounded-2xl border border-stone-200 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold">{it.name}</div>
                      <div className="text-xs text-slate-600 mt-1">
                        {it.variant} • {euros(it.unitPrice)}
                      </div>

                      {it.selections?.length ? (
                        <ul className="mt-2 text-xs text-slate-600 space-y-1">
                          {it.selections.map((s) => (
                            <li key={s.label}>
                              <b>{s.label}:</b> {s.value}
                            </li>
                          ))}
                        </ul>
                      ) : null}

                      {it.comment ? (
                        <div className="mt-2 text-xs text-slate-600">
                          <b>Commentaire:</b> {it.comment}
                        </div>
                      ) : null}
                    </div>

                    <button onClick={() => props.onRemove(it.id)} className="text-sm text-red-700 hover:underline">
                      Supprimer
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <button onClick={() => props.onDec(it.id)} className="w-9 h-9 rounded-xl border border-stone-200 hover:bg-stone-50">
                        –
                      </button>
                      <div className="w-10 text-center font-semibold">{it.qty}</div>
                      <button onClick={() => props.onInc(it.id)} className="w-9 h-9 rounded-xl border border-stone-200 hover:bg-stone-50">
                        +
                      </button>
                    </div>
                    <div className="font-bold">{euros(it.unitPrice * it.qty)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-stone-200">
          <div className="flex items-center justify-between">
            <div className="text-slate-600">Total</div>
            <div className="text-xl font-extrabold">{euros(total)}</div>
          </div>

          <div className="mt-3 grid gap-2">
            <a href="tel:0442810058" className="w-full text-center px-4 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white">
              Commander par téléphone
            </a>
            <button onClick={props.onClear} className="w-full px-4 py-3 rounded-xl border border-stone-200 hover:bg-stone-50">
              Vider le panier
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* =======================
   APP
======================= */
export default function App() {
  const [dark, setDark] = useState<boolean>(() => {
    const saved = localStorage.getItem("ksf_theme");
    if (saved === "dark") return true;
    if (saved === "light") return false;
    return true;
  });

  useEffect(() => {
    localStorage.setItem("ksf_theme", dark ? "dark" : "light");
  }, [dark]);

  const [builder, setBuilder] = useState<{ open: boolean; product: ProductConfig | null }>({ open: false, product: null });
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);

  function addToCart(item: Omit<CartItem, "id" | "qty">) {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    setCart((prev) => [...prev, { id, qty: 1, ...item }]);
    setCartOpen(true);
  }

  function inc(id: string) {
    setCart((prev) => prev.map((x) => (x.id === id ? { ...x, qty: x.qty + 1 } : x)));
  }
  function dec(id: string) {
    setCart((prev) => prev.map((x) => (x.id === id ? { ...x, qty: Math.max(1, x.qty - 1) } : x)));
  }
  function remove(id: string) {
    setCart((prev) => prev.filter((x) => x.id !== id));
  }
  function clear() {
    setCart([]);
  }

  const cartCount = cart.reduce((s, x) => s + x.qty, 0);

  const pageBg = dark
    ? "min-h-screen text-slate-900 bg-gradient-to-b from-stone-950 via-stone-900 to-stone-950"
    : "min-h-screen text-slate-900 bg-gradient-to-b from-stone-50 via-white to-stone-100";

  const navBg = dark ? "bg-black/60 border-white/10" : "bg-white/80 border-stone-200";
  const navText = dark ? "text-white" : "text-slate-900";
  const navSub = dark ? "text-white/70" : "text-slate-600";
  const chip = dark ? "bg-white/5 hover:bg-white/10 border-white/10" : "bg-white hover:bg-stone-50 border-stone-200";

  const sloganTop = "Snack à Vitrolles —";
  const sloganMain = "A changer";
  const sloganDesc = "Tacos, burgers, poulets, tex-mex… rapide, chaud, efficace.";

  return (
    <div className={pageBg}>
      {/* NAV */}
      <nav className={`sticky top-0 z-50 backdrop-blur border-b ${navBg}`}>
        <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src={IMG.logo} alt="" className="h-9 w-9 rounded-lg object-cover" />
            <div className="leading-tight">
              <div className={`font-semibold ${navText}`}>King Street Food — La Passerelle</div>
              <div className={`text-xs ${navSub}`}>Vitrolles • Kebab • Tacos • Burgers</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setDark((v) => !v)}
              className={`px-4 py-2 rounded-xl border ${dark ? "border-white/10 bg-white/5 text-white hover:bg-white/10" : "border-stone-200 bg-white hover:bg-stone-50"}`}
            >
              {dark ? "Mode clair" : "Mode sombre"}
            </button>

            <button onClick={() => setCartOpen(true)} className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white shadow">
              Panier {cartCount > 0 ? `(${cartCount})` : ""}
            </button>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-6 pb-3 hidden md:flex flex-wrap gap-2 text-sm">
          {[
            ["#tacos", "Tacos"],
            ["#bowls", "Bowls"],
            ["#burgers", "Burgers"],
            ["#sandwichs", "Sandwichs"],
            ["#naan", "Naan"],
            ["#assiettes", "Assiettes"],
            ["#poulets", "Poulets"],
            ["#texmex", "Tex-Mex"],
            ["#kids", "Kids"],
            ["#sides", "Frites"],
            ["#commander", "Commander"],
          ].map(([href, label]) => (
            <a key={href} href={href} className={`px-3 py-2 rounded-xl border ${chip} ${dark ? "text-white" : "text-slate-900"}`}>
              {label}
            </a>
          ))}
        </div>
      </nav>

      {/* HERO */}
      <header className="relative overflow-hidden">
        <div aria-hidden className="absolute inset-0 -z-10">
          <div className={`absolute -top-24 left-1/2 -translate-x-1/2 h-[30rem] w-[30rem] rounded-full ${dark ? "bg-red-600/25" : "bg-red-400/20"} blur-3xl`} />
          <div className={`absolute top-1/2 -left-24 h-72 w-72 rounded-full ${dark ? "bg-red-500/20" : "bg-rose-300/25"} blur-3xl`} />
          <div className={`absolute -bottom-24 right-0 h-72 w-72 rounded-full ${dark ? "bg-rose-400/20" : "bg-red-300/25"} blur-3xl`} />
        </div>

        <div className="mx-auto max-w-7xl px-6 pt-14 pb-10 md:pt-20 md:pb-16 grid md:grid-cols-2 gap-10 items-center">
          <div>
            <span className={`inline-block text-xs font-semibold tracking-widest uppercase px-3 py-1 rounded-full border ${dark ? "text-white bg-white/10 border-white/10" : "text-red-800 bg-red-50 border-red-200"}`}>
              {sloganTop}
            </span>

            <h1 className={`mt-4 text-4xl md:text-6xl font-black leading-tight ${dark ? "text-white" : "text-slate-900"}`}>
              Du Bon, <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-rose-400">A Vitrolles.</span>
            </h1>

            <p className={`mt-4 text-lg ${dark ? "text-white/70" : "text-slate-600"}`}>{sloganDesc}</p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#tacos" className="px-5 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white shadow-lg">
                Voir la carte
              </a>
              <a href="#commander" className={`px-5 py-3 rounded-xl ${dark ? "bg-white text-red-700 hover:bg-stone-100" : "bg-slate-900 text-white hover:bg-slate-800"}`}>
                Commander
              </a>
            </div>
          </div>

          <div className="relative">
            <div className={`rounded-3xl ${dark ? "bg-white/5 ring-1 ring-white/10" : "bg-white ring-1 ring-stone-200"} shadow-2xl p-3`}>
              <img src={IMG.tacosBoard} alt="KSF" loading="lazy" className="rounded-2xl object-cover w-full h-full" />
            </div>
          </div>
        </div>
      </header>

      {/* CONTENT */}
      <main className="mx-auto max-w-7xl px-6 pb-20">
        {/* TACOS */}
        <section id="tacos" className="py-14">
          <SectionTitle dark={dark} kicker="Tacos" title="Compose ton Tacos" subtitle="Crudités → viande(s) → sauces → commentaire → panier." />
          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {MENU.tacos.map((p) => (
              <div key={p.key} className={simpleCardClasses(dark)}>
                <div className={`${dark ? "text-white" : "text-slate-900"} font-semibold`}>{p.name}</div>
                {p.desc ? <div className={`mt-1 text-sm ${dark ? "text-white/70" : "text-slate-600"}`}>{p.desc}</div> : null}
                <div className={`mt-2 text-sm ${dark ? "text-white/70" : "text-slate-600"}`}>
                  Seul <b>{euros(p.base)}</b> • Menu <b>{euros(p.menu || p.base)}</b>
                </div>
                <button onClick={() => setBuilder({ open: true, product: p })} className="mt-3 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white">
                  Composer
                </button>
              </div>
            ))}
          </div>
          <div className={`mt-8 rounded-2xl overflow-hidden border ${dark ? "border-white/10" : "border-stone-200"}`}>
            <img src={IMG.tacosBoard} alt="Panneau tacos" className="w-full h-full object-cover" />
          </div>
        </section>

        {/* BOWLS */}
        <section id="bowls" className="py-14">
          <SectionTitle dark={dark} kicker="Bowls" title="Bowls" subtitle="Viande au choix — menu ou seul." />
          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {MENU.bowls.map((p) => (
              <div key={p.key} className={simpleCardClasses(dark)}>
                <div className={`${dark ? "text-white" : "text-slate-900"} font-semibold`}>{p.name}</div>
                {p.desc ? <div className={`mt-1 text-sm ${dark ? "text-white/70" : "text-slate-600"}`}>{p.desc}</div> : null}
                <div className={`mt-2 text-sm ${dark ? "text-white/70" : "text-slate-600"}`}>
                  Seul <b>{euros(p.base)}</b> • Menu <b>{euros(p.menu || p.base)}</b>
                </div>
                <button onClick={() => setBuilder({ open: true, product: p })} className="mt-3 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white">
                  Composer
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* BURGERS */}
        <section id="burgers" className="py-14">
          <SectionTitle dark={dark} kicker="Burgers" title="Burgers" subtitle="Cheese / Chicken / Double Cheese + burgers spéciaux." />
          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {MENU.burgersSimple.map((p) => (
              <div key={p.key} className={simpleCardClasses(dark)}>
                <div className={`${dark ? "text-white" : "text-slate-900"} font-semibold`}>{p.name}</div>
                {p.desc ? <div className={`mt-1 text-sm ${dark ? "text-white/70" : "text-slate-600"}`}>{p.desc}</div> : null}
                <div className={`mt-2 text-sm ${dark ? "text-white/70" : "text-slate-600"}`}>
                  Seul <b>{euros(p.base)}</b> • Menu <b>{euros(p.menu || p.base)}</b>
                </div>
                <button onClick={() => setBuilder({ open: true, product: p })} className="mt-3 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white">
                  Composer
                </button>
              </div>
            ))}

            {MENU.burgersSpecial.map((p) => (
              <div key={p.key} className={simpleCardClasses(dark)}>
                <div className={`${dark ? "text-white" : "text-slate-900"} font-semibold`}>{p.name}</div>
                {p.desc ? <div className={`mt-1 text-sm ${dark ? "text-white/70" : "text-slate-600"}`}>{p.desc}</div> : null}
                <div className={`mt-2 text-sm ${dark ? "text-white/70" : "text-slate-600"}`}>
                  Menu <b>{euros(p.base)}</b>
                </div>
                <button onClick={() => addToCart({ name: p.name, variant: "Menu", unitPrice: p.base, selections: [] })} className="mt-3 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white">
                  Ajouter au panier
                </button>
              </div>
            ))}
          </div>

          <div className={`mt-8 rounded-2xl overflow-hidden border ${dark ? "border-white/10" : "border-stone-200"}`}>
            <img src={IMG.burgersBoard} alt="Panneau burgers" className="w-full h-full object-cover" />
          </div>
        </section>

        {/* SANDWICHS */}
        <section id="sandwichs" className="py-14">
          <SectionTitle dark={dark} kicker="Sandwichs" title="Sandwichs" subtitle="Choisis crudités + sauces comme tu veux." />
          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {MENU.sandwichs.map((p) => (
              <div key={p.key} className={simpleCardClasses(dark)}>
                <div className={`${dark ? "text-white" : "text-slate-900"} font-semibold`}>{p.name}</div>
                {p.desc ? <div className={`mt-1 text-sm ${dark ? "text-white/70" : "text-slate-600"}`}>{p.desc}</div> : null}
                <div className={`mt-2 text-sm ${dark ? "text-white/70" : "text-slate-600"}`}>
                  Seul <b>{euros(p.base)}</b> • Menu <b>{euros(p.menu || p.base)}</b>
                </div>
                <button onClick={() => setBuilder({ open: true, product: p })} className="mt-3 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white">
                  Composer
                </button>
              </div>
            ))}
          </div>

          <div className={`mt-8 rounded-2xl overflow-hidden border ${dark ? "border-white/10" : "border-stone-200"}`}>
            <img src={IMG.sandwichNaan} alt="Panneau sandwichs" className="w-full h-full object-cover" />
          </div>
        </section>

        {/* NAAN */}
        <section id="naan" className="py-14">
          <SectionTitle dark={dark} kicker="Cheese Naan" title="Naan" subtitle="Crudités + sauces (comme sandwich) + menu/seul." />
          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {MENU.naan.map((p) => (
              <div key={p.key} className={simpleCardClasses(dark)}>
                <div className={`${dark ? "text-white" : "text-slate-900"} font-semibold`}>{p.name}</div>
                {p.desc ? <div className={`mt-1 text-sm ${dark ? "text-white/70" : "text-slate-600"}`}>{p.desc}</div> : null}
                <div className={`mt-2 text-sm ${dark ? "text-white/70" : "text-slate-600"}`}>
                  Seul <b>{euros(p.base)}</b> • Menu <b>{euros(p.menu || p.base)}</b>
                </div>
                <button onClick={() => setBuilder({ open: true, product: p })} className="mt-3 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white">
                  Composer
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* ASSIETTES */}
        <section id="assiettes" className="py-14">
          <SectionTitle dark={dark} kicker="Assiettes" title="Assiettes" subtitle="Prix unique — ajout au panier direct." />
          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {MENU.assiettes.map((p) => (
              <div key={p.key} className={simpleCardClasses(dark)}>
                <div className={`${dark ? "text-white" : "text-slate-900"} font-semibold`}>{p.name}</div>
                <div className={`mt-2 text-sm ${dark ? "text-white/70" : "text-slate-600"}`}>
                  <b>{euros(p.base)}</b>
                </div>
                <button onClick={() => addToCart({ name: p.name, variant: "Seul", unitPrice: p.base, selections: [] })} className="mt-3 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white">
                  Ajouter au panier
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* POULETS */}
        <section id="poulets" className="py-14">
          <SectionTitle dark={dark} kicker="Poulets" title="Mega / Mixtes / Wings / Nuggets / Buckets" subtitle="Seul ou Menu selon le produit." />

          <div className="mt-7 grid gap-8">
            {/* Mega */}
            <div>
              <div className={`${dark ? "text-white" : "text-slate-900"} font-bold text-xl`}>Mega</div>
              <div className="mt-4 grid gap-5 md:grid-cols-2">
                {MENU.chicken.mega.map((p) => (
                  <div key={p.key} className={simpleCardClasses(dark)}>
                    <div className={`${dark ? "text-white" : "text-slate-900"} font-semibold`}>{p.name}</div>
                    <div className={`mt-2 text-sm ${dark ? "text-white/70" : "text-slate-600"}`}>
                      Seul <b>{euros(p.base)}</b> • Menu <b>{euros(p.menu || p.base)}</b>
                    </div>
                    <div className="mt-3 flex gap-2 flex-wrap">
                      <button onClick={() => addToCart({ name: p.name, variant: "Seul", unitPrice: p.base, selections: [] })} className="px-4 py-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50">
                        Ajouter (Seul)
                      </button>
                      {p.menu ? (
                        <button onClick={() => addToCart({ name: p.name, variant: "Menu", unitPrice: p.menu!, selections: [] })} className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white">
                          Ajouter (Menu)
                        </button>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Mixtes */}
            <div>
              <div className={`${dark ? "text-white" : "text-slate-900"} font-bold text-xl`}>Mixtes</div>
              <div className="mt-4 grid gap-5 md:grid-cols-3">
                {MENU.chicken.mixtes.map((p) => (
                  <div key={p.key} className={simpleCardClasses(dark)}>
                    <div className={`${dark ? "text-white" : "text-slate-900"} font-semibold`}>{p.name}</div>
                    <div className={`mt-2 text-sm ${dark ? "text-white/70" : "text-slate-600"}`}>
                      Seul <b>{euros(p.base)}</b> • Menu <b>{euros(p.menu || p.base)}</b>
                    </div>
                    <div className="mt-3 flex gap-2 flex-wrap">
                      <button onClick={() => addToCart({ name: p.name, variant: "Seul", unitPrice: p.base, selections: [] })} className="px-4 py-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50">
                        Ajouter (Seul)
                      </button>
                      {p.menu ? (
                        <button onClick={() => addToCart({ name: p.name, variant: "Menu", unitPrice: p.menu!, selections: [] })} className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white">
                          Ajouter (Menu)
                        </button>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Wings + Nuggets + Buckets */}
            <div className="grid gap-7 md:grid-cols-3">
              <div>
                <div className={`${dark ? "text-white" : "text-slate-900"} font-bold text-xl`}>Wings</div>
                <div className="mt-4 grid gap-5">
                  {MENU.chicken.wings.map((p) => (
                    <div key={p.key} className={simpleCardClasses(dark)}>
                      <div className={`${dark ? "text-white" : "text-slate-900"} font-semibold`}>{p.name}</div>
                      <div className={`mt-2 text-sm ${dark ? "text-white/70" : "text-slate-600"}`}>
                        Seul <b>{euros(p.base)}</b> • Menu <b>{euros(p.menu || p.base)}</b>
                      </div>
                      <div className="mt-3 flex gap-2 flex-wrap">
                        <button onClick={() => addToCart({ name: p.name, variant: "Seul", unitPrice: p.base, selections: [] })} className="px-4 py-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50">
                          Ajouter (Seul)
                        </button>
                        {p.menu ? (
                          <button onClick={() => addToCart({ name: p.name, variant: "Menu", unitPrice: p.menu!, selections: [] })} className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white">
                            Ajouter (Menu)
                          </button>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className={`${dark ? "text-white" : "text-slate-900"} font-bold text-xl`}>Nuggets</div>
                <div className="mt-4 grid gap-5">
                  {MENU.chicken.nuggets.map((p) => (
                    <div key={p.key} className={simpleCardClasses(dark)}>
                      <div className={`${dark ? "text-white" : "text-slate-900"} font-semibold`}>{p.name}</div>
                      <div className={`mt-2 text-sm ${dark ? "text-white/70" : "text-slate-600"}`}>
                        Seul <b>{euros(p.base)}</b> • Menu <b>{euros(p.menu || p.base)}</b>
                      </div>
                      <div className="mt-3 flex gap-2 flex-wrap">
                        <button onClick={() => addToCart({ name: p.name, variant: "Seul", unitPrice: p.base, selections: [] })} className="px-4 py-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50">
                          Ajouter (Seul)
                        </button>
                        {p.menu ? (
                          <button onClick={() => addToCart({ name: p.name, variant: "Menu", unitPrice: p.menu!, selections: [] })} className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white">
                            Ajouter (Menu)
                          </button>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className={`${dark ? "text-white" : "text-slate-900"} font-bold text-xl`}>Buckets</div>
                <div className="mt-4 grid gap-5">
                  {MENU.chicken.buckets.map((p) => (
                    <div key={p.key} className={simpleCardClasses(dark)}>
                      <div className={`${dark ? "text-white" : "text-slate-900"} font-semibold`}>{p.name}</div>
                      <div className={`mt-2 text-sm ${dark ? "text-white/70" : "text-slate-600"}`}>
                        Seul <b>{euros(p.base)}</b> • Menu <b>{euros(p.menu || p.base)}</b>
                      </div>
                      <div className="mt-3 flex gap-2 flex-wrap">
                        <button onClick={() => addToCart({ name: p.name, variant: "Seul", unitPrice: p.base, selections: [] })} className="px-4 py-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50">
                          Ajouter (Seul)
                        </button>
                        {p.menu ? (
                          <button onClick={() => addToCart({ name: p.name, variant: "Menu", unitPrice: p.menu!, selections: [] })} className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white">
                            Ajouter (Menu)
                          </button>
                        ) : null}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className={`rounded-2xl overflow-hidden border ${dark ? "border-white/10" : "border-stone-200"}`}>
              <img src={IMG.chickenFamily} alt="Poulets" className="w-full h-full object-cover" />
            </div>
          </div>
        </section>

        {/* TEX MEX */}
        <section id="texmex" className="py-14">
          <SectionTitle dark={dark} kicker="Tex-Mex" title="Tex-Mex & Nems" subtitle="Ajout au panier direct." />
          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {MENU.chicken.texmex.map((p) => (
              <div key={p.key} className={simpleCardClasses(dark)}>
                <div className={`${dark ? "text-white" : "text-slate-900"} font-semibold`}>{p.name}</div>
                {p.desc ? <div className={`mt-1 text-sm ${dark ? "text-white/70" : "text-slate-600"}`}>{p.desc}</div> : null}
                <div className={`mt-2 text-sm ${dark ? "text-white/70" : "text-slate-600"}`}>
                  <b>{euros(p.base)}</b>
                </div>
                <button onClick={() => addToCart({ name: p.name, variant: "Seul", unitPrice: p.base, selections: [] })} className="mt-3 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white">
                  Ajouter au panier
                </button>
              </div>
            ))}
          </div>

          <div className={`mt-8 rounded-2xl overflow-hidden border ${dark ? "border-white/10" : "border-stone-200"}`}>
            <img src={IMG.texmexBoard} alt="Panneau texmex" className="w-full h-full object-cover" />
          </div>
        </section>

        {/* KIDS */}
        <section id="kids" className="py-14">
          <SectionTitle dark={dark} kicker="Kids" title="Menu Kids" subtitle="Pour les petits." />
          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {MENU.kids.map((p) => (
              <div key={p.key} className={simpleCardClasses(dark)}>
                <div className={`${dark ? "text-white" : "text-slate-900"} font-semibold`}>{p.name}</div>
                {p.desc ? <div className={`mt-1 text-sm ${dark ? "text-white/70" : "text-slate-600"}`}>{p.desc}</div> : null}
                <div className={`mt-2 text-sm ${dark ? "text-white/70" : "text-slate-600"}`}>
                  <b>{euros(p.base)}</b>
                </div>
                <button onClick={() => addToCart({ name: p.name, variant: "Menu", unitPrice: p.base, selections: [] })} className="mt-3 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white">
                  Ajouter au panier
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* SIDES */}
        <section id="sides" className="py-14">
          <SectionTitle dark={dark} kicker="Frites" title="Box Frites" subtitle="Cheddar, oignons, lardons, bacon." />
          <div className="mt-7 grid gap-5 md:grid-cols-3">
            {MENU.sides.map((p) => (
              <div key={p.key} className={simpleCardClasses(dark)}>
                <div className={`${dark ? "text-white" : "text-slate-900"} font-semibold`}>{p.name}</div>
                <div className={`mt-2 text-sm ${dark ? "text-white/70" : "text-slate-600"}`}>
                  <b>{euros(p.base)}</b>
                </div>
                <button onClick={() => addToCart({ name: p.name, variant: "Seul", unitPrice: p.base, selections: [] })} className="mt-3 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white">
                  Ajouter au panier
                </button>
              </div>
            ))}
          </div>

          <div className={`mt-8 rounded-2xl overflow-hidden border ${dark ? "border-white/10" : "border-stone-200"}`}>
            <img src={IMG.boxFrites} alt="Box frites" className="w-full h-full object-cover" />
          </div>
        </section>

        {/* Commander */}
        <section id="commander" className="py-14">
          <SectionTitle dark={dark} kicker="Commander" title="Passe commande" subtitle="Téléphone, Uber Eats, Deliveroo, ou sur place." />
          <div className="mt-7 grid gap-5 md:grid-cols-3">
            <a
              href="tel:0442810058"
              className={`rounded-2xl p-6 shadow border transition ${dark ? "bg-white/5 border-white/10 hover:bg-white/10 text-white" : "bg-white border-stone-200 hover:shadow-md"}`}
            >
              <div className="font-semibold">Téléphone</div>
              <div className={`mt-1 text-sm ${dark ? "text-white/70" : "text-slate-600"}`}>04 42 81 00 58</div>
              <div className="mt-4 inline-block px-4 py-2 rounded-xl bg-red-600 text-white">Appeler</div>
            </a>

            <a
              href="https://www.ubereats.com/fr/store/king-street-food-la-passerelle/NQlZMzZ-SCiM2mRZ8d7Q5g"
              target="_blank"
              rel="noreferrer"
              className={`rounded-2xl p-6 shadow border transition ${dark ? "bg-white/5 border-white/10 hover:bg-white/10 text-white" : "bg-white border-stone-200 hover:shadow-md"}`}
            >
              <div className="font-semibold">Uber Eats</div>
              <div className={`mt-1 text-sm ${dark ? "text-white/70" : "text-slate-600"}`}>Livraison à Vitrolles et alentours</div>
              <div className="mt-4 inline-block px-4 py-2 rounded-xl bg-red-600 text-white">Ouvrir</div>
            </a>

            <a
              href="https://deliveroo.fr/fr/menu/marseille/marignane-vitrolles-vitrolles/snack-la-passerelle"
              target="_blank"
              rel="noreferrer"
              className={`rounded-2xl p-6 shadow border transition ${dark ? "bg-white/5 border-white/10 hover:bg-white/10 text-white" : "bg-white border-stone-200 hover:shadow-md"}`}
            >
              <div className="font-semibold">Deliveroo</div>
              <div className={`mt-1 text-sm ${dark ? "text-white/70" : "text-slate-600"}`}>Livraison à proximité</div>
              <div className="mt-4 inline-block px-4 py-2 rounded-xl bg-red-600 text-white">Ouvrir</div>
            </a>
          </div>
        </section>
      </main>

      {/* BUILDER + CART */}
      <ProductBuilder open={builder.open} product={builder.product} onClose={() => setBuilder({ open: false, product: null })} onAdd={(item) => addToCart(item)} />

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} items={cart} onInc={inc} onDec={dec} onRemove={remove} onClear={clear} />
    </div>
  );
}
