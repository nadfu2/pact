// "Soft" look screens: full layouts from the approved mockups, built from the app's real data.
import React from 'react';

export const TONE = {
  for: 'linear-gradient(160deg,#315A45,#14261E)',
  clay: 'linear-gradient(160deg,#DD7E54,#B4502C)',
  sand: 'linear-gradient(160deg,#F2E9D5,#DACDB0)',
  moss: 'linear-gradient(160deg,#6E8E78,#456654)',
};
const SH = '0 12px 26px rgba(20,38,30,.22), inset 0 1px 0 rgba(255,255,255,.22)';
const INK = '#1B2A22';

export const Title = ({ children }) => (
  <h2 className="soft-title" style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: 58, lineHeight: .95, letterSpacing: '-.045em', margin: '4px 0 14px' }}>{children}<span style={{ color: '#C8643C' }}>.</span></h2>
);
export const Tile = ({ tone = 'sand', onClick, style, children, ...p }) => {
  const dark = tone !== 'sand';
  return <button {...p} className={dark ? 'soft-tile soft-dark' : 'soft-tile soft-sand'} onClick={onClick} style={{ border: 0, borderRadius: 28, padding: 18, textAlign: 'left', color: dark ? '#F4EFE4' : INK, background: TONE[tone], boxShadow: SH, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', ...style }}>{children}</button>;
};
export const Cap = ({ children, style }) => <div style={{ fontSize: 10, letterSpacing: '.2em', fontWeight: 700, textTransform: 'uppercase', opacity: .75, ...style }}>{children}</div>;
export const Big = ({ children, size = 30, style }) => <div style={{ fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: size, letterSpacing: '-.04em', lineHeight: 1, ...style }}>{children}</div>;
export const Pill = ({ children, tone = 'for', ...p }) => <button {...p} style={{ border: 0, borderRadius: 999, padding: '14px 22px', fontWeight: 700, fontSize: 15, color: tone === 'sand' ? INK : '#F4EFE4', background: TONE[tone], boxShadow: SH, ...(p.style || {}) }}>{children}</button>;

export function SoftHome({ c }) {
  const { hr, name, todays, nextT, readyAt, cnt, addWater, tomorrow, onPlan, onSchedule, onRoamie, onMood, onEnergy, onNote, onOpenTask } = c;
  const word = hr < 12 ? 'Morning' : hr < 18 ? 'Today' : 'Tonight';
  const doneN = todays.filter(t => t.status === 'done').length;
  return (
    <div data-soft-home style={{ display: 'flex', flexDirection: 'column', gap: 14, paddingBottom: 90 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
        <Title>{word}</Title>
        <Cap style={{ marginBottom: 18 }}>{new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</Cap>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 1fr', gridTemplateRows: 'auto auto', gap: 12 }}>
        <Tile tone="for" data-soft-hero onClick={nextT ? () => onOpenTask(nextT) : onPlan} style={{ gridRow: '1 / 3', minHeight: 270 }}>
          <Cap style={{ color: '#E9C9A8' }}>{nextT ? `Next · ${nextT.startTime}` : 'Today'}</Cap>
          <Big size={nextT && String(nextT.title).length > 12 ? 32 : 40} style={{ marginTop: 10 }}>{nextT ? nextT.title : (todays.length ? 'All done' : 'A clear day')}</Big>
          <div style={{ fontSize: 13, opacity: .8, marginTop: 8 }}>{nextT ? `Get ready at ${readyAt}` : (todays.length ? 'Nice work today' : 'Tap to plan something')}</div>
        </Tile>
        <Tile tone="clay" data-soft-water onClick={addWater} style={{ minHeight: 128 }}>
          <Cap>Water</Cap><Big size={44} style={{ marginTop: 6 }}>{cnt}/8</Big><div style={{ fontSize: 12, opacity: .85, marginTop: 4 }}>tap to add a glass</div>
        </Tile>
        <Tile tone="sand" data-soft-tomorrow onClick={onSchedule} style={{ minHeight: 128 }}>
          <Cap>Tomorrow</Cap><Big size={22} style={{ marginTop: 6 }}>{tomorrow ? tomorrow.title : 'Nothing yet'}</Big><div style={{ fontSize: 12, opacity: .7, marginTop: 4 }}>{tomorrow && tomorrow.startTime ? tomorrow.startTime : ''}</div>
        </Tile>
      </div>
      <Tile tone="sand" as="div" data-soft-how style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: '16px 18px', cursor: 'default' }} onClick={undefined}>
        <Big size={24}>How are you?</Big>
        <span style={{ display: 'flex', gap: 10 }}>
          {[['mood', '☺', onMood], ['energy', '⚡', onEnergy], ['note', '✎', onNote]].map(([k, g, fn]) => <span key={k} role="button" tabIndex={0} aria-label={k} data-soft-log={k} onClick={fn} style={{ width: 44, height: 44, borderRadius: 999, background: INK, color: '#F4EFE4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>{g}</span>)}
        </span>
      </Tile>
      <div>
        <Cap style={{ margin: '6px 4px 8px' }}>{todays.length ? `Today · ${doneN}/${todays.length} done` : 'Today'}</Cap>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {todays.length === 0 && <Tile tone="sand" onClick={onPlan} style={{ padding: 18 }}><Big size={20}>Nothing planned</Big><div style={{ fontSize: 13, opacity: .7, marginTop: 4 }}>Plan something, alone or with friends</div></Tile>}
          {todays.map((t, i) => <Tile key={t.id} tone={t.status === 'done' ? 'sand' : i % 2 ? 'moss' : 'for'} data-soft-task={t.id} onClick={() => onOpenTask(t)} style={{ borderRadius: 22, padding: '14px 18px', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', opacity: t.status === 'done' ? .6 : 1 }}>
            <span><Big size={19} style={{ textDecoration: t.status === 'done' ? 'line-through' : 'none' }}>{t.title}</Big><span style={{ display: 'block', fontSize: 12, opacity: .75, marginTop: 3 }}>{t.startTime}{t.location ? ' · ' + t.location : ''}</span></span>
            <span style={{ fontSize: 18 }}>{t.status === 'done' ? '✓' : '›'}</span>
          </Tile>)}
        </div>
      </div>
      <Pill data-soft-plan onClick={onPlan} tone="clay">+ Plan something</Pill>
      <button data-soft-roamie onClick={onRoamie} style={{ border: 0, borderRadius: 999, padding: '16px 20px', background: INK, color: '#F4EFE4', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: SH, textAlign: 'left' }}>
        <span><b style={{ letterSpacing: '.2em', fontSize: 11 }}>ASK ROAMIE</b> <span style={{ opacity: .6, fontSize: 14, marginLeft: 8 }}>or log anything…</span></span>
        <span style={{ width: 38, height: 38, borderRadius: 999, background: '#C8643C', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>🎙</span>
      </button>
    </div>
  );
}

// ---------- Plan: timeline in the soft style (used by ScheduleListings) ----------
const PX = 56;
export function SoftPlanBody({ cols, matching, canMatch, onToggleMatch, friends, pickList, pickerOpen, setPickerOpen, onPick, onUnpick, onAsk, onTapTask, onShare, onAdd, onSlot, nowMin, free, title, isToday }) {
  const scroller = React.useRef(null);
  const top = (m) => (m / 60) * PX;
  React.useEffect(() => { const el = scroller.current; if (el) { const first = cols[0].blocks.filter(b => !b.past).sort((a, b) => a.s - b.s)[0]; el.scrollTop = Math.max(0, top(Math.max(0, (first ? first.s : (nowMin != null ? nowMin : 480)) - 60))); } }, []); // eslint-disable-line
  const grid = `34px repeat(${cols.length}, minmax(${matching ? 104 : 120}px, 1fr))`;
  const tones = ['for', 'clay', 'moss'];
  const initial = (n) => (String(n || '?').trim()[0] || '?').toUpperCase();
  return (
    <section data-listings data-soft-plan>
      <div style={{ display: 'flex', padding: 4, borderRadius: 999, background: 'rgba(27,42,34,.09)', marginTop: 10 }}>
        {[['Just me', false], ['Time match', true]].map(([l, v]) => <button key={l} data-soft-seg={v ? 'match' : 'me'} aria-pressed={matching === v} onClick={() => { if (matching !== v && (canMatch || !v)) onToggleMatch(); }} style={{ flex: 1, border: 0, borderRadius: 999, padding: '11px 0', fontWeight: 700, fontSize: 14, background: matching === v ? TONE.for : 'transparent', color: matching === v ? '#F4EFE4' : 'inherit', boxShadow: matching === v ? '0 6px 14px rgba(20,38,30,.25), inset 0 1px 0 rgba(255,255,255,.2)' : 'none' }}>{l}</button>)}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', margin: '14px 4px 8px' }}>
        <Big size={22}>{title}</Big>
        <button data-share-open onClick={onShare} style={{ background: 'none', border: 0, fontSize: 12, textDecoration: 'underline', opacity: .75, color: 'inherit' }}>Who sees mine</button>
      </div>
      {matching && <div data-match-picker style={{ margin: '4px 0 10px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          {friends.map(f => <span key={f.id} data-match-chip={f.id} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '5px 6px 5px 5px', borderRadius: 999, background: TONE.moss, color: '#F4EFE4', boxShadow: SH }}>
            <span style={{ width: 28, height: 28, borderRadius: 999, background: TONE.for, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 13 }}>{initial(f.name)}</span><b style={{ fontSize: 13 }}>{f.name}</b>
            <button data-match-remove={f.id} aria-label={`Stop comparing with ${f.name}`} onClick={() => onUnpick(f.id)} style={{ width: 24, height: 24, border: 0, borderRadius: 999, background: 'rgba(255,255,255,.2)', color: '#F4EFE4' }}>×</button></span>)}
          <button data-match-add aria-expanded={pickerOpen || friends.length === 0} onClick={() => setPickerOpen(o => !o)} style={{ width: 38, height: 38, borderRadius: 999, border: '2px dashed currentColor', background: 'transparent', color: 'inherit', fontSize: 20 }}>+</button>
        </div>
        {(pickerOpen || friends.length === 0) && <div data-match-list style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {pickList.filter(f => !friends.some(x => x.id === f.id)).length === 0 && <div style={{ fontSize: 13, opacity: .7 }}>{pickList.length === 0 ? 'Add friends in Friends first.' : 'Everyone is already here.'}</div>}
          {pickList.filter(f => !friends.some(x => x.id === f.id)).map(f => <Tile key={f.id} tone="sand" as="div" data-match-option={f.id} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', borderRadius: 20 }}>
            <span><b>{f.name}</b><span style={{ display: 'block', fontSize: 12, opacity: .7 }}>{f.shared ? 'Shares their time' : (f.asked ? 'Asked' : 'Not sharing yet')}</span></span>
            {f.shared ? <Pill data-match-pick={f.id} onClick={() => { onPick(f.id); setPickerOpen(false); }} style={{ padding: '8px 16px', fontSize: 13 }}>Compare</Pill> : <Pill tone="sand" data-match-ask={f.id} disabled={f.asked} onClick={() => onAsk(f.id)} style={{ padding: '8px 16px', fontSize: 13 }}>{f.asked ? 'Asked' : 'Ask to share'}</Pill>}
          </Tile>)}
        </div>}
      </div>}
      <div className="overflow-x-auto no-scrollbar">
        <div style={{ minWidth: matching ? 34 + cols.length * 104 : undefined }}>
          <div style={{ display: 'grid', gridTemplateColumns: grid, padding: '4px 0 6px' }}>
            <div />{cols.map(c => <div key={c.id} style={{ textAlign: 'center', fontSize: 10, letterSpacing: '.2em', fontWeight: 700, textTransform: 'uppercase', opacity: .65 }}>{c.name}</div>)}
          </div>
          <div ref={scroller} data-list-scroll style={{ maxHeight: 460, overflowY: 'auto', overscrollBehavior: 'contain' }}>
            <div style={{ position: 'relative', height: 24 * PX, display: 'grid', gridTemplateColumns: grid, backgroundImage: `repeating-linear-gradient(to bottom,transparent 0,transparent ${PX - 1}px,rgba(27,42,34,.08) ${PX - 1}px,rgba(27,42,34,.08) ${PX}px)` }}>
              <div style={{ position: 'relative' }}>{Array.from({ length: 24 }, (_, h) => <div key={h} style={{ position: 'absolute', left: 0, top: top(h * 60) + 3, width: 28, textAlign: 'right', fontSize: 10, opacity: .55 }}>{String(h).padStart(2, '0')}</div>)}</div>
              {cols.map((c, ci) => (
                <div key={c.id} data-list-col={c.id} onClick={c.mine ? (e) => { if (e.target.closest('[data-list-block],[data-cal-block]')) return; const r = e.currentTarget.getBoundingClientRect(); const st = Math.max(0, Math.min(1380, Math.floor(((e.clientY - r.top) / PX) * 4) * 15)); onSlot && onSlot(st, Math.min(1440, st + 60)); } : undefined} style={{ position: 'relative', cursor: c.mine ? 'pointer' : undefined }}>
                  {c.blocks.map((b, i) => {
                    const h = Math.max(30, top(b.e) - top(b.s) - 3); const w = 100 / (b.lanes || 1);
                    const tone = b.kind === 'cal' ? 'sand' : (c.mine ? (b.past ? 'moss' : tones[(b.lane || 0) % 2 === 0 ? (i % 2 ? 'clay' === 'x' : 0) : 1]) : 'moss');
                    const tn = b.kind === 'cal' ? 'sand' : c.mine ? (b.past ? 'moss' : (i % 3 === 1 ? 'clay' : 'for')) : (ci % 2 ? 'sand' : 'moss');
                    const dark = tn !== 'sand';
                    return <button key={i} data-list-block={c.mine && b.kind !== 'cal' ? b.id : undefined} data-cal-block={b.kind === 'cal' ? '' : undefined} disabled={!c.mine || b.kind === 'cal'} onClick={() => c.mine && b.kind !== 'cal' && onTapTask(b.id)}
                      className={dark ? 'soft-dark' : 'soft-sand'} style={{ position: 'absolute', top: top(b.s), height: h, left: `calc(${(b.lane || 0) * w}% + 2px)`, width: `calc(${w}% - 5px)`, border: 0, borderRadius: 18, padding: '7px 10px', textAlign: 'left', overflow: 'hidden', background: TONE[tn], color: dark ? '#F4EFE4' : INK, boxShadow: SH, opacity: b.past ? .6 : 1 }}>
                      {c.mine ? <><b style={{ display: 'block', fontFamily: 'Archivo, sans-serif', fontWeight: 800, fontSize: 13, letterSpacing: '-.02em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{b.t}</b>{h >= 44 && <span style={{ fontSize: 10.5, opacity: .8 }}>{String(Math.floor(b.s / 60)).padStart(2, '0')}:{String(b.s % 60).padStart(2, '0')} – {String(Math.floor(b.e / 60) % 24).padStart(2, '0')}:{String(b.e % 60).padStart(2, '0')}</span>}</> : <span style={{ fontSize: 11, fontWeight: 700 }}>Busy</span>}
                    </button>;
                  })}
                </div>
              ))}
              {nowMin != null && isToday && <div style={{ position: 'absolute', left: 34, right: 0, top: top(nowMin), height: 2, background: '#C8643C', borderRadius: 2, pointerEvents: 'none' }}><span style={{ position: 'absolute', left: -4, top: -4, width: 10, height: 10, borderRadius: 99, background: '#C8643C' }} /></div>}
              {free.map((f, i) => <div key={i} data-all-free style={{ position: 'absolute', left: 36, right: 2, top: top(f.s), height: top(f.e) - top(f.s), borderRadius: 18, background: 'rgba(200,100,60,.16)', border: '2px dashed rgba(200,100,60,.6)', pointerEvents: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, letterSpacing: '.18em', color: '#B4502C' }}>ALL FREE</div>)}
            </div>
          </div>
        </div>
      </div>
      <button data-soft-add onClick={onAdd} aria-label="Add a plan" style={{ position: 'fixed', right: 22, bottom: 96, width: 58, height: 58, borderRadius: 999, border: 0, background: TONE.clay, color: '#fff', fontSize: 30, boxShadow: SH, zIndex: 20 }}>+</button>
    </section>
  );
}

// ---------- Ideas ----------
export function SoftIdeas({ items, cat, cats, onCat, savedCount, showFavs, onFavs, onSearch, onOpen, onAdd, onFav, isFav, onSurprise, adventure, onBack, more, filters, photo, broken, setBroken, clip }) {
  const hero = items[0], rest = items.slice(1);
  const label = showFavs ? 'Saved' : cat;
  const chip = (on) => ({ border: 0, borderRadius: 999, padding: '10px 16px', fontWeight: 700, fontSize: 14, whiteSpace: 'nowrap', flexShrink: 0, background: on ? TONE.for : TONE.sand, color: on ? '#F4EFE4' : INK, boxShadow: on ? SH : '0 4px 10px rgba(20,38,30,.1), inset 0 1px 0 rgba(255,255,255,.5)' });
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
          <Cap style={{ color: '#E9C9A8' }}>Pick of the day · {label}</Cap>
          <Big size={40} style={{ marginTop: 8, overflowWrap: 'anywhere' }}>{hero.title}</Big>
          <div style={{ fontSize: 14, opacity: .85, marginTop: 8 }}>{clip(hero.desc)}{hero.distance ? ` · ${hero.distance}` : ''}</div>
        </div>
        <button data-fav-heart className="soft-keep" aria-pressed={isFav(hero)} aria-label="Save" onClick={(e) => { e.stopPropagation(); onFav(hero); }} style={{ position: 'absolute', right: 16, top: 16, width: 44, height: 44, borderRadius: 999, border: 0, background: 'rgba(255,255,255,.9)', color: isFav(hero) ? '#C8643C' : INK, fontSize: 20 }}>{isFav(hero) ? '♥' : '♡'}</button>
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
        {rest.map((it, i) => { const tn = ['clay', 'sand', 'for', 'moss'][i % 4]; return <Tile key={it.id} tone={tn} data-idea-item onClick={() => onOpen(it)} style={{ minHeight: 130, borderRadius: 26, padding: 16 }}>
          <Cap>{it.sub1 ? String(it.sub1) : ''}</Cap><Big size={21} style={{ marginTop: 6, overflowWrap: 'anywhere' }}>{it.title}</Big><div style={{ fontSize: 11.5, opacity: .8, marginTop: 6 }}>{[it.distance, it.price].filter(Boolean).join(' · ')}</div>
        </Tile>; })}
        {rest.length === 0 && <div style={{ gridColumn: '1 / -1', fontSize: 13, opacity: .7 }}>Nothing else here yet.</div>}
      </div>
      {more}
    </div>
  );
}
