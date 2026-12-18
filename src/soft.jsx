// "Soft" look screens: full layouts from the approved mockups, built from the app's real data.
import React from 'react';
import { createPortal } from 'react-dom';

export const TONE = {
  for: 'linear-gradient(160deg,#7A4A3F,#4E2A23)',
  clay: 'linear-gradient(160deg,#E8683C,#D14C18)',
  sand: 'linear-gradient(160deg,#F8DFA0,#F4D68C)',
  moss: 'linear-gradient(160deg,#8A5548,#6E3F34)',
};
const SH = '0 12px 26px rgba(103,60,51,.22), inset 0 1px 0 rgba(255,255,255,.22)';
const INK = '#673C33';

export const Spark = ({ x, y, d = 14, c = '#B2AB2B', o = 1, style }) => (
  <svg className="pact-twk" aria-hidden="true" width={d} height={d} viewBox="0 0 24 24" style={{ position: 'absolute', left: x, top: y, opacity: o, animationDelay: `${((x * 7 + y * 3) % 20) / 10}s`, pointerEvents: 'none', ...style }}><path d="M12 0 L14.6 9.4 L24 12 L14.6 14.6 L12 24 L9.4 14.6 L0 12 L9.4 9.4Z" fill={c} /></svg>
);
export const Drop = ({ style }) => <svg className="pact-wob" aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" style={{ position: 'absolute', right: 14, top: 14, ...style }}><path d="M12 3C12 3 5 11 5 15a7 7 0 0 0 14 0C19 11 12 3 12 3z" /></svg>;
export const Title = ({ children }) => (
  <h2 className="soft-title" style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: 58, lineHeight: .95, letterSpacing: '-.045em', margin: '4px 0 14px' }}><span style={{ position: 'relative', display: 'inline-block', paddingRight: 34 }}>{children}<span style={{ color: '#D14C18' }}>.</span><Spark x='calc(100% - 26px)' y={2} d={18} c='#B2AB2B' /><Spark x='calc(100% - 8px)' y={26} d={10} c='#F4D68C' /><Spark x='calc(100% - 30px)' y={40} d={7} c='#D14C18' o={.8} /></span></h2>
);
export const Tile = ({ tone = 'sand', onClick, style, children, ...p }) => {
  const dark = tone !== 'sand';
  return <button {...p} className={dark ? 'soft-tile soft-dark' : 'soft-tile soft-sand'} onClick={onClick} style={{ border: 0, borderRadius: 28, padding: 18, textAlign: 'left', color: dark ? '#FBEFCB' : INK, background: TONE[tone], boxShadow: SH, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', ...style }}>{children}</button>;
};
export const Cap = ({ children, style }) => <div style={{ fontSize: 10, letterSpacing: '.2em', fontWeight: 700, textTransform: 'uppercase', opacity: .75, ...style }}>{children}</div>;
export const Big = ({ children, size = 30, style }) => <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: size, letterSpacing: '-.04em', lineHeight: 1, ...style }}>{children}</div>;
export const Pill = ({ children, tone = 'for', ...p }) => <button {...p} style={{ border: 0, borderRadius: 999, padding: '14px 22px', fontWeight: 700, fontSize: 15, color: tone === 'sand' ? INK : '#FBEFCB', background: TONE[tone], boxShadow: SH, ...(p.style || {}) }}>{children}</button>;


export const CamIcon = ({ size = 22 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 8h3l1.6-2.4h6.8L17 8h3v11H4z" /><circle cx="12" cy="13" r="3.6" /></svg>;
// Shrink a photo before upload: longest side 1280px, JPEG.
export const shrinkImage = (file) => new Promise((resolve, reject) => {
  const url = URL.createObjectURL(file); const img = new Image();
  img.onload = () => { const k = Math.min(1, 1280 / Math.max(img.width, img.height)); const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); c.toBlob(b => b ? resolve(b) : reject(new Error('could not read the photo')), 'image/jpeg', 0.82); };
  img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('could not read the photo')); };
  img.src = url;
});
// How far the on-screen keyboard covers the bottom of the page, so bottom sheets can sit above it.
export const useKeyboard = () => {
  const [k, setK] = React.useState({ inset: 0, top: 0, height: typeof window !== 'undefined' ? window.innerHeight : 800 });
  React.useEffect(() => {
    const vv = window.visualViewport; if (!vv) return undefined;
    const f = () => setK({ inset: Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)), top: Math.round(vv.offsetTop), height: Math.round(vv.height) });
    f(); vv.addEventListener('resize', f); vv.addEventListener('scroll', f);
    return () => { vv.removeEventListener('resize', f); vv.removeEventListener('scroll', f); };
  }, []);
  return k;
};
const setupMsg = (e) => /post_item|my_postcards|edit_post|function|schema|kind|image/i.test(String(e && e.message)) ? 'Postcards need one setup step (UPGRADE_POSTCARDS.sql in Supabase)' : String((e && e.message) || e);

// Draws a photo with optional words on it (used for cards made from photos already on the phone).
const CARD_STYLES = [{ k: 'light', label: 'Light', fg: '#FBEFCB', bg: null }, { k: 'cream', label: 'Cream', fg: '#673C33', bg: 'rgba(251,239,203,.94)' }, { k: 'ketchup', label: 'Ketchup', fg: '#FFFBEE', bg: '#D14C18' }];
const CARD_SIZES = [0.06, 0.08, 0.105];
const drawCard = (canvas, img, text, pos, sty, sz) => {
  const k = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d'); ctx.drawImage(img, 0, 0, w, h);
  const t = String(text || '').trim(); if (!t) return;
  const st = CARD_STYLES.find(x => x.k === sty) || CARD_STYLES[0];
  const fs = Math.round(w * (CARD_SIZES[sz] || CARD_SIZES[1]));
  ctx.font = `800 ${fs}px Archivo, "DM Sans", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'top';
  const maxW = w * 0.82; const lines = []; let line = '';
  t.split(/\s+/).forEach(word => { const test = line ? line + ' ' + word : word; if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = word; } else line = test; });
  if (line) lines.push(line);
  const lh = fs * 1.14; const bh = lines.length * lh; const pad = fs * 0.5;
  const y0 = pos === 'top' ? h * 0.07 + pad : pos === 'middle' ? (h - bh) / 2 : h * 0.93 - pad - bh;
  if (st.bg) {
    const bw = Math.min(w * 0.94, Math.max(...lines.map(l => ctx.measureText(l).width)) + pad * 2); const x = (w - bw) / 2, y = y0 - pad * 0.7, bhh = bh + pad * 1.4, r = Math.min(fs * 0.7, bhh / 2);
    ctx.fillStyle = st.bg; ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + bw, y, x + bw, y + bhh, r); ctx.arcTo(x + bw, y + bhh, x, y + bhh, r); ctx.arcTo(x, y + bhh, x, y, r); ctx.arcTo(x, y, x + bw, y, r); ctx.closePath(); ctx.fill();
  } else { ctx.shadowColor = 'rgba(20,8,5,.6)'; ctx.shadowBlur = fs * 0.28; ctx.shadowOffsetY = fs * 0.05; }
  ctx.fillStyle = st.fg; lines.forEach((l, i) => ctx.fillText(l, w / 2, y0 + i * lh)); ctx.shadowColor = 'transparent';
};

// One tap: the camera button opens the phone camera, the photo goes straight to friends for 24 hours. Undo and caption afterwards.
export function PostcardCamera({ cloud, signedIn, showFab, places = [] }) {
  const kb = useKeyboard();
  const ref = React.useRef(null);
  const [toast, setToast] = React.useState(null);
  const [capOpen, setCapOpen] = React.useState(false);
  const [capText, setCapText] = React.useState('');
  const pendingPlace = React.useRef(null);
  const libRef = React.useRef(null);
  const cvRef = React.useRef(null);
  const [edit, setEdit] = React.useState(null);
  const [ctext, setCtext] = React.useState('');
  const [ccap, setCcap] = React.useState('');
  const [placeUi, setPlaceUi] = React.useState(false);
  const [cpos, setCpos] = React.useState('bottom');
  const [csty, setCsty] = React.useState('light');
  const [csz, setCsz] = React.useState(1);
  const [cbusy, setCbusy] = React.useState(false);
  const [choice, setChoice] = React.useState(null);
  const [pnote, setPnote] = React.useState('');
  const [other, setOther] = React.useState('');
  const [pbusy, setPbusy] = React.useState(false);
  React.useEffect(() => { const h = (e) => { pendingPlace.current = (e && e.detail && e.detail.place) || null; const lib = e && e.detail && e.detail.mode === 'library'; const r = lib ? libRef.current : ref.current; r && r.click(); }; window.addEventListener('pact-postcard', h); return () => window.removeEventListener('pact-postcard', h); }, []);
  React.useEffect(() => { if (!toast || toast.state === 'sending') return undefined; const t = setTimeout(() => { if (!capOpen) setToast(null); }, toast.state === 'err' ? 7000 : 9000); return () => clearTimeout(t); }, [toast, capOpen]);
  // Every card (camera or library) opens the editor first: words on the photo, a caption, and an optional place. Nothing is posted until "Send to friends".
  const onPick = (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return;
    if (!signedIn || !cloud.enabled) { setToast({ state: 'err', msg: 'Sign in to send postcards' }); return; }
    const u = URL.createObjectURL(f); const img = new Image();
    img.onload = () => { setCtext(''); setCcap(''); setCpos('bottom'); setCsty('light'); setCsz(1); setPlaceUi(false); setOther(''); setPnote(''); setChoice(pendingPlace.current || null); pendingPlace.current = null; setEdit({ img, u }); };
    img.onerror = () => { URL.revokeObjectURL(u); setToast({ state: 'err', msg: 'Could not read that photo' }); };
    img.src = u;
  };
  const sendBlob = async (blob) => {
    const url = await cloud.uploadPostImage(blob);
    const id = await cloud.postItem({ kind: 'postcard', image: url, body: ccap.trim() });
    let pid = null;
    if (choice) { try { pid = await cloud.addIdeaPhoto(choice.key, url, pnote.trim() || ccap.trim()); window.dispatchEvent(new Event('pact-places-changed')); } catch (e) { pid = 'err:' + (placeSetup(e) ? 'setup' : 'fail'); } }
    const placed = choice && pid && !String(pid).startsWith('err:') ? choice.name : '';
    setToast({ state: 'sent', id, url, pid: placed ? pid : null, placed, placeErr: choice && !placed ? (String(pid).endsWith('setup') ? 'Place photos need one setup step (UPGRADE_PLACE_PHOTOS.sql)' : 'Could not add it to the place') : '' });
    window.dispatchEvent(new Event('pact-feed-changed'));
  };
  React.useEffect(() => {
    if (!edit || !cvRef.current) return undefined; let live = true;
    const go = () => { if (live && cvRef.current) drawCard(cvRef.current, edit.img, ctext, cpos, csty, csz); };
    if (document.fonts && document.fonts.load) document.fonts.load('800 40px Archivo').then(go, go); else go();
    return () => { live = false; };
  }, [edit, ctext, cpos, csty, csz]);
  const closeEdit = () => { if (edit) URL.revokeObjectURL(edit.u); setEdit(null); };
  const sendCard = async () => {
    if (!edit || !cvRef.current || cbusy) return; setCbusy(true);
    try {
      drawCard(cvRef.current, edit.img, ctext, cpos, csty, csz);
      const blob = await new Promise((res, rej) => cvRef.current.toBlob(b => (b ? res(b) : rej(new Error('could not make the card'))), 'image/jpeg', 0.88));
      setToast({ state: 'sending' }); closeEdit(); await sendBlob(blob);
    } catch (err) { setToast({ state: 'err', msg: setupMsg(err) }); }
    setCbusy(false);
  };
  const undo = async () => { const id = toast && toast.id; const pid = toast && toast.pid; setToast(null); setCapOpen(false); if (pid) { try { await cloud.deleteIdeaPhoto(pid); window.dispatchEvent(new Event('pact-places-changed')); } catch (e) { /* ignore */ } } if (id) { try { await cloud.deletePost(id); window.dispatchEvent(new Event('pact-feed-changed')); } catch (e) { /* ignore */ } } };
  const saveCap = async () => { const id = toast && toast.id; try { if (id && capText.trim()) await cloud.editPost(id, capText.trim()); window.dispatchEvent(new Event('pact-feed-changed')); } catch (e) { /* ignore */ } setCapOpen(false); setCapText(''); setToast(null); };
  return <>
    <input ref={ref} data-postcard-input type="file" accept="image/*" capture="environment" onChange={onPick} style={{ display: 'none' }} />
    <input ref={libRef} data-postcard-lib-input type="file" accept="image/*" onChange={onPick} style={{ display: 'none' }} />
    {showFab && <button data-postcard-lib aria-label="Make a card from a photo" onClick={() => libRef.current && libRef.current.click()} className="rounded-full" style={{ position: 'fixed', right: 28, bottom: 'calc(172px + env(safe-area-inset-bottom))', zIndex: 60, width: 48, height: 48, border: 0, background: TONE.sand, color: INK, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: SH, cursor: 'pointer' }}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="9" cy="10" r="1.8" /><path d="M21 16l-5-5-8 9" /></svg></button>}
    {showFab && <button data-postcard-fab aria-label="Send a postcard" onClick={() => ref.current && ref.current.click()} style={{ position: 'fixed', right: 20, bottom: 'calc(96px + env(safe-area-inset-bottom))', zIndex: 60, width: 64, height: 64, borderRadius: 999, border: 0, background: TONE.clay, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: SH, cursor: 'pointer' }}><CamIcon size={28} /></button>}
    {toast && !edit && <div data-postcard-toast role="status" className="soft-dark" style={{ position: 'fixed', left: 16, right: 16, bottom: kb.inset > 80 ? kb.inset + 12 : 'calc(170px + env(safe-area-inset-bottom))', zIndex: 100001, borderRadius: 26, padding: '14px 16px', background: toast.state === 'err' ? TONE.clay : TONE.for, color: '#FBEFCB', boxShadow: '0 14px 30px rgba(0,0,0,.35)' }}>
      {toast.state === 'sending' && <div style={{ fontWeight: 700 }}>Sending…</div>}
      {toast.state === 'err' && <div style={{ fontSize: 14, fontWeight: 600 }}>{toast.msg}</div>}
      {toast.state === 'sent' && !capOpen && <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ flex: 1 }}><Big size={18}>Sent to your friends</Big><div style={{ fontSize: 12, opacity: .75, marginTop: 4 }}>{toast.placed ? 'Also kept on ' + toast.placed + ' for friends.' : toast.placeErr ? toast.placeErr : 'Gone in 24 hours. Saved to your weekly recap.'}</div></div>
        <button data-postcard-undo onClick={undo} style={{ border: 0, borderRadius: 999, padding: '9px 14px', background: 'rgba(244,239,228,.18)', color: '#FBEFCB', fontWeight: 700 }}>Undo</button>
      </div>}
      {toast.state === 'placed' && <div data-postcard-placed style={{ fontWeight: 700 }}>Added to {toast.name}. Friends can see it there.</div>}
      {toast.state === 'sent' && capOpen && <div style={{ display: 'flex', gap: 8 }}>
        <input data-postcard-caption-input className="soft-field" autoFocus value={capText} onChange={e => setCapText(e.target.value.slice(0, 140))} placeholder="Add a caption" style={{ flex: 1, minWidth: 0, border: 0, borderRadius: 999, padding: '10px 14px', background: 'rgba(244,239,228,.95)', color: INK, fontSize: 15 }} />
        <button data-postcard-caption-save onClick={saveCap} style={{ border: 0, borderRadius: 999, padding: '10px 16px', background: TONE.clay, color: '#fff', fontWeight: 700 }}>Save</button>
      </div>}
    </div>}
    {edit && <Sheet onClose={closeEdit} tall>
      <Big size={26}>Make a card</Big>
      <div style={{ fontSize: 13, opacity: .75, margin: '4px 0 10px' }}>Nothing is posted until you tap Send. It goes to your friends for 24 hours.</div>
      <canvas ref={cvRef} data-card-canvas style={{ display: 'block', margin: '0 auto', maxWidth: '100%', maxHeight: '34vh', borderRadius: 20, boxShadow: '0 8px 18px rgba(103,60,51,.25)' }} />
      <input data-card-text className="soft-field" value={ctext} onChange={e => setCtext(e.target.value.slice(0, 80))} placeholder="Words on the photo (optional)" enterKeyHint="done" style={{ width: '100%', boxSizing: 'border-box', border: 0, borderRadius: 999, padding: '12px 16px', fontSize: 16, marginTop: 12 }} />
      <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
        {['top', 'middle', 'bottom'].map(x => <button key={x} data-card-pos={x} onClick={() => setCpos(x)} className={cpos === x ? 'soft-dark' : 'soft-sand'} style={{ border: 0, borderRadius: 999, padding: '8px 13px', fontWeight: 700, fontSize: 12.5, background: cpos === x ? TONE.for : TONE.sand, color: cpos === x ? '#FBEFCB' : INK, textTransform: 'capitalize' }}>{x}</button>)}
        <span style={{ width: 6 }} />
        {CARD_STYLES.map(x => <button key={x.k} data-card-style={x.k} onClick={() => setCsty(x.k)} className={csty === x.k ? 'soft-dark' : 'soft-sand'} style={{ border: 0, borderRadius: 999, padding: '8px 13px', fontWeight: 700, fontSize: 12.5, background: csty === x.k ? TONE.for : TONE.sand, color: csty === x.k ? '#FBEFCB' : INK }}>{x.label}</button>)}
        <span style={{ width: 6 }} />
        {['A', 'A', 'A'].map((_, i) => <button key={i} data-card-size={i} aria-label={['Small', 'Medium', 'Large'][i] + ' text'} onClick={() => setCsz(i)} className={csz === i ? 'soft-dark' : 'soft-sand'} style={{ border: 0, borderRadius: 999, width: 38, height: 34, fontWeight: 800, fontSize: 11 + i * 3, background: csz === i ? TONE.for : TONE.sand, color: csz === i ? '#FBEFCB' : INK }}>A</button>)}
      </div>
      <input data-card-caption className="soft-field" value={ccap} onChange={e => setCcap(e.target.value.slice(0, 140))} placeholder="Write a caption (optional)" enterKeyHint="done" style={{ width: '100%', boxSizing: 'border-box', border: 0, borderRadius: 999, padding: '12px 16px', fontSize: 16, marginTop: 10 }} />
      <button data-card-place-toggle onClick={() => setPlaceUi(v => !v)} className="soft-sand" style={{ marginTop: 10, border: 0, borderRadius: 999, padding: '11px 16px', fontWeight: 700, fontSize: 14, background: choice ? TONE.for : TONE.sand, color: choice ? '#FBEFCB' : INK, display: 'flex', alignItems: 'center', gap: 8, maxWidth: '100%' }}><span aria-hidden="true">📍</span><span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{choice ? 'Kept on ' + choice.name : 'Keep on a place (optional)'}</span></button>
      {placeUi && <div data-card-place-panel style={{ marginTop: 8 }}>
        <div style={{ fontSize: 12.5, opacity: .75, marginBottom: 8 }}>Friends will see it on that place even after the postcard disappears. Friends only. You can remove it any time.</div>
        <div data-place-choices style={{ display: 'flex', flexWrap: 'wrap', gap: 6, maxHeight: 110, overflowY: 'auto' }}>
          {places.slice(0, 40).map(pl => <button key={pl.key} data-place-choice onClick={() => setChoice(choice && choice.key === pl.key ? null : pl)} className={choice && choice.key === pl.key ? 'soft-dark' : 'soft-sand'} style={{ border: 0, borderRadius: 999, padding: '8px 12px', fontWeight: 700, fontSize: 13, background: choice && choice.key === pl.key ? TONE.for : TONE.sand, color: choice && choice.key === pl.key ? '#FBEFCB' : INK }}>{pl.name}</button>)}
          {choice && !places.some(x => x.key === choice.key) && <button onClick={() => setChoice(null)} className="soft-dark" style={{ border: 0, borderRadius: 999, padding: '8px 12px', fontWeight: 700, fontSize: 13, background: TONE.for, color: '#FBEFCB' }}>{choice.name}</button>}
        </div>
        <form onSubmit={(e) => { e.preventDefault(); const n = other.trim(); if (n) { setChoice({ key: ('place:' + n.toLowerCase()).slice(0, 160), name: n }); setOther(''); } }} style={{ display: 'flex', gap: 8, marginTop: 8 }}>
          <input data-place-other className="soft-field" value={other} onChange={e => setOther(e.target.value.slice(0, 80))} placeholder="Somewhere else" enterKeyHint="done" style={{ flex: 1, minWidth: 0, border: 0, borderRadius: 999, padding: '10px 14px', fontSize: 16 }} />
          <button type="submit" className="soft-light" style={{ border: 0, borderRadius: 999, padding: '0 16px', fontWeight: 700, background: '#673C33', color: '#FBEFCB' }}>Use</button>
        </form>
        {choice && <input data-place-note className="soft-field" value={pnote} onChange={e => setPnote(e.target.value.slice(0, 200))} placeholder="A tip for friends (optional)" style={{ width: '100%', boxSizing: 'border-box', border: 0, borderRadius: 999, padding: '10px 14px', fontSize: 16, marginTop: 8 }} />}
      </div>}
      <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
        <button data-card-send disabled={cbusy} onClick={sendCard} className="soft-light" style={{ flex: 1, border: 0, borderRadius: 999, padding: '14px 0', fontWeight: 700, background: TONE.clay, color: '#fff' }}>{cbusy ? 'Sending…' : 'Send to friends'}</button>
        <button data-card-cancel onClick={closeEdit} className="soft-sand" style={{ border: 0, borderRadius: 999, padding: '14px 20px', fontWeight: 700, background: TONE.sand, color: INK }}>Cancel</button>
      </div>
    </Sheet>}
  </>;
}

// Full-screen postcard viewer: tap the right side for the next one, the left for the previous, auto-advances.

const reactSetup = (e) => /toggle_like|post_activity|add_comment|post_comments|can_see_post|function|schema/i.test(String(e && e.message)) ? 'rsetup' : String((e && e.message) || 'something went wrong');
export function CommentsSheet({ cloud, Avatar, post, onClose, onChanged, initialPhoto, title }) {
  const [rows, setRows] = React.useState(null);
  const [text, setText] = React.useState('');
  const [photo, setPhoto] = React.useState(initialPhoto || null);
  const [preview, setPreview] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState('');
  const camRef = React.useRef(null);
  const kb = useKeyboard();
  const load = React.useCallback(async () => { try { setRows(await cloud.postComments(post.id)); } catch (e) { setRows([]); setErr(reactSetup(e)); } }, [post.id]); // eslint-disable-line
  React.useEffect(() => { load(); }, [load]);
  React.useEffect(() => { if (!photo) { setPreview(''); return undefined; } const u = URL.createObjectURL(photo); setPreview(u); return () => URL.revokeObjectURL(u); }, [photo]);
  const pick = (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) setPhoto(f); };
  const send = async () => {
    if (busy || (!text.trim() && !photo)) return; setBusy(true); setErr('');
    try { const url = photo ? await cloud.uploadPostImage(await shrinkImage(photo)) : ''; await cloud.addComment(post.id, text.trim(), url); setText(''); setPhoto(null); await load(); onChanged && onChanged(); } catch (e) { setErr(reactSetup(e)); }
    setBusy(false);
  };
  const del = async (id) => { try { await cloud.deleteComment(id); await load(); onChanged && onChanged(); } catch (e) { setErr(reactSetup(e)); } };
  return createPortal(<div data-comments-sheet role="dialog" aria-modal="true" onClick={onClose} className="soft-sheet" style={{ position: 'fixed', left: 0, right: 0, top: kb.top, height: kb.height, zIndex: 100004, background: 'rgba(68,25,16,.5)', display: 'flex', alignItems: 'flex-end' }}>
    <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxHeight: '88%', display: 'flex', flexDirection: 'column', background: '#FBEFCB', color: INK, borderRadius: '30px 30px 0 0' }}>
      <div style={{ display: 'flex', alignItems: 'center', padding: '16px 16px 6px' }}><Big size={24} style={{ flex: 1 }}>{title || 'Comments'}</Big><button aria-label="Close" onClick={onClose} style={{ width: 38, height: 38, borderRadius: 999, border: 0, background: 'rgba(103,60,51,.1)', color: INK, fontSize: 20 }}>×</button></div>
      <div style={{ flex: 1, minHeight: 80, overflowY: 'auto', padding: '4px 16px' }}>
        {err === 'rsetup' && <Tile tone="clay" as="div" style={{ borderRadius: 22, width: '100%', marginBottom: 10 }}><Big size={17}>Comments need one setup step</Big><div style={{ fontSize: 13, marginTop: 6, opacity: .9 }}>Run supabase/UPGRADE_REACTIONS.sql once in the Supabase SQL editor, then try again.</div></Tile>}
        {err && err !== 'rsetup' && <div style={{ fontSize: 13, color: '#D14C18', marginBottom: 8 }}>{err}</div>}
        {rows && rows.length === 0 && !err && <div style={{ fontSize: 14, opacity: .7, padding: '10px 2px' }}>Nothing yet. Say something kind, or reply with a selfie.</div>}
        {(rows || []).map(r => <div key={r.id} data-comment={r.id} style={{ display: 'flex', gap: 10, padding: '8px 0', alignItems: 'flex-start' }}>
          <span style={{ borderRadius: 999, overflow: 'hidden', width: 36, height: 36, display: 'block', flex: 'none' }}><Avatar src={r.avatar} name={r.display_name || r.username} size={36} /></span>
          <span style={{ flex: 1, minWidth: 0 }}><b style={{ fontSize: 14 }}>{r.mine ? 'You' : (r.display_name || r.username)}</b> <span style={{ fontSize: 11, opacity: .6 }}>{ago(r.created_at)}</span>
            {r.image && <img src={r.image} alt="Selfie reply" loading="lazy" style={{ display: 'block', width: 120, height: 120, objectFit: 'cover', borderRadius: '50%', marginTop: 6, border: '3px solid #D14C18' }} />}
            {r.body && <span style={{ display: 'block', fontSize: 15, lineHeight: 1.3, marginTop: 2 }}>{r.body}</span>}</span>
          {r.mine && <button aria-label="Delete comment" onClick={() => del(r.id)} style={{ border: 0, background: 'none', fontSize: 18, opacity: .5, color: INK }}>×</button>}
        </div>)}
      </div>
      {preview && <div style={{ padding: '6px 16px 0', display: 'flex', alignItems: 'center', gap: 10 }}><img data-comment-preview src={preview} alt="" style={{ width: 56, height: 56, borderRadius: '50%', objectFit: 'cover', border: '3px solid #D14C18' }} /><span style={{ fontSize: 13, opacity: .75, flex: 1 }}>Selfie ready</span><button onClick={() => setPhoto(null)} style={{ border: 0, background: 'none', textDecoration: 'underline', color: INK, fontSize: 13 }}>Remove</button></div>}
      <form onSubmit={(e) => { e.preventDefault(); send(); }} style={{ display: 'flex', gap: 8, padding: '10px 16px calc(14px + env(safe-area-inset-bottom))', alignItems: 'center' }}>
        <input ref={camRef} data-comment-selfie-input type="file" accept="image/*" capture="user" onChange={pick} style={{ display: 'none' }} />
        <button type="button" data-comment-selfie aria-label="Reply with a selfie" onClick={() => camRef.current && camRef.current.click()} style={{ width: 46, height: 46, borderRadius: 999, border: 0, background: TONE.clay, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none' }}><CamIcon size={22} /></button>
        <input className="soft-field" data-comment-text value={text} onChange={e => setText(e.target.value.slice(0, 300))} placeholder="Write a reply" enterKeyHint="send" style={{ flex: 1, minWidth: 0, border: 0, borderRadius: 999, padding: '13px 16px', fontSize: 16 }} />
        <button type="submit" data-comment-send className="soft-light" style={{ border: 0, borderRadius: 999, padding: '0 18px', height: 46, fontWeight: 700, background: '#673C33', color: '#FBEFCB', opacity: busy || (!text.trim() && !photo) ? .55 : 1 }}>{busy ? '…' : 'Send'}</button>
      </form>
    </div>
  </div>, document.body);
}

export function PostcardViewer({ items, Avatar, onClose, onDelete, cloud, signedIn }) {
  const [i, setI] = React.useState(0);
  const [sheet, setSheet] = React.useState(null);
  const [liked, setLiked] = React.useState({});
  const [note, setNote] = React.useState('');
  const selfieRef = React.useRef(null);
  const cur = items[i];
  const [flip, setFlip] = React.useState(false);
  const sx = React.useRef(null);
  const like = async () => { if (!cur || !cloud) return; try { const on = await cloud.toggleLike(cur.id); setLiked(l => ({ ...l, [cur.id]: on })); setNote(''); } catch (e) { setNote(reactSetup(e) === 'rsetup' ? 'Run UPGRADE_REACTIONS.sql to turn on likes and replies' : reactSetup(e)); } };
  const selfie = (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) setSheet({ photo: f }); };
  if (!cur) return null;
  const go = (d) => { const n = i + d; if (n < 0 || n >= items.length) return; setFlip(false); setI(n); };
  const tags = String(cur.tags || '').split(',').map(x => x.trim()).filter(Boolean);
  const who = cur.mine ? 'You' : (cur.display_name || cur.username || 'A friend');
  const mark = new Date(cur.created_at || Date.now()).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }).toUpperCase();
  const tilt = i % 2 ? 1.6 : -1.8;
  const circ = { width: 46, height: 46, borderRadius: 999, border: 0, flex: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', background: TONE.sand, color: INK };
  return createPortal(<div data-postcard-viewer role="dialog" aria-modal="true" style={{ position: 'fixed', inset: 0, zIndex: 100002, background: '#FBEFCB', color: INK, display: 'flex', flexDirection: 'column', padding: 'calc(14px + env(safe-area-inset-top)) 16px calc(16px + env(safe-area-inset-bottom))', boxSizing: 'border-box' }}>
    <style>{'@keyframes pactFlip{from{transform:rotateY(88deg)}to{transform:rotateY(0)}}@keyframes pactIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion: reduce){[data-pc-anim]{animation:none!important}}'}</style>
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div style={{ borderRadius: 999, overflow: 'hidden', width: 40, height: 40, flex: 'none' }}><Avatar src={cur.avatar} name={cur.display_name || cur.username} size={40} /></div>
      <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontWeight: 800, fontSize: 15, lineHeight: 1.2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{cur.mine ? 'Your postcard' : `${who} sent you a postcard`}</div><div style={{ fontSize: 12, opacity: .75 }}>{ago(cur.created_at)} · {i + 1} of {items.length}</div></div>
      <button aria-label="Close" data-postcard-close onClick={onClose} style={{ ...circ, width: 40, height: 40, fontSize: 22 }}>×</button>
    </div>
    <div onTouchStart={(e) => { sx.current = e.touches[0].clientX; }} onTouchEnd={(e) => { if (sx.current == null) return; const dx = e.changedTouches[0].clientX - sx.current; sx.current = null; if (dx < -50) go(1); else if (dx > 50) go(-1); }} style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', perspective: 1000 }}>
      <div key={i} data-pc-anim style={{ animation: 'pactIn .35s ease', transform: `rotate(${tilt}deg)`, width: 'min(88vw, 340px)' }}>
        <button data-postcard-card aria-label={flip ? 'Turn the postcard over to see the photo' : 'Turn the postcard over'} onClick={() => setFlip(f => !f)} style={{ all: 'unset', cursor: 'pointer', display: 'block', width: '100%', boxSizing: 'border-box' }}>
          <div key={String(flip)} data-pc-anim style={{ animation: 'pactFlip .32s ease', background: '#FFFBEE', border: '0.5px solid rgba(103,60,51,.28)', borderRadius: 6, padding: 14, boxShadow: '0 14px 28px rgba(103,60,51,.22)', position: 'relative', boxSizing: 'border-box' }}>
            {!flip ? <>
              <div style={{ position: 'relative', height: 'min(46vh, 330px)', background: '#E8D3A8', borderRadius: 2, overflow: 'hidden' }}>
                {cur.image && <img src={cur.image} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
              </div>
              <div aria-hidden="true" style={{ position: 'absolute', right: 8, top: 8, width: 54, height: 66, background: '#FBEFCB', border: '2px dashed #D14C18', boxSizing: 'border-box', transform: 'rotate(4deg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><RoamieFace size={40} /></div>
              <svg aria-hidden="true" width="78" height="78" viewBox="0 0 78 78" style={{ position: 'absolute', right: 66, top: 18, transform: 'rotate(-12deg)' }}><circle cx="39" cy="39" r="32" fill="none" stroke="#FFFBEE" strokeWidth="1.5" opacity=".85" /><text x="39" y="35" textAnchor="middle" fontSize="11" fontWeight="800" fill="#FFFBEE">THE PACT</text><text x="39" y="49" textAnchor="middle" fontSize="11" fill="#FFFBEE">{mark}</text></svg>
              <div style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontStyle: 'italic', fontSize: 19, lineHeight: 1.3, marginTop: 12, minHeight: 25, overflowWrap: 'anywhere' }}>{cur.body || ''}</div>
            </> : <div style={{ display: 'flex', gap: 12, height: 'min(46vh, 330px)', minHeight: 250 }}>
              <div style={{ flex: 1.3, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                <div style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontStyle: 'italic', fontSize: 17, lineHeight: 1.5, overflowWrap: 'anywhere', overflow: 'hidden' }}>{cur.body || 'No message this time, just the photo.'}</div>
                {tags.length > 0 && <div style={{ marginTop: 'auto', display: 'flex', flexWrap: 'wrap', gap: 6 }}>{tags.slice(0, 3).map(tg => <span key={tg} style={{ borderRadius: 999, padding: '5px 11px', fontSize: 12, fontWeight: 700, background: '#F8DFA0' }}>{tg}</span>)}</div>}
              </div>
              <div style={{ width: 1, background: 'rgba(103,60,51,.3)' }} />
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                <div aria-hidden="true" style={{ alignSelf: 'flex-end', width: 44, height: 54, border: '2px dashed #D14C18', marginBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><RoamieFace size={34} /></div>
                <div style={{ borderBottom: '1px solid rgba(103,60,51,.35)', fontSize: 13, paddingBottom: 3 }}>{cur.mine ? 'To my friends' : 'To you'}</div>
                <div style={{ borderBottom: '1px solid rgba(103,60,51,.35)', height: 24 }} /><div style={{ borderBottom: '1px solid rgba(103,60,51,.35)', height: 24 }} />
                <div style={{ fontSize: 12, opacity: .75, marginTop: 'auto', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>From {who}</div>
              </div>
            </div>}
          </div>
        </button>
      </div>
    </div>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, margin: '4px 0 10px' }}>
      <button aria-label="Previous postcard" data-postcard-prev onClick={() => go(-1)} style={{ ...circ, width: 34, height: 34, opacity: i > 0 ? 1 : .35, fontSize: 18 }}>‹</button>
      <div style={{ fontSize: 12, opacity: .75, minWidth: 150, textAlign: 'center' }}>{flip ? 'Tap the card to turn it back' : 'Tap the card to turn it over'}</div>
      <button aria-label="Next postcard" data-postcard-next onClick={() => (i < items.length - 1 ? go(1) : onClose())} style={{ ...circ, width: 34, height: 34, fontSize: 18 }}>›</button>
    </div>
    {cur.mine && <div style={{ textAlign: 'center', marginBottom: 8 }}><button data-postcard-delete onClick={() => { onDelete(cur); }} style={{ border: 0, background: 'none', fontWeight: 700, fontSize: 13, color: '#B33F12', padding: '4px 10px' }}>Delete this postcard</button></div>}
    {cloud && signedIn && <div data-postcard-reply style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
      <input ref={selfieRef} data-postcard-selfie-input type="file" accept="image/*" capture="user" onChange={selfie} style={{ display: 'none' }} />
      <button aria-label="Like" data-postcard-like aria-pressed={!!liked[cur.id]} onClick={like} style={{ ...circ, width: 50, height: 50, background: liked[cur.id] ? '#D14C18' : TONE.sand, color: liked[cur.id] ? '#fff' : INK, fontSize: 22 }}>{liked[cur.id] ? '♥' : '♡'}</button>
      <button data-postcard-replybtn onClick={() => setSheet({})} className="soft-sand" style={{ flex: 1, height: 50, borderRadius: 999, border: 0, background: TONE.sand, color: INK, textAlign: 'left', padding: '0 18px', fontSize: 15 }}>{cur.mine ? 'See replies' : 'Write back…'}</button>
      <button aria-label="Reply with a selfie" data-postcard-selfie onClick={() => selfieRef.current && selfieRef.current.click()} style={{ ...circ, width: 50, height: 50, background: TONE.clay, color: '#fff' }}><CamIcon size={24} /></button>
    </div>}
    {note && <div style={{ marginTop: 8, fontSize: 12, background: 'rgba(103,60,51,.12)', borderRadius: 14, padding: '8px 12px' }}>{note}</div>}
    {sheet && <CommentsSheet cloud={cloud} Avatar={Avatar} post={cur} initialPhoto={sheet.photo} title={cur.mine ? 'Replies' : 'Reply'} onClose={() => setSheet(null)} />}
  </div>, document.body);
}

export const RoamieFace = ({ size = 44, mood = 'glad' }) => {
  const uid = 'rg' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const P1 = '#FCDEDB', P2 = '#F4BAB8', CH = '#F08F97', BR = '#441910', CR = '#FFF7D6';
  const ell = (cx, cy) => <g><ellipse cx={cx} cy={cy} rx="6" ry="8" fill={BR} /><circle cx={cx + 2} cy={cy - 3} r="2" fill={CR} /></g>;
  const arc = (cx) => <path d={`M${cx - 7} 64 Q${cx} 54 ${cx + 7} 64`} stroke={BR} strokeWidth="3.5" fill="none" strokeLinecap="round" />;
  const line = (cx) => <path d={`M${cx - 7} 62 Q${cx} 68 ${cx + 7} 62`} stroke={BR} strokeWidth="3.5" fill="none" strokeLinecap="round" />;
  const grin = <path d="M50 78 Q60 94 70 78Z" fill={BR} />;
  let face; let extra = null;
  if (mood === 'calm') face = <g>{ell(44, 62)}{ell(76, 62)}<path d="M52 82 Q60 88 68 82" stroke={BR} strokeWidth="3" fill="none" strokeLinecap="round" /></g>;
  else if (mood === 'sleepy') { face = <g>{line(44)}{line(76)}<ellipse cx="60" cy="84" rx="4" ry="3" fill={BR} /></g>; extra = <g><text x="96" y="30" fontFamily="Archivo,Arial Black,sans-serif" fontWeight="800" fontSize="16" fill={BR} opacity=".6">z</text><text x="106" y="16" fontFamily="Archivo,Arial Black,sans-serif" fontWeight="800" fontSize="11" fill={BR} opacity=".45">z</text></g>; }
  else if (mood === 'caring') face = <g>{ell(44, 64)}{ell(76, 64)}<path d="M36 53 Q44 45 52 48" stroke={BR} strokeWidth="2.6" fill="none" strokeLinecap="round" /><path d="M84 53 Q76 45 68 48" stroke={BR} strokeWidth="2.6" fill="none" strokeLinecap="round" /><path d="M52 83 Q60 88 68 83" stroke={BR} strokeWidth="3" fill="none" strokeLinecap="round" /></g>;
  else if (mood === 'think') { face = <g>{ell(48, 60)}{ell(80, 60)}<path d="M54 84 H68" stroke={BR} strokeWidth="3" fill="none" strokeLinecap="round" /></g>; extra = <g><circle cx="98" cy="28" r="3" fill={BR} opacity=".5" /><circle cx="108" cy="18" r="4" fill={BR} opacity=".5" /></g>; }
  else face = <g>{arc(44)}{arc(76)}{grin}</g>;
  return (
    <svg style={{ overflow: 'visible', flex: 'none' }} width={size} height={size} viewBox="0 0 120 120" aria-hidden="true">
      <defs><linearGradient id={uid} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={P1} /><stop offset="1" stopColor={P2} /></linearGradient></defs>
      <ellipse cx="46" cy="113" rx="11" ry="5" fill={P2} /><ellipse cx="74" cy="113" rx="11" ry="5" fill={P2} />
      <ellipse cx="12" cy="78" rx="7" ry="11" fill={P2} transform="rotate(20 12 78)" /><ellipse cx="108" cy="78" rx="7" ry="11" fill={P2} transform="rotate(-20 108 78)" />
      <path d="M60 14 C92 14 108 40 108 70 C108 98 88 113 60 113 C32 113 12 98 12 70 C12 40 28 14 60 14Z" fill={`url(#${uid})`} />
      <circle cx="32" cy="76" r="7" fill={CH} opacity=".5" /><circle cx="88" cy="76" r="7" fill={CH} opacity=".5" />
      {face}{extra}
      <g transform="rotate(-7 60 22)"><path d="M33 27 L39 9 Q60 3 81 9 L87 27 Q60 33 33 27Z" fill={BR} /><path d="M34.5 22 Q60 28 85.5 22 L87 27 Q60 33 33 27Z" fill={CR} /><ellipse cx="60" cy="8.5" rx="14" ry="2.6" fill="#5E2A1E" /><circle cx="60" cy="8" r="2.4" fill={CR} /></g>
    </svg>
  );
};
const JAR_KEY = 'pact_jar_v1';
const readJar = () => { try { return JSON.parse(localStorage.getItem(JAR_KEY) || '[]'); } catch (e) { return []; } };
const GOOD = ['Tea in the sun', 'Play a song you love', 'Text someone kind', 'Fresh sheets, warm shower', 'A walk, any length'];
export const readPace = () => { try { return localStorage.getItem('pact_pace') || ''; } catch (e) { return ''; } };

