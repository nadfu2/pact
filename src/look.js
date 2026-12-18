// "Soft depth" look (beta): an opt-in visual layer over the existing app.
// Turned on in Profile > Appearance > Look. Nothing changes for anyone who leaves it off.
export const LOOK_KEY = 'pact_look_v1';
export const readStoredLook = () => { try { return localStorage.getItem(LOOK_KEY) === 'soft' ? 'soft' : 'classic'; } catch (e) { return 'classic'; } };

const T = {
  FOR: 'linear-gradient(160deg,#7A4A3F,#673C33)',
  CLAY: 'linear-gradient(160deg,#E8683C,#D14C18)',
  SAND: 'linear-gradient(160deg,#F8DFA0,#F4D68C)',
};
const S = 'html[data-pact-look="soft"]';
const LIGHT = 'html[data-pact-look="soft"]:not([data-pact-theme$="-dark"])';
const SH = 'box-shadow:0 10px 22px rgba(103,60,51,.14),inset 0 1px 0 rgba(255,255,255,.35)!important';

export const LOOK_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Archivo:wght@800;900&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700&display=swap');
${S} .pact-root,${S} .pact-root input,${S} .pact-root textarea,${S} .pact-root select,${S} .pact-root button,
${S} .font-sans,${S} .font-sans input,${S} .font-sans textarea,${S} .font-sans select,${S} .font-sans button{font-family:'DM Sans',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif!important}
${S} .font-editorial,${S} .font-fr,${S} .np-title,${S} [data-home-greeting],${S} .pact-root h1,${S} .pact-root h2{font-family:Archivo,'Arial Black',sans-serif!important;font-weight:800!important;font-style:normal!important;letter-spacing:-.04em!important;text-transform:none!important}
${S} .font-editorial em,${S} .font-editorial i,${S} [data-home-greeting] em,${S} [data-home-greeting] i{font-style:normal!important}
${S} .pact-root h1[data-masthead]{font-family:Archivo,'Arial Black',sans-serif!important;font-weight:900!important;font-size:27px!important;letter-spacing:-.045em!important;text-transform:none!important;color:#673C33!important;line-height:1!important;position:relative}
html[data-pact-look="soft"][data-pact-theme$="-dark"] .pact-root h1[data-masthead]{color:#FBEFCB!important}
${LIGHT} body,${LIGHT} .pact-root{background:#FBEFCB!important}
${LIGHT} .pact-root h1,${LIGHT} .pact-root h2,${LIGHT} .soft-title{color:#673C33}
@keyframes pactTwk{0%,100%{transform:scale(.7) rotate(0deg);opacity:.55}50%{transform:scale(1.15) rotate(18deg);opacity:1}}
@keyframes pactWob{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg) translateY(-2px)}}
.pact-twk{animation:pactTwk 2.4s ease-in-out infinite}.pact-wob{animation:pactWob 3s ease-in-out infinite;transform-origin:50% 80%}
@media (prefers-reduced-motion:reduce){.pact-twk,.pact-wob{animation:none!important}}
/* header */
${S} .pact-root>header .np-rule{display:none!important}
${S} .pact-root>header [data-dateline]{border:0!important;padding:6px 2px 0!important;opacity:.6}
${S} .pact-root>header button{border-radius:50%!important;border:0!important;${SH}}
${LIGHT} .pact-root>header button{background:${T.SAND}!important;color:#673C33!important}
${LIGHT} .pact-root>header button[data-header-messages]{background:${T.FOR}!important;color:#FBEFCB!important}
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
${S} .pact-root>nav{border-top:0!important;box-shadow:0 -8px 24px rgba(103,60,51,.07)}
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
${S} [data-roamie-panel][data-roamie-panel]{border-radius:0!important}
${S} [data-roamie-panel]{position:fixed!important;left:0!important;right:0!important;width:100%!important;max-width:none!important;margin:0!important;border-radius:0!important;z-index:330!important;display:flex!important;flex-direction:column!important;gap:10px;padding:calc(12px + env(safe-area-inset-top)) 16px calc(12px + env(safe-area-inset-bottom))!important;overflow:hidden!important;animation:pact-up .28s cubic-bezier(.2,.9,.25,1) both}
${S} [data-roamie-panel]>*{margin:0!important;flex:none}
${S} [data-roamie-panel] [data-roamie-box]{flex:1 1 auto!important;height:auto!important;min-height:0;overflow-y:auto!important;padding:4px 6px 8px 2px!important;display:flex;flex-direction:column;gap:10px}
${S} [data-roamie-panel]>div:has(>[data-roamie-box]){display:contents}
${S} [data-roamie-panel]{background:#FBEFCB!important;border:0!important;border-radius:32px 32px 0 0!important;box-shadow:0 -18px 40px rgba(78,42,35,.28)!important;padding:16px 16px 14px!important;animation:pact-up .3s cubic-bezier(.2,.9,.25,1) both}
${S} [data-roamie-panel]>div:first-child{border:0!important;padding-bottom:4px!important}
${S} [data-roamie-panel] h4{font-family:Archivo,sans-serif;font-weight:900!important;font-size:22px!important;letter-spacing:-.02em!important;text-transform:none!important;color:#673C33;line-height:1}
${S} [data-roamie-panel] [data-roamie-status]{font-size:12px!important;color:#8A5548!important}
${S} [data-roamie-avatar]{width:48px!important;height:48px!important;border:3px solid #FFFBEE!important;border-radius:999px!important;background:linear-gradient(160deg,#FFE9E6,#F9D0CE)!important;box-shadow:0 6px 12px rgba(103,60,51,.22);overflow:hidden}
${S} [data-roamie-panel] [data-search-test],${S} [data-roamie-panel] [data-search-test-result]{display:none!important}
${S} [data-roamie-panel] button.bg-rose-700{background:rgba(103,60,51,.1)!important;color:#673C33!important;border-radius:999px!important;padding:8px 14px!important;font-size:12px!important;letter-spacing:0!important;text-transform:none!important;font-weight:700}
${S} [data-roamie-msg]{border:0!important;border-radius:22px 22px 22px 6px!important;padding:12px 16px!important;font-size:15px!important;line-height:1.4!important;background:linear-gradient(160deg,#F8DFA0,#F4D68C)!important;color:#673C33!important;box-shadow:0 6px 14px rgba(103,60,51,.14);margin-right:28px;animation:pactMsgIn .28s ease both}
${S} [data-roamie-msg="user"]{border-radius:22px 22px 6px 22px!important;background:linear-gradient(160deg,#7A4A3F,#4E2A23)!important;color:#FBEFCB!important;margin-left:28px;margin-right:0}
${S} [data-roamie-msg] button.bg-purple-900{background:#D14C18!important;border-radius:999px!important;padding:9px 16px!important;font-size:13px!important;letter-spacing:0!important;text-transform:none!important;font-weight:700;box-shadow:0 6px 12px rgba(209,76,24,.3)}
${S} [data-roamie-chip]{border:0!important;border-radius:999px!important;background:rgba(103,60,51,.1)!important;color:#673C33!important;font-size:13px!important;padding:9px 14px!important;font-weight:600}
${S} [data-roamie-input]{border:0!important;border-radius:999px!important;background:#FFFBEE!important;box-shadow:inset 0 0 0 2px rgba(103,60,51,.15);padding:13px 18px!important;font-size:16px!important;color:#673C33}
${S} [data-roamie-form] button{border:0!important;border-radius:999px!important;width:48px;height:48px;padding:0!important;display:grid;place-items:center;flex:none}
${S} [data-roamie-send]{background:linear-gradient(160deg,#E8683C,#D14C18)!important;color:#FBEFCB!important}
${S} [data-roamie-mic]{background:rgba(103,60,51,.1)!important;color:#673C33!important}
@keyframes pactMsgIn{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}
${S} button[data-soft-roamie-fab][aria-label][class]{border-radius:999px!important;overflow:visible!important}
${S} .pact-root [data-roamie-fab],${S} .pact-root button[class*="fixed"][class*="bottom"]{border-radius:999px!important}
${S} .np-skin .np-flag,${S} .pact-root .np-flag{background:transparent!important;color:inherit!important;padding:0!important;font-size:11px!important;letter-spacing:.2em!important;font-weight:700!important;opacity:.62;font-family:'DM Sans',sans-serif!important}
${S} .np-kicker{display:none!important}
${LIGHT} .pact-root button.border:not([class*="bg-purple"]):not([class*="bg-rose"]):not([class*="bg-blue"]):not([class*="bg-slate"]):not([class*="bg-stone"]):not([class*="bg-green"]):not(.rounded-full):not([class*="w-9"]):not([data-tiny]){border:0!important;background:${T.SAND}!important;${SH}}
[data-look-title]{display:none}
${S} [data-look-title]{display:block;font-family:'Archivo',sans-serif;font-weight:800;font-size:56px;line-height:.95;letter-spacing:-.045em;margin:6px 0 8px;color:inherit}
${S} [data-look-title] span{color:#D14C18}
${S} [data-kicker-row]>span[style*="border-top"]{display:none}
${S} [data-kicker-label]{background:transparent!important;color:inherit!important;padding:0!important;font-size:11px!important;letter-spacing:.2em!important;opacity:.62}
${S} .pact-root [style*="border-top: 2px solid"],${S} .pact-root [style*="border-top: 3px solid"]{border-top-width:1px!important;opacity:.9}
[data-look-seg]{display:none}
${S} [data-look-seg]{display:flex;margin-top:12px;padding:4px;border-radius:999px;background:rgba(103,60,51,.08)}
${S} [data-look-seg] button{flex:1;border:0;border-radius:999px;padding:11px 0;font-weight:700;font-size:14px;background:transparent;color:inherit}
${S} [data-look-seg] button[aria-pressed="true"]{background:linear-gradient(160deg,#7A4A3F,#673C33);color:#FBEFCB;box-shadow:0 6px 14px rgba(103,60,51,.25),inset 0 1px 0 rgba(255,255,255,.2)}
${S} [data-match-toggle]{display:none!important}
${S} [data-listings] [data-list-scroll]>div{background-image:repeating-linear-gradient(to bottom,transparent 0,transparent 47px,rgba(103,60,51,.07) 47px,rgba(103,60,51,.07) 48px)!important}
${S} [data-listings] [data-list-col]{border-left:0!important}
${S} [data-listings] [style*="border-top: 3px solid"],${S} [data-listings] [data-list-scroll]{border-top:0!important;border-bottom:0!important}
${S} [data-list-block]{border:0!important;border-radius:18px!important;color:#FBEFCB!important;background:linear-gradient(160deg,#7A4A3F,#673C33)!important;box-shadow:0 8px 18px rgba(103,60,51,.22),inset 0 1px 0 rgba(255,255,255,.2)}
${S} [data-list-block] *{color:inherit!important}
${S} [data-cal-block]{border:0!important;border-radius:18px!important;background:linear-gradient(160deg,#F8DFA0,#F4D68C)!important;color:#673C33!important;box-shadow:0 6px 14px rgba(103,60,51,.12),inset 0 1px 0 rgba(255,255,255,.5)}
${S} [data-slot-ghost]{border-radius:18px!important}
${S} [data-share-open]{border:0!important;background:transparent!important;box-shadow:none!important;padding:4px 0!important;justify-self:end;font-size:12px}
${S} [data-share-open] svg{display:none}
${S} [data-friend-wall]{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:12px!important}
${S} [data-friend-row]{padding:13px;border-radius:26px;color:#FBEFCB;box-shadow:0 10px 22px rgba(103,60,51,.2),inset 0 1px 0 rgba(255,255,255,.22);background:linear-gradient(160deg,#7A4A3F,#673C33)}
${S} [data-friend-row]:nth-child(4n+2){background:linear-gradient(160deg,#F8DFA0,#F4D68C);color:#673C33}
${S} [data-friend-row]:nth-child(4n+3){background:linear-gradient(160deg,#E8683C,#D14C18)}
${S} [data-friend-row]:nth-child(4n){background:linear-gradient(160deg,#8A5548,#6E3F34)}
${S} [data-friend-row] *{color:inherit!important}
${S} [data-friend-open]>div:first-child{width:50px!important;height:50px!important;border-radius:50%!important;overflow:hidden;border:3px solid rgba(255,255,255,.35)!important}
${S} [data-friend-open] .font-editorial{font-size:20px!important;font-weight:800;letter-spacing:-.03em;margin-top:10px}
${S} [data-friend-row] button{border-radius:999px!important;background:rgba(255,255,255,.18);padding:6px 12px;text-decoration:none!important;font-weight:700}
[data-look-home]{display:none}
${S} [data-look-home]{display:block}
${S} [data-look-home] [data-look-title]{margin-top:0}
${S} [data-look-home-grid]{display:grid;grid-template-columns:1.25fr 1fr;grid-template-rows:auto auto;gap:12px}
${S} [data-look-home-grid] button{border:0;border-radius:28px;text-align:left;padding:18px;color:#FBEFCB;display:flex;flex-direction:column;justify-content:flex-end;box-shadow:0 12px 26px rgba(103,60,51,.22),inset 0 1px 0 rgba(255,255,255,.22)}
${S} [data-look-home-grid] small{font-size:10px;letter-spacing:.2em;font-weight:700;opacity:.8}
${S} [data-look-home-grid] b{font-family:'Archivo',sans-serif;font-weight:800;letter-spacing:-.04em;line-height:1}
${S} [data-look-home-grid] em{font-style:normal;font-size:12px;opacity:.8;margin-top:6px}
${S} [data-lh-hero]{grid-row:1/3;min-height:250px;background:linear-gradient(160deg,#7A4A3F,#4E2A23)}
${S} [data-lh-hero] b{font-size:34px;margin-top:8px}
${S} [data-lh-water]{background:linear-gradient(160deg,#E8683C,#D14C18)}
${S} [data-lh-water] b{font-size:40px;margin-top:6px}
${S} [data-lh-next]{background:linear-gradient(160deg,#F8DFA0,#F4D68C);color:#673C33!important}
${S} [data-lh-next] b{font-size:22px;margin-top:6px}
${S} [data-home-greeting],${S} [data-home-greeting]+p{display:none!important}
${S} [data-look-home]+div>.min-w-0{display:none!important}
${S} [data-look-home]+div{justify-content:flex-end!important;margin-top:-4px}
${S} [data-lh-next] *{color:#673C33!important}
${S} [data-look-home-grid] button:not([data-lh-next]) *{color:#FBEFCB!important}
${S} .pact-root>header [data-dateline]{display:none!important}
${S} [data-roamie-fab]{display:none!important}
${S} .pact-root,${S} body{background-image:none!important}
${LIGHT} .soft-sand,${LIGHT} .soft-sand *{color:#673C33!important}
html[data-pact-look="soft"][data-pact-theme$="-dark"] .soft-sand{background:linear-gradient(160deg,#7A4A3F,#673C33)!important;box-shadow:0 10px 22px rgba(0,0,0,.3),inset 0 1px 0 rgba(255,255,255,.14)!important}
html[data-pact-look="soft"][data-pact-theme$="-dark"] .soft-sand,html[data-pact-look="soft"][data-pact-theme$="-dark"] .soft-sand *{color:#FBEFCB!important}
${S} .soft-dark,${S} .soft-dark *{color:#FBEFCB!important}
${S} [data-soft-roamie],${S} [data-soft-roamie] *{color:#FBEFCB!important}
${S} .pact-root button[class*="bg-purple-9"] *{color:#FBEFCB!important}
${S}:has([data-soft-plan]) [data-roamie-fab]{display:none!important}
${S} .soft-dark .soft-keep{color:#673C33!important}
${S} .soft-dark .soft-keep[aria-pressed="true"]{color:#D14C18!important}
${S} .soft-sand .soft-keep{color:#673C33!important}
${S}:has([data-soft-feed]) [data-roamie-fab]{display:none!important}
${S}:has([data-postcard-fab]) [data-roamie-fab]{display:none!important}
/* CHAT + INBOX */
${S} [data-chat],${S} [data-inbox]{background:#FBEFCB!important}
${S} html[data-pact-theme$="-dark"] [data-chat]{background:#4E2A23!important}
${S} [data-chat] [style*="3px double"],${S} [data-inbox] [style*="3px double"]{border:0!important}
${S} [data-chat-msg]>div:first-child{border:0!important;border-radius:22px!important;box-shadow:0 8px 18px rgba(103,60,51,.16),inset 0 1px 0 rgba(255,255,255,.3);background:linear-gradient(160deg,#F8DFA0,#F4D68C)!important;color:#673C33!important}
${S} [data-chat-msg][style*="flex-end"]>div:first-child{background:linear-gradient(160deg,#7A4A3F,#673C33)!important;color:#FBEFCB!important}
${S} [data-chat-event]{border:0!important;border-radius:26px!important;background:linear-gradient(160deg,#E8683C,#D14C18)!important;color:#fff!important;box-shadow:0 12px 26px rgba(103,60,51,.22)}
${S} [data-chat-event] *{color:inherit!important}
${S} [data-chat-event] button{border-radius:999px!important}
${S} [data-inbox-row]{margin-left:16px!important;margin-right:16px!important;width:calc(100% - 32px)!important;border:0!important;border-radius:24px!important;margin-top:10px;padding:14px 16px!important;background:linear-gradient(160deg,#F8DFA0,#F4D68C)!important;box-shadow:0 8px 18px rgba(103,60,51,.14),inset 0 1px 0 rgba(255,255,255,.55)}
${S} [data-inbox-row]:first-of-type{background:linear-gradient(160deg,#7A4A3F,#673C33)!important;color:#FBEFCB}
${S} [data-inbox-row]:first-of-type *{color:#FBEFCB!important}
${S} [data-chat] input,${S} [data-chat] textarea{border-radius:999px!important}
${S} .soft-sand .soft-light,${S} .soft-sand .soft-light *{color:#FBEFCB!important}
${S} [data-fine-toggle]{padding:14px 20px!important;border:0!important;border-radius:22px!important;background:linear-gradient(160deg,#F8DFA0,#F4D68C)!important;box-shadow:0 6px 14px rgba(103,60,51,.12),inset 0 1px 0 rgba(255,255,255,.5)!important;color:#673C33!important}
${S} [data-fine-toggle] *{color:#673C33!important}
${S} .lg-bg,${S} .lg-rules,${S} .lg-blob,${S} [class*="lg-ringline"],${S} [class*="lg-compass"]{display:none!important}
${LIGHT} .pact-root{background:radial-gradient(120% 55% at 100% 0%,rgba(249,208,206,.16),transparent 62%),radial-gradient(110% 50% at 0% 100%,rgba(178,171,43,.13),transparent 62%),#FBEFCB!important}
html[data-pact-look="soft"][data-pact-theme$="-dark"] body,html[data-pact-look="soft"][data-pact-theme$="-dark"] .pact-root{background:#4E2A23!important}
html[data-pact-look="soft"][data-pact-theme$="-dark"] .pact-root>header,html[data-pact-look="soft"][data-pact-theme$="-dark"] .pact-root>header>*{background-color:transparent!important}
html[data-pact-look="soft"][data-pact-theme$="-dark"] .pact-root>header button{background:rgba(255,255,255,.10)!important;color:#FBEFCB!important}
html[data-pact-look="soft"][data-pact-theme$="-dark"] .pact-root>header button[data-header-messages]{background:#D14C18!important}
html[data-pact-look="soft"][data-pact-theme$="-dark"] .pact-root>nav{background:rgba(0,0,0,.3)!important;backdrop-filter:blur(14px)}
${S}:has([data-soft-wrapped]) [data-roamie-fab],${S}:has([data-soft-profile]) [data-roamie-fab]{display:none!important}
html[data-pact-look="soft"] .soft-sheet textarea,html[data-pact-look="soft"] .soft-sheet input,html[data-pact-look="soft"] .soft-field{color:#673C33!important;-webkit-text-fill-color:#673C33!important;caret-color:#D14C18!important;background-color:#FFFBEE!important}
html[data-pact-look="soft"] .soft-sheet textarea::placeholder,html[data-pact-look="soft"] .soft-sheet input::placeholder,html[data-pact-look="soft"] .soft-field::placeholder{color:#673C33!important;-webkit-text-fill-color:rgba(103,60,51,.5)!important;opacity:1!important}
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
