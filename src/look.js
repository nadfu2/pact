// "Soft depth" look (beta): an opt-in visual layer over the existing app.
// Turned on in Profile > Appearance > Look. Nothing changes for anyone who leaves it off.
export const LOOK_KEY = 'pact_look_v1';
export const readStoredLook = () => { try { return localStorage.getItem(LOOK_KEY) === 'soft' ? 'soft' : 'classic'; } catch (e) { return 'classic'; } };

const T = {
  FOR: 'linear-gradient(160deg,#315A45,#1A3227)',
  CLAY: 'linear-gradient(160deg,#DD7E54,#B4502C)',
  SAND: 'linear-gradient(160deg,#F2E9D5,#DACDB0)',
};
const S = 'html[data-pact-look="soft"]';
const LIGHT = 'html[data-pact-look="soft"]:not([data-pact-theme$="-dark"])';
const SH = 'box-shadow:0 10px 22px rgba(27,42,34,.14),inset 0 1px 0 rgba(255,255,255,.35)!important';

export const LOOK_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Archivo:wght@800&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700&display=swap');
${S} .pact-root,${S} .pact-root input,${S} .pact-root textarea,${S} .pact-root select,${S} .pact-root button,
${S} .font-sans,${S} .font-sans input,${S} .font-sans textarea,${S} .font-sans select,${S} .font-sans button{font-family:'DM Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif!important}
${S} .font-editorial,${S} .font-fr,${S} .np-title,${S} [data-home-greeting],${S} .pact-root h1,${S} .pact-root h2{font-family:Archivo,'Arial Black',sans-serif!important;font-weight:800!important;font-style:normal!important;letter-spacing:-.04em!important;text-transform:none!important}
${S} .font-editorial em,${S} .font-editorial i,${S} [data-home-greeting] em,${S} [data-home-greeting] i{font-style:normal!important}
${S} .pact-root h1[data-masthead]{font-family:'DM Sans',sans-serif!important;font-weight:700!important;font-size:13px!important;letter-spacing:.4em!important;text-transform:uppercase!important}
${LIGHT} body,${LIGHT} .pact-root{background:#F4EFE4!important}
/* header */
${S} .pact-root>header .np-rule{display:none!important}
${S} .pact-root>header [data-dateline]{border:0!important;padding:6px 2px 0!important;opacity:.6}
${S} .pact-root>header button{border-radius:50%!important;border:0!important;${SH}}
${LIGHT} .pact-root>header button{background:${T.SAND}!important;color:#1B2A22!important}
${LIGHT} .pact-root>header button[data-header-messages]{background:${T.FOR}!important;color:#F4EFE4!important}
${S} .pact-root>header [data-msg-dot]{border-radius:999px!important}
/* cards: white and cream boxes become soft tonal tiles */
${LIGHT} .pact-root .border:not(.rounded-full):not(button)[class*="bg-white"],
${LIGHT} .pact-root .border:not(.rounded-full):not(button)[class*="bg-[#"]{border:0!important;border-radius:24px!important;background:${T.SAND}!important;${SH}}
${S} .pact-root .border:not(.rounded-full):not(button):not([class*="border-l"]){border-radius:22px!important}
/* buttons */
${S} .pact-root button:not(.rounded-full):not([class*="w-9"]):not([data-tiny]){border-radius:22px!important}
${LIGHT} .pact-root button[class*="bg-purple-9"],${LIGHT} .pact-root a[class*="bg-purple-9"]{background-image:${T.FOR}!important;${SH}}
${LIGHT} .pact-root button[class*="bg-rose-7"],${LIGHT} .pact-root button[class*="bg-rose-8"]{background-image:${T.CLAY}!important;${SH}}
${S} .pact-root div[class*="bg-purple-9"]:not([class*="border-l"]):not(.w-1):not([class*="h-"]){border-radius:22px!important}
${S} .pact-root input,${S} .pact-root textarea,${S} .pact-root select{border-radius:16px!important}
/* nav */
${S} .pact-root>nav{border-top:0!important;box-shadow:0 -8px 24px rgba(27,42,34,.07)}
${S} .pact-root>nav button{border-radius:0!important}
${S} .pact-root>nav button span{font-family:'DM Sans',sans-serif!important;font-weight:700!important;letter-spacing:.06em!important;text-transform:uppercase;font-size:calc(8.5px / var(--pact-zoom,1))!important}
${S} .pact-root>nav button>span.absolute{border-radius:3px!important;background:${T.CLAY}!important;width:18px!important;height:3px!important}
/* inline-serif headings (Fraunces) take the heavy display face; italic lines become plain body text */
${S} .pact-root [style*="Fraunces"]{font-family:Archivo,'Arial Black',sans-serif!important;font-weight:800!important;font-style:normal!important;letter-spacing:-.035em!important}
${S} .pact-root [style*="Fraunces"][style*="italic"],${S} .pact-root .italic,${S} .pact-root .font-fr.italic{font-family:'DM Sans',sans-serif!important;font-weight:500!important;font-style:normal!important;letter-spacing:0!important}
/* plain buttons with a border (glance tiles, option chips) become soft tiles */
${LIGHT} .pact-root button.border.bg-transparent:not(.rounded-full),${LIGHT} .pact-root button.border[class*="bg-[#"]:not(.rounded-full),${LIGHT} .pact-root button.border[class*="bg-white"]:not(.rounded-full){border:0!important;background:${T.SAND}!important;${SH}}
/* black label boxes */
${S} .pact-root div[class*="bg-purple-9"][class*="tracking"],${S} .pact-root span[class*="bg-purple-9"]{border-radius:14px!important}
/* newspaper boxes: double-ruled frames and black label bars become soft tiles and quiet captions */
${LIGHT} .np-skin div[class*="p-4"][class*="bg-white"][class*="border"]{background:${T.SAND}!important;border:0!important;border-radius:24px!important;${SH}}
${LIGHT} .pact-root [style*="border: 3px double"]{border:0!important;border-radius:24px!important;background:${T.SAND}!important;${SH}}
${S} .pact-root [style*="border-top: 3px double"]{border-top:0!important;border-radius:28px 28px 0 0!important}
${S} .pact-root [style*="border-bottom: 3px double"]{border-bottom:0!important}
${S} .np-skin [class*="text-purple-800"][class*="uppercase"][class*="tracking-widest"]{background:transparent!important;color:inherit!important;padding:0!important;opacity:.62;letter-spacing:.2em!important}
${S} .pact-root [data-roamie-fab],${S} .pact-root button[class*="fixed"][class*="bottom"]{border-radius:999px!important}
${S} .np-skin .np-flag,${S} .pact-root .np-flag{background:transparent!important;color:inherit!important;padding:0!important;font-size:11px!important;letter-spacing:.2em!important;font-weight:700!important;opacity:.62;font-family:'DM Sans',sans-serif!important}
${S} .np-kicker{display:none!important}
${LIGHT} .pact-root button.border:not([class*="bg-purple"]):not([class*="bg-rose"]):not([class*="bg-blue"]):not([class*="bg-slate"]):not([class*="bg-stone"]):not([class*="bg-green"]):not(.rounded-full):not([class*="w-9"]):not([data-tiny]){border:0!important;background:${T.SAND}!important;${SH}}
[data-look-title]{display:none}
${S} [data-look-title]{display:block;font-family:'Archivo',sans-serif;font-weight:800;font-size:56px;line-height:.95;letter-spacing:-.045em;margin:6px 0 8px;color:inherit}
${S} [data-look-title] span{color:#C8643C}
${S} [data-kicker-row]>span[style*="border-top"]{display:none}
${S} [data-kicker-label]{background:transparent!important;color:inherit!important;padding:0!important;font-size:11px!important;letter-spacing:.2em!important;opacity:.62}
${S} [data-ideas-cats]{background:transparent!important;color:inherit!important;border-radius:999px;overflow:hidden}
${LIGHT} [data-ideas-cats]{background:linear-gradient(160deg,#F2E9D5,#DACDB0)!important;box-shadow:0 6px 16px rgba(20,38,30,.12),inset 0 1px 0 rgba(255,255,255,.5)}
${LIGHT} [data-ideas-cats] button:not([class*="bg-"]):not([style*="C8643C"]){color:#1B2A22!important}
${S} .pact-root [style*="border-top: 2px solid"],${S} .pact-root [style*="border-top: 3px solid"]{border-top-width:1px!important;opacity:.9}
/* sections: soften the newspaper rules */
${S} .np-rule,${S} .pact-root hr{display:none!important}
${S} .pact-root [class*="border-t-4"],${S} .pact-root [class*="border-b-4"]{border-width:0!important}
`;

export const applyLook = (look) => {
  if (typeof document === 'undefined') return;
  const on = look === 'soft';
  let el = document.getElementById('pact-look-css');
  if (!on) { if (el) el.remove(); document.documentElement.removeAttribute('data-pact-look'); return; }
  if (!el) { el = document.createElement('style'); el.id = 'pact-look-css'; document.head.appendChild(el); }
  el.textContent = LOOK_CSS;
  document.documentElement.setAttribute('data-pact-look', 'soft');
};