const taskIcon = (t) => { const x = String(t || '').toLowerCase(); if (/run|gym|walk|swim|yoga|pilates|workout|hike|sport|dance|pottery|class/.test(x)) return 'run'; if (/coffee|tea|lunch|dinner|brunch|breakfast|food|cafe|eat|drink|pub/.test(x)) return 'cup'; if (/read|study|book|lecture|essay|learn|write/.test(x)) return 'book'; if (/friend|with |party|visit|call|date|family/.test(x)) return 'people'; return 'cal'; };
const TIc = ({ id, c = '#FBEFCB', s = 26 }) => { const p = { width: s, height: s, viewBox: '0 0 24 24', fill: 'none', stroke: c, strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true }; const d = { check: <path d="M5 12.5l4.5 4.5L19 7" />, cup: <path d="M5 8h11v5a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5zM16 9h2a2.5 2.5 0 0 1 0 5h-2M8 3v2M12 3v2" />, run: <><circle cx="14" cy="4.5" r="2" /><path d="M6 20l4-5 3 2 3-6M9 11l3-3 4 1 2 3" /></>, book: <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5" />, people: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.4 2.7-5.5 6-5.5s6 2.1 6 5.5" /><circle cx="17" cy="9" r="2.4" /></>, cal: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></> }; return <svg {...p}>{d[id] || d.cal}</svg>; };
const fmtM = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const MOODS = [['Great', 5, 'glad'], ['Okay', 3, 'calm'], ['Low', 2, 'sleepy']];
export function SoftHome({ c }) {
  const { allTasks = [], hr, todays, nextT, readyAt, cnt, addWater, onPlan, onRoamie, onMood, onOpenTask } = c;
  const doneN = todays.filter(t => t.status === 'done').length;
  const [jar, setJar] = React.useState(readJar);
  const [pick, setPick] = React.useState(false);
  const [own, setOwn] = React.useState('');
  const pace = readPace();
  const [tick, setTick] = React.useState(0);
  React.useEffect(() => { const id = setInterval(() => setTick(x => x + 1), 30000); return () => clearInterval(id); }, []);
  const nowD = new Date(); void tick;
  const nowM = nowD.getHours() * 60 + nowD.getMinutes();
  const tm = (t) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(t || '')); return m ? (+m[1]) * 60 + (+m[2]) : -1; };
  const endOf = (t) => { const s = tm(t.startTime); let e = tm(t.endTime); if (!(e > s)) e = s + (Number(t.duration) || 60); return e; };
  const liveT = todays.find(t => t.status !== 'done' && tm(t.startTime) >= 0 && tm(t.startTime) <= nowM && nowM < endOf(t));
  const left = liveT ? endOf(liveT) - nowM : 0;
  const leftTxt = left >= 60 ? `${Math.floor(left / 60)}h ${left % 60 ? (left % 60) + 'm' : ''} left`.replace('  ', ' ') : `${left} min left`;
  const addMarble = (text) => { const t = String(text || '').trim(); if (!t) return; const n = [...jar, { id: Date.now(), text: t, date: new Date().toISOString().slice(0, 10) }]; setJar(n); try { localStorage.setItem(JAR_KEY, JSON.stringify(n)); } catch (e) {} window.dispatchEvent(new CustomEvent('pact-jar-add', { detail: { title: t } })); setPick(false); setOwn(''); };
  const todayD = new Date().toISOString().slice(0, 10);
  const doneToday = jar.some(m => m.date === todayD);
  const openJar = () => window.dispatchEvent(new CustomEvent('pact-jar', { detail: {} }));
  // After a plan with a place ends, a gentle prompt to send a postcard and keep it on that place.
  const NUDGE_KEY = 'pact_place_nudge_v1';
  const [nudged, setNudged] = React.useState(() => { try { return JSON.parse(localStorage.getItem(NUDGE_KEY) || '[]'); } catch (e) { return []; } });
  const nudgeT = c.signedIn && c.placeKeyFor ? todays.find(t => t.location && t.status !== 'skipped' && tm(t.startTime) >= 0 && endOf(t) <= nowM && nowM - endOf(t) <= 300 && !nudged.includes(todayD + ':' + t.id)) : null;
  const dismissNudge = (t) => { const n = [...nudged.slice(-30), todayD + ':' + t.id]; setNudged(n); try { localStorage.setItem(NUDGE_KEY, JSON.stringify(n)); } catch (e) { /* ignore */ } };
  // ---- Up next bar: what is on, or what is next, with get ready / leave / start times
  const focus = liveT || nextT;
  const startM = focus ? tm(focus.startTime) : -1;
  const travel = focus ? (Number(focus.travelTime) || 0) : 0;
  const leaveM = startM - travel;
  const readyM = nextT && focus === nextT ? tm(readyAt) : -1;
  const steps = [];
  if (focus && !liveT && startM >= 0) {
    if (readyM >= 0 && readyM < (travel > 0 ? leaveM : startM)) steps.push({ k: 'Get ready', m: readyM });
    if (travel > 0) steps.push({ k: 'Leave', m: leaveM });
    steps.push({ k: focus.withPerson || /with /i.test(focus.title || '') ? 'Meet' : 'Start', m: startM });
  }
  const nextStep = steps.findIndex(s => s.m > nowM);
  const minsTo = startM - nowM;
  const inTxt = liveT ? leftTxt : minsTo <= 0 ? 'now' : minsTo >= 60 ? `in ${Math.floor(minsTo / 60)}h ${minsTo % 60 ? (minsTo % 60) + 'm' : ''}`.trim() : `in ${minsTo} min`;
  const sayEmpty = todays.length ? (doneN === todays.length ? 'All done for today. Nice work.' : 'Nothing else coming up today.') : (hr < 12 ? 'Morning. Nothing planned yet, and that is fine.' : 'A clear day. Plan something small, or just rest.');
  // ---- Live path: the day as stops on a winding road, with Roamie where you are right now
  const firstOpen = todays.findIndex(t => t.status !== 'done');
  const from = Math.max(0, Math.min((firstOpen < 0 ? todays.length : firstOpen) - 1, Math.max(0, todays.length - 6)));
  const stops = todays.slice(from, from + 6);
  const XS = [40, 74]; const ys = stops.map((_, i) => 120 + i * 100);
  const px = (i) => XS[i % 2];
  const Y0 = 120; const YN = ys.length ? ys[ys.length - 1] : Y0;
  let nowY = Y0 - 58;
  if (stops.length) {
    const ms = stops.map(t => tm(t.startTime));
    if (nowM < ms[0]) nowY = Y0 - 58;
    else if (nowM >= ms[ms.length - 1]) nowY = YN + 50;
    else { const i = ms.findIndex((m, k) => nowM >= m && nowM < (ms[k + 1] ?? 1e9)); const span = Math.max(1, ms[i + 1] - ms[i]); const f = Math.min(.72, Math.max(.28, (nowM - ms[i]) / span)); nowY = ys[i] + f * 100; }
  }
  const nowX = (() => { if (!stops.length) return 40; const i = Math.max(0, Math.min(stops.length - 2, Math.floor((nowY - Y0) / 100))); if (stops.length < 2 || nowY < Y0 || nowY > YN) return px(nowY > YN ? stops.length - 1 : 0); const f = (nowY - ys[i]) / 100; return px(i) + (px(i + 1) - px(i)) * f; })();
  const pathD = stops.length > 1 ? stops.map((_, i) => i === 0 ? `M${px(0)} ${ys[0]}` : `C ${px(i - 1)} ${ys[i - 1] + 50}, ${px(i)} ${ys[i] - 50}, ${px(i)} ${ys[i]}`).join(' ') : '';
  const pct = YN > Y0 ? Math.max(0, Math.min(100, ((Math.min(nowY, YN) - Y0) / (YN - Y0)) * 100)) : 0;
  const tileH = Math.max(470, 120 + (stops.length ? (stops.length - 1) * 100 + 130 : 0));
  const jarCols = ['#D14C18', '#F8DFA0', '#F9D0CE', '#FBEFCB', '#8A5548'];
  const marbles = jar.slice(-9);
  const faceBtn = { border: 0, padding: 0, borderRadius: 999, aspectRatio: '1', flex: 1, maxWidth: 36, display: 'grid', placeItems: 'center', background: '#FFFBEE', lineHeight: 0 };
  return (
    <div data-soft-home style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingBottom: 150 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative' }}>
        <Spark x='62%' y={-2} d={11} c='#B2AB2B' /><Spark x='72%' y={14} d={7} c='#D14C18' o={.8} />
        <Cap style={{ opacity: .7 }}>{new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</Cap>
        {pace && <span className="soft-sand" style={{ borderRadius: 999, padding: '6px 14px', fontSize: 12, fontWeight: 700, background: TONE.sand }}>{pace}</span>}
      </div>
      <div data-soft-greeting style={{ margin: '0 2px 4px' }}><Big size={38} style={{ lineHeight: 1, color: '#673C33' }}>{hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening'},{c.name ? <><br /><span style={{ color: '#D14C18' }}>{c.name}.</span></> : '.'}</Big></div>

      <button data-soft-next data-soft-roamie-say onClick={() => (focus ? onOpenTask(focus) : onPlan())} className="soft-sand" style={{ border: 0, textAlign: 'left', color: '#673C33', borderRadius: 30, padding: '16px 18px', background: 'linear-gradient(160deg,#F9D0CE,#F6C6C3)', boxShadow: SH, display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ flex: 1, minWidth: 0 }}>
          {focus ? <>
            <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 6 }}><Cap style={{ opacity: .75 }}>{liveT ? 'On now' : 'Up next'}</Cap><span style={{ fontSize: 12, fontWeight: 800, color: '#B33F12' }}>{inTxt}</span></span>
            <Big size={21} style={{ margin: '4px 0 2px', lineHeight: 1.05, overflow: 'hidden', display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 2, overflowWrap: 'anywhere' }}>{focus.title}</Big>
            {focus.location ? <span style={{ display: 'block', fontSize: 12, opacity: .7, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{focus.location}</span> : null}
            {steps.length > 0 && <span data-soft-steps style={{ display: 'flex', marginTop: 9 }}>
              {steps.map((s, i) => { const on = i === nextStep; const past = s.m <= nowM; const col = on ? '#D14C18' : '#673C33'; return <span key={s.k} style={{ flex: i === steps.length - 1 ? '0 0 auto' : 1, minWidth: 54, opacity: past ? .5 : 1 }}>
                <span style={{ display: 'flex', alignItems: 'center' }}><span style={{ width: on ? 12 : 9, height: on ? 12 : 9, borderRadius: 999, background: col, flex: 'none' }} />{i < steps.length - 1 && <span style={{ height: 2, flex: 1, background: 'rgba(103,60,51,.28)', margin: '0 4px' }} />}</span>
                <span style={{ display: 'block', fontSize: 11.5, fontWeight: on ? 800 : 700, color: col, marginTop: 5, lineHeight: 1.1 }}>{s.k}</span>
                <span style={{ display: 'block', fontSize: 12.5, fontWeight: 800, color: col }}>{fmtM(s.m)}</span>
              </span>; })}
            </span>}
          </> : <>
            <Cap style={{ opacity: .75 }}>{todays.length ? 'Today' : 'Nothing yet'}</Cap>
            <span style={{ display: 'block', fontSize: 15, lineHeight: 1.35, marginTop: 6 }}>{sayEmpty}</span>
          </>}
        </span>
      </button>

      {nudgeT && (() => { const pl = c.placeKeyFor(nudgeT.location); return <div data-soft-nudge className="soft-sand" style={{ borderRadius: 26, padding: '12px 12px 12px 16px', background: TONE.sand, boxShadow: SH, color: INK, display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontWeight: 800, fontSize: 15, lineHeight: 1.2 }}>How was {pl.name}?</div><div style={{ fontSize: 12, opacity: .75, marginTop: 2 }}>Send friends a postcard and keep it on the place.</div></div>
        <button data-soft-nudge-go onClick={() => { dismissNudge(nudgeT); window.dispatchEvent(new CustomEvent('pact-postcard', { detail: { place: pl } })); }} aria-label="Take a photo" className="soft-light rounded-full" style={{ flex: 'none', width: 44, height: 44, border: 0, background: TONE.clay, color: '#fff', display: 'grid', placeItems: 'center' }}><CamIcon size={20} /></button>
        <button data-soft-nudge-x onClick={() => dismissNudge(nudgeT)} aria-label="Not now" className="rounded-full" style={{ flex: 'none', width: 34, height: 34, border: 0, background: 'rgba(103,60,51,.1)', color: INK, fontSize: 18, lineHeight: 1 }}>×</button>
      </div>; })()}
      <style>{'@keyframes pactLive{0%{box-shadow:0 0 0 0 rgba(209,76,24,.45)}100%{box-shadow:0 0 0 10px rgba(209,76,24,0)}}.pact-live-dot{animation:pactLive 1.8s ease-out infinite}@keyframes pactNow{0%{transform:scale(.8);opacity:.7}100%{transform:scale(1.9);opacity:0}}.pact-now-ring{animation:pactNow 1.8s ease-out infinite}@media (prefers-reduced-motion: reduce){.pact-now-ring,.pact-live-dot{animation:none}}'}</style>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1.52fr) minmax(0,1fr)', gap: 10, alignItems: 'stretch' }}>
        <div data-soft-hero className="soft-dark" style={{ background: TONE.for, borderRadius: 34, boxShadow: SH, position: 'relative', overflow: 'hidden', color: '#FBEFCB', minHeight: tileH }}>
          <div style={{ position: 'absolute', left: 18, right: 18, top: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Cap>Today, live</Cap><span style={{ fontSize: 11.5, fontWeight: 800 }}>{fmtM(nowM)}</span>
          </div>
          {todays.length === 0
            ? <button data-soft-plan-empty onClick={onPlan} className="soft-dark" style={{ position: 'absolute', left: 18, right: 18, top: 60, border: 0, background: 'transparent', textAlign: 'left', padding: 0, color: '#FBEFCB' }}><Big size={30}>A clear day.</Big><div style={{ fontSize: 13, opacity: .85, marginTop: 8 }}>Tap to plan something</div></button>
            : <>
              <svg aria-hidden="true" width="120" height={tileH} viewBox={`0 0 120 ${tileH}`} style={{ position: 'absolute', left: 0, top: 0 }}>
                {pathD && <><path d={pathD} fill="none" stroke="rgba(251,239,203,.2)" strokeWidth="12" strokeLinecap="round" /><path d={pathD} pathLength="100" fill="none" stroke="#B2AB2B" strokeWidth="12" strokeLinecap="round" strokeDasharray={`${pct} 100`} /></>}
              </svg>
              {stops.map((t, i) => { const done = t.status === 'done'; const live = liveT && liveT.id === t.id; const nxt = nextT && nextT.id === t.id; const bg = done ? 'linear-gradient(160deg,#D9D56A,#B2AB2B)' : live || nxt ? TONE.clay : TONE.sand; const fg = done ? INK : live || nxt ? '#FBEFCB' : INK;
                return <button key={t.id} data-soft-task={t.id} onClick={() => onOpenTask(t)} style={{ position: 'absolute', left: px(i) - 21, top: ys[i] - 21, right: 10, border: 0, background: 'none', padding: 0, display: 'flex', alignItems: 'center', gap: 9, textAlign: 'left', color: '#FBEFCB' }}>
                  <span className={live ? 'pact-live-dot' : ''} style={{ flex: 'none', width: 42, height: 42, borderRadius: 999, display: 'grid', placeItems: 'center', border: '2.5px solid #FFFBEE', boxSizing: 'border-box', background: bg, boxShadow: '0 6px 12px rgba(0,0,0,.25)' }}><TIc id={done ? 'check' : taskIcon(t.title)} c={fg} s={18} /></span>
                  <span style={{ minWidth: 0, opacity: done ? .75 : 1 }}>
                    <span style={{ fontSize: 13, fontWeight: 800, lineHeight: 1.15, overflow: 'hidden', WebkitBoxOrient: 'vertical', WebkitLineClamp: 2, display: '-webkit-box', overflowWrap: 'anywhere', textDecoration: done ? 'line-through' : 'none' }}>{t.title}</span>
                    <span style={{ display: 'block', fontSize: 11, opacity: .75, marginTop: 1 }}>{done ? 'done' : t.startTime || ''}</span>
                  </span>
                </button>; })}
              <div data-soft-now aria-label="You are here" style={{ position: 'absolute', left: nowX - 19, top: nowY - 19, width: 38, height: 38, pointerEvents: 'none' }}>
                <span className="pact-now-ring" style={{ position: 'absolute', inset: 0, borderRadius: 999, background: '#E8683C' }} />
                <span style={{ position: 'absolute', inset: -1, display: 'grid', placeItems: 'center', lineHeight: 0 }}><RoamieFace size={40} mood="glad" /></span>
              </div>
              <span style={{ position: 'absolute', left: nowX + 26, top: nowY - 6, fontSize: 10, letterSpacing: '.12em', fontWeight: 800, color: '#E8683C' }}>NOW</span>
            </>}
          {todays.length > 0 && <div style={{ position: 'absolute', left: 72, right: 16, bottom: 18, fontSize: 12, fontWeight: 700, lineHeight: 1.25, textAlign: 'right' }}>{doneN} done · {todays.length - doneN} to go</div>}
        </div>
        <div style={{ display: 'grid', gridTemplateRows: 'auto auto 1fr', gap: 10, minWidth: 0 }}>
          <Tile tone="clay" data-soft-water onClick={addWater} style={{ position: 'relative', padding: 14, minHeight: 124 }}>
            <Drop style={{ right: 12, top: 12, width: 18, height: 18 }} /><Cap>Water</Cap><Big size={32} style={{ marginTop: 4 }}>{cnt}<span style={{ fontSize: 16, opacity: .8 }}>/8</span></Big>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 8, maxWidth: 84 }}>{Array.from({ length: 8 }).map((_, i) => <span key={i} style={{ width: 14, height: 14, borderRadius: 999, background: i < cnt ? '#FBEFCB' : 'rgba(251,239,203,.35)' }} />)}</div>
          </Tile>
          <div data-soft-mood className="soft-sand" style={{ borderRadius: 30, padding: 14, background: TONE.sand, boxShadow: SH, color: INK, minHeight: 104 }}>
            <Cap style={{ opacity: .7 }}>Mood</Cap>
            <div style={{ display: 'flex', gap: 5, marginTop: 10 }}>
              {MOODS.map(([l, sc, m]) => <button key={l} data-mood-pick={l} aria-label={l} onClick={() => c.onLogMood && c.onLogMood(l, sc)} style={{ ...faceBtn, boxShadow: c.todayMood === l ? '0 0 0 2.5px #D14C18' : 'none' }}><RoamieFace size={26} mood={m} /></button>)}
            </div>
            <div style={{ fontSize: 12, fontWeight: 700, marginTop: 9, opacity: .8 }}>{c.todayMood ? c.todayMood : 'How are you?'}</div>
          </div>
          <div data-soft-good className="soft-sand" style={{ borderRadius: 30, padding: 14, background: 'linear-gradient(160deg,#D9D56A,#B2AB2B)', boxShadow: SH, color: INK, display: 'flex', flexDirection: 'column', alignItems: 'center', minHeight: 200 }}>
            <Cap style={{ opacity: .8, alignSelf: 'flex-start' }}>Your jar</Cap>
            <button data-open-jar aria-label="See your jar" onClick={openJar} style={{ border: 0, background: 'none', padding: 0, margin: '10px 0 6px', lineHeight: 0 }}>
              <svg width="76" height="98" viewBox="0 0 80 104" aria-hidden="true">
                <path d="M27 7 H53" stroke="#4E2A23" strokeWidth="5" strokeLinecap="round" />
                <rect x="13" y="17" width="54" height="82" rx="19" fill="none" stroke="#4E2A23" strokeWidth="2.5" />
                {marbles.map((m, i) => { const col = i % 3, row = Math.floor(i / 3); return <circle key={m.id || i} cx={28 + col * 12 + (row % 2 ? 6 : 0) - (row % 2 ? 6 : 0)} cy={86 - row * 13} r="6.2" fill={jarCols[(jar.length - marbles.length + i) % jarCols.length]} />; })}
              </svg>
            </button>
            <div style={{ fontWeight: 800, fontSize: 14, textAlign: 'center', lineHeight: 1.1 }}>{jar.length ? `${jar.length} good ${jar.length === 1 ? 'thing' : 'things'}` : 'Still empty'}</div>
            <button data-soft-good-add onClick={() => setPick(true)} style={{ border: 0, background: 'none', padding: '6px 4px 0', fontWeight: 700, fontSize: 12, opacity: .8, color: INK }}>+ {doneToday ? 'add another' : 'add today’s'}</button>
          </div>
        </div>
      </div>
      <Pill data-soft-plan onClick={onPlan} tone="clay" style={{ marginTop: 4 }}>+ Plan something</Pill>
      {pick && <Sheet onClose={() => setPick(false)}>
        <Big size={28}>Add a good thing</Big>
        <div style={{ fontSize: 13.5, opacity: .75, margin: '6px 0 12px' }}>It goes in your jar as a marble.</div>
        <div data-soft-good-list style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <form onSubmit={(e) => { e.preventDefault(); addMarble(own); }} style={{ display: 'flex', gap: 8 }}>
            <input className="soft-field" value={own} onChange={e => setOwn(e.target.value)} placeholder="Something else" enterKeyHint="done" style={{ flex: 1, minWidth: 0, border: 0, borderRadius: 999, padding: '13px 16px', fontSize: 16 }} />
            <button type="submit" className="soft-light" style={{ border: 0, borderRadius: 999, padding: '0 20px', fontWeight: 700, background: '#673C33', color: '#FBEFCB' }}>Add</button>
          </form>
          {GOOD.slice(0, 4).map(g => <button key={g} onClick={() => addMarble(g)} className="soft-sand" style={{ border: 0, borderRadius: 18, padding: '12px 14px', textAlign: 'left', fontWeight: 600, background: '#FBEFCB' }}>{g}</button>)}
        </div>
      </Sheet>}
    </div>
  );
}

