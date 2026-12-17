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