// ---------- Plan: timeline in the soft style (used by ScheduleListings) ----------
const PX = 56;
export function SoftPlanBody({ cols, matching, canMatch, onToggleMatch, friends, pickList, pickerOpen, setPickerOpen, onPick, onUnpick, onAsk, onTapTask, onShare, onAdd, onSlot, nowMin, free, title, isToday, reqs, onAnswerReq, onShareWith, dayPhotos }) {
  const [reqOpen, setReqOpen] = React.useState(false);
  const [bigPhoto, setBigPhoto] = React.useState(null);
  const scroller = React.useRef(null);
  const holdRef = React.useRef(null);
  const [ghost, setGhost] = React.useState(null);
  const holdCancel = () => { const h = holdRef.current; if (h) { clearTimeout(h.t1); clearTimeout(h.t2); holdRef.current = null; } setGhost(null); };
  React.useEffect(() => holdCancel, []);
  const top = (m) => (m / 60) * PX;
  React.useEffect(() => { const el = scroller.current; if (el) { const first = cols[0].blocks.filter(b => !b.past).sort((a, b) => a.s - b.s)[0]; el.scrollTop = Math.max(0, top(Math.max(0, (first ? first.s : (nowMin != null ? nowMin : 480)) - 60))); } }, []); // eslint-disable-line
  const grid = `34px repeat(${cols.length}, minmax(${matching ? 104 : 120}px, 1fr))`;
  const tones = ['for', 'clay', 'moss'];
  const initial = (n) => (String(n || '?').trim()[0] || '?').toUpperCase();
  return (
    <section data-listings data-soft-plan>
      <style>{'@keyframes pactGhost{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}'}</style>
      {(reqs || []).length === 1 && <div data-time-req-banner className="soft-dark" style={{ margin: '12px 0 0', borderRadius: 26, padding: '16px 18px', background: TONE.clay, boxShadow: SH }}>
        <Cap>Request</Cap><Big size={21} style={{ marginTop: 4 }}>{reqs[0].name} has requested to see your calendar</Big>
        <div style={{ fontSize: 12.5, opacity: .85, marginTop: 4 }}>They see busy times only, for 2 weeks. You can stop any time.</div>
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
          <button data-req-share onClick={() => onAnswerReq(reqs[0], true)} className="soft-sand" style={{ flex: 1, border: 0, borderRadius: 999, padding: '12px 10px', fontWeight: 700, background: '#FFFBEE' }}>Share</button>
          <button data-req-no onClick={() => onAnswerReq(reqs[0], false)} className="soft-dark" style={{ flex: 1, border: '1.5px solid rgba(251,239,203,.7)', borderRadius: 999, padding: '12px 10px', fontWeight: 700, background: 'transparent' }}>Not now</button>
        </div>
      </div>}
      {(reqs || []).length > 1 && <button data-time-req-open onClick={() => setReqOpen(true)} className="soft-dark" style={{ width: '100%', margin: '12px 0 0', border: 0, borderRadius: 999, padding: '15px 20px', fontWeight: 700, fontSize: 15, background: TONE.clay, boxShadow: SH, textAlign: 'left' }}>My requests · {reqs.length}<span style={{ float: 'right' }}>&rsaquo;</span></button>}
      {reqOpen && <Sheet onClose={() => setReqOpen(false)} tall>
        <Big size={30}>My requests</Big>
        <div style={{ fontSize: 13, opacity: .7, margin: '4px 0 12px' }}>Friends who would like to see when you are busy.</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {(reqs || []).length === 0 && <div style={{ fontSize: 14, opacity: .75 }}>No requests right now.</div>}
          {(reqs || []).map(r => <div key={r.id} data-req-row className="soft-sand" style={{ borderRadius: 24, padding: '14px 16px', background: TONE.sand }}>
            <div style={{ fontWeight: 800, fontSize: 17 }}>{r.name}</div><div style={{ fontSize: 12.5, opacity: .7 }}>Wants to see your calendar</div>
            <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
              <button data-req-share onClick={() => onAnswerReq(r, true)} className="soft-light" style={{ flex: 1, border: 0, borderRadius: 999, padding: '11px 10px', fontWeight: 700, background: TONE.clay }}>Share</button>
              <button data-req-no onClick={() => onAnswerReq(r, false)} className="soft-sand" style={{ flex: 1, border: 0, borderRadius: 999, padding: '11px 10px', fontWeight: 700, background: 'rgba(103,60,51,.12)' }}>Not now</button>
            </div></div>)}
        </div>
        <Pill onClick={() => setReqOpen(false)} tone="for" style={{ width: '100%', marginTop: 14 }}>Done</Pill>
      </Sheet>}
      <div style={{ fontSize: 12, opacity: .65, margin: '10px 4px 0' }}>Press and hold an empty slot to plan something.</div>
      <div style={{ display: 'flex', padding: 4, borderRadius: 999, background: 'rgba(103,60,51,.09)', marginTop: 10 }}>
        {[['Just me', false], ['Time match', true]].map(([l, v]) => <button key={l} data-soft-seg={v ? 'match' : 'me'} aria-pressed={matching === v} onClick={() => { if (matching !== v && (canMatch || !v)) onToggleMatch(); }} style={{ flex: 1, border: 0, borderRadius: 999, padding: '11px 0', fontWeight: 700, fontSize: 14, background: matching === v ? TONE.for : 'transparent', color: matching === v ? '#FBEFCB' : 'inherit', boxShadow: matching === v ? '0 6px 14px rgba(103,60,51,.25), inset 0 1px 0 rgba(255,255,255,.2)' : 'none' }}>{l}</button>)}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', margin: '14px 4px 8px' }}>
        <Big size={22}>{title}</Big>
        <button data-share-open onClick={onShare} style={{ background: 'none', border: 0, fontSize: 12, textDecoration: 'underline', opacity: .75, color: 'inherit' }}>Who sees mine</button>
      </div>
      {matching && <div data-match-picker style={{ margin: '4px 0 10px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          {friends.map(f => <span key={f.id} data-match-chip={f.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 6px 5px 5px', borderRadius: 999, background: TONE.moss, color: '#FBEFCB', boxShadow: SH }}>
            <span style={{ width: 28, height: 28, borderRadius: 999, background: TONE.for, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 13 }}>{initial(f.name)}</span><b style={{ fontSize: 13 }}>{f.name}</b>
            <button data-match-remove={f.id} aria-label={`Stop comparing with ${f.name}`} onClick={() => onUnpick(f.id)} style={{ width: 24, height: 24, border: 0, borderRadius: 999, background: 'rgba(255,255,255,.2)', color: '#FBEFCB' }}>×</button></span>)}
          <button data-match-add aria-expanded={pickerOpen || friends.length === 0} onClick={() => setPickerOpen(o => !o)} style={{ width: 38, height: 38, borderRadius: 999, border: '2px dashed currentColor', background: 'transparent', color: 'inherit', fontSize: 20 }}>+</button>
        </div>
        {(pickerOpen || friends.length === 0) && <div data-match-list style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {pickList.filter(f => !friends.some(x => x.id === f.id)).length === 0 && <div style={{ fontSize: 13, opacity: .7 }}>{pickList.length === 0 ? 'Add friends in Friends first.' : 'Everyone is already here.'}</div>}
          {pickList.filter(f => !friends.some(x => x.id === f.id)).map(f => <Tile key={f.id} tone="sand" as="div" data-match-option={f.id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 20 }}>
            <span><b>{f.name}</b><span style={{ display: 'block', fontSize: 12, opacity: .7 }}>{[f.shared ? 'Shares their time' : (f.asked ? 'Asked' : 'Not sharing yet'), f.iShare ? 'You share yours' : ''].filter(Boolean).join(' · ')}</span></span>
            <span style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'stretch' }}>
              {f.shared ? <Pill data-match-pick={f.id} onClick={() => { onPick(f.id); setPickerOpen(false); }} style={{ padding: '8px 16px', fontSize: 13 }}>Compare</Pill> : <Pill tone="sand" data-match-ask={f.id} disabled={f.asked} onClick={() => onAsk(f.id)} style={{ padding: '8px 16px', fontSize: 13, border: '1.5px solid rgba(103,60,51,.35)' }}>{f.asked ? 'Asked' : 'Ask to share'}</Pill>}
              <Pill tone="sand" data-match-share={f.id} onClick={() => onShareWith && onShareWith(f.id, !f.iShare)} style={{ padding: '8px 16px', fontSize: 13, border: '1.5px solid rgba(103,60,51,.35)' }}>{f.iShare ? 'Stop sharing mine' : 'Share mine'}</Pill>
            </span>
          </Tile>)}
        </div>}
      </div>}
      <div className="overflow-x-auto no-scrollbar">
        <div style={{ minWidth: matching ? 34 + cols.length * 104 : undefined }}>
          <div style={{ display: 'grid', gridTemplateColumns: grid, padding: '4px 0 6px' }}>
            <div />{cols.map(c => <div key={c.id} style={{ textAlign: 'center', fontSize: 10, letterSpacing: '.2em', fontWeight: 700, textTransform: 'uppercase', opacity: .65 }}>{c.name}</div>)}
          </div>
          <div ref={scroller} data-list-scroll style={{ maxHeight: 460, overflowY: 'auto', overscrollBehavior: 'contain' }}>
            <div style={{ position: 'relative', height: 24 * PX, display: 'grid', gridTemplateColumns: grid, backgroundImage: `repeating-linear-gradient(to bottom,transparent 0,transparent ${PX - 1}px,rgba(103,60,51,.08) ${PX - 1}px,rgba(103,60,51,.08) ${PX}px)` }}>
              <div style={{ position: 'relative' }}>{Array.from({ length: 24 }, (_, h) => <div key={h} style={{ position: 'absolute', left: 0, top: top(h * 60) + 3, width: 28, textAlign: 'right', fontSize: 10, opacity: .55 }}>{String(h).padStart(2, '0')}</div>)}</div>
              {cols.map((c, ci) => (
                <div key={c.id} data-list-col={c.id}
                  onPointerDown={c.mine ? (e) => { if (e.target.closest('[data-list-block],[data-cal-block]')) return; const r = e.currentTarget.getBoundingClientRect(); const st = Math.max(0, Math.min(1380, Math.floor(((e.clientY - r.top) / PX) * 4) * 15)); holdCancel(); holdRef.current = { x: e.clientX, y: e.clientY, st, ci, t1: setTimeout(() => setGhost({ ci, st }), 160), t2: setTimeout(() => { try { navigator.vibrate && navigator.vibrate(20); } catch (err) {} setGhost(null); holdRef.current = null; onSlot && onSlot(st, Math.min(1440, st + 60)); }, 480) }; } : undefined}
                  onPointerMove={c.mine ? (e) => { const h = holdRef.current; if (h && (Math.abs(e.clientX - h.x) > 8 || Math.abs(e.clientY - h.y) > 8)) holdCancel(); } : undefined}
                  onPointerUp={c.mine ? holdCancel : undefined} onPointerCancel={c.mine ? holdCancel : undefined} onPointerLeave={c.mine ? holdCancel : undefined}
                  onContextMenu={c.mine ? (e) => e.preventDefault() : undefined}
                  style={{ position: 'relative', cursor: c.mine ? 'pointer' : undefined, WebkitTouchCallout: 'none', userSelect: 'none' }}>
                  {ghost && ghost.ci === ci && <div data-soft-ghost style={{ position: 'absolute', top: top(ghost.st), height: PX - 4, left: 2, right: 3, borderRadius: 18, border: '2px dashed #D14C18', background: 'rgba(209,76,24,.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 800, color: '#D14C18', pointerEvents: 'none', animation: 'pactGhost .32s ease-out' }}>{`${String(Math.floor(ghost.st / 60)).padStart(2, '0')}:${String(ghost.st % 60).padStart(2, '0')} · keep holding`}</div>}
                  {c.blocks.map((b, i) => {
                    const h = Math.max(30, top(b.e) - top(b.s) - 3); const w = 100 / (b.lanes || 1);
                    const tone = b.kind === 'cal' ? 'sand' : (c.mine ? (b.past ? 'moss' : tones[(b.lane || 0) % 2 === 0 ? (i % 2 ? 'clay' === 'x' : 0) : 1]) : 'moss');
                    const tn = b.kind === 'cal' ? 'sand' : c.mine ? (b.past ? 'moss' : (i % 3 === 1 ? 'clay' : 'for')) : (ci % 2 ? 'sand' : 'moss');
                    const dark = tn !== 'sand';
                    return <button key={i} data-list-block={c.mine && b.kind !== 'cal' ? b.id : undefined} data-cal-block={b.kind === 'cal' ? '' : undefined} disabled={!c.mine || b.kind === 'cal'} onClick={() => c.mine && b.kind !== 'cal' && onTapTask(b.id)}
                      className={dark && !(c.mine && b.past && b.kind !== 'cal') ? 'soft-dark' : 'soft-sand'} style={{ position: 'absolute', top: top(b.s), height: h, left: `calc(${(b.lane || 0) * w}% + 2px)`, width: `calc(${w}% - 5px)`, border: 0, borderRadius: 18, padding: '7px 10px', textAlign: 'left', overflow: 'hidden', background: TONE[tn], color: dark ? '#FBEFCB' : INK, boxShadow: SH, opacity: 1, ...(c.mine && b.past && b.kind !== 'cal' ? { background: 'transparent', boxShadow: 'none', border: '2px solid rgba(103,60,51,.45)', color: INK } : {}) }}>
                      {c.mine ? <><b style={{ display: 'block', fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: 13, letterSpacing: '-.02em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.t}</b>{h >= 44 && <span style={{ fontSize: 10.5, opacity: .8 }}>{String(Math.floor(b.s / 60)).padStart(2, '0')}:{String(b.s % 60).padStart(2, '0')} – {String(Math.floor(b.e / 60) % 24).padStart(2, '0')}:{String(b.e % 60).padStart(2, '0')}</span>}</> : <span style={{ fontSize: 11, fontWeight: 700 }}>Busy</span>}
                    </button>;
                  })}
                </div>
              ))}
              {nowMin != null && isToday && <div style={{ position: 'absolute', left: 34, right: 0, top: top(nowMin), height: 2, background: '#D14C18', borderRadius: 2, pointerEvents: 'none' }}><span style={{ position: 'absolute', left: -4, top: -4, width: 10, height: 10, borderRadius: 99, background: '#D14C18' }} /></div>}
              {free.map((f, i) => <div key={i} data-all-free style={{ position: 'absolute', left: 36, right: 2, top: top(f.s), height: top(f.e) - top(f.s), borderRadius: 18, background: 'rgba(200,100,60,.16)', border: '2px dashed rgba(200,100,60,.6)', pointerEvents: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, letterSpacing: '.18em', color: '#D14C18' }}>ALL FREE</div>)}
            </div>
          </div>
        </div>
      </div>
      <button data-soft-add onClick={onAdd} aria-label="Add a plan" style={{ position: 'fixed', right: 22, bottom: 96, width: 58, height: 58, borderRadius: 999, border: 0, background: TONE.clay, color: '#fff', fontSize: 30, boxShadow: SH, zIndex: 20 }}>+</button>
    </section>
  );
}

// ---------- Ideas ----------
export function SoftIdeas({ items, cat, cats, onCat, savedCount, showFavs, onFavs, onSearch, onOpen, onAdd, onFav, isFav, onSurprise, adventure, onBack, more, filters, photo, broken, setBroken, clip, cloud }) {
  const loves = useFriendLoves(cloud, items, !!(cloud && cloud.enabled));
  const pics = usePlacePhotos(cloud, items, !!(cloud && cloud.enabled));
  const hero = items[0], rest = items.slice(1);
  const label = showFavs ? 'Saved' : cat;
  const chip = (on) => ({ border: 0, borderRadius: 999, padding: '10px 16px', fontWeight: 700, fontSize: 14, whiteSpace: 'nowrap', flexShrink: 0, background: on ? TONE.for : TONE.sand, color: on ? '#FBEFCB' : INK, boxShadow: on ? SH : '0 4px 10px rgba(103,60,51,.1), inset 0 1px 0 rgba(255,255,255,.5)' });
  return (
    <div data-ideas-front data-soft-ideas style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingBottom: 90 }}>
      <button data-ideas-search-toggle onClick={onSearch} className="soft-sand" style={{ border: 0, borderRadius: 999, padding: '14px 20px', textAlign: 'left', background: TONE.sand, boxShadow: SH, opacity: .95 }}>🔍 <span style={{ opacity: .6, marginLeft: 6 }}>Search places and ideas</span></button>
      <div data-ideas-cats style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4 }} className="no-scrollbar">
        <button data-fav-chip onClick={onFavs} className={showFavs ? 'soft-dark' : 'soft-sand'} style={chip(showFavs)}>♥ Saved {savedCount ? `(${savedCount})` : ''}</button>
        {cats.map(c => <button key={c} data-idea-cat={c} onClick={() => onCat(c)} className={!showFavs && cat === c ? 'soft-dark' : 'soft-sand'} style={chip(!showFavs && cat === c)}>{c}</button>)}
      </div>
      {hero && <div data-idea-hero onClick={() => onOpen(hero)} className="soft-dark" style={{ position: 'relative', height: 300, borderRadius: 34, overflow: 'hidden', cursor: 'pointer', background: TONE.for, boxShadow: SH }}>
        {photo && !broken && <img src={photo} alt="" onError={() => setBroken(true)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top,rgba(14,28,21,.92),rgba(14,28,21,.15) 70%)' }} />
        <div style={{ position: 'absolute', left: 20, right: 20, bottom: 18 }}>
          <Cap style={{ color: '#F9D0CE' }}>Pick of the day · {label}</Cap>
          {lovedLabel(loves[ideaKey(hero)]) && <span data-idea-loved style={{ display: 'inline-block', marginTop: 6, padding: '4px 10px', borderRadius: 999, background: 'rgba(249,208,206,.95)', color: INK, fontSize: 12, fontWeight: 700 }}>♥ {lovedLabel(loves[ideaKey(hero)])}</span>}
          <Big size={40} style={{ marginTop: 8, overflowWrap: 'anywhere' }}>{hero.title}</Big>
          <div style={{ fontSize: 14, opacity: .85, marginTop: 8 }}>{clip(hero.desc)}{hero.distance ? ` · ${hero.distance}` : ''}</div>
        </div>
        <button data-fav-heart className="soft-keep" aria-pressed={isFav(hero)} aria-label="Save" onClick={(e) => { e.stopPropagation(); onFav(hero); }} style={{ position: 'absolute', right: 16, top: 16, width: 44, height: 44, borderRadius: 999, border: 0, background: 'rgba(255,255,255,.9)', color: isFav(hero) ? '#D14C18' : INK, fontSize: 20 }}>{isFav(hero) ? '♥' : '♡'}</button>
      </div>}
      {hero && <Pill data-idea-add onClick={() => onAdd(hero)} tone="clay">Add to a plan</Pill>}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Tile tone="clay" data-ideas-surprise onClick={onSurprise} style={{ minHeight: 110 }}><Big size={24}>{adventure ? 'Again' : 'Surprise me'}</Big><div style={{ fontSize: 12, opacity: .85, marginTop: 4 }}>A wildcard for {cat}</div></Tile>
        <Tile tone="sand" as="div" onClick={adventure ? onBack : onSurprise} style={{ minHeight: 110 }}><Cap>Adventurous</Cap><Big size={22} style={{ marginTop: 6 }}>{adventure ? 'On' : 'Less obvious'}</Big>{adventure && <button data-ideas-adv-back onClick={(e) => { e.stopPropagation(); onBack(); }} style={{ marginTop: 6, background: 'none', border: 0, padding: 0, textDecoration: 'underline', fontSize: 12, color: 'inherit', textAlign: 'left' }}>Back to top picks</button>}</Tile>
      </div>
      {!showFavs && <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '4px 4px 0' }}>
        <Cap>Also in {label.toLowerCase()}</Cap>
        <button data-ideas-filter-toggle onClick={filters.toggle} className="soft-sand" style={{ border: 0, borderRadius: 999, padding: '8px 16px', fontWeight: 700, fontSize: 13, background: TONE.sand, boxShadow: SH }}>{filters.label}</button>
      </div>}
      {filters.panel}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {rest.map((it, i) => { const pic = (pics[ideaKey(it)] || [])[0]; const tn = pic ? 'for' : ['clay', 'sand', 'for', 'moss'][i % 4]; return <Tile key={it.id} tone={tn} data-idea-item data-idea-has-photo={pic ? '1' : undefined} onClick={() => onOpen(it)} style={{ minHeight: 130, borderRadius: 26, padding: 16, ...(pic ? { backgroundImage: `linear-gradient(to top,rgba(30,14,10,.85),rgba(30,14,10,.1) 80%),url(${pic.image})`, backgroundSize: 'cover', backgroundPosition: 'center' } : {}) }}>
          <Cap>{it.sub1 ? String(it.sub1) : ''}</Cap><Big size={21} style={{ marginTop: 6, overflowWrap: 'anywhere' }}>{it.title}</Big><div style={{ fontSize: 11.5, opacity: .8, marginTop: 6 }}>{[it.distance, it.price].filter(Boolean).join(' · ')}</div>{lovedLabel(loves[ideaKey(it)]) && <div data-idea-loved style={{ marginTop: 6, fontSize: 11.5, fontWeight: 700 }}>♥ {lovedLabel(loves[ideaKey(it)])}</div>}
        </Tile>; })}
        {rest.length === 0 && <div style={{ gridColumn: '1 / -1', fontSize: 13, opacity: .7 }}>Nothing else here yet.</div>}
      </div>
      {more}
    </div>
  );
}

// ---------- Growth (Development) ----------
export function SoftGrowth({ rows, domain, onDomain, onOpen, invites, onAccept, onDecline, onNew, strip, top, title }) {
  const avg = rows.length ? Math.round(rows.reduce((a, r) => a + r.pct, 0) / rows.length) : 0;
  const climbing = rows.filter(r => r.delta > 0).length;
  return (
    <div data-skill-index data-soft-growth style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingBottom: 90 }}>
      <div style={{ display: 'flex', padding: 4, borderRadius: 999, background: 'rgba(103,60,51,.09)' }}>
        {[['work', 'Work'], ['personal', 'Personal']].map(([k, l]) => <button key={k} data-domain-work={k === 'work' ? '' : undefined} data-domain-personal={k === 'personal' ? '' : undefined} aria-pressed={domain === k} onClick={() => onDomain(k)} style={{ flex: 1, border: 0, borderRadius: 999, padding: '11px 0', fontWeight: 700, fontSize: 14, background: domain === k ? TONE.for : 'transparent', color: domain === k ? '#FBEFCB' : 'inherit', boxShadow: domain === k ? '0 6px 14px rgba(103,60,51,.25), inset 0 1px 0 rgba(255,255,255,.2)' : 'none' }}>{l}</button>)}
      </div>
      {invites.map(v => <Tile key={v.id} tone="clay" as="div" data-buddy-invite style={{ borderRadius: 26 }}>
        <Cap>Invitation</Cap><div style={{ marginTop: 6, fontSize: 15 }}><b>{v.friend_name}</b> wants to learn <b>{v.skill}</b> with you.</div>
        <div style={{ display: 'flex', gap: 8, marginTop: 12 }}><Pill tone="sand" data-buddy-join onClick={() => onAccept(v)} style={{ padding: '9px 18px', fontSize: 13 }}>Join them</Pill><Pill tone="for" data-buddy-decline onClick={() => onDecline(v)} style={{ padding: '9px 18px', fontSize: 13 }}>Not now</Pill></div>
      </Tile>)}
      <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 1fr', gridTemplateRows: 'auto auto', gap: 12 }}>
        <Tile tone="for" as="div" style={{ gridRow: '1 / 3', minHeight: 230 }}>
          <Cap style={{ color: '#F9D0CE' }}>Overall</Cap><Big size={84} style={{ marginTop: 6 }}>{avg}<span style={{ fontSize: 34 }}>%</span></Big><div style={{ fontSize: 13, opacity: .85, marginTop: 8 }}>{rows.length} {rows.length === 1 ? 'skill' : 'skills'} on the go</div>
        </Tile>
        <Tile tone="clay" as="div" style={{ minHeight: 108 }}><Cap>This week</Cap><Big size={40} style={{ marginTop: 6 }}>{climbing}</Big><div style={{ fontSize: 12, opacity: .9, marginTop: 4 }}>{climbing === 1 ? 'skill moving' : 'skills moving'}</div></Tile>
        <Tile tone="sand" as="div" style={{ minHeight: 108 }}><Cap>Next up</Cap><Big size={top && top.next ? 18 : 22} style={{ marginTop: 6 }}>{top && top.next ? top.next.title : 'All caught up'}</Big></Tile>
      </div>
      <div className="soft-sand" style={{ borderRadius: 26, padding: '12px 14px', background: TONE.sand, boxShadow: SH }}>{strip}</div>
      <Cap style={{ margin: '4px 4px 0' }}>Skills</Cap>
      {rows.length === 0 && <Tile tone="sand" as="div"><Big size={20}>No skills yet</Big><div style={{ fontSize: 13, opacity: .7, marginTop: 4 }}>Tap “List a new skill” below.</div></Tile>}
      {rows.map(({ b, sk, pct, delta, next }, i) => (
        <Tile key={sk.id} tone={['sand', 'for', 'sand', 'moss'][i % 4]} data-skill-row={sk.id} onClick={() => onOpen(b.id, sk.id)} style={{ borderRadius: 26, padding: '16px 18px', gap: 10 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', width: '100%' }}>
            <Big size={22}>{sk.name}</Big><Big size={26}>{pct}%</Big>
          </div>
          <div style={{ height: 10, borderRadius: 99, background: 'rgba(0,0,0,.14)', width: '100%', overflow: 'hidden' }}><div style={{ width: pct + '%', height: '100%', borderRadius: 99, background: i % 4 === 1 || i % 4 === 3 ? '#F9D0CE' : '#D14C18' }} /></div>
          <div style={{ fontSize: 12, opacity: .8, display: 'flex', justifyContent: 'space-between', width: '100%' }}><span>{next ? next.title : 'All chapters done'}</span><span>{delta > 0 ? '▲ ' + delta : ''}</span></div>
        </Tile>
      ))}
      <Pill data-new-skill onClick={onNew} tone="clay">+ List a new skill</Pill>
    </div>
  );
}

// ---------- Friends ----------
export function SoftSubNav({ tabs, value, onPick }) {
  return (
    <div data-social-subnav className="no-scrollbar" style={{ display: 'flex', padding: 4, borderRadius: 999, background: 'rgba(103,60,51,.09)', gap: 2, overflowX: 'auto' }}>
      {tabs.map(t => <button key={t.id} data-social-sub={t.id} aria-pressed={value === t.id} onClick={() => onPick(t.id)} style={{ flex: '1 0 auto', border: 0, borderRadius: 999, padding: '11px 14px', fontWeight: 700, fontSize: 13, background: value === t.id ? TONE.for : 'transparent', color: value === t.id ? '#FBEFCB' : 'inherit', boxShadow: value === t.id ? '0 6px 14px rgba(103,60,51,.25), inset 0 1px 0 rgba(255,255,255,.2)' : 'none', whiteSpace: 'nowrap' }}>{t.label}{t.badge ? <span style={{ marginLeft: 6, padding: '1px 7px', borderRadius: 99, background: '#D14C18', color: '#fff', fontSize: 11 }}>{t.badge}</span> : null}</button>)}
    </div>
  );
}
export function SoftFriendWall({ list, Avatar, unreadBy, onOpen, onMessage, onInvite, onRemove }) {
  const tones = ['for', 'sand', 'clay', 'moss'];
  return (
    <div data-friend-wall style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
      {list.map((fr, i) => {
        const tn = tones[i % 4]; const unread = fr.userId && unreadBy[fr.userId];
        return <div key={fr.id} data-friend-row className={tn === 'sand' ? 'soft-sand' : 'soft-dark'} style={{ borderRadius: 28, padding: 14, background: TONE[tn], color: tn === 'sand' ? INK : '#FBEFCB', boxShadow: SH, display: 'flex', flexDirection: 'column', gap: 4, aspectRatio: '1 / 1', overflow: 'hidden', boxSizing: 'border-box' }}>
          <div data-friend-open onClick={() => fr.userId && onOpen(fr)} style={{ cursor: fr.userId ? 'pointer' : 'default' }}>
            <div style={{ position: 'relative', width: 50, height: 50 }}>
              <div style={{ borderRadius: 999, overflow: 'hidden', width: 50, height: 50, border: '3px solid rgba(255,255,255,.4)' }}><Avatar src={fr.avatar} name={fr.name} size={44} /></div>
              {unread ? <span style={{ position: 'absolute', right: -2, top: -2, width: 14, height: 14, borderRadius: 99, background: '#D14C18', border: '2px solid #fff' }} /> : null}
            </div>
            <Big size={20} style={{ marginTop: 8, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{fr.name}</Big>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'nowrap', marginTop: 'auto' }}>
            {fr.userId && <button data-friend-message className="soft-keep" onClick={() => onMessage(fr)} style={{ border: 0, borderRadius: 999, padding: '7px 12px', fontWeight: 700, fontSize: 12, background: 'rgba(255,255,255,.88)', color: INK }}>Message{unread ? ` · ${unread}` : ''}</button>}
            <button data-friend-invite onClick={() => onInvite(fr)} style={{ border: 0, borderRadius: 999, padding: '7px 12px', fontWeight: 700, fontSize: 12, background: 'rgba(0,0,0,.22)', color: '#fff' }}>Invite</button>
            {!fr.userId && <button data-friend-remove onClick={() => onRemove(fr)} aria-label={`Remove ${fr.name}`} style={{ border: 0, background: 'none', fontSize: 12, textDecoration: 'underline', color: 'inherit', opacity: .7 }}>Remove</button>}
          </div>
        </div>;
      })}
    </div>
  );
}

// ---------- Friends feed + share what you're up to ----------
const ago = (iso) => { const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000)); return m < 1 ? 'now' : m < 60 ? m + 'm' : m < 1440 ? Math.round(m / 60) + 'h' : Math.round(m / 1440) + 'd'; };
export function SoftFeed({ cloud, Avatar, signedIn, upcoming, tasks }) {
  const [posts, setPosts] = React.useState(null);
  const [err, setErr] = React.useState('');
  const [text, setText] = React.useState('');
  const [attach, setAttach] = React.useState(null);
  const [open, setOpen] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [photo, setPhoto] = React.useState(null);
  const [preview, setPreview] = React.useState('');
  const [kind, setKind] = React.useState('post');
  const [viewer, setViewer] = React.useState(null);
  const fileRef = React.useRef(null);
  const camRef = React.useRef(null);
  const [tags, setTags] = React.useState([]);
  const [picker, setPicker] = React.useState(false);
  const [recapsOpen, setRecapsOpen] = React.useState(false);
  const [act, setAct] = React.useState({});
  const [thread, setThread] = React.useState(null);
  const [type, setType] = React.useState('good');
  const [mood, setMood] = React.useState('');
  const kb = useKeyboard();
  const TYPES = [['postcard', 'A postcard', 'One photo. Gone in 24 hours.'], ['good', 'One good thing', 'A small win from today.'], ['plan', 'A plan', 'Something coming up.'], ['free', 'Free now', 'Let friends know you are around.'], ['mood', 'How today feels', 'A face and a word.'], ['place', 'A place I loved', 'A photo and why.']];
  const MOODS = [['glad', 'Glad'], ['calm', 'Calm'], ['sleepy', 'Sleepy'], ['caring', 'Soft'], ['think', 'Thinking']];
  const openType = (t) => { setPicker(false); if (t === 'postcard') { window.dispatchEvent(new Event('pact-postcard')); return; } setType(t); setKind('post'); setTags([]); setMood(''); setAttach(null); setText(''); setOpen(true); };
  const typeOf = (p) => { const t = String(p.tags || '').split(',').find(x => x.indexOf('t:') === 0); return t ? t.slice(2) : ''; };
  const showPhoto = type === 'good' || type === 'place';
  const canSend = type === 'mood' ? !!mood : type === 'plan' ? !!attach : type === 'free' ? true : (!!text.trim() || !!photo);
  const load = React.useCallback(async () => {
    if (!signedIn) { setPosts([]); return; }
    try { const rows = await cloud.feed(); setPosts(rows); setErr(''); try { setAct(await cloud.postActivity(rows.filter(r => r.kind !== 'postcard').map(r => r.id))); } catch (e2) { /* reactions are optional until the SQL is run */ } } catch (e) { setPosts([]); setErr(/my_feed|function|schema/i.test(String(e.message)) ? 'setup' : String(e.message)); }
  }, [signedIn]); // eslint-disable-line
  React.useEffect(() => { load(); }, [load]);
  React.useEffect(() => { const h = () => load(); window.addEventListener('pact-feed-changed', h); return () => window.removeEventListener('pact-feed-changed', h); }, [load]);
  const pickPhoto = (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return; setPhoto(f); setPreview(URL.createObjectURL(f)); setOpen(true); };
  const clearPhoto = () => { setPhoto(null); if (preview) URL.revokeObjectURL(preview); setPreview(''); };
  const closeComposer = () => { setOpen(false); };
  React.useEffect(() => { if (!open) return undefined; const prev = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = prev; }; }, [open]);
  const send = async () => {
    if (busy || !canSend) return; setBusy(true);
    try {
      const typeTag = type === 'good' ? 't:good' : type === 'free' ? 't:free' : type === 'mood' ? 't:mood:' + mood : type === 'place' ? 't:place' : '';
      const allTags = [typeTag, ...tags].filter(Boolean).join(',').slice(0, 80);
      const body = type === 'free' ? (text.trim() || 'Free now') : text.trim();
      if (photo || allTags) {
        const url = photo ? await cloud.uploadPostImage(await shrinkImage(photo)) : '';
        await cloud.postItem({ body, kind: 'post', image: url, tags: allTags, planTitle: attach ? attach.title : '', planWhen: attach ? attach.when : '' });
      } else await cloud.postStatus(body, attach ? attach.title : '', attach ? attach.when : '');
      setText(''); setAttach(null); setTags([]); setMood(''); clearPhoto(); setOpen(false); await load();
    } catch (e) { setErr(setupMsg(e)); }
    setBusy(false);
  };
  const likePost = async (p) => {
    const a = act[p.id] || { likes: 0, liked: false, comments: 0 };
    setAct(m => ({ ...m, [p.id]: { ...a, liked: !a.liked, likes: Math.max(0, a.likes + (a.liked ? -1 : 1)) } }));
    try { const on = await cloud.toggleLike(p.id); setAct(m => ({ ...m, [p.id]: { ...a, liked: on, likes: Math.max(0, a.likes + (on ? 1 : 0) - (a.liked ? 1 : 0)) } })); } catch (e) { setAct(m => ({ ...m, [p.id]: a })); setErr(reactSetup(e) === 'rsetup' ? 'rsetup' : reactSetup(e)); }
  };
  const del = async (id) => { try { await cloud.deletePost(id); await load(); } catch (e) { setErr(String(e.message)); } };
  return (
    <div data-soft-feed style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingBottom: 90 }}>
      <Tile tone="for" as="div" data-feed-recaps onClick={() => window.dispatchEvent(new Event('pact-recaps'))} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', cursor: 'pointer', position: 'relative', overflow: 'hidden' }}>
        <Spark x={170} y={10} d={11} c='#F4D68C' /><Spark x={196} y={34} d={7} c='#FBEFCB' o={.8} />
        <span><Cap>This week</Cap><Big size={22} style={{ marginTop: 4 }}>Week recaps</Big></span>
        <span style={{ fontSize: 22 }}>›</span>
      </Tile>
      <input ref={fileRef} data-share-file type="file" accept="image/*" onChange={pickPhoto} style={{ display: 'none' }} />
      <input ref={camRef} data-share-camera type="file" accept="image/*" capture="environment" onChange={pickPhoto} style={{ display: 'none' }} />
      {(() => {
        const cards = (posts || []).filter(p => p.kind === 'postcard');
        const byUser = []; cards.slice().sort((a, b) => new Date(a.created_at) - new Date(b.created_at)).forEach(p => { let g = byUser.find(x => x.id === p.user_id); if (!g) { g = { id: p.user_id, items: [], first: p }; byUser.push(g); } g.items.push(p); });
        byUser.sort((a, b) => (a.first.mine ? -1 : b.first.mine ? 1 : new Date(b.items[b.items.length - 1].created_at) - new Date(a.items[a.items.length - 1].created_at)));
        const mineG = byUser.find(g => g.first.mine);
        const row = [{ id: 'me-add', add: true, items: [] }, ...byUser];
        return <div data-postcard-row><Cap style={{ margin: '2px 4px 8px' }}>Postcards · last 24 hours</Cap>
          <div className="no-scrollbar" style={{ display: 'flex', gap: 12, overflowX: 'auto', padding: '2px 4px 6px' }}>
            {row.map(g => <button key={g.id} data-postcard-open={g.id} onClick={() => g.add ? window.dispatchEvent(new Event('pact-postcard')) : setViewer(g.items)} style={{ border: 0, background: 'none', padding: 0, flex: '0 0 auto', textAlign: 'center', color: 'inherit' }}>
              <span style={{ display: 'block', position: 'relative', width: 74, height: 74, borderRadius: 24, boxShadow: g.add ? 'none' : '0 0 0 3px #D14C18', padding: 0 }}>
                <span style={{ display: 'block', width: 74, height: 74, borderRadius: 24, overflow: 'hidden', border: g.add ? '2px dashed #D14C18' : '3px solid #FBEFCB', boxSizing: 'border-box' }}>{g.add ? <span style={{ display: 'flex', width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', gap: 2, background: 'rgba(209,76,24,.1)', color: '#D14C18' }}><CamIcon size={24} /><b style={{ fontSize: 20, lineHeight: 1 }}>+</b></span> : (g.items[g.items.length - 1].image ? <img src={g.items[g.items.length - 1].image} alt='' style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /> : <Avatar src={g.first.avatar} name={g.first.display_name || g.first.username} size={68} />)}</span>
              </span>
              <span style={{ display: 'block', fontSize: 11, fontWeight: 600, marginTop: 6, opacity: .8 }}>{g.add ? 'Postcard' : g.first.mine ? 'You' : (g.first.display_name || g.first.username || '').split(' ')[0]}</span>
            </button>)}
          </div></div>;
      })()}
      {viewer && <PostcardViewer cloud={cloud} signedIn={signedIn} items={viewer} Avatar={Avatar} onClose={() => setViewer(null)} onDelete={async (p) => { setViewer(null); try { await cloud.deletePost(p.id); await load(); } catch (e) { setErr(String(e.message)); } }} />}
      {err === 'setup' && <Tile tone="clay" as="div" style={{ borderRadius: 24 }}><Big size={18}>Feed needs one setup step</Big><div style={{ fontSize: 13, marginTop: 6, opacity: .9 }}>Run supabase/UPGRADE_FEED.sql once in the Supabase SQL editor, then reopen this tab.</div></Tile>}
      {err === 'rsetup' && <Tile tone="clay" as="div" style={{ borderRadius: 24 }}><Big size={18}>Likes and comments need one setup step</Big><div style={{ fontSize: 13, marginTop: 6, opacity: .9 }}>Run supabase/UPGRADE_REACTIONS.sql once in the Supabase SQL editor, then reopen this tab.</div></Tile>}
      {err && err !== 'setup' && err !== 'rsetup' && <div style={{ fontSize: 13, color: '#D14C18' }}>{err}</div>}
      {posts && posts.filter(p => p.kind !== 'postcard').length === 0 && !err && <Tile tone="sand" as="div" style={{ borderRadius: 24 }}><Big size={20}>{signedIn ? 'Nothing shared yet' : 'Sign in to share'}</Big><div style={{ fontSize: 13, opacity: .7, marginTop: 4 }}>Share what you are up to. Only your friends can see it.</div></Tile>}
      {(posts || []).filter(p => p.kind !== 'postcard').map((p, i) => {
        const ty = typeOf(p); const moodKey = ty.indexOf('mood:') === 0 ? ty.slice(5) : '';
        const tn = p.plan_title ? 'clay' : ty === 'good' ? 'moss' : (ty === 'free' || moodKey) ? 'sand' : (i % 2 ? 'sand' : 'for');
        const tyLabel = ty === 'good' ? 'One good thing' : ty === 'free' ? 'Free now' : ty === 'place' ? 'A place I loved' : moodKey ? 'How today feels' : '';
        return <div key={p.id} data-feed-post={p.id} className={tn === 'sand' ? 'soft-sand' : 'soft-dark'} style={{ borderRadius: 28, padding: 16, background: TONE[tn], color: tn === 'sand' ? INK : '#FBEFCB', boxShadow: SH }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ borderRadius: 999, overflow: 'hidden', width: 40, height: 40, border: '2px solid rgba(255,255,255,.45)' }}><Avatar src={p.avatar} name={p.display_name || p.username} size={36} /></div>
            <div style={{ flex: 1, minWidth: 0 }}><b style={{ fontSize: 15 }}>{p.mine ? 'You' : (p.display_name || p.username)}</b><div style={{ fontSize: 11, opacity: .7 }}>{ago(p.created_at)}{p.username ? ` · @${p.username}` : ''}</div></div>
            {p.mine && <button aria-label="Delete post" data-feed-delete={p.id} onClick={() => del(p.id)} className="soft-keep" style={{ border: 0, background: 'rgba(255,255,255,.25)', borderRadius: 999, width: 30, height: 30, color: 'inherit' }}>×</button>}
          </div>
          {tyLabel && <Cap style={{ marginTop: 12 }}>{tyLabel}</Cap>}
          {moodKey && <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 6 }}><RoamieFace size={64} mood={moodKey} /><Big size={24}>{(MOODS.find(m => m[0] === moodKey) || [0, moodKey])[1]}</Big></div>}
          {p.image && <img data-feed-image src={p.image} alt="" loading="lazy" style={{ width: '100%', maxHeight: 340, objectFit: 'cover', borderRadius: 20, marginTop: 12, display: 'block' }} />}
          {p.body && <div style={{ fontSize: 16, marginTop: 10, lineHeight: 1.3 }}>{p.body}</div>}
          {p.tags && <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>{String(p.tags).split(',').filter(x => x && x.indexOf('t:') !== 0).map(tg => <span key={tg} style={{ borderRadius: 999, padding: '4px 10px', fontSize: 11, fontWeight: 800, background: 'rgba(255,255,255,.25)' }}>{tg === 'new' ? '✦ New for them' : tg === 'outside' ? '☀ Outside' : tg}</span>)}</div>}
          {p.plan_title && <div style={{ marginTop: 10, borderRadius: 18, padding: '10px 14px', background: 'rgba(255,255,255,.2)' }}><Cap>Plan</Cap><Big size={20} style={{ marginTop: 4 }}>{p.plan_title}</Big>{p.plan_when && <div style={{ fontSize: 12, opacity: .85, marginTop: 3 }}>{p.plan_when}</div>}</div>}
          {signedIn && <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button data-feed-like={p.id} aria-pressed={!!(act[p.id] && act[p.id].liked)} onClick={() => likePost(p)} style={{ border: 0, borderRadius: 999, padding: '8px 14px', fontWeight: 700, fontSize: 13, background: act[p.id] && act[p.id].liked ? '#D14C18' : 'rgba(255,255,255,.28)', color: act[p.id] && act[p.id].liked ? '#fff' : 'inherit' }}>{act[p.id] && act[p.id].liked ? '♥' : '♡'} {act[p.id] && act[p.id].likes ? act[p.id].likes : 'Like'}</button>
            <button data-feed-comment={p.id} onClick={() => setThread(p)} style={{ border: 0, borderRadius: 999, padding: '8px 14px', fontWeight: 700, fontSize: 13, background: 'rgba(255,255,255,.28)', color: 'inherit' }}>💬 {act[p.id] && act[p.id].comments ? act[p.id].comments : 'Comment'}</button>
          </div>}
        </div>;
      })}
      <button data-feed-add aria-label="Share something" onClick={() => setPicker(true)} style={{ position: 'fixed', right: 22, bottom: 96, width: 58, height: 58, borderRadius: 999, border: 0, background: TONE.clay, color: '#fff', fontSize: 30, boxShadow: SH, zIndex: 20 }}>+</button>
      {thread && <CommentsSheet cloud={cloud} Avatar={Avatar} post={thread} onClose={() => setThread(null)} onChanged={load} />}
      {picker && createPortal(<div data-share-picker role="dialog" aria-modal="true" onClick={() => setPicker(false)} style={{ position: 'fixed', inset: 0, zIndex: 100000, background: 'rgba(68,25,16,.45)', display: 'flex', alignItems: 'flex-end' }}>
        <div className="soft-sheet" onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxHeight: '86%', overflowY: 'auto', background: '#FBEFCB', color: INK, borderRadius: '30px 30px 0 0', padding: '18px 16px calc(18px + env(safe-area-inset-bottom))' }}>
          <Big size={28} style={{ margin: '4px 4px 12px' }}>Share something</Big>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 10 }}>
            {TYPES.map(([k, t, d], i) => { const tone = ['clay', 'sand', 'for', 'sand', 'moss', 'clay'][i]; return <button key={k} data-share-type={k} onClick={() => openType(k)} className={tone === 'sand' ? 'soft-sand' : 'soft-dark'} style={{ border: 0, borderRadius: 24, padding: 14, textAlign: 'left', minHeight: 104, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', background: TONE[tone], boxShadow: SH }}><Big size={18}>{t}</Big><span style={{ fontSize: 12, opacity: .85, marginTop: 4 }}>{d}</span></button>; })}
          </div>
        </div>
      </div>, document.body)}
      {open && createPortal(<div data-share-sheet role="dialog" aria-modal="true" className="soft-sheet" style={{ position: 'fixed', left: 0, right: 0, top: kb.top, height: kb.height, zIndex: 100000, background: '#FBEFCB', color: INK, display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: 'calc(12px + env(safe-area-inset-top)) 16px 8px' }}>
          <button aria-label="Close" data-share-close onClick={closeComposer} style={{ width: 40, height: 40, borderRadius: 999, border: 0, background: 'rgba(103,60,51,.1)', color: INK, fontSize: 22, lineHeight: 1 }}>×</button>
          <Big size={26} style={{ flex: 1 }}>{(TYPES.find(t => t[0] === type) || [0, 'New post'])[1]}</Big>
        </div>
        <div data-share-scroll style={{ flex: 1, minHeight: 0, overflowY: 'auto', WebkitOverflowScrolling: 'touch', padding: '4px 16px 16px' }}>
          <div style={{ fontSize: 13, opacity: .7, margin: '4px 4px 0' }}>{(TYPES.find(t => t[0] === type) || [0, 0, ''])[2]} Stays on your profile until you delete it.</div>
          {type === 'mood' && <div data-share-moods style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 10, marginTop: 14 }}>{MOODS.map(([k, l]) => <button key={k} data-share-mood={k} aria-pressed={mood === k} onClick={() => setMood(k)} className={mood === k ? 'soft-dark' : 'soft-sand'} style={{ border: 0, borderRadius: 22, padding: '12px 6px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, fontWeight: 700, fontSize: 13, background: mood === k ? TONE.for : TONE.sand, boxShadow: SH }}><RoamieFace size={52} mood={k} />{l}</button>)}</div>}
          {showPhoto && (preview ? <div style={{ position: 'relative', marginTop: 14 }}><img data-share-preview src={preview} alt="" style={{ width: '100%', maxHeight: 300, objectFit: 'cover', borderRadius: 24, display: 'block' }} /><button aria-label="Remove photo" onClick={clearPhoto} style={{ position: 'absolute', top: 10, right: 10, width: 34, height: 34, borderRadius: 999, border: 0, background: 'rgba(0,0,0,.55)', color: '#fff', fontSize: 20 }}>×</button></div>
            : <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
              <button data-share-take onClick={() => camRef.current && camRef.current.click()} className="soft-sand" style={{ flex: 1, border: 0, borderRadius: 24, padding: '22px 10px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 14, background: TONE.sand, color: INK, boxShadow: SH }}><CamIcon size={26} />Take a photo</button>
              <button data-share-addphoto onClick={() => fileRef.current && fileRef.current.click()} className="soft-sand" style={{ flex: 1, border: 0, borderRadius: 24, padding: '22px 10px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 14, background: TONE.sand, color: INK, boxShadow: SH }}><span style={{ fontSize: 24, lineHeight: '26px' }}>▦</span>Choose a photo</button>
            </div>)}
          {type !== 'mood' && type !== 'plan' && <textarea data-share-text value={text} onChange={e => setText(e.target.value.slice(0, 500))} placeholder={type === 'good' ? 'Tea in the sun' : type === 'place' ? 'Why you loved it' : type === 'free' ? 'Free until 6, anyone around? (optional)' : 'Say something'} rows={type === 'free' ? 2 : 4} style={{ width: '100%', boxSizing: 'border-box', marginTop: 14, padding: 14, borderRadius: 20, border: 0, background: '#FFFBEE', fontSize: 16, color: INK, display: 'block' }} />}
          {(type === 'good' || type === 'place') && <Cap style={{ marginTop: 16 }}>Add to it</Cap>}
          {(type === 'good' || type === 'place') && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>{[['new', '✦ New for me'], ['outside', '☀ Outside']].map(([v, l]) => { const on = tags.includes(v); return <button key={v} data-share-tag={v} aria-pressed={on} onClick={() => setTags(on ? tags.filter(x => x !== v) : [...tags, v])} style={{ border: 0, borderRadius: 999, padding: '10px 14px', fontWeight: 700, fontSize: 13, background: on ? TONE.for : TONE.sand, color: on ? '#FBEFCB' : INK }}>{l}</button>; })}</div>}
          {type === 'plan' && upcoming.length === 0 && <div style={{ fontSize: 14, opacity: .75, marginTop: 14 }}>Nothing coming up to share yet. Plan something first.</div>}
          {type === 'plan' && upcoming.length > 0 && <><Cap style={{ marginTop: 16 }}>Pick a plan to share</Cap>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>{upcoming.map(u => <button key={u.id} data-share-attach={u.id} onClick={() => setAttach(attach && attach.id === u.id ? null : u)} style={{ border: 0, borderRadius: 999, padding: '10px 14px', fontWeight: 700, fontSize: 13, background: attach && attach.id === u.id ? TONE.for : TONE.sand, color: attach && attach.id === u.id ? '#FBEFCB' : INK }}>{u.title}</button>)}</div></>}
          <div style={{ fontSize: 12, opacity: .65, marginTop: 16 }}>Only your friends can see this.</div>
        </div>
        <div style={{ padding: '10px 16px calc(14px + env(safe-area-inset-bottom))', background: '#FBEFCB', borderTop: '1px solid rgba(103,60,51,.1)' }}>
          <Pill data-share-post onClick={send} tone="clay" style={{ width: '100%', opacity: busy || !canSend ? .55 : 1 }}>{busy ? 'Posting…' : 'Post'}</Pill>
        </div>
      </div>, document.body)}
    </div>
  );
}

// ---------- Profiles ----------
const OLIVE = 'linear-gradient(160deg,#C4BD3C,#A39D22)';
const Heading = ({ children }) => <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: 26, letterSpacing: '-.03em', margin: '8px 4px 0', color: INK }}>{children}<span style={{ color: '#D14C18' }}>.</span></div>;
export function ProfileHero({ Avatar, name, handle, bio, avatar, city, right, onBioEdit }) {
  return (
    <div data-soft-hero className="soft-dark" style={{ position: 'relative', borderRadius: 34, overflow: 'hidden', aspectRatio: '1 / 1.12', background: 'linear-gradient(170deg,#F9D0CE,#E8683C 55%,#673C33)', boxShadow: SH }}>
      {avatar ? <img src={avatar} alt="" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} /> : <>
        <div style={{ position: 'absolute', right: 34, top: 56, width: 112, height: 112, borderRadius: 999, background: 'linear-gradient(160deg,#FCE9A8,#F4D68C)' }} />
        <div style={{ position: 'absolute', left: 16, top: 16, width: 56, height: 56, borderRadius: 999, background: '#673C33', display: 'grid', placeItems: 'center', fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 26 }}>{String(name || '?').trim().charAt(0).toUpperCase()}</div>
      </>}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top,rgba(52,26,20,.9),rgba(52,26,20,0) 58%)' }} />
      {right}
      <div style={{ position: 'absolute', left: 22, right: 22, bottom: 20 }}>
        <Big size={46} style={{ overflowWrap: 'anywhere' }}>{name || 'Your name'}</Big>
        <div data-friend-profile-bio style={{ fontSize: 14.5, opacity: .9, marginTop: 6, lineHeight: 1.35 }}>{[handle, bio].filter(Boolean).join(' · ')}{!bio && onBioEdit && <button onClick={onBioEdit} style={{ border: 0, background: 'transparent', color: '#F9D0CE', textDecoration: 'underline', fontSize: 14, padding: 0, marginLeft: handle ? 6 : 0 }}>Add a short description</button>}</div>
        {city && <span style={{ display: 'inline-block', marginTop: 10, padding: '5px 12px', borderRadius: 999, background: 'rgba(249,208,206,.95)', color: INK, fontSize: 12.5, fontWeight: 700 }}>Based in {city}</span>}
      </div>
    </div>
  );
}
const PromptTile = ({ label, text, tone, onEdit }) => (
  <div data-profile-prompt className="soft-sand" style={{ position: 'relative', borderRadius: 30, padding: '20px 22px', minHeight: 130, background: tone, boxShadow: SH, color: INK }}>
    <Cap>{label}</Cap>
    {text ? <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: 26, lineHeight: 1.08, letterSpacing: '-.03em', marginTop: 12, overflowWrap: 'anywhere' }}>{text}</div>
      : <button onClick={onEdit} className="soft-sand" style={{ marginTop: 12, border: 0, background: 'transparent', textDecoration: 'underline', fontSize: 15, padding: 0 }}>Tap to write something</button>}
  </div>
);
function ProfileExtras({ cloud, userId, mine, signedIn, first }) {
  const [ex, setEx] = React.useState({ prompts: {}, favs: [] });
  const [setup, setSetup] = React.useState(false);
  const [editing, setEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(null);
  const [msg, setMsg] = React.useState('');
  React.useEffect(() => { if (!signedIn || !cloud || !cloud.profileExtras) return undefined; let on = true; cloud.profileExtras(mine ? null : userId).then(r => { if (on) setEx(r); }).catch(e => { if (on && /function|schema|profile_extras/i.test(String(e && e.message))) setSetup(true); }); return () => { on = false; }; }, [userId, mine, signedIn]); // eslint-disable-line
  if (!signedIn) return null;
  const P = ex.prompts || {}; const F = ex.favs || [];
  const start = () => { setDraft({ sunday: P.sunday || '', upfor: P.upfor || '', favs: [0, 1, 2].map(i => ({ title: (F[i] && F[i].title) || '', sub: (F[i] && F[i].sub) || '' })) }); setMsg(''); setEditing(true); };
  const save = async () => { try { await cloud.setProfileExtras({ sunday: draft.sunday, upfor: draft.upfor }, draft.favs.filter(f => f.title.trim())); setEx({ prompts: { sunday: draft.sunday.trim(), upfor: draft.upfor.trim() }, favs: draft.favs.filter(f => f.title.trim()).map(f => ({ title: f.title.trim(), sub: f.sub.trim() })) }); setEditing(false); } catch (e) { setMsg(/function|schema|profile_extras/i.test(String(e && e.message)) ? 'setup' : 'Could not save. Try again.'); } };
  const fld = { width: '100%', boxSizing: 'border-box', border: 0, borderRadius: 18, padding: '11px 14px', fontSize: 15, background: '#FFFBEE', color: INK };
  if (setup && mine) return <div data-profile-extras-setup className="soft-sand" style={{ borderRadius: 26, padding: 16, background: TONE.sand, color: INK, fontSize: 13.5 }}>Prompts and favourites need one setup step: run UPGRADE_PROFILE_EXTRAS.sql in Supabase.</div>;
  if (mine && editing && draft) return (
    <div data-profile-extras-edit className="soft-sand" style={{ borderRadius: 30, padding: 18, background: TONE.sand, boxShadow: SH, color: INK, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <Cap>A perfect Sunday</Cap><input className="soft-field" maxLength={120} value={draft.sunday} onChange={e => setDraft({ ...draft, sunday: e.target.value })} placeholder="Canal loop, then pottery…" style={fld} />
      <Cap>I am always up for</Cap><input className="soft-field" maxLength={120} value={draft.upfor} onChange={e => setDraft({ ...draft, upfor: e.target.value })} placeholder="Anything with a canal, a view or a cake" style={fld} />
      <Cap>Favourites (up to 3)</Cap>
      {draft.favs.map((f, i) => <div key={i} style={{ display: 'flex', gap: 8 }}><input className="soft-field" maxLength={40} value={f.title} onChange={e => { const n = draft.favs.slice(); n[i] = { ...f, title: e.target.value }; setDraft({ ...draft, favs: n }); }} placeholder={['Canal walks', 'Pottery', 'Good coffee'][i]} style={{ ...fld, flex: 2 }} /><input className="soft-field" maxLength={30} value={f.sub} onChange={e => { const n = draft.favs.slice(); n[i] = { ...f, sub: e.target.value }; setDraft({ ...draft, favs: n }); }} placeholder="Craft, Food…" style={{ ...fld, flex: 1 }} /></div>)}
      {msg && <div style={{ fontSize: 13 }}>{msg === 'setup' ? 'Needs one setup step: run UPGRADE_PROFILE_EXTRAS.sql in Supabase.' : msg}</div>}
      <div style={{ display: 'flex', gap: 8 }}><button data-extras-save onClick={save} className="soft-light" style={{ border: 0, borderRadius: 999, padding: '12px 22px', fontWeight: 700, background: TONE.clay }}>Save</button><button onClick={() => setEditing(false)} className="soft-sand" style={{ border: 0, borderRadius: 999, padding: '12px 18px', fontWeight: 700, background: 'rgba(103,60,51,.12)' }}>Cancel</button></div>
    </div>
  );
  const has = P.sunday || P.upfor || F.length;
  if (!mine && !has) return null;
  return (
    <>
      {(P.sunday || mine) && <PromptTile label="A perfect Sunday" text={P.sunday} tone={OLIVE} onEdit={start} />}
      {(P.upfor || mine) && <PromptTile label="I am always up for" text={P.upfor} tone={TONE.sand} onEdit={start} />}
      {F.length > 0 && <>
        <Heading>{mine ? 'My favourites' : `${first}'s favourites`}</Heading>
        <div data-profile-favs style={{ display: 'grid', gridTemplateColumns: F.length > 1 ? '1fr 1fr' : '1fr', gap: 12 }}>
          <Tile tone="clay" style={{ gridRow: F.length > 1 ? 'span 2' : 'auto', minHeight: 170, borderRadius: 30, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}><Big size={28} style={{ overflowWrap: 'anywhere' }}>{F[0].title}</Big>{F[0].sub && <div style={{ fontSize: 13, opacity: .85, marginTop: 4 }}>{F[0].sub}</div>}</Tile>
          {F.slice(1, 3).map((f, i) => <Tile key={i} tone={i ? 'moss' : 'sand'} style={{ borderRadius: 28, padding: 16 }}><Big size={20} style={{ overflowWrap: 'anywhere' }}>{f.title}</Big>{f.sub && <div style={{ fontSize: 12.5, opacity: .8, marginTop: 4 }}>{f.sub}</div>}</Tile>)}
        </div>
      </>}
      {mine && <button data-extras-edit onClick={start} className="soft-sand" style={{ alignSelf: 'center', border: 0, borderRadius: 999, padding: '10px 18px', fontWeight: 700, fontSize: 13.5, background: 'rgba(103,60,51,.12)' }}>{has ? 'Edit prompts and favourites' : 'Add prompts and favourites'}</button>}
    </>
  );
}
function RecapStripTile({ cloud, userId, mine, signedIn, first }) {
  const [r, setR] = React.useState(null);
  React.useEffect(() => { if (!signedIn || !cloud || !cloud.recaps) return undefined; let on = true; cloud.recaps().then(rows => { if (on) setR((rows || []).find(x => mine ? x.mine : x.user_id === userId) || null); }).catch(() => {}); return () => { on = false; }; }, [userId, mine, signedIn]); // eslint-disable-line
  if (!r && !mine) return null;
  const ph = r ? (Array.isArray(r.photos) ? r.photos : []).filter(Boolean).slice(0, 3) : [];
  const st = r && r.stats ? r.stats : {};
  const n = (st.done || 0) + (st.fresh || 0);
  return (
    <Tile tone="sand" data-me-recaps onClick={() => window.dispatchEvent(new Event('pact-recaps'))} style={{ borderRadius: 30, padding: '16px 18px' }}>
      <Cap>{mine ? 'My week' : `${first}'s week`}{r ? ' · ' + weekLabel(String(r.week_start).slice(0, 10)).replace('Week of ', '') : ''}</Cap>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
        {ph.map((u, i) => <img key={i} src={u} alt="" style={{ width: 46, height: 46, borderRadius: 14, objectFit: 'cover' }} />)}
        <div style={{ flex: 1, fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: 19, lineHeight: 1.1 }}>{r ? (n ? `${n} moments this week` : 'See the week') : 'Share your week with friends'}</div>
        <span aria-hidden style={{ width: 38, height: 38, borderRadius: 999, background: TONE.for, display: 'grid', placeItems: 'center', flexShrink: 0 }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FBEFCB" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span>
      </div>
    </Tile>
  );
}
function PostsGrid({ posts, mine }) {
  const typeOf2 = (p) => { const t = String(p.tags || '').split(',').find(x => x.indexOf('t:') === 0); return t ? t.slice(2) : ''; };
  if (posts && posts.length === 0) return <Tile tone="sand" as="div" style={{ borderRadius: 24 }}><div style={{ fontSize: 14, opacity: .7 }}>{mine ? 'Nothing shared yet. Share what you are up to in Feed.' : 'Nothing shared yet.'}</div></Tile>;
  return (
    <div data-profile-posts style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
      {(posts || []).slice(0, 12).map((p, i) => {
        const ty = typeOf2(p); const label = p.plan_title ? 'Plan' : ty === 'good' ? 'Good thing' : ty === 'free' ? 'Free now' : ty === 'place' ? 'A place' : ty.indexOf('mood:') === 0 ? 'Mood' : '';
        const tn = p.plan_title ? 'clay' : ty === 'good' ? 'moss' : i % 2 ? 'sand' : 'for';
        const dark = tn !== 'sand';
        return (
          <div key={p.id} className={dark ? 'soft-dark' : 'soft-sand'} style={{ position: 'relative', aspectRatio: '1 / 1', borderRadius: 22, overflow: 'hidden', background: TONE[tn], boxShadow: SH, padding: 10, boxSizing: 'border-box' }}>
            {p.image ? <img src={p.image} alt="" loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} /> : <>
              {label && <div style={{ fontSize: 8.5, letterSpacing: '.14em', fontWeight: 700, textTransform: 'uppercase', opacity: .75 }}>{label}</div>}
              <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: 13, lineHeight: 1.1, marginTop: 4, display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.plan_title || p.body || ''}</div>
            </>}
            <span className="soft-light" style={{ position: 'absolute', left: 8, bottom: 8, padding: '3px 9px', borderRadius: 999, background: '#4E2A23', color: '#FBEFCB', fontSize: 10.5, fontWeight: 800 }}>{ago(p.created_at)}</span>
          </div>
        );
      })}
    </div>
  );
}
export function SoftProfileCard({ cloud, Avatar, name, handle, bio, avatar, userId, mine, signedIn, children, actions, hideHead }) {
  const [posts, setPosts] = React.useState(null);
  const first = String(name || '').split(' ')[0] || 'Their';
  React.useEffect(() => { let on = true; if (!signedIn || !cloud.enabled) { setPosts([]); return undefined; } cloud.feed().then(r => { if (on) setPosts(r.filter(p => p.kind !== 'postcard' && (mine ? p.mine : p.user_id === userId))); }).catch(() => { if (on) setPosts([]); }); return () => { on = false; }; }, [userId, mine, signedIn]); // eslint-disable-line
  return (
    <div data-soft-profile style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {!hideHead && <ProfileHero Avatar={Avatar} name={name} handle={handle} bio={bio} avatar={avatar} />}
      {actions}
      {children}
      <ProfileExtras cloud={cloud} userId={userId} mine={mine} signedIn={signedIn} first={first} />
      <RecapStripTile cloud={cloud} userId={userId} mine={mine} signedIn={signedIn} first={first} />
      <Heading>Recent posts</Heading>
      <PostsGrid posts={posts} mine={mine} />
    </div>
  );
}

// ---------- Wrapped: your week, every week ----------
const OUTSIDE = /walk|park|hike|hiking|run\b|running|cycle|cycling|ride|garden|outdoor|picnic|beach|trail|climb|bould|swim|market|stroll|lake|canal|forest|football|padel/i;
const isoD = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const mins = (t) => { const m = /^(\d{1,2}):(\d{2})/.exec(String(t || '')); return m ? Number(m[1]) * 60 + Number(m[2]) : 0; };
const norm = (t) => String(t.title || '').toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\b(with|at|the|a|my)\b/g, '').replace(/\s+/g, ' ').trim();
export function weekStats(tasks, offsetWeeks = 0) {
  const now = new Date(); const dow = (now.getDay() + 6) % 7;
  const ws = new Date(now.getFullYear(), now.getMonth(), now.getDate() - dow + offsetWeeks * 7); const we = new Date(ws); we.setDate(ws.getDate() + 6);
  const a = isoD(ws), b = isoD(we);
  const wk = tasks.filter(t => t.date >= a && t.date <= b);
  const dur = (t) => Number(t.duration) || Math.max(0, mins(t.endTime) - mins(t.startTime)) || 60;
  const done = wk.filter(t => t.status === 'done');
  const before = new Set(tasks.filter(t => t.date < a).map(norm));
  const seen = new Set(); const fresh = [];
  wk.forEach(t => { const n = norm(t); if (n && !before.has(n) && !seen.has(n)) { seen.add(n); fresh.push(t); } });
  const outside = wk.filter(t => OUTSIDE.test(`${t.title} ${t.location || ''}`));
  const outMin = outside.reduce((x, t) => x + dur(t), 0);
  const social = wk.filter(t => t.type === 'social' || /friend|coffee|dinner|lunch|drinks|party|catch/i.test(String(t.title)));
  const byDay = {}; wk.forEach(t => { byDay[t.date] = (byDay[t.date] || 0) + dur(t); });
  const busiest = Object.entries(byDay).sort((x, y) => y[1] - x[1])[0];
  const totalMin = wk.reduce((x, t) => x + dur(t), 0);
  return { a, b, wk, done, fresh, outside, outMin, social, busiest, totalMin };
}
const hrs = (m) => (m / 60).toFixed(m % 60 === 0 ? 0 : 1);
const dayName = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'long' });

export function SoftWrapped({ tasks, onPlan, onShare, shared, cloud, signedIn }) {
  const [off, setOff] = React.useState(0);
  const st = React.useMemo(() => weekStats(tasks, off), [tasks, off]);
  const [cards, setCards] = React.useState([]);
  React.useEffect(() => { let on = true; if (!cloud || !signedIn || !cloud.enabled) { setCards([]); return undefined; } cloud.myPostcards(14).then(r => { if (on) setCards(r || []); }).catch(() => on && setCards([])); return () => { on = false; }; }, [cloud, signedIn]);
  const weekCards = cards.filter(c => { const d = String(c.created_at).slice(0, 10); return d >= st.a && d <= st.b && c.image; });
  const nextTips = [];
  if (st.outMin < 120) nextTips.push({ t: 'Get outside', d: `Only ${hrs(st.outMin)}h outdoors. Book a walk or a park coffee.`, q: 'Walk in the park' });
  if (st.fresh.length < 2) nextTips.push({ t: 'Try something new', d: `${st.fresh.length} new ${st.fresh.length === 1 ? 'thing' : 'things'} this week. Pick one place you have never been.`, q: 'Somewhere new' });
  if (st.social.length < 2) nextTips.push({ t: 'See a friend', d: `${st.social.length} social ${st.social.length === 1 ? 'plan' : 'plans'}. Invite someone for a coffee.`, q: 'Coffee with a friend' });
  if (st.busiest && st.busiest[1] > 8 * 60) nextTips.push({ t: `Lighten ${dayName(st.busiest[0])}`, d: `${hrs(st.busiest[1])}h planned in one day. Move something earlier in the week.`, q: '' });
  if (nextTips.length === 0) nextTips.push({ t: 'Keep it going', d: 'A balanced week. Repeat what worked and add one new thing.', q: 'Something new' });
  const card = (tone, children, key) => <div key={key} className={tone === 'sand' ? 'soft-sand' : 'soft-dark'} style={{ flex: '0 0 84%', scrollSnapAlign: 'center', minHeight: 400, borderRadius: 36, padding: 24, background: TONE[tone], color: tone === 'sand' ? INK : '#FBEFCB', boxShadow: SH, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>{children}</div>;
  const label = off === 0 ? 'This week' : 'Last week';
  const range = `${new Date(st.a + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} – ${new Date(st.b + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`;
  return (
    <div data-soft-wrapped style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingBottom: 90 }}>
      <div style={{ display: 'flex', padding: 4, borderRadius: 999, background: 'rgba(103,60,51,.09)' }}>
        {[[0, 'This week'], [-1, 'Last week']].map(([v, l]) => <button key={v} data-wrapped-week={v} aria-pressed={off === v} onClick={() => setOff(v)} style={{ flex: 1, border: 0, borderRadius: 999, padding: '10px 0', fontWeight: 700, fontSize: 14, background: off === v ? TONE.for : 'transparent', color: off === v ? '#FBEFCB' : 'inherit' }}>{l}</button>)}
      </div>
      <div data-wrapped-cards className="no-scrollbar" style={{ display: 'flex', gap: 14, overflowX: 'auto', scrollSnapType: 'x mandatory', padding: '4px 0 10px' }}>
        {card('for', <><div><Cap style={{ color: '#F9D0CE' }}>{range}</Cap><Big size={56} style={{ marginTop: 10 }}>Your week.</Big></div><div style={{ fontSize: 15, opacity: .85 }}>{st.wk.length === 0 ? 'Nothing planned yet. Plan something and come back.' : `${st.wk.length} ${st.wk.length === 1 ? 'plan' : 'plans'}, ${hrs(st.totalMin)} hours. Swipe for your highlights →`}</div></>, 'a')}
        {card('clay', <><Cap>Plans done</Cap><div><Big size={110}>{st.done.length}</Big><div style={{ fontSize: 15, opacity: .9, marginTop: 6 }}>of {st.wk.length} planned {off === 0 ? 'so far' : ''}</div></div><div style={{ fontSize: 13, opacity: .85 }}>{st.wk.length ? Math.round(st.done.length / st.wk.length * 100) + '% completed' : ''}</div></>, 'b')}
        {card('sand', <><Cap>New things tried</Cap><div><Big size={110}>{st.fresh.length}</Big><div style={{ fontSize: 15, opacity: .85, marginTop: 8, lineHeight: 1.4 }}>{st.fresh.length ? st.fresh.slice(0, 4).map(t => t.title).join(' · ') : 'Nothing new yet'}</div></div><div style={{ fontSize: 13, opacity: .7 }}>Plans you had not made before this week</div></>, 'c')}
        {card('moss', <><Cap>Time outside</Cap><div><Big size={110}>{hrs(st.outMin)}<span style={{ fontSize: 36 }}>h</span></Big><div style={{ fontSize: 15, opacity: .9, marginTop: 6 }}>{st.outside.length} outdoor {st.outside.length === 1 ? 'plan' : 'plans'}</div></div><div style={{ fontSize: 13, opacity: .85 }}>Walks, parks, runs, markets</div></>, 'd')}
        {card('for', <><Cap style={{ color: '#F9D0CE' }}>Busiest day</Cap><div><Big size={st.busiest ? 52 : 40}>{st.busiest ? dayName(st.busiest[0]) : 'None yet'}</Big>{st.busiest && <div style={{ fontSize: 15, opacity: .85, marginTop: 8 }}>{hrs(st.busiest[1])} hours planned</div>}</div><div style={{ fontSize: 13, opacity: .85 }}>{st.social.length} {st.social.length === 1 ? 'plan' : 'plans'} with people</div></>, 'e')}
        {weekCards.length > 0 && card('clay', <><div><Cap>Your postcards</Cap><Big size={52} style={{ marginTop: 8 }}>{weekCards.length} {weekCards.length === 1 ? 'moment' : 'moments'}.</Big></div>
          <div data-wrapped-postcards style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, marginTop: 14 }}>{weekCards.slice(0, 6).map(c => <div key={c.id} style={{ position: 'relative', aspectRatio: '3 / 4', borderRadius: 16, overflow: 'hidden', background: 'rgba(255,255,255,.2)' }}><img src={c.image} alt="" loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} /><span style={{ position: 'absolute', left: 6, top: 6, borderRadius: 999, padding: '2px 8px', background: 'rgba(244,239,228,.92)', color: '#673C33', fontSize: 10, fontWeight: 800 }}>{new Date(c.created_at).toLocaleDateString('en-GB', { weekday: 'short' })}</span></div>)}</div>
          <div style={{ fontSize: 13, opacity: .85 }}>Only you can see these here.</div></>, 'postcards')}
        {card('sand', <><Cap>Next week</Cap><div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 10 }}>{nextTips.slice(0, 3).map((t, i) => <div key={i} data-wrapped-tip style={{ borderRadius: 22, padding: '12px 14px', background: 'rgba(103,60,51,.08)' }}><Big size={18}>{t.t}</Big><div style={{ fontSize: 13, opacity: .8, marginTop: 4 }}>{t.d}</div>{t.q && <button data-wrapped-plan className="soft-light" onClick={() => onPlan(t.q)} style={{ marginTop: 8, border: 0, borderRadius: 999, padding: '7px 14px', fontWeight: 700, fontSize: 12, background: TONE.for, color: '#FBEFCB' }}>Plan it</button>}</div>)}</div><div style={{ fontSize: 12, opacity: .6, marginTop: 10 }}>Based on this week’s plans</div></>, 'f')}
      </div>
      <Pill data-wrapped-share onClick={() => window.dispatchEvent(new Event('pact-recaps'))} tone="clay">See and share in Week recaps</Pill>
    </div>
  );
}

// ---------- Week recaps: yours to share, and your friends' to browse ----------
const recapChips = (st) => { const s = st || {}; const o = []; if (s.done) o.push(`${s.done} done`); if (s.fresh) o.push(`${s.fresh} new ${s.fresh === 1 ? 'thing' : 'things'}`); if (s.outMin) o.push(`${hrs(s.outMin)}h outside`); if (s.social) o.push(`${s.social} with people`); if (s.busiest) o.push(`busiest ${s.busiest}`); return o; };
const weekLabel = (iso) => `Week of ${new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`;
const PicStrip = ({ photos, h = 84 }) => { const ph = (Array.isArray(photos) ? photos : []).filter(Boolean).slice(0, 3); if (!ph.length) return null; return <div style={{ display: 'grid', gridTemplateColumns: `repeat(${ph.length}, minmax(0, 1fr))`, gap: 8 }}>{ph.map((u, i) => <img key={i} src={u} alt="" loading="lazy" style={{ width: '100%', height: h, objectFit: 'cover', borderRadius: 18, display: 'block' }} />)}</div>; };
const RIc = ({ id, c = '#FBEFCB' }) => {
  const p = { width: 26, height: 26, viewBox: '0 0 24 24', fill: 'none', stroke: c, strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
  const d = {
    done: <path d="M5 12.5l4.5 4.5L19 7" />,
    fresh: <><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" /><path d="M19 16v4M17 18h4" /></>,
    out: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
    people: <><circle cx="9" cy="8" r="3.2" /><path d="M3 20c0-3.4 2.7-5.5 6-5.5s6 2.1 6 5.5" /><circle cx="17" cy="9" r="2.4" /><path d="M16.5 14.6c2.6.1 4.5 1.8 4.5 4.6" /></>,
    busy: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  };
  return <svg {...p}>{d[id]}</svg>;
};
const recapBadges = (st) => { const s = st || {}; const o = []; if (s.done) o.push({ k: 'done', n: s.done, l: 'done', bg: 'linear-gradient(160deg,#D9D56A,#B2AB2B)', ink: '#673C33' }); if (s.fresh) o.push({ k: 'fresh', n: s.fresh, l: s.fresh === 1 ? 'new thing' : 'new things', bg: 'linear-gradient(160deg,#E8683C,#D14C18)', ink: '#FBEFCB' }); if (s.outMin) o.push({ k: 'out', n: hrs(s.outMin) + 'h', l: 'outside', bg: 'linear-gradient(160deg,#F8DFA0,#F4D68C)', ink: '#673C33' }); if (s.social) o.push({ k: 'people', n: s.social, l: 'with people', bg: 'linear-gradient(160deg,#F9D0CE,#F0B3B0)', ink: '#673C33' }); if (s.busiest) o.push({ k: 'busy', n: String(s.busiest).slice(0, 3), l: 'busiest day', bg: 'linear-gradient(160deg,#8A5548,#6E3F34)', ink: '#FBEFCB' }); return o; };
const RecapBadges = ({ stats, small }) => { const b = recapBadges(stats); if (!b.length) return null; const D = small ? 58 : 74; return <div data-recap-badges style={{ display: 'flex', flexWrap: 'wrap', gap: small ? 10 : 14, justifyContent: 'center' }}>{b.map((x, i) => <div key={x.k} style={{ width: D + 14, textAlign: 'center', transform: `rotate(${[-4, 3, -2, 4, -3][i % 5]}deg)` }}><div style={{ width: D, height: D, margin: '0 auto', borderRadius: 999, background: x.bg, color: x.ink, display: 'grid', placeItems: 'center', alignContent: 'center', boxShadow: '0 8px 14px rgba(0,0,0,.22)', border: '3px solid rgba(255,251,238,.85)' }}><RIc id={x.k} c={x.ink} /><span style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: small ? 15 : 19, lineHeight: 1, marginTop: 1 }}>{x.n}</span></div><div style={{ fontSize: 11.5, fontWeight: 700, marginTop: 6, lineHeight: 1.15 }}>{x.l}</div></div>)}</div>; };
const RecapPhotos = ({ photos, size = 96 }) => { const ph = (Array.isArray(photos) ? photos : []).filter(Boolean).slice(0, 3); if (!ph.length) return null; return <div data-recap-photos style={{ display: 'flex', justifyContent: 'center', padding: '4px 0 2px' }}>{ph.map((u, i) => <img key={i} src={u} alt="" loading="lazy" style={{ width: size, height: size, objectFit: 'cover', borderRadius: i === 1 ? 28 : 999, border: '4px solid #FFFBEE', boxShadow: '0 10px 18px rgba(0,0,0,.28)', marginLeft: i ? -size * .2 : 0, transform: `rotate(${[-7, 4, -3][i]}deg)`, position: 'relative', zIndex: i === 1 ? 2 : 1 }} />)}</div>; };
export function SoftRecaps({ cloud, Avatar, signedIn, tasks, onClose }) {
  const [list, setList] = React.useState(null);
  const [err, setErr] = React.useState('');
  const [photos, setPhotos] = React.useState([]);
  const [busy, setBusy] = React.useState(false);
  const [view, setView] = React.useState(null);
  const ws = React.useMemo(() => weekStats(tasks || [], 0), [tasks]);
  const week = ws.a;
  const stats = { done: ws.done.length, fresh: ws.fresh.length, outMin: ws.outMin, busiest: ws.busiest ? dayName(ws.busiest[0]) : '', social: ws.social.length };
  const load = React.useCallback(async () => {
    if (!signedIn) { setList([]); return; }
    try { setList(await cloud.recaps()); setErr(''); } catch (e) { setList([]); setErr(/my_recaps|function|schema|recaps/i.test(String(e.message)) ? 'setup' : String(e.message)); }
    try { const rows = await cloud.myPostcards(7); setPhotos((rows || []).map(r => r.image).filter(Boolean).slice(0, 3)); } catch (e) { /* photos are optional */ }
  }, [signedIn]); // eslint-disable-line
  React.useEffect(() => { load(); }, [load]);
  React.useEffect(() => { const prev = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = prev; }; }, []);
  const mine = (list || []).find(r => r.mine && r.week_start === week);
  const toggle = async () => {
    if (busy || !signedIn) return; setBusy(true);
    try { if (mine) await cloud.unshareRecap(week); else await cloud.shareRecap(week, stats, photos); await load(); } catch (e) { setErr(/share_recap|unshare|function|schema|recaps/i.test(String(e.message)) ? 'setup' : String(e.message)); }
    setBusy(false);
  };
  const others = (list || []).filter(r => !r.mine);
  const mineOld = (list || []).filter(r => r.mine && r.week_start !== week);
  const chips = recapChips(stats);
  const doneTitles = (ws.done || []).map(t => String(t.title || '').slice(0, 28)).filter(Boolean).slice(0, 6);
  return createPortal(
    <div data-soft-recaps role="dialog" aria-modal="true" className="soft-sheet" style={{ position: 'fixed', inset: 0, zIndex: 100000, background: '#FBEFCB', color: INK, overflowY: 'auto', WebkitOverflowScrolling: 'touch', padding: 'calc(14px + env(safe-area-inset-top)) 16px calc(40px + env(safe-area-inset-bottom))' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button aria-label="Back" data-recaps-close onClick={onClose} style={{ width: 40, height: 40, borderRadius: 999, border: 0, background: 'rgba(103,60,51,.1)', color: INK, fontSize: 22, lineHeight: 1 }}>‹</button>
      </div>
      <Title>Week recaps</Title>
      {err === 'setup' && <Tile tone="clay" as="div" style={{ borderRadius: 24, marginBottom: 12, width: '100%' }}><Big size={18}>Recaps need one setup step</Big><div style={{ fontSize: 13, marginTop: 6, opacity: .9 }}>Run supabase/UPGRADE_RECAPS.sql once in the Supabase SQL editor, then reopen this page.</div></Tile>}
      {err && err !== 'setup' && <div style={{ fontSize: 13, color: '#D14C18', marginBottom: 8 }}>{err}</div>}
      <Tile tone="for" as="div" data-recap-mine style={{ width: '100%', position: 'relative', overflow: 'hidden', gap: 12, justifyContent: 'flex-start' }}>
        <Spark x='calc(100% - 40px)' y={14} d={13} c='#F4D68C' /><Spark x='calc(100% - 22px)' y={36} d={7} c='#FBEFCB' o={.8} />
        <div style={{ textAlign: 'center' }}><Cap>Your week</Cap><Big size={30} style={{ marginTop: 4 }}>{weekLabel(week)}</Big></div>
        <RecapPhotos photos={photos} />
        {chips.length > 0 ? <RecapBadges stats={stats} /> : <div style={{ fontSize: 14, opacity: .85, textAlign: 'center' }}>A quiet week so far. Plans you finish show up here as little badges.</div>}
        {doneTitles.length > 0 && <div data-recap-did style={{ background: 'rgba(251,239,203,.16)', borderRadius: 22, padding: '12px 14px' }}><div style={{ fontSize: 11, letterSpacing: '.14em', fontWeight: 700, opacity: .8, marginBottom: 6 }}>THIS WEEK YOU</div><div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{doneTitles.map((t, k) => <span key={k} style={{ borderRadius: 999, padding: '5px 12px', fontSize: 12.5, fontWeight: 700, background: 'rgba(251,239,203,.25)' }}>{t}</span>)}</div><div style={{ fontSize: 11, opacity: .7, marginTop: 6 }}>Only you see these names.</div></div>}
        <button data-recap-share aria-pressed={!!mine} onClick={toggle} disabled={!signedIn} style={{ border: 0, borderRadius: 999, padding: '10px 10px 10px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(251,239,203,.18)', color: 'inherit', fontWeight: 700, fontSize: 15 }}>
          <span>{signedIn ? 'Share with friends' : 'Sign in to share'}</span>
          <span style={{ width: 52, height: 30, borderRadius: 999, background: mine ? '#B2AB2B' : 'rgba(251,239,203,.3)', position: 'relative', transition: 'background .2s' }}><span style={{ position: 'absolute', top: 3, left: mine ? 25 : 3, width: 24, height: 24, borderRadius: 999, background: '#FBEFCB', transition: 'left .2s' }} /></span>
        </button>
        <div style={{ fontSize: 12, opacity: .8 }}>{mine ? 'Friends can see this. Switch off to hide it again.' : 'Friends see photos and numbers, never your plan titles.'}</div>
      </Tile>
      <Cap style={{ margin: '22px 4px 10px' }}>From your friends</Cap>
      {list && others.length === 0 && !err && <Tile tone="sand" as="div" style={{ borderRadius: 24, width: '100%' }}><Big size={20}>No recaps yet</Big><div style={{ fontSize: 13, opacity: .7, marginTop: 4 }}>When a friend shares their week, it shows up here.</div></Tile>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {others.map((r, i) => <button key={r.id} data-recap-open={r.id} onClick={() => setView(r)} className={i % 2 ? 'soft-sand' : 'soft-dark'} style={{ border: 0, textAlign: 'left', borderRadius: 28, padding: 16, display: 'flex', flexDirection: 'column', gap: 10, background: i % 2 ? TONE.sand : TONE.moss, boxShadow: SH, width: '100%' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ borderRadius: 999, overflow: 'hidden', width: 40, height: 40, border: '2px solid rgba(255,255,255,.45)', display: 'block' }}><Avatar src={r.avatar} name={r.display_name || r.username} size={36} /></span>
            <span style={{ flex: 1, minWidth: 0 }}><b style={{ fontSize: 15 }}>{r.display_name || r.username}</b><span style={{ display: 'block', fontSize: 11, opacity: .75 }}>{weekLabel(r.week_start)}</span></span>
            <span style={{ fontSize: 20 }}>›</span>
          </span>
          <RecapPhotos photos={r.photos} size={78} />
          <RecapBadges stats={r.stats} small />
        </button>)}
      </div>
      {mineOld.length > 0 && <><Cap style={{ margin: '22px 4px 10px' }}>Your earlier weeks</Cap><div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>{mineOld.map(r => <Tile key={r.id} tone="sand" as="div" style={{ width: '100%', borderRadius: 22, padding: '12px 16px', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}><b>{weekLabel(r.week_start)}</b><span style={{ fontSize: 12, opacity: .7 }}>Shared</span></Tile>)}</div></>}
      {view && <div data-recap-view role="dialog" aria-modal="true" onClick={() => setView(null)} style={{ position: 'fixed', inset: 0, zIndex: 100001, background: 'rgba(68,25,16,.55)', display: 'flex', alignItems: 'flex-end' }}>
        <div onClick={(e) => e.stopPropagation()} style={{ width: '100%', maxHeight: '90%', overflowY: 'auto', background: '#FBEFCB', borderRadius: '30px 30px 0 0', padding: '18px 16px calc(24px + env(safe-area-inset-bottom))' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <span style={{ borderRadius: 999, overflow: 'hidden', width: 44, height: 44, display: 'block' }}><Avatar src={view.avatar} name={view.display_name || view.username} size={44} /></span>
            <span style={{ flex: 1 }}><Big size={22}>{view.display_name || view.username}</Big><span style={{ display: 'block', fontSize: 12, opacity: .7, marginTop: 2 }}>{weekLabel(view.week_start)}</span></span>
            <button aria-label="Close" onClick={() => setView(null)} style={{ width: 38, height: 38, borderRadius: 999, border: 0, background: 'rgba(103,60,51,.1)', color: INK, fontSize: 20 }}>×</button>
          </div>
          <RecapPhotos photos={view.photos} size={120} />
          <div style={{ marginTop: 10 }}><RecapBadges stats={view.stats} /></div>
          {recapChips(view.stats).length === 0 && (!Array.isArray(view.photos) || view.photos.length === 0) && <div style={{ fontSize: 14, opacity: .7 }}>A quiet week.</div>}
        </div>
      </div>}
    </div>, document.body);
}

// ---------- Ideas: what friends said ----------
export const ideaKey = (it) => String((it && (it.placeId || (String(it.category || '') + ':' + String(it.title || '')))) || '').toLowerCase().slice(0, 160);
export const PLACE_PHOTOS = {};
const placeSetup = (e) => /idea_photos|add_idea_photo|function|schema/i.test(String(e && e.message));
// Friends' photos kept on places (Ideas). Fills the shared PLACE_PHOTOS map: { [ideaKey]: [rows, newest first] }.
export function usePlacePhotos(cloud, items, signedIn) {
  const [, setTick] = React.useState(0);
  const sig = (items || []).map(ideaKey).join('|');
  React.useEffect(() => {
    if (!signedIn || !cloud || !cloud.ideaPhotos) return undefined;
    let live = true;
    const keys = (items || []).map(ideaKey).filter(Boolean).slice(0, 60);
    const load = () => { if (!keys.length) return; cloud.ideaPhotos(keys).then(rows => { if (!live) return; keys.forEach(k => { delete PLACE_PHOTOS[k]; }); rows.forEach(r => { (PLACE_PHOTOS[r.idea_key] || (PLACE_PHOTOS[r.idea_key] = [])).push(r); }); setTick(x => x + 1); window.dispatchEvent(new Event('pact-place-photos')); }).catch(() => {}); };
    load(); window.addEventListener('pact-places-changed', load);
    return () => { live = false; window.removeEventListener('pact-places-changed', load); };
  }, [sig, signedIn]); // eslint-disable-line
  return PLACE_PHOTOS;
}
const noteSetup = (e) => /idea_notes|set_idea_note|function|schema/i.test(String(e && e.message));

// Chips for many ideas at once: returns { [key]: { loved: ['Maya', ...], notes: n } } for friends only.
export function useFriendLoves(cloud, items, signedIn) {
  const [map, setMap] = React.useState({});
  const sig = (items || []).map(ideaKey).join('|');
  React.useEffect(() => {
    if (!signedIn || !cloud || !cloud.ideaNotes) return undefined;
    let live = true;
    const keys = (items || []).map(ideaKey).filter(Boolean).slice(0, 60);
    if (!keys.length) return undefined;
    cloud.ideaNotes(keys).then(rows => {
      if (!live) return; const m = {};
      rows.forEach(r => { if (r.mine) return; const e = m[r.idea_key] || (m[r.idea_key] = { loved: [], notes: 0 }); if (r.loved) e.loved.push(String(r.display_name || r.username || 'A friend').split(' ')[0]); if (r.note) e.notes++; });
      setMap(m);
    }).catch(() => {});
    return () => { live = false; };
  }, [sig, signedIn]); // eslint-disable-line
  return map;
}
export const lovedLabel = (e) => !e || !e.loved.length ? '' : e.loved.length === 1 ? `${e.loved[0]} loved this` : `${e.loved[0]} + ${e.loved.length - 1} loved this`;

export function IdeaFriends({ cloud, Avatar, idea, signedIn }) {
  const key = ideaKey(idea);
  const [rows, setRows] = React.useState(null);
  const [text, setText] = React.useState('');
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState('');
  const load = React.useCallback(async () => { try { setRows(await cloud.ideaNotes([key])); setErr(''); } catch (e) { setRows([]); setErr(noteSetup(e) ? 'setup' : 'Could not load notes.'); } }, [key]); // eslint-disable-line
  React.useEffect(() => { if (signedIn && cloud && cloud.ideaNotes) load(); }, [load, signedIn]); // eslint-disable-line
  const [pics, setPics] = React.useState(null);
  const [picErr, setPicErr] = React.useState('');
  const loadPics = React.useCallback(async () => { try { setPics(await cloud.ideaPhotos([key])); setPicErr(''); } catch (e) { setPics([]); setPicErr(placeSetup(e) ? 'setup' : ''); } }, [key]); // eslint-disable-line
  React.useEffect(() => { if (!(signedIn && cloud && cloud.ideaPhotos)) return undefined; loadPics(); window.addEventListener('pact-places-changed', loadPics); return () => window.removeEventListener('pact-places-changed', loadPics); }, [loadPics, signedIn]); // eslint-disable-line
  const removePic = async (id) => { try { await cloud.deleteIdeaPhoto(id); await loadPics(); window.dispatchEvent(new Event('pact-places-changed')); } catch (e) { /* ignore */ } };
  if (!signedIn || !cloud || !cloud.ideaNotes) return null;
  const mine = (rows || []).find(r => r.mine);
  const others = (rows || []).filter(r => !r.mine && (r.loved || r.note));
  const save = async (loved, note) => { if (busy) return; setBusy(true); try { await cloud.setIdeaNote(key, loved, note); await load(); } catch (e) { setErr(noteSetup(e) ? 'setup' : 'Could not save.'); } setBusy(false); };
  return (
    <div data-idea-friends className="soft-sand" style={{ marginTop: 12, borderRadius: 22, padding: 16, background: TONE.sand, color: INK }}>
      <div data-place-photos>
        <Cap>Photos from here</Cap>
        {picErr === 'setup' && <div data-place-setup style={{ marginTop: 8, fontSize: 13 }}>Place photos need one setup step: run UPGRADE_PLACE_PHOTOS.sql in Supabase.</div>}
        {pics && !picErr && pics.length === 0 && <div style={{ marginTop: 8, fontSize: 13, opacity: .75 }}>No photos yet. Be the first to add one from here.</div>}
        {pics && pics.length > 0 && <div className="no-scrollbar" style={{ display: 'flex', gap: 10, overflowX: 'auto', marginTop: 10, paddingBottom: 2 }}>
          {pics.map(r => <div key={r.id} data-place-photo style={{ flex: 'none', width: 96 }}>
            <div style={{ position: 'relative', width: 96, height: 96 }}>
              <img src={r.image} alt={'Photo from ' + (r.display_name || r.username || 'a friend')} loading="lazy" style={{ width: 96, height: 96, objectFit: 'cover', borderRadius: 20, display: 'block', background: '#F4D68C' }} />
              {r.mine && <button data-place-photo-remove aria-label="Remove my photo" onClick={() => removePic(r.id)} style={{ position: 'absolute', right: 4, top: 4, width: 24, height: 24, borderRadius: 999, border: 0, background: 'rgba(30,14,10,.6)', color: '#FBEFCB', fontSize: 15, lineHeight: 1 }}>×</button>}
            </div>
            <div style={{ fontSize: 12, fontWeight: 700, marginTop: 5 }}>{r.mine ? 'You' : String(r.display_name || r.username || 'A friend').split(' ')[0]}</div>
            {r.note && <div style={{ fontSize: 11.5, lineHeight: 1.25, opacity: .85, overflow: 'hidden', display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 3, overflowWrap: 'anywhere' }}>{r.note}</div>}
          </div>)}
        </div>}
        {!picErr && <button data-place-add onClick={() => window.dispatchEvent(new CustomEvent('pact-postcard', { detail: { place: { key, name: idea.title } } }))} className="soft-sand" style={{ marginTop: 10, border: 0, borderRadius: 999, padding: '10px 16px', fontWeight: 700, fontSize: 13, background: 'rgba(103,60,51,.12)', color: INK, display: 'inline-flex', alignItems: 'center', gap: 8 }}><CamIcon size={16} /> Add a photo from here</button>}
      </div>
      <div style={{ height: 1, background: 'rgba(103,60,51,.15)', margin: '14px 0 12px' }} />
      <Cap>What friends said</Cap>
      {err === 'setup' && <div data-idea-notes-setup style={{ marginTop: 8, fontSize: 13 }}>Friends' notes need one setup step: run UPGRADE_IDEA_NOTES.sql in Supabase.</div>}
      {err && err !== 'setup' && <div style={{ marginTop: 8, fontSize: 13 }}>{err}</div>}
      {rows && !err && others.length === 0 && <div style={{ marginTop: 8, fontSize: 13, opacity: .75 }}>No friends have said anything about this yet.</div>}
      {others.map(r => (
        <div key={r.user_id} data-idea-note style={{ display: 'flex', gap: 10, marginTop: 10, alignItems: 'flex-start' }}>
          <Avatar name={r.display_name || r.username} src={r.avatar} size={30} />
          <div style={{ minWidth: 0 }}><div style={{ fontWeight: 700, fontSize: 13 }}>{String(r.display_name || r.username || 'A friend').split(' ')[0]}{r.loved ? ' ♥' : ''}</div>{r.note && <div style={{ fontSize: 13.5, overflowWrap: 'anywhere' }}>{r.note}</div>}</div>
        </div>
      ))}
      {!err && <div style={{ display: 'flex', gap: 8, marginTop: 12, alignItems: 'center' }}>
        <button data-idea-love aria-pressed={!!(mine && mine.loved)} onClick={() => save(!(mine && mine.loved), mine ? mine.note : '')} className={mine && mine.loved ? 'soft-light' : 'soft-sand'} style={{ border: 0, borderRadius: 999, padding: '10px 14px', fontWeight: 700, fontSize: 13, background: mine && mine.loved ? TONE.clay : 'rgba(103,60,51,.12)' }}>♥ {mine && mine.loved ? 'You loved this' : 'I loved this'}</button>
        <input data-idea-note-input className="soft-field" value={text} maxLength={200} onChange={e => setText(e.target.value)} placeholder={mine && mine.note ? mine.note : 'Add a note for friends'} style={{ flex: 1, minWidth: 0, border: 0, borderRadius: 999, padding: '10px 14px', fontSize: 14, background: '#FFFBEE', color: INK }} />
        <button data-idea-note-send disabled={busy || !text.trim()} onClick={() => { save(!!(mine && mine.loved), text.trim()); setText(''); }} className="soft-light" style={{ border: 0, borderRadius: 999, padding: '10px 14px', fontWeight: 700, fontSize: 13, background: TONE.clay, opacity: text.trim() ? 1 : .5 }}>Send</button>
      </div>}
    </div>
  );
}

// ---------- Settings (simplified) ----------
const Chev = () => <span aria-hidden style={{ fontSize: 24, lineHeight: 1, opacity: .45, marginLeft: 6 }}>&rsaquo;</span>;
const SIc = ({ id }) => {
  const p = { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: '#FBEFCB', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
  const d = {
    home: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
    reminders: <><path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10 20a2 2 0 0 0 4 0" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
    place: <><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>,
    you: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></>,
    friends: <><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20c.7-3.5 3.2-5.5 6.5-5.5s5.8 2 6.5 5.5" /><path d="M16 4.7a3.5 3.5 0 0 1 0 6.6M18 14.7c1.9.7 3.1 2.4 3.5 5.3" /></>,
    health: <path d="M12 20s-8-4.6-8-10.2A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8C20 15.4 12 20 12 20z" />,
    privacy: <><rect x="4" y="10" width="16" height="11" rx="3" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>,
    advanced: <><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0" /><circle cx="16" cy="6" r="2" /><circle cx="10" cy="12" r="2" /><circle cx="18" cy="18" r="2" /></>,
  }[id];
  return <svg {...p}>{d}</svg>;
};
export function SoftSettingsHub({ groups, onOpen, onSignOut, signOutLabel }) {
  return (
    <div data-profile-hub data-soft-settings style={{ display: 'flex', flexDirection: 'column', gap: 18, paddingBottom: 30 }}>
      <Title>Settings</Title>
      {groups.map(g => (
        <div key={g.title}>
          <Cap style={{ margin: '0 6px 8px' }}>{g.title}</Cap>
          <div className="soft-sand" style={{ borderRadius: 28, background: TONE.sand, boxShadow: SH, overflow: 'hidden' }}>
            {g.rows.map(([id, t, d], i) => (
              <button key={id} data-profile-row={id} onClick={() => onOpen(id)} className="soft-sand" style={{ width: '100%', display: 'flex', alignItems: 'center', textAlign: 'left', border: 0, background: 'transparent', padding: '16px 20px', borderTop: i ? '1.5px solid rgba(103,60,51,.14)' : 0 }}>
                <span className="soft-keep" style={{ width: 44, height: 44, borderRadius: 16, flexShrink: 0, marginRight: 14, display: 'grid', placeItems: 'center', background: i % 2 ? TONE.for : TONE.clay, color: '#FBEFCB', boxShadow: '0 6px 14px rgba(103,60,51,.2)' }}><SIc id={id} /></span>
                <span style={{ flex: 1, minWidth: 0 }}><span style={{ display: 'block', fontWeight: 800, fontSize: 17, fontFamily: 'Archivo, sans-serif' }}>{t}</span>{d && <span style={{ display: 'block', fontSize: 13, opacity: .72, marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d}</span>}</span>
                <Chev />
              </button>
            ))}
          </div>
        </div>
      ))}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 4 }}>
        <button data-profile-signout onClick={onSignOut} className="soft-sand" style={{ border: 0, borderRadius: 999, padding: '12px 22px', fontWeight: 700, fontSize: 14, background: 'rgba(103,60,51,.12)' }}>{signOutLabel}</button>
      </div>
    </div>
  );
}

const Seg = ({ value, onPick, opts, attr }) => (
  <div style={{ display: 'flex', padding: 4, borderRadius: 999, background: 'rgba(103,60,51,.12)', gap: 2 }}>
    {opts.map(([id, label]) => { const on = String(value) === String(id); return <button key={id} {...{ [attr]: id }} aria-pressed={on} onClick={() => onPick(id)} className={on ? 'soft-light' : 'soft-sand'} style={{ flex: 1, border: 0, borderRadius: 999, padding: '11px 6px', fontWeight: 700, fontSize: 13.5, background: on ? TONE.for : 'transparent' }}>{label}</button>; })}
  </div>
);
export function SoftAppearance({ mode, onMode, scale, onScale, look, onLook, onWidgets }) {
  return (
    <div data-soft-appearance style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="soft-sand" style={{ borderRadius: 28, padding: 18, background: TONE.sand, boxShadow: SH }}>
        <Cap>Light or dark</Cap>
        <div style={{ marginTop: 10 }}><Seg attr="data-theme-mode" value={mode} onPick={onMode} opts={[['light', 'Light'], ['dark', 'Dark'], ['auto', 'Auto']]} /></div>
        <div style={{ fontSize: 12.5, opacity: .7, marginTop: 8 }}>Auto follows your phone.</div>
      </div>
      <div className="soft-sand" style={{ borderRadius: 28, padding: 18, background: TONE.sand, boxShadow: SH }}>
        <Cap>Text size</Cap>
        <div style={{ marginTop: 10 }}><Seg attr="data-text-size-opt" value={scale} onPick={(v) => onScale(Number(v))} opts={[[1, 'Normal'], [1.15, 'Large'], [1.3, 'Largest']]} /></div>
      </div>
      <button data-profile-widgets onClick={onWidgets} className="soft-dark" style={{ border: 0, borderRadius: 28, padding: '18px 20px', textAlign: 'left', display: 'flex', alignItems: 'center', background: TONE.for, boxShadow: SH }}>
        <span style={{ flex: 1 }}><span style={{ display: 'block', fontWeight: 800, fontSize: 17, fontFamily: 'Archivo, sans-serif' }}>Today's widgets</span><span style={{ display: 'block', fontSize: 13, opacity: .8, marginTop: 2 }}>Choose what shows on Today</span></span><Chev />
      </button>
      <div className="soft-sand" style={{ borderRadius: 28, padding: 18, background: 'rgba(103,60,51,.08)' }}>
        <Cap>Look of the app</Cap>
        <div style={{ marginTop: 10 }}><Seg attr="data-look" value={look} onPick={onLook} opts={[['soft', 'New look'], ['classic', 'Old newspaper']]} /></div>
      </div>
    </div>
  );
}


// ---------- Me: profile page ----------
export function SoftMe({ cloud, Avatar, signedIn, name, handle, bio, avatar, city, editing, onEdit, onCancel, onName, onBio, onPhoto, onRemovePhoto, onSave, msg }) {
  const fieldStyle = { width: '100%', border: 0, borderRadius: 20, padding: '12px 16px', fontSize: 16, background: '#FFFBEE', color: INK, boxSizing: 'border-box' };
  return (
    <div data-soft-me style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {editing ? (
        <div data-profile-card className="soft-sand" style={{ borderRadius: 34, padding: 20, background: TONE.sand, boxShadow: SH, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Cap>Edit profile</Cap>
          <label data-press-photo style={{ alignSelf: 'center', position: 'relative', width: 120, height: 120, borderRadius: 999, overflow: 'hidden', cursor: 'pointer', display: 'block', boxShadow: SH }}>
            <Avatar src={avatar} name={name} size={120} />
            <input data-avatar-input type="file" accept="image/*" onChange={onPhoto} style={{ display: 'none' }} />
            <span className="soft-keep" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, textAlign: 'center', fontSize: 11, fontWeight: 700, padding: '6px 0', background: 'rgba(78,42,35,.75)', color: '#FBEFCB' }}>{avatar ? 'Change' : 'Add photo'}</span>
          </label>
          {avatar && <button type="button" onClick={onRemovePhoto} className="soft-sand" style={{ alignSelf: 'center', border: 0, background: 'transparent', textDecoration: 'underline', fontSize: 12, opacity: .75 }}>Remove photo</button>}
          <input data-press-name className="soft-field" aria-label="Your name" placeholder="Your name" value={name} onChange={e => onName(e.target.value)} style={fieldStyle} />
          <textarea data-bio-input className="soft-field" aria-label="A short description of you" rows={3} maxLength={280} placeholder="A short description friends will see" value={bio} onChange={e => onBio(e.target.value)} style={{ ...fieldStyle, resize: 'none' }} />
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button data-profile-save onClick={onSave} className="soft-light" style={{ border: 0, borderRadius: 999, padding: '13px 24px', fontWeight: 700, fontSize: 15, background: TONE.clay, boxShadow: SH }}>Save</button>
            <button onClick={onCancel} className="soft-sand" style={{ border: 0, borderRadius: 999, padding: '13px 20px', fontWeight: 700, fontSize: 15, background: 'rgba(103,60,51,.12)' }}>Done</button>
          </div>
          {msg && <div data-profile-msg style={{ fontSize: 13 }}>{msg}</div>}
          <div style={{ fontSize: 12, opacity: .7 }}>Only your friends on Pact can see your photo and description.</div>
        </div>
      ) : (
        <ProfileHero Avatar={Avatar} name={name} handle={handle} bio={bio} avatar={avatar} city={city} onBioEdit={onEdit} right={<button data-press-edit onClick={onEdit} className="soft-light" style={{ position: 'absolute', right: 16, top: 16, border: 0, borderRadius: 999, padding: '10px 18px', fontWeight: 700, fontSize: 14, background: TONE.clay, boxShadow: SH }}>Edit</button>} />
      )}
      <SoftProfileCard hideHead mine cloud={cloud} Avatar={Avatar} signedIn={signedIn} name={name} handle={handle} bio={bio} avatar={avatar} />
    </div>
  );
}

// ---------- The jar ----------
export const JAR_KINDS = { together: { label: 'With someone', c1: '#F9D0CE', c2: '#E58E90' }, outside: { label: 'Outside', c1: '#CFC84A', c2: '#9B951F' }, me: { label: 'For me', c1: '#FBE7A6', c2: '#E8B93E' } };
const OUT_RE = /walk|park|hike|run\b|cycle|ride|garden|outdoor|picnic|beach|trail|sun\b|sunshine|air\b|outside|stroll|lake|canal|forest/i;
const WITH_RE = /text|call|ring|message|friend|mum|dad|sister|brother|together|with |hug|kind|invite|thank/i;
export const guessKind = (t) => OUT_RE.test(t) ? 'outside' : WITH_RE.test(t) ? 'together' : 'me';
const jarSetup = (e) => /jar_items|add_jar_item|start_shared_jar|my_shared_jars|function|schema/i.test(String(e && e.message));
const dayLabel = (d) => { try { return new Date(String(d).slice(0, 10) + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); } catch (e) { return ''; } };
const wkd = (d) => { try { return new Date(String(d).slice(0, 10) + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'short' }).toUpperCase(); } catch (e) { return ''; } };

function JarGlass({ items, onPick, width = 190 }) {
  const n = items.length;
  const size = n <= 20 ? 38 : n <= 34 ? 31 : 25;
  const cols = Math.max(3, Math.floor((width - 30) / size));
  const cap = cols * Math.floor(250 / size);
  const shown = items.slice(-cap);
  const h = 300;
  return (
    <div data-jar-glass style={{ position: 'relative', width, height: h + 20, margin: '0 auto' }}>
      <div style={{ position: 'absolute', left: width * .22, right: width * .22, top: 0, height: 22, borderRadius: '10px 10px 6px 6px', background: 'linear-gradient(160deg,#7A4A3F,#4E2A23)', zIndex: 2 }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 16, bottom: 0, borderRadius: 34, border: '4px solid rgba(103,60,51,.3)', background: 'linear-gradient(100deg,rgba(255,255,255,.75),rgba(255,251,238,.35) 40%,rgba(255,255,255,.55))', boxShadow: 'inset 0 0 20px rgba(103,60,51,.08)' }}>
        <div style={{ position: 'absolute', left: 10, top: 20, bottom: 30, width: 7, borderRadius: 6, background: 'rgba(255,255,255,.7)' }} />
        <div style={{ position: 'absolute', left: 14, right: 14, bottom: 12, display: 'flex', flexWrap: 'wrap-reverse', justifyContent: 'center', alignContent: 'flex-start', height: h - 40 }}>
          {shown.map((m, i) => { const k = JAR_KINDS[m.kind] || JAR_KINDS.me; return (
            <button key={m.id} data-jar-marble onClick={() => onPick(m)} aria-label={m.title} style={{ width: size, height: size, margin: 1, borderRadius: 999, border: 0, padding: 0, position: 'relative', background: `radial-gradient(circle at 32% 28%, ${k.c1}, ${k.c2})`, boxShadow: 'inset -3px -4px 6px rgba(0,0,0,.12)', transform: i % 2 ? 'translateY(-3px)' : 'none' }}>
              <span style={{ position: 'absolute', left: '22%', top: '18%', width: '30%', height: '20%', borderRadius: 999, background: 'rgba(255,255,255,.65)', transform: 'rotate(-30deg)' }} />
            </button>); })}
        </div>
      </div>
    </div>
  );
}

function MarbleSheet({ m, cloud, signedIn, onClose, onChanged }) {
  const kb = useKeyboard();
  const [note, setNote] = React.useState(m.note || '');
  const [img, setImg] = React.useState(m.image || '');
  const [busy, setBusy] = React.useState(false);
  const k = JAR_KINDS[m.kind] || JAR_KINDS.me;
  const pickPic = async (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f || !m.mine || !signedIn) return; setBusy(true); try { const url = await cloud.uploadPostImage(await shrinkImage(f)); setImg(url); await cloud.updateJarItem(m.id, note, url); onChanged && onChanged(); } catch (er) { /* ignore */ } setBusy(false); };
  const close = async () => { try { if (m.mine && signedIn && note !== (m.note || '')) { await cloud.updateJarItem(m.id, note, img); onChanged && onChanged(); } } catch (e) { /* ignore */ } onClose(); };
  return (
    <div data-jar-sheet onClick={close} style={{ position: 'fixed', left: 0, right: 0, top: kb.top, height: kb.height, zIndex: 100001, background: 'rgba(78,42,35,.45)', display: 'flex', alignItems: 'flex-end' }}>
      <div className="soft-sheet" onClick={e => e.stopPropagation()} style={{ width: '100%', maxHeight: '92%', overflowY: 'auto', borderRadius: '34px 34px 0 0', background: '#FBEFCB', color: INK, padding: '22px 20px calc(24px + env(safe-area-inset-bottom))' }}>
        <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <span style={{ width: 54, height: 54, borderRadius: 999, flexShrink: 0, background: `radial-gradient(circle at 32% 28%, ${k.c1}, ${k.c2})` }} />
          <div style={{ minWidth: 0 }}><Big size={26} style={{ overflowWrap: 'anywhere' }}>{m.title}</Big><div style={{ fontSize: 13, opacity: .7, marginTop: 4 }}>{dayLabel(m.day || m.created_at)} · {k.label}{m.display_name && !m.mine ? ' · ' + String(m.display_name).split(' ')[0] : ''}</div></div>
        </div>
        {img && <img src={img} alt="" style={{ width: '100%', maxHeight: 260, objectFit: 'cover', borderRadius: 24, marginTop: 16, display: 'block' }} />}
        <div className="soft-sand" style={{ marginTop: 16, borderRadius: 24, padding: 16, background: TONE.sand }}>
          <Cap>What you wrote</Cap>
          {m.mine ? <textarea data-jar-note className="soft-field" value={note} maxLength={300} rows={3} onChange={e => setNote(e.target.value)} placeholder="Add a few words about it" style={{ width: '100%', boxSizing: 'border-box', marginTop: 8, border: 0, borderRadius: 16, padding: '10px 12px', fontSize: 15, background: '#FFFBEE', color: INK, resize: 'none' }} />
            : <div style={{ marginTop: 8, fontSize: 15 }}>{m.note || 'Nothing written.'}</div>}
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
          {m.mine && signedIn && <label className="soft-sand" style={{ flex: 1, textAlign: 'center', borderRadius: 999, padding: '15px 10px', fontWeight: 700, background: 'rgba(103,60,51,.12)', cursor: 'pointer' }}>{busy ? 'Adding…' : img ? 'Change picture' : 'Add a picture'}<input type="file" accept="image/*" onChange={pickPic} style={{ display: 'none' }} /></label>}
          <button data-jar-sheet-close onClick={close} className="soft-dark" style={{ flex: 1, border: 0, borderRadius: 999, padding: '15px 10px', fontWeight: 700, background: TONE.for }}>Close</button>
        </div>
      </div>
    </div>
  );
}

function MarblePicker({ onAdd, onClose, title }) {
  const kb = useKeyboard();
  const [own, setOwn] = React.useState(false);
  const [text, setText] = React.useState('');
  const tones = ['moss', 'sand', 'clay', 'sand', 'moss'];
  return (
    <div data-jar-picker onClick={onClose} style={{ position: 'fixed', left: 0, right: 0, top: kb.top, height: kb.height, zIndex: 100001, background: 'rgba(78,42,35,.45)', display: 'flex', alignItems: 'flex-end' }}>
      <div className="soft-sheet" onClick={e => e.stopPropagation()} style={{ width: '100%', maxHeight: '92%', overflowY: 'auto', borderRadius: '34px 34px 0 0', background: '#FBEFCB', color: INK, padding: '22px 18px calc(24px + env(safe-area-inset-bottom))' }}>
        <Big size={34}>{title || 'One good thing'}</Big>
        <div style={{ fontSize: 14, opacity: .75, margin: '6px 0 14px' }}>Pick one small thing you would enjoy.</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {GOOD.map((g, i) => <button key={g} data-jar-suggest onClick={() => onAdd(g)} className={tones[i] === 'sand' ? 'soft-sand' : 'soft-dark'} style={{ border: 0, borderRadius: 999, padding: '16px 20px', display: 'flex', alignItems: 'center', textAlign: 'left', fontWeight: 700, fontSize: 16, background: TONE[tones[i]], boxShadow: SH }}><span style={{ flex: 1 }}>{g}</span><span aria-hidden style={{ width: 34, height: 34, borderRadius: 999, background: '#4E2A23', display: 'grid', placeItems: 'center', flexShrink: 0 }}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#FBEFCB" strokeWidth="2.6" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg></span></button>)}
          {own ? <form onSubmit={e => { e.preventDefault(); if (text.trim()) onAdd(text.trim()); }} style={{ display: 'flex', gap: 8 }}>
            <input data-jar-own autoFocus className="soft-field" value={text} maxLength={80} onChange={e => setText(e.target.value)} placeholder="Something that makes a day better" style={{ flex: 1, minWidth: 0, border: 0, borderRadius: 999, padding: '15px 18px', fontSize: 16, background: '#FFFBEE', color: INK }} />
            <button type="submit" className="soft-light" style={{ border: 0, borderRadius: 999, padding: '0 22px', fontWeight: 700, background: TONE.clay }}>Add</button>
          </form> : <button data-jar-else onClick={() => setOwn(true)} className="soft-sand" style={{ borderRadius: 999, padding: '16px 20px', border: '2px dashed rgba(103,60,51,.6)', background: 'transparent', fontWeight: 700, fontSize: 16 }}>Something else…</button>}
        </div>
        <div style={{ fontSize: 12.5, opacity: .65, marginTop: 14 }}>Your own list. Add what actually makes a day better.</div>
      </div>
    </div>
  );
}

const RowTile = ({ tone = 'sand', onClick, children, ...p }) => <div role="button" tabIndex={0} onClick={onClick} onKeyDown={(e) => { if (e.key === 'Enter') onClick && onClick(); }} {...p} className={tone === 'sand' ? 'soft-sand' : 'soft-dark'} style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', boxSizing: 'border-box', borderRadius: 30, padding: '18px 20px', background: TONE[tone], boxShadow: SH, cursor: 'pointer', ...(p.style || {}) }}>{children}</div>;
const LOCAL_JAR = 'pact_jar_v1';
const readLocalJar = () => { try { return JSON.parse(localStorage.getItem(LOCAL_JAR) || '[]').map(m => ({ id: 'l' + m.id, title: m.text, kind: guessKind(m.text), note: '', image: '', day: m.date, created_at: m.date + 'T12:00:00', mine: true, local: true })); } catch (e) { return []; } };

export function SoftJar({ cloud, Avatar, signedIn, jarId, friend, friends, onClose, onOpenJar, onInvite }) {
  const [items, setItems] = React.useState(null);
  const [shared, setShared] = React.useState([]);
  const [sel, setSel] = React.useState(null);
  const [pick, setPick] = React.useState(false);
  const [err, setErr] = React.useState('');
  const [chooser, setChooser] = React.useState(false);
  const online = !!(signedIn && cloud && cloud.enabled && cloud.jarItems);
  React.useEffect(() => { const prev = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = prev; }; }, []);
  const load = React.useCallback(async () => {
    if (!online) { setItems(jarId ? [] : readLocalJar()); return; }
    try {
      if (!jarId) { // one-time: move marbles saved on this phone into the cloud jar
        let flag = ''; try { flag = localStorage.getItem('pact_jar_synced') || ''; } catch (e) { /* ignore */ }
        if (!flag) { const loc = readLocalJar(); for (const m of loc) { try { await cloud.addJarItem(null, m.title, m.kind, '', ''); } catch (e) { if (jarSetup(e)) throw e; } } try { localStorage.setItem('pact_jar_synced', '1'); } catch (e) { /* ignore */ } }
      }
      setItems(await cloud.jarItems(jarId || null)); setErr('');
      if (!jarId) { try { setShared(await cloud.sharedJars()); } catch (e) { /* ignore */ } }
    } catch (e) { setItems(readLocalJar()); setErr(jarSetup(e) ? 'setup' : 'Could not load the jar.'); }
  }, [online, jarId]); // eslint-disable-line
  React.useEffect(() => { load(); }, [load]);
  const add = async (title) => {
    setPick(false); const kind = jarId ? 'together' : guessKind(title);
    if (!online || err === 'setup') { try { const n = JSON.parse(localStorage.getItem(LOCAL_JAR) || '[]'); n.push({ id: Date.now(), text: title, date: new Date().toISOString().slice(0, 10) }); localStorage.setItem(LOCAL_JAR, JSON.stringify(n)); } catch (e) { /* ignore */ } setItems(readLocalJar()); return; }
    try { await cloud.addJarItem(jarId || null, title, kind, '', ''); await load(); } catch (e) { setErr(jarSetup(e) ? 'setup' : 'Could not add that.'); }
  };
  const startWith = async (fr) => { setChooser(false); try { const id = await cloud.startSharedJar(fr.userId); if (id) onOpenJar({ jarId: id, friend: { userId: fr.userId, name: fr.name, avatar: fr.avatar } }); else setErr('Could not start a jar with them.'); } catch (e) { setErr(jarSetup(e) ? 'setup' : 'Could not start a jar.'); } };
  const first = friend ? String(friend.name || '').split(' ')[0] : '';
  const month = new Date().toISOString().slice(0, 7);
  const monthN = (items || []).filter(m => String(m.day || m.created_at).slice(0, 7) === month).length;
  const counts = { together: 0, outside: 0, me: 0 };
  (items || []).forEach(m => { counts[m.kind] = (counts[m.kind] || 0) + 1; });
  const friendsWithId = (friends || []).filter(f => f.userId && !shared.some(s => s.friend_id === f.userId));
  return (
    <div data-soft-jar role="dialog" aria-modal="true" className="soft-sheet" style={{ position: 'fixed', inset: 0, zIndex: 100000, background: '#FBEFCB', color: INK, overflowY: 'auto', WebkitOverflowScrolling: 'touch', padding: 'calc(14px + env(safe-area-inset-top)) 18px calc(40px + env(safe-area-inset-bottom))' }}>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <button aria-label="Back" data-jar-close onClick={onClose} style={{ width: 40, height: 40, borderRadius: 999, border: 0, background: 'rgba(103,60,51,.1)', color: INK, fontSize: 22, lineHeight: 1 }}>‹</button>
        <div style={{ flex: 1, textAlign: 'center', fontSize: 11, letterSpacing: '.2em', fontWeight: 700, opacity: .6 }}>{jarId ? 'FRIENDS' : 'TODAY'}</div><span style={{ width: 40 }} />
      </div>
      <Title>{jarId ? `You and ${first || 'friend'}` : 'Your jar'}</Title>
      {err === 'setup' && <div data-jar-setup className="soft-sand" style={{ borderRadius: 22, padding: 14, background: TONE.sand, fontSize: 13.5, margin: '0 0 12px' }}>The jar needs one setup step: run UPGRADE_JAR.sql in Supabase. Until then marbles stay on this phone.</div>}
      {err && err !== 'setup' && <div style={{ fontSize: 13, margin: '0 0 10px' }}>{err}</div>}
      <div style={{ fontSize: 14, opacity: .75, margin: '-4px 4px 14px' }}>{items === null ? '' : jarId ? `${monthN} good ${monthN === 1 ? 'thing' : 'things'} together this month.` : `${monthN} good ${monthN === 1 ? 'thing' : 'things'} this month. Each marble is one.`}</div>
      {items && <JarGlass items={items} onPick={setSel} />}
      {!jarId && <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginTop: 16, flexWrap: 'wrap' }}>
        {Object.entries(JAR_KINDS).map(([k, v]) => <span key={k} className="soft-sand" style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '8px 14px', borderRadius: 999, background: 'rgba(103,60,51,.1)', fontSize: 13, fontWeight: 700 }}><span style={{ width: 12, height: 12, borderRadius: 999, background: v.c2 }} />{v.label}{counts[k] ? ` · ${counts[k]}` : ''}</span>)}
      </div>}
      <div style={{ textAlign: 'center', fontSize: 13, opacity: .65, margin: '14px 0 16px', lineHeight: 1.5 }}>{items && items.length ? 'Tap a marble to remember it.' : ''}<br />An empty jar is just a jar. It fills at its own pace.</div>
      <Pill data-jar-add onClick={() => setPick(true)} tone="clay" style={{ width: '100%' }}>Add a marble</Pill>
      {jarId && friend && <div style={{ marginTop: 12 }}><Pill data-jar-invite onClick={() => onInvite && onInvite(friend)} tone="for" style={{ width: '100%' }}>Invite {first} to something small</Pill></div>}
      {jarId && <div style={{ textAlign: 'center', fontSize: 12.5, opacity: .65, marginTop: 12 }}>Only you two can see this jar.</div>}
      {jarId && items && items.length > 0 && <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {items.slice().reverse().slice(0, 20).map((m, i) => <button key={m.id} onClick={() => setSel(m)} className={i % 3 === 1 ? 'soft-sand' : 'soft-dark'} style={{ border: 0, borderRadius: 999, padding: '13px 20px', display: 'flex', alignItems: 'center', textAlign: 'left', background: TONE[i % 3 === 1 ? 'sand' : i % 3 === 0 ? 'moss' : 'clay'], fontWeight: 700 }}><span style={{ flex: 1, overflowWrap: 'anywhere' }}>{m.title}</span><span style={{ fontSize: 10.5, letterSpacing: '.14em', opacity: .75 }}>{wkd(m.day || m.created_at)}</span></button>)}
      </div>}
      {!jarId && online && err !== 'setup' && <div style={{ marginTop: 22 }}>
        {shared.map(s => <RowTile key={s.jar_id} tone="sand" data-jar-shared onClick={() => onOpenJar({ jarId: s.jar_id, friend: { userId: s.friend_id, name: s.display_name, avatar: s.avatar } })} style={{ marginBottom: 10 }}>
          <div style={{ flex: 1 }}><Big size={21}>Jar with {String(s.display_name || 'a friend').split(' ')[0]}</Big><div style={{ fontSize: 13, opacity: .75, marginTop: 3 }}>{s.items} good {s.items === 1 ? 'thing' : 'things'} together</div></div>
          <span aria-hidden style={{ width: 38, height: 38, borderRadius: 999, background: TONE.for, display: 'grid', placeItems: 'center' }}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FBEFCB" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg></span>
        </RowTile>)}
        {friendsWithId.length > 0 && !chooser && <button data-jar-new-shared onClick={() => setChooser(true)} className="soft-sand" style={{ width: '100%', borderRadius: 999, padding: '16px 20px', border: '2px dashed rgba(103,60,51,.6)', background: 'transparent', fontWeight: 700, fontSize: 15 }}>+ Start a jar with a friend</button>}
        {chooser && <div data-jar-chooser className="soft-sand" style={{ borderRadius: 28, padding: 16, background: TONE.sand }}><Cap>Who is it with?</Cap>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>{friendsWithId.map(f => <button key={f.userId} data-jar-friend onClick={() => startWith(f)} className="soft-sand" style={{ display: 'flex', alignItems: 'center', gap: 10, border: 0, borderRadius: 999, padding: '8px 14px 8px 8px', background: 'rgba(255,251,238,.7)', fontWeight: 700, textAlign: 'left' }}><Avatar src={f.avatar} name={f.name} size={34} />{f.name}</button>)}</div></div>}
        <div style={{ fontSize: 12.5, opacity: .65, marginTop: 10, textAlign: 'center' }}>Only the two of you can see a shared jar.</div>
      </div>}
      {sel && <MarbleSheet m={sel} cloud={cloud} signedIn={online} onClose={() => setSel(null)} onChanged={load} />}
      {pick && <MarblePicker title={jarId ? 'One good thing, together' : 'One good thing'} onAdd={add} onClose={() => setPick(false)} />}
    </div>
  );
}


// ---------- Together tab (Friends > Together) ----------
export function SoftTogether({ cloud, Avatar, signedIn, friends }) {
  const [shared, setShared] = React.useState(null);
  const [setup, setSetup] = React.useState(false);
  const [chooser, setChooser] = React.useState(false);
  React.useEffect(() => { if (!signedIn || !cloud || !cloud.sharedJars) { setShared([]); return undefined; } let on = true; cloud.sharedJars().then(r => { if (on) setShared(r); }).catch(e => { if (on) { setShared([]); if (jarSetup(e)) setSetup(true); } }); return () => { on = false; }; }, [signedIn]); // eslint-disable-line
  const open = (d) => window.dispatchEvent(new CustomEvent('pact-jar', { detail: d }));
  const fr = (friends || []).filter(f => f.userId && !(shared || []).some(s => s.friend_id === f.userId));
  const startWith = async (f) => { setChooser(false); try { const id = await cloud.startSharedJar(f.userId); if (id) open({ jarId: id, friend: { userId: f.userId, name: f.name, avatar: f.avatar } }); } catch (e) { if (jarSetup(e)) setSetup(true); } };
  const jt = { flex: '0 0 auto', width: 138, minHeight: 112, boxSizing: 'border-box', borderRadius: 26, padding: 14, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', textAlign: 'left', border: 0, boxShadow: SH, cursor: 'pointer' };
  return (
    <div data-soft-together style={{ display: 'flex', flexDirection: 'column', gap: 12, paddingBottom: 90 }}>
      <Heading>Jars</Heading>
      {setup && <div data-jar-setup className="soft-sand" style={{ borderRadius: 22, padding: 14, background: TONE.sand, fontSize: 13.5 }}>Jars need one setup step: run UPGRADE_JAR.sql in Supabase.</div>}
      <div data-jars-row className="no-scrollbar" style={{ display: 'flex', gap: 10, overflowX: 'auto', margin: '0 -18px', padding: '2px 18px 10px' }}>
        <button data-together-jar onClick={() => open({})} className="soft-dark" style={{ ...jt, background: TONE.moss }}><span style={{ width: 30, height: 30, borderRadius: 999, background: 'radial-gradient(circle at 32% 28%,#FBE7A6,#E8B93E)' }} /><span><span style={{ display: 'block', fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: 19 }}>Your jar</span><span style={{ fontSize: 12, opacity: .8 }}>One good thing</span></span></button>
        {(shared || []).map((s, i) => <button key={s.jar_id} data-together-shared onClick={() => open({ jarId: s.jar_id, friend: { userId: s.friend_id, name: s.display_name, avatar: s.avatar } })} className={i % 2 ? 'soft-dark' : 'soft-sand'} style={{ ...jt, background: TONE[i % 2 ? 'clay' : 'sand'] }}><Avatar src={s.avatar} name={s.display_name} size={30} /><span><span style={{ display: 'block', fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: 18, lineHeight: 1.05 }}>With {String(s.display_name || 'a friend').split(' ')[0]}</span><span style={{ fontSize: 12, opacity: .8 }}>{s.items} together</span></span></button>)}
        {signedIn && fr.length > 0 && <button data-together-new-jar onClick={() => setChooser(true)} className="soft-sand" style={{ ...jt, background: 'transparent', border: '2px dashed rgba(103,60,51,.55)', boxShadow: 'none', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, textAlign: 'center' }}>+ Jar with a friend</button>}
      </div>
      <BoardsSection cloud={cloud} Avatar={Avatar} signedIn={signedIn} friends={friends} />
      {chooser && <Sheet onClose={() => setChooser(false)}>
        <Big size={28}>Jar with…</Big>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>{fr.map(f => <button key={f.userId} data-jar-friend onClick={() => startWith(f)} className="soft-sand" style={{ display: 'flex', alignItems: 'center', gap: 10, border: 0, borderRadius: 999, padding: '8px 16px 8px 8px', background: TONE.sand, fontWeight: 700, textAlign: 'left' }}><Avatar src={f.avatar} name={f.name} size={34} />{f.name}</button>)}</div>
        <div style={{ fontSize: 12.5, opacity: .65, marginTop: 12 }}>Only the two of you can see a shared jar.</div>
      </Sheet>}
    </div>
  );
}

// ---------- Pinboards ----------
const PAPERS = ['#FFFBEE', '#E3E0A0', '#F8DFA0', '#F9D0CE', '#EAD9AC'];
const STICKERS = ['sparkle', 'heart', 'sun', 'roamie', 'tape', 'arrow', 'smile', 'check'];
const boardSetup = (e) => /boards|board_items|my_boards|create_board|add_board_item|function|schema/i.test(String(e && e.message));
const BW = 390;
const ADD_OPTS = [['photo', 'Photo'], ['note', 'Note'], ['list', 'List'], ['plan', 'Plan'], ['idea', 'From Ideas'], ['link', 'Link'], ['countdown', 'Countdown'], ['sticker', 'Sticker']];

function Sticker({ kind, size = 58 }) {
  const p = { width: size, height: size, viewBox: '0 0 48 48', 'aria-hidden': true, style: { display: 'block', filter: 'drop-shadow(0 4px 5px rgba(103,60,51,.25))' } };
  if (kind === 'roamie') return <RoamieFace size={size} mood="glad" />;
  if (kind === 'sparkle') return <svg {...p}><path d="M24 3 C26 16 32 22 45 24 C32 26 26 32 24 45 C22 32 16 26 3 24 C16 22 22 16 24 3Z" fill="#F4D68C" stroke="#E0B54A" strokeWidth="1.5" /></svg>;
  if (kind === 'heart') return <svg {...p}><path d="M24 41 C8 30 5 21 5 16 A9 9 0 0 1 24 13 A9 9 0 0 1 43 16 C43 21 40 30 24 41Z" fill="#F4A3A6" stroke="#E58E90" strokeWidth="1.5" /></svg>;
  if (kind === 'sun') return <svg {...p}><circle cx="24" cy="24" r="9" fill="#F4D68C" stroke="#E0B54A" strokeWidth="1.5" /><g stroke="#E0B54A" strokeWidth="3" strokeLinecap="round"><path d="M24 5v6M24 37v6M5 24h6M37 24h6M10.5 10.5l4 4M33.5 33.5l4 4M10.5 37.5l4-4M33.5 14.5l4-4" /></g></svg>;
  if (kind === 'tape') return <svg {...p} viewBox="0 0 60 30" width={size * 1.3} height={size * .65}><rect x="3" y="6" width="54" height="18" rx="3" fill="#F9D0CE" opacity=".92" stroke="#E8B0AE" /></svg>;
  if (kind === 'arrow') return <svg {...p}><path d="M6 24h34M30 13l11 11-11 11" fill="none" stroke="#673C33" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>;
  if (kind === 'smile') return <svg {...p}><path d="M8 20 Q24 36 40 20" fill="none" stroke="#673C33" strokeWidth="4.5" strokeLinecap="round" /></svg>;
  return <svg {...p}><circle cx="24" cy="24" r="19" fill="#B2AB2B" /><path d="M14 25l7 7 13-14" fill="none" stroke="#FBEFCB" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}
const itemW = (it) => it.type === 'photo' ? 150 : it.type === 'note' ? 148 : it.type === 'idea' ? 170 : it.type === 'text' ? 220 : it.type === 'plan' ? 160 : it.type === 'list' ? 170 : it.type === 'link' ? 170 : it.type === 'countdown' ? 132 : 60;
const daysTo = (d) => { try { const t = new Date(String(d).slice(0, 10) + 'T00:00:00'); const n = new Date(); n.setHours(0, 0, 0, 0); return Math.round((t - n) / 86400000); } catch (e) { return 0; } };
const hostOf = (u) => { try { return new URL(/^https?:/i.test(u) ? u : 'https://' + u).hostname.replace(/^www\./, ''); } catch (e) { return u; } };

function BoardPiece({ it, selected, onDown, authorFirst, onToggle }) {
  const c = it.content || {};
  const base = { position: 'absolute', left: it.x, top: it.y, width: itemW(it), transform: `rotate(${it.rot || 0}deg)`, touchAction: 'none', cursor: 'grab', userSelect: 'none', outline: selected ? '3px solid #D14C18' : 'none', outlineOffset: 3, borderRadius: 8, zIndex: selected ? 5 : 1 };
  let body = null;
  if (it.type === 'photo') body = <div style={{ background: '#FFFBEE', padding: '8px 8px 10px', borderRadius: 6, boxShadow: '0 10px 18px rgba(103,60,51,.25)' }}><span style={{ position: 'absolute', top: -9, left: '50%', marginLeft: -26, width: 52, height: 17, background: 'rgba(249,208,206,.9)', borderRadius: 3 }} />{c.image ? <img src={c.image} alt="" draggable={false} style={{ width: '100%', height: 130, objectFit: 'cover', borderRadius: 3, display: 'block', pointerEvents: 'none' }} /> : <div style={{ height: 130, background: '#F4D68C', borderRadius: 3 }} />}<div style={{ fontStyle: 'italic', fontWeight: 600, fontSize: 13, marginTop: 8, color: INK, minHeight: 16 }}>{c.caption || ''}</div></div>;
  else if (it.type === 'note') body = <div style={{ background: it.paper || '#F8DFA0', padding: '14px 14px 12px', borderRadius: 6, boxShadow: '0 10px 18px rgba(103,60,51,.22)', color: INK, minHeight: 100 }}><span style={{ position: 'absolute', top: -5, left: '50%', marginLeft: -5, width: 10, height: 10, borderRadius: 99, background: '#4E2A23' }} /><div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: 19, lineHeight: 1.1, letterSpacing: '-.02em', overflowWrap: 'anywhere' }}>{c.text}</div>{authorFirst && <div style={{ fontSize: 11, opacity: .6, marginTop: 14 }}>{authorFirst}</div>}</div>;
  else if (it.type === 'idea') body = <div style={{ background: it.paper || '#EAD9AC', padding: '12px 14px', borderRadius: 14, boxShadow: '0 10px 18px rgba(103,60,51,.2)', color: INK }}><div style={{ fontSize: 9.5, letterSpacing: '.16em', fontWeight: 700, opacity: .6 }}>FROM IDEAS</div><div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: 17, lineHeight: 1.1, marginTop: 4, overflowWrap: 'anywhere' }}>{c.title}</div>{c.sub && <div style={{ fontSize: 12, opacity: .75, marginTop: 4 }}>{c.sub}</div>}</div>;
  else if (it.type === 'plan') body = <div className="soft-dark" style={{ background: TONE.clay, padding: '12px 14px', borderRadius: 18, boxShadow: '0 10px 18px rgba(103,60,51,.25)' }}><div style={{ fontSize: 9.5, letterSpacing: '.16em', fontWeight: 700, opacity: .85 }}>PLAN</div><div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: 18, lineHeight: 1.1, marginTop: 4, overflowWrap: 'anywhere' }}>{c.title}</div>{c.when && <div style={{ fontSize: 12.5, opacity: .9, marginTop: 6 }}>{c.when}</div>}</div>;
  else if (it.type === 'list') body = <div style={{ background: it.paper || '#FFFBEE', padding: '12px 14px', borderRadius: 8, boxShadow: '0 10px 18px rgba(103,60,51,.2)', color: INK }}><div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: 16, marginBottom: 6 }}>{c.title || 'List'}</div>{(c.items || []).map((x, i) => <div key={i} data-check onClick={(e) => { e.stopPropagation(); onToggle && onToggle(it, i); }} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', padding: '3px 0', fontSize: 14, cursor: 'pointer' }}><span style={{ width: 17, height: 17, borderRadius: 6, border: '2px solid #673C33', flexShrink: 0, marginTop: 1, background: x.done ? '#B2AB2B' : 'transparent', display: 'grid', placeItems: 'center' }}>{x.done && <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#FBEFCB" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5 9-10" /></svg>}</span><span style={{ textDecoration: x.done ? 'line-through' : 'none', opacity: x.done ? .55 : 1, overflowWrap: 'anywhere' }}>{x.t}</span></div>)}</div>;
  else if (it.type === 'link') body = <div style={{ background: '#FFFBEE', padding: '12px 14px', borderRadius: 14, boxShadow: '0 10px 18px rgba(103,60,51,.2)', color: INK }}><div style={{ fontSize: 9.5, letterSpacing: '.16em', fontWeight: 700, opacity: .6 }}>LINK</div><div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: 16, lineHeight: 1.1, marginTop: 4, overflowWrap: 'anywhere' }}>{c.title || hostOf(c.url)}</div><div style={{ fontSize: 12, opacity: .65, marginTop: 4, overflowWrap: 'anywhere' }}>{hostOf(c.url)}</div></div>;
  else if (it.type === 'countdown') { const n = daysTo(c.date); body = <div className="soft-dark" style={{ background: TONE.for, padding: '14px 14px', borderRadius: 22, boxShadow: '0 10px 18px rgba(103,60,51,.28)', textAlign: 'center' }}><div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 44, lineHeight: 1, letterSpacing: '-.04em' }}>{Math.abs(n)}</div><div style={{ fontSize: 11, letterSpacing: '.14em', fontWeight: 700, opacity: .8, marginTop: 2 }}>{n === 0 ? 'TODAY' : n > 0 ? (n === 1 ? 'DAY TO GO' : 'DAYS TO GO') : (Math.abs(n) === 1 ? 'DAY AGO' : 'DAYS AGO')}</div><div style={{ fontSize: 14, fontWeight: 700, marginTop: 6, overflowWrap: 'anywhere' }}>{c.label}</div></div>; }
  else if (it.type === 'text') body = <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 900, fontSize: 30, lineHeight: 1, letterSpacing: '-.04em', color: INK, overflowWrap: 'anywhere' }}>{c.text}</div>;
  else body = <Sticker kind={c.kind} />;
  return <div data-board-item={it.type} onPointerDown={(e) => onDown(e, it)} onClick={(e) => e.stopPropagation()} style={base}>{body}</div>;
}

function Sheet({ children, onClose, tall }) {
  const kb = useKeyboard();
  return createPortal(<div onClick={onClose} style={{ position: 'fixed', left: 0, right: 0, top: kb.top, height: kb.height, zIndex: 100002, background: 'rgba(78,42,35,.45)', display: 'flex', alignItems: 'flex-end' }}><div className="soft-sheet" onClick={e => e.stopPropagation()} style={{ width: '100%', maxHeight: '92%', overflowY: 'auto', borderRadius: '34px 34px 0 0', background: '#FBEFCB', color: INK, padding: '22px 18px calc(22px + env(safe-area-inset-bottom))' }}>{children}</div></div>, document.body);
}
const Swatches = ({ value, onPick }) => <div style={{ display: 'flex', gap: 10 }}>{PAPERS.map(c => <button key={c} data-paper={c} aria-label="Paper colour" onClick={() => onPick(c)} style={{ width: 38, height: 38, borderRadius: 999, background: c, border: value === c ? '3px solid #673C33' : '2px solid rgba(103,60,51,.25)' }} />)}</div>;

export function SoftBoard({ cloud, Avatar, signedIn, board, friends, ideaChoices, planChoices, onClose }) {
  const boardId = board.id;
  const [items, setItems] = React.useState(null);
  const [members, setMembers] = React.useState(board.members || []);
  const [err, setErr] = React.useState('');
  const [sel, setSel] = React.useState(null);
  const [menu, setMenu] = React.useState(null); // { x, y }
  const [sheet, setSheet] = React.useState(null); // note | idea | decorate | caption | members
  const [text, setText] = React.useState('');
  const [bigText, setBigText] = React.useState(false);
  const [paper, setPaper] = React.useState('#F8DFA0');
  const [f1, setF1] = React.useState('');
  const [f2, setF2] = React.useState('');
  const [scale, setScale] = React.useState(1);
  const wrapRef = React.useRef(null);
  const fileRef = React.useRef(null);
  const drag = React.useRef(null);
  const posRef = React.useRef({ x: 24, y: 24 });
  React.useEffect(() => { const prev = document.body.style.overflow; document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = prev; }; }, []);
  React.useEffect(() => { const f = () => { if (wrapRef.current) setScale(wrapRef.current.clientWidth / BW); }; f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f); }, []);
  const load = React.useCallback(async () => { if (drag.current) return; try { const r = await cloud.boardItems(boardId); setItems(r); setErr(''); } catch (e) { setItems(prev => prev || []); setErr(boardSetup(e) ? 'setup' : 'Could not load the board.'); } }, [boardId]); // eslint-disable-line
  React.useEffect(() => { load(); const id = setInterval(load, 6000); return () => clearInterval(id); }, [load]);
  React.useEffect(() => { cloud.boardMembers(boardId).then(setMembers).catch(() => {}); }, [boardId]); // eslint-disable-line
  const nameOf = (uid) => { const m = members.find(x => x.user_id === uid); return m ? String(m.display_name || m.name || '').split(' ')[0] : ''; };
  const avOf = (uid) => { const f = (friends || []).find(x => x.userId === uid); return f ? f.avatar : ''; };
  const list = items || [];
  const nextPos = () => { if (posRef.current.tap) { const p = posRef.current.tap; posRef.current.tap = null; return p; } const n = list.length; const maxY = list.reduce((a, i) => Math.max(a, i.y), 0); return { x: 24 + (n % 2) * 170, y: n < 2 ? 24 : Math.max(24, maxY - 20 + (n % 2 ? 0 : 150)) }; };
  const addItem = async (type, content, pp) => {
    setSheet(null); setMenu(null); const p = pp || nextPos(); const rot = Math.round((Math.random() * 10 - 5) * 10) / 10;
    try { const id = await cloud.addBoardItem(boardId, type, content, Math.round(p.x), Math.round(p.y), rot, type === 'note' ? paper : ''); await load(); if (id && type === 'photo') { setSel(id); } } catch (e) { setErr(boardSetup(e) ? 'setup' : 'Could not add that.'); }
  };
  const onPhoto = async (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return; try { const url = await cloud.uploadPostImage(await shrinkImage(f)); await addItem('photo', { image: url, caption: '' }); } catch (er) { setErr('That photo could not be added.'); } };
  const onDown = (e, it) => {
    e.stopPropagation(); if (e.target.closest && e.target.closest('[data-check]')) return; try { e.currentTarget.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
    drag.current = { id: it.id, sx: e.clientX, sy: e.clientY, ox: it.x, oy: it.y, moved: false };
    const move = (ev) => { const d = drag.current; if (!d) return; const dx = (ev.clientX - d.sx) / scale, dy = (ev.clientY - d.sy) / scale; if (Math.abs(dx) + Math.abs(dy) > 4) d.moved = true; if (d.moved) setItems(prev => (prev || []).map(i => i.id === d.id ? { ...i, x: Math.max(-30, Math.min(BW - 40, d.ox + dx)), y: Math.max(0, d.oy + dy) } : i)); };
    const up = async () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('pointercancel', up); const d = drag.current; drag.current = null; if (!d) return; if (!d.moved) { setSel(s => s === d.id ? null : d.id); setMenu(null); return; } setItems(prev => { const cur = (prev || []).find(i => i.id === d.id); if (cur) cloud.moveBoardItem(d.id, Math.round(cur.x), Math.round(cur.y)).catch(() => {}); return prev; }); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('pointercancel', up);
  };
  const onCanvas = (e) => { if (!wrapRef.current) return; const r = wrapRef.current.getBoundingClientRect(); const x = Math.max(0, Math.min(BW - 150, (e.clientX - r.left) / scale - 70)); const y = Math.max(0, (e.clientY - r.top) / scale - 50); posRef.current.tap = { x, y }; setSel(null); setMenu({ x, y }); };
  const toggleCheck = async (it, idx) => { const items2 = (it.content.items || []).map((x, i) => i === idx ? { ...x, done: !x.done } : x); const c = { ...it.content, items: items2 }; setItems(prev => (prev || []).map(i => i.id === it.id ? { ...i, content: c } : i)); try { await cloud.updateBoardItem(it.id, c, it.paper); } catch (e) { /* ignore */ } };
  const selItem = list.find(i => i.id === sel);
  const del = async () => { const id = sel; setSel(null); setItems(prev => (prev || []).filter(i => i.id !== id)); try { await cloud.deleteBoardItem(id); } catch (e) { /* ignore */ } load(); };
  const saveCaption = async () => { if (!selItem) return; const c = { ...(selItem.content || {}) }; if (selItem.type === 'photo') c.caption = text.slice(0, 60); else c.text = text.slice(0, 200); setSheet(null); setItems(prev => (prev || []).map(i => i.id === selItem.id ? { ...i, content: c } : i)); try { await cloud.updateBoardItem(selItem.id, c, selItem.paper); } catch (e) { /* ignore */ } };
  const setItemPaper = async (c) => { setPaper(c); if (selItem && (selItem.type === 'note' || selItem.type === 'idea')) { setItems(prev => (prev || []).map(i => i.id === selItem.id ? { ...i, paper: c } : i)); try { await cloud.updateBoardItem(selItem.id, selItem.content, c); } catch (e) { /* ignore */ } } };
  const addMember = async (fr) => { try { await cloud.addBoardMember(boardId, fr.userId); setMembers(await cloud.boardMembers(boardId)); } catch (e) { /* ignore */ } setSheet(null); };
  const H = Math.max(640, list.reduce((a, i) => Math.max(a, i.y + 220), 0) + 160);
  const memberFirsts = members.map(m => String(m.display_name || m.name || '').split(' ')[0]).filter(Boolean);
  const withTxt = memberFirsts.length > 1 ? 'with ' + memberFirsts.filter(n => n !== nameOf(members.find(x => x.user_id === board.created_by) && board.created_by)).join(' and ') : '';
  const canEdit = selItem && (selItem.type === 'photo' || selItem.type === 'note' || selItem.type === 'text');
  const linkUrl = selItem && selItem.type === 'link' ? (/^https?:/i.test(selItem.content.url || '') ? selItem.content.url : 'https://' + (selItem.content.url || '')) : '';
  const notOnBoard = (friends || []).filter(f => f.userId && !members.some(m => m.user_id === f.userId));
  return (
    <div data-soft-board role="dialog" aria-modal="true" className="soft-sheet" style={{ position: 'fixed', inset: 0, zIndex: 100000, background: '#FBEFCB', color: INK, display: 'flex', flexDirection: 'column' }}>
      <div style={{ padding: 'calc(12px + env(safe-area-inset-top)) 16px 8px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <button aria-label="Back" data-board-close onClick={onClose} style={{ width: 40, height: 40, borderRadius: 999, border: 0, background: 'rgba(103,60,51,.1)', color: INK, fontSize: 22, lineHeight: 1, flexShrink: 0 }}>‹</button>
        <div style={{ flex: 1, minWidth: 0 }}><div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: 22, letterSpacing: '-.03em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{board.title}</div>{withTxt && <div style={{ fontSize: 12.5, opacity: .7 }}>{withTxt}</div>}</div>
        <div style={{ display: 'flex', alignItems: 'center' }}>{members.slice(0, 3).map((m, i) => <span key={m.user_id} style={{ marginLeft: i ? -8 : 0, borderRadius: 999, border: '2px solid #FBEFCB', display: 'inline-block', lineHeight: 0 }}><Avatar src={avOf(m.user_id)} name={m.display_name || m.name} size={30} /></span>)}
          <button data-board-add-member aria-label="Add a friend" onClick={() => setSheet('members')} style={{ marginLeft: 6, width: 32, height: 32, borderRadius: 999, border: 0, background: '#4E2A23', color: '#FBEFCB', fontSize: 20, lineHeight: 1 }}>+</button></div>
      </div>
      {err === 'setup' && <div data-board-setup style={{ margin: '0 16px 8px', borderRadius: 18, padding: 12, background: TONE.sand, fontSize: 13 }}>Boards need one setup step: run UPGRADE_BOARDS.sql in Supabase.</div>}
      {err && err !== 'setup' && <div style={{ margin: '0 16px 8px', fontSize: 13 }}>{err}</div>}
      <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', WebkitOverflowScrolling: 'touch', position: 'relative' }}>
        <div ref={wrapRef} data-board-canvas onClick={onCanvas} style={{ position: 'relative', width: '100%', height: H * scale, backgroundImage: 'radial-gradient(rgba(103,60,51,.2) 1.3px, transparent 1.6px)', backgroundSize: '22px 22px' }}>
          <div style={{ position: 'absolute', left: 0, top: 0, width: BW, height: H, transform: `scale(${scale})`, transformOrigin: '0 0' }}>
            {list.map(it => <BoardPiece key={it.id} it={it} selected={sel === it.id} onDown={onDown} authorFirst={it.type === 'note' && !it.mine ? nameOf(it.user_id) : ''} onToggle={toggleCheck} />)}
            {menu && <span style={{ position: 'absolute', left: menu.x + 56, top: menu.y + 38, width: 34, height: 34, borderRadius: 999, border: '3px solid #673C33', background: 'rgba(255,251,238,.8)', pointerEvents: 'none' }} />}
            {list.length === 0 && items && <div style={{ position: 'absolute', left: 30, right: 30, top: 120, textAlign: 'center', fontSize: 15, opacity: .7 }}>An empty board. Tap anywhere to pin a photo, a note, an idea or a sticker.</div>}
          </div>
        </div>
      </div>
      {menu && <div data-board-menu style={{ position: 'fixed', left: 16, right: 16, bottom: 'calc(96px + env(safe-area-inset-bottom))', zIndex: 3, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, padding: 10, borderRadius: 28, background: '#FFFBEE', boxShadow: '0 16px 34px rgba(78,42,35,.3)' }}>
        {ADD_OPTS.map(([k, l], i) => <button key={k} data-board-add={k} onClick={() => start(k)} className="soft-sand" style={{ border: 0, borderRadius: 20, padding: '14px 8px', fontWeight: 700, fontSize: 14, background: (i + Math.floor(i / 2)) % 2 ? TONE.sand : 'linear-gradient(160deg,#D9D56A,#B2AB2B)' }}>{l}</button>)}
      </div>}
      {selItem && <div data-board-selbar style={{ position: 'fixed', left: 16, right: 16, bottom: 'calc(92px + env(safe-area-inset-bottom))', zIndex: 4, display: 'flex', gap: 8, justifyContent: 'center' }}>
        {canEdit && <button data-board-edit onClick={() => { setText(selItem.type === 'photo' ? (selItem.content.caption || '') : (selItem.content.text || '')); setSheet('caption'); }} className="soft-sand" style={{ border: 0, borderRadius: 999, padding: '12px 18px', fontWeight: 700, background: TONE.sand, boxShadow: SH }}>{selItem.type === 'photo' ? 'Caption' : 'Edit'}</button>}
        {(selItem.type === 'note' || selItem.type === 'idea') && <button data-board-paper onClick={() => setSheet('decorate')} className="soft-sand" style={{ border: 0, borderRadius: 999, padding: '12px 18px', fontWeight: 700, background: TONE.sand, boxShadow: SH }}>Paper</button>}
        {linkUrl && <a data-board-open-link href={linkUrl} target="_blank" rel="noopener noreferrer" className="soft-sand" style={{ borderRadius: 999, padding: '12px 18px', fontWeight: 700, background: TONE.sand, boxShadow: SH, textDecoration: 'none' }}>Open</a>}
        <button data-board-delete onClick={del} className="soft-dark" style={{ border: 0, borderRadius: 999, padding: '12px 18px', fontWeight: 700, background: TONE.for, boxShadow: SH }}>Remove</button>
      </div>}
      <div style={{ padding: '10px 12px calc(14px + env(safe-area-inset-bottom))', display: 'flex', justifyContent: 'center' }}>
        <div data-board-bar className="soft-dark no-scrollbar" style={{ display: 'flex', gap: 2, padding: '8px 10px', borderRadius: 999, background: TONE.for, boxShadow: SH, overflowX: 'auto', maxWidth: '100%' }}>
          {ADD_OPTS.map(([k, l]) => <button key={k} data-board-bar-add={k} onClick={() => start(k)} className="soft-dark" style={{ border: 0, background: 'transparent', padding: '8px 13px', fontWeight: 700, fontSize: 13, whiteSpace: 'nowrap' }}>{l}</button>)}
        </div>
      </div>
      <input ref={fileRef} type="file" accept="image/*" onChange={onPhoto} style={{ display: 'none' }} />
      {sheet === 'note' && <Sheet onClose={() => setSheet(null)}>
        <Big size={30}>{bigText ? 'Big words' : 'A note'}</Big>
        <div style={{ display: 'flex', gap: 8, margin: '12px 0' }}>{[[false, 'Sticky note'], [true, 'Big words']].map(([v, l]) => <button key={l} onClick={() => setBigText(v)} className={bigText === v ? 'soft-light' : 'soft-sand'} style={{ border: 0, borderRadius: 999, padding: '9px 16px', fontWeight: 700, fontSize: 13.5, background: bigText === v ? TONE.for : 'rgba(103,60,51,.12)' }}>{l}</button>)}</div>
        <textarea data-board-note-text autoFocus className="soft-field" rows={3} maxLength={200} value={text} onChange={e => setText(e.target.value)} placeholder={bigText ? 'summer wishlist' : 'Pottery day? Sat 11'} style={{ width: '100%', boxSizing: 'border-box', border: 0, borderRadius: 20, padding: '12px 16px', fontSize: 17, background: '#FFFBEE', color: INK, resize: 'none' }} />
        {!bigText && <div style={{ margin: '12px 0 4px' }}><Swatches value={paper} onPick={setPaper} /></div>}
        <Pill data-board-note-pin onClick={() => { if (text.trim()) addItem(bigText ? 'text' : 'note', { text: text.trim() }); }} tone="clay" style={{ width: '100%', marginTop: 12, opacity: text.trim() ? 1 : .5 }}>Pin it</Pill>
      </Sheet>}
      {sheet === 'caption' && <Sheet onClose={() => setSheet(null)}>
        <Big size={28}>{selItem && selItem.type === 'photo' ? 'Caption' : 'Edit'}</Big>
        <input data-board-caption autoFocus className="soft-field" value={text} maxLength={selItem && selItem.type === 'photo' ? 60 : 200} onChange={e => setText(e.target.value)} placeholder="canal day" style={{ width: '100%', boxSizing: 'border-box', marginTop: 12, border: 0, borderRadius: 999, padding: '14px 18px', fontSize: 16, background: '#FFFBEE', color: INK }} />
        <Pill onClick={saveCaption} tone="clay" style={{ width: '100%', marginTop: 12 }}>Done</Pill>
      </Sheet>}
      {sheet === 'plan' && <Sheet onClose={() => setSheet(null)} tall>
        <Big size={30}>From my plans</Big>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
          {(planChoices || []).length === 0 && <div style={{ fontSize: 14, opacity: .75 }}>No upcoming plans yet. Add one in Plan and it will show up here.</div>}
          {(planChoices || []).slice(0, 30).map((p, i) => <button key={i} data-board-plan-choice onClick={() => addItem('plan', { title: p.title, when: p.when })} className="soft-dark" style={{ border: 0, borderRadius: 22, padding: '13px 18px', textAlign: 'left', background: i % 2 ? TONE.moss : TONE.clay, fontWeight: 700 }}>{p.title}<div style={{ fontSize: 12, opacity: .85, fontWeight: 500 }}>{p.when}</div></button>)}
        </div>
      </Sheet>}
      {sheet === 'list' && <Sheet onClose={() => setSheet(null)}>
        <Big size={30}>A list</Big>
        <input data-board-list-title className="soft-field" value={f1} maxLength={40} onChange={e => setF1(e.target.value)} placeholder="Bring" style={{ width: '100%', boxSizing: 'border-box', margin: '12px 0 8px', border: 0, borderRadius: 999, padding: '13px 18px', fontSize: 16, background: '#FFFBEE', color: INK }} />
        <textarea data-board-list-items className="soft-field" rows={5} value={f2} onChange={e => setF2(e.target.value)} placeholder={'One thing per line\nSnacks\nBlanket\nSpeaker'} style={{ width: '100%', boxSizing: 'border-box', border: 0, borderRadius: 20, padding: '12px 16px', fontSize: 16, background: '#FFFBEE', color: INK, resize: 'none' }} />
        <Pill data-board-list-pin onClick={() => { const its = f2.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 10).map(t => ({ t: t.slice(0, 50), done: false })); if (its.length) addItem('list', { title: f1.trim() || 'List', items: its }); }} tone="clay" style={{ width: '100%', marginTop: 12, opacity: f2.trim() ? 1 : .5 }}>Pin it</Pill>
      </Sheet>}
      {sheet === 'link' && <Sheet onClose={() => setSheet(null)}>
        <Big size={30}>A link</Big>
        <input data-board-link-url className="soft-field" value={f1} maxLength={300} inputMode="url" autoCapitalize="none" onChange={e => setF1(e.target.value)} placeholder="Paste a link" style={{ width: '100%', boxSizing: 'border-box', margin: '12px 0 8px', border: 0, borderRadius: 999, padding: '13px 18px', fontSize: 16, background: '#FFFBEE', color: INK }} />
        <input data-board-link-title className="soft-field" value={f2} maxLength={60} onChange={e => setF2(e.target.value)} placeholder="Name it (optional)" style={{ width: '100%', boxSizing: 'border-box', border: 0, borderRadius: 999, padding: '13px 18px', fontSize: 16, background: '#FFFBEE', color: INK }} />
        <Pill data-board-link-pin onClick={() => { if (f1.trim()) addItem('link', { url: f1.trim().slice(0, 300), title: f2.trim() }); }} tone="clay" style={{ width: '100%', marginTop: 12, opacity: f1.trim() ? 1 : .5 }}>Pin it</Pill>
      </Sheet>}
      {sheet === 'countdown' && <Sheet onClose={() => setSheet(null)}>
        <Big size={30}>A countdown</Big>
        <input data-board-cd-label className="soft-field" value={f1} maxLength={40} onChange={e => setF1(e.target.value)} placeholder="Pottery day" style={{ width: '100%', boxSizing: 'border-box', margin: '12px 0 8px', border: 0, borderRadius: 999, padding: '13px 18px', fontSize: 16, background: '#FFFBEE', color: INK }} />
        <input data-board-cd-date className="soft-field" type="date" value={f2} onChange={e => setF2(e.target.value)} style={{ width: '100%', boxSizing: 'border-box', border: 0, borderRadius: 999, padding: '13px 18px', fontSize: 16, background: '#FFFBEE', color: INK }} />
        <Pill data-board-cd-pin onClick={() => { if (f1.trim() && f2) addItem('countdown', { label: f1.trim(), date: f2 }); }} tone="clay" style={{ width: '100%', marginTop: 12, opacity: f1.trim() && f2 ? 1 : .5 }}>Pin it</Pill>
      </Sheet>}
      {sheet === 'idea' && <Sheet onClose={() => setSheet(null)} tall>
        <Big size={30}>From Ideas</Big>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
          {(ideaChoices || []).length === 0 && <div style={{ fontSize: 14, opacity: .75 }}>Save ideas with the heart in Ideas first, or pin one from its page.</div>}
          {(ideaChoices || []).slice(0, 30).map((d, i) => <button key={i} data-board-idea-choice onClick={() => addItem('idea', { title: d.title, sub: [d.sub1, d.price, d.distance].filter(Boolean).join(' · ') })} className="soft-sand" style={{ border: 0, borderRadius: 22, padding: '13px 18px', textAlign: 'left', background: TONE.sand, fontWeight: 700 }}>{d.title}<div style={{ fontSize: 12, opacity: .7, fontWeight: 500 }}>{[d.sub1, d.distance].filter(Boolean).join(' · ')}</div></button>)}
        </div>
      </Sheet>}
      {sheet === 'decorate' && <Sheet onClose={() => setSheet(null)} tall>
        <Big size={30}>Decorate</Big>
        {sel && selItem && (selItem.type === 'note' || selItem.type === 'idea') ? <><Cap style={{ margin: '14px 0 8px' }}>Paper</Cap><Swatches value={selItem.paper || paper} onPick={setItemPaper} /></> : <>
          <Cap style={{ margin: '14px 0 8px' }}>Stickers</Cap>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>{STICKERS.map((k, i) => <button key={k} data-board-sticker={k} onClick={() => addItem('sticker', { kind: k })} style={{ border: 0, borderRadius: 22, aspectRatio: '1 / 1', display: 'grid', placeItems: 'center', background: i % 3 === 1 ? TONE.sand : 'linear-gradient(160deg,#D9D56A,#B2AB2B)' }}><Sticker kind={k} size={46} /></button>)}</div></>}
        <Pill onClick={() => setSheet(null)} tone="for" style={{ width: '100%', marginTop: 16 }}>Done</Pill>
      </Sheet>}
      {sheet === 'members' && <Sheet onClose={() => setSheet(null)}>
        <Big size={28}>Add a friend</Big>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
          {notOnBoard.length === 0 && <div style={{ fontSize: 14, opacity: .75 }}>Everyone you can add is already here.</div>}
          {notOnBoard.map(f => <button key={f.userId} data-board-friend onClick={() => addMember(f)} className="soft-sand" style={{ display: 'flex', alignItems: 'center', gap: 10, border: 0, borderRadius: 999, padding: '8px 16px 8px 8px', background: TONE.sand, fontWeight: 700, textAlign: 'left' }}><Avatar src={f.avatar} name={f.name} size={34} />{f.name}</button>)}
        </div>
        <div style={{ fontSize: 12.5, opacity: .65, marginTop: 12 }}>Everyone on the board can add and move things.</div>
      </Sheet>}
    </div>
  );
  function start(k) {
    setMenu(null);
    if (k === 'photo') { if (fileRef.current) fileRef.current.click(); }
    else if (k === 'note') { setText(''); setBigText(false); setSheet('note'); }
    else if (k === 'idea') setSheet('idea');
    else if (k === 'plan') setSheet('plan');
    else if (k === 'list') { setF1(''); setF2(''); setSheet('list'); }
    else if (k === 'link') { setF1(''); setF2(''); setSheet('link'); }
    else if (k === 'countdown') { setF1(''); setF2(''); setSheet('countdown'); }
    else { setSel(null); setSheet('decorate'); }
  }
}


// Boards list + new board (inside Friends > Together)
const boardTone = (i) => ['sand', 'clay', 'moss'][i % 3];
function MiniPreview({ items }) {
  const it = (items || []).slice(0, 4);
  return <div style={{ position: 'relative', height: 92, borderRadius: 18, background: '#FFFBEE', backgroundImage: 'radial-gradient(rgba(103,60,51,.18) 1px, transparent 1.4px)', backgroundSize: '10px 10px', overflow: 'hidden' }}>
    {it.length === 0 && <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontSize: 11, opacity: .5 }}>Empty</div>}
    {it.map((p, i) => { const c = p.content || {}; const st = { position: 'absolute', left: 8 + (i % 2) * 52 + (i > 1 ? 8 : 0), top: 8 + Math.floor(i / 2) * 36, width: 46, height: 36, borderRadius: 6, transform: `rotate(${(i % 2 ? 4 : -5)}deg)`, boxShadow: '0 3px 6px rgba(103,60,51,.2)', overflow: 'hidden' };
      if (p.type === 'photo') return <div key={i} style={{ ...st, background: '#fff' }}>{c.image && <img src={c.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}</div>;
      if (p.type === 'note') return <div key={i} style={{ ...st, background: p.paper || '#F8DFA0' }} />;
      if (p.type === 'idea') return <div key={i} style={{ ...st, background: '#EAD9AC' }} />;
      return <div key={i} style={{ ...st, width: 26, height: 26, borderRadius: 999, background: '#F4D68C', boxShadow: 'none' }} />; })}
  </div>;
}
export function NewBoardSheet({ cloud, Avatar, friends, onClose, onCreated, firstTitle, onBeforeCreate }) {
  const [title, setTitle] = React.useState(firstTitle || '');
  const [pickIds, setPickIds] = React.useState([]);
  const [busy, setBusy] = React.useState(false);
  const [err, setErr] = React.useState('');
  const fr = (friends || []).filter(f => f.userId);
  const create = async () => { if (busy) return; setBusy(true); setErr(''); try { const id = await cloud.createBoard(title.trim() || 'New board', pickIds); if (!id) throw new Error('Could not create the board.'); onCreated && onCreated({ id, title: title.trim() || 'New board', created_by: null, members: [] }); } catch (e) { setErr(boardSetup(e) ? 'Boards need one setup step: run UPGRADE_BOARDS.sql in Supabase.' : String(e.message || 'Could not create the board.')); } setBusy(false); };
  return <Sheet onClose={onClose} tall>
    <Big size={30}>New board</Big>
    <input data-newboard-title autoFocus className="soft-field" value={title} maxLength={60} onChange={e => setTitle(e.target.value)} placeholder="Summer ideas" style={{ width: '100%', boxSizing: 'border-box', margin: '12px 0', border: 0, borderRadius: 999, padding: '14px 18px', fontSize: 16, background: '#FFFBEE', color: INK }} />
    <Cap style={{ marginBottom: 8 }}>Who is on it</Cap>
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      {fr.length === 0 && <div style={{ fontSize: 14, opacity: .75 }}>Add friends first, then you can share a board with them. You can still make a board just for you.</div>}
      {fr.map(f => { const on = pickIds.includes(f.userId); return <button key={f.userId} data-newboard-friend aria-pressed={on} onClick={() => setPickIds(on ? pickIds.filter(x => x !== f.userId) : [...pickIds, f.userId])} className={on ? 'soft-dark' : 'soft-sand'} style={{ display: 'flex', alignItems: 'center', gap: 10, border: 0, borderRadius: 999, padding: '8px 16px 8px 8px', background: on ? TONE.for : TONE.sand, fontWeight: 700, textAlign: 'left' }}><Avatar src={f.avatar} name={f.name} size={34} /><span style={{ flex: 1 }}>{f.name}</span>{on && <span>✓</span>}</button>; })}
    </div>
    {err && <div style={{ fontSize: 13, marginTop: 10 }}>{err}</div>}
    <Pill data-newboard-create onClick={create} tone="clay" style={{ width: '100%', marginTop: 14 }}>{busy ? 'Making it…' : 'Create board'}</Pill>
    <div style={{ fontSize: 12.5, opacity: .65, marginTop: 10 }}>Photos, notes, ideas and stickers. Everyone on the board can add.</div>
  </Sheet>;
}
function BoardsSection({ cloud, Avatar, signedIn, friends }) {
  const [boards, setBoards] = React.useState(null);
  const [setup, setSetup] = React.useState(false);
  const [creating, setCreating] = React.useState(false);
  const load = React.useCallback(() => { if (!signedIn || !cloud || !cloud.myBoards) { setBoards([]); return; } cloud.myBoards().then(setBoards).catch(e => { setBoards([]); if (boardSetup(e)) setSetup(true); }); }, [signedIn]); // eslint-disable-line
  React.useEffect(() => { load(); const h = () => load(); window.addEventListener('pact-boards-changed', h); return () => window.removeEventListener('pact-boards-changed', h); }, [load]);
  const open = (b) => window.dispatchEvent(new CustomEvent('pact-board', { detail: b }));
  const avOf = (uid) => { const f = (friends || []).find(x => x.userId === uid); return f ? f.avatar : ''; };
  return (
    <>
      <Heading>Boards</Heading>
      {setup && <div data-board-setup className="soft-sand" style={{ borderRadius: 22, padding: 14, background: TONE.sand, fontSize: 13.5 }}>Boards need one setup step: run UPGRADE_BOARDS.sql in Supabase.</div>}
      <div data-boards-grid style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        {(boards || []).map((b, i) => <div key={b.id} role="button" tabIndex={0} data-board-card onClick={() => open(b)} className={boardTone(i) === 'sand' ? 'soft-sand' : 'soft-dark'} style={{ borderRadius: 28, padding: 12, background: TONE[boardTone(i)], boxShadow: SH, cursor: 'pointer' }}>
          <MiniPreview items={b.preview} />
          <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: 17, margin: '10px 4px 6px', overflowWrap: 'anywhere', lineHeight: 1.1 }}>{b.title}</div>
          <div style={{ display: 'flex', margin: '0 4px' }}>{(b.members || []).slice(0, 4).map((m, k) => <span key={m.user_id} style={{ marginLeft: k ? -8 : 0, borderRadius: 999, border: '2px solid rgba(255,251,238,.9)', lineHeight: 0 }}><Avatar src={avOf(m.user_id)} name={m.name} size={24} /></span>)}</div>
        </div>)}
        {!setup && signedIn && <button data-new-board onClick={() => setCreating(true)} className="soft-sand" style={{ borderRadius: 28, minHeight: 168, border: '2px dashed rgba(103,60,51,.55)', background: 'transparent', fontWeight: 700, fontSize: 15, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}><span style={{ fontSize: 30, lineHeight: 1 }}>+</span>New board</button>}
      </div>
      {!signedIn && <div style={{ fontSize: 14, opacity: .7 }}>Sign in with an account to share boards and jars with friends.</div>}
      {creating && <NewBoardSheet cloud={cloud} Avatar={Avatar} friends={friends} onClose={() => setCreating(false)} onCreated={(b) => { setCreating(false); load(); open(b); }} />}
    </>
  );
}

// "Save it to…" from an idea
export function SoftPinSheet({ cloud, Avatar, idea, friends, isSaved, onToggleSaved, onClose }) {
  const [boards, setBoards] = React.useState(null);
  const [newOpen, setNewOpen] = React.useState(false);
  const [msg, setMsg] = React.useState('');
  const content = { title: idea.title, sub: [idea.sub1, idea.price, idea.distance].filter(Boolean).join(' · ') };
  React.useEffect(() => { cloud.myBoards().then(setBoards).catch(e => { setBoards([]); if (boardSetup(e)) setMsg('Boards need one setup step: run UPGRADE_BOARDS.sql in Supabase.'); }); }, []); // eslint-disable-line
  const pin = async (b) => { try { await cloud.addBoardItem(b.id, 'idea', content, 30 + Math.round(Math.random() * 120), 40 + Math.round(Math.random() * 200), Math.round((Math.random() * 8 - 4) * 10) / 10, ''); window.dispatchEvent(new Event('pact-boards-changed')); setMsg('Pinned to ' + b.title + '.'); setTimeout(onClose, 700); } catch (e) { setMsg('Could not pin that.'); } };
  const Row = ({ icon, t, d, on, onClick, tone }) => <button onClick={onClick} className={tone === 'sand' ? 'soft-sand' : 'soft-dark'} style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', border: on ? '3px solid #673C33' : 0, borderRadius: 24, padding: '13px 16px', textAlign: 'left', background: TONE[tone], boxShadow: SH }}><span style={{ width: 38, height: 38, borderRadius: 999, background: '#4E2A23', display: 'grid', placeItems: 'center', flexShrink: 0, fontSize: 16, color: '#FBEFCB' }}>{icon}</span><span style={{ flex: 1, minWidth: 0 }}><span style={{ display: 'block', fontWeight: 800, fontSize: 16 }}>{t}</span><span style={{ display: 'block', fontSize: 12.5, opacity: .75 }}>{d}</span></span>{on && <span style={{ fontSize: 18 }}>✓</span>}</button>;
  return <>
    <Sheet onClose={onClose} tall>
      <div style={{ fontSize: 12, opacity: .65, fontWeight: 700 }}>{idea.title}</div>
      <Big size={30}>Save it to…</Big>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 14 }}>
        <Row icon="♥" t="Saved" d="Just for you" on={isSaved} onClick={onToggleSaved} tone="sand" />
        {(boards || []).map((b, i) => <Row key={b.id} icon="◎" t={b.title} d={`Pin it to your shared board${(b.members || []).length > 1 ? ', with ' + (b.members || []).map(m => String(m.name || '').split(' ')[0]).slice(0, 3).join(' and ') : ''}`} onClick={() => pin(b)} tone={i % 2 ? 'sand' : 'moss'} />)}
        <Row icon="+" t="Start a new board" d="Pick who is on it" onClick={() => setNewOpen(true)} tone="sand" />
      </div>
      {msg && <div data-pin-msg style={{ fontSize: 13.5, marginTop: 12 }}>{msg}</div>}
      <Pill onClick={onClose} tone="for" style={{ width: '100%', marginTop: 16 }}>Done</Pill>
    </Sheet>
    {newOpen && <NewBoardSheet cloud={cloud} Avatar={Avatar} friends={friends} firstTitle="" onClose={() => setNewOpen(false)} onCreated={async (b) => { setNewOpen(false); await pin(b); }} />}
  </>;
}

export function SoftRoamieFab({ onOpen }) {
  return <button data-soft-roamie-fab aria-label="Ask Roamie" onClick={onOpen} className="pact-bob rounded-full" style={{ position: 'fixed', left: 14, bottom: 'calc(88px + env(safe-area-inset-bottom))', zIndex: 58, border: 0, padding: 0, borderRadius: 999, background: 'linear-gradient(160deg,#FFE9E6,#F9D0CE)', width: 54, height: 54, display: 'grid', placeItems: 'center', boxShadow: '0 8px 18px rgba(103,60,51,.32), 0 0 0 3px #FBEFCB, 0 0 0 5px #D14C18' }}><RoamieFace size={44} mood="glad" /></button>;
}

export function SoftRoamieFace(p) { return <RoamieFace {...p} />; }
