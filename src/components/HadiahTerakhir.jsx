import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Gift, Heart, X, Sparkles } from 'lucide-react';
import { pages } from '../data/content';
import { letter } from '../data/letter';
import { theme } from '../data/theme';
import { siteConfig } from '../data/config';
import { triggerHeartConfetti, triggerRealisticConfetti } from '../utils/confetti';
import StepCheckbox from './StepCheckbox';

// Tekstur kertas (noise halus) dibuat inline supaya tidak butuh file gambar
const PAPER_TEXTURE =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.45  0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0.09 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

function SunsetBackground() {
  const t = theme.letter;
  const stops = t.sky.map((c, i) => `${c} ${Math.round((i / (t.sky.length - 1)) * 100)}%`).join(', ');
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, ${stops})` }} />
      <div
        className="absolute left-1/2 -translate-x-1/2 w-[140%] h-[60%] top-[30%]"
        style={{ background: `radial-gradient(ellipse at center, ${t.sun} 0%, transparent 62%)` }}
      />
      {/* Hamparan lavender */}
      <svg
        className="absolute bottom-0 left-0 w-full h-[34%]"
        viewBox="0 0 400 140"
        preserveAspectRatio="none"
      >
        <rect x="0" y="40" width="400" height="100" fill={t.lavenderDark} />
        {Array.from({ length: 70 }).map((_, i) => {
          const x = (i * 37) % 400;
          const y = 30 + ((i * 53) % 90);
          const h = 14 + ((i * 29) % 22);
          return (
            <g key={i} opacity={0.55 + ((i * 7) % 40) / 100}>
              <line x1={x} y1={y + h} x2={x} y2={y} stroke={t.lavenderLight} strokeWidth="1.4" />
              <ellipse cx={x} cy={y} rx="2.4" ry="6" fill={t.lavenderLight} />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function Envelope({ open, onClick }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      aria-label="Buka amplop"
      initial={{ y: 72, opacity: 0, scale: 0.62 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 140, damping: 16, delay: 0.18 }}
      whileHover={{ scale: 1.05, y: -3 }}
      whileTap={{ scale: 0.96 }}
      className="relative w-52 h-36 sm:w-60 sm:h-40 cursor-pointer transform-gpu"
      style={{ perspective: 700 }}
    >
      <motion.div
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute inset-0"
      >
        {/* badan amplop */}
        <div className="absolute inset-0 rounded-md bg-gradient-to-b from-[#fbeadc] to-[#f4d3bd] shadow-xl border border-[#e8c3a8]" />
        {/* lipatan bawah */}
        <div
          className="absolute inset-0 rounded-md"
          style={{
            background: 'linear-gradient(135deg, transparent 49.5%, rgba(201,122,91,0.25) 50%) , linear-gradient(225deg, transparent 49.5%, rgba(201,122,91,0.25) 50%)',
            clipPath: 'polygon(0 0, 50% 55%, 100% 0, 100% 100%, 0 100%)',
          }}
        />
        {/* tutup (flap) */}
        <motion.div
          animate={{ rotateX: open ? 180 : 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="absolute left-0 right-0 top-0 h-[58%] origin-top"
          style={{ transformStyle: 'preserve-3d' }}
        >
          <div
            className="absolute inset-0 bg-gradient-to-b from-[#f6ddc9] to-[#efc7ae] border border-[#e8c3a8]"
            style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)', backfaceVisibility: 'hidden' }}
          />
        </motion.div>
        {/* segel hati */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <AnimatePresence>
            {!open && (
              <motion.div
                key="seal"
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.4, opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="w-9 h-9 rounded-full bg-gradient-to-br from-rose-500 to-rose-700 glow-rose flex items-center justify-center"
              >
                <Heart className="w-4 h-4 text-white fill-white" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.button>
  );
}

function GiftBox({ opened, onOpen }) {
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      disabled={opened}
      aria-label="Buka kado"
      whileHover={opened ? undefined : { scale: 1.05 }}
      whileTap={opened ? undefined : { scale: 0.95 }}
      animate={opened ? { y: 0, rotate: 0 } : { y: [0, -8, 0], rotate: [0, -1.5, 1.5, 0] }}
      transition={opened ? { type: 'spring', stiffness: 180, damping: 18 } : { duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      className="relative w-44 h-44 sm:w-52 sm:h-52 disabled:cursor-default cursor-pointer transform-gpu"
    >
      {/* badan kotak */}
      <div className="absolute bottom-0 left-[8%] right-[8%] h-[58%] rounded-b-xl bg-gradient-to-b from-rose-500 to-rose-600 shadow-[0_0_28px_rgba(214,51,108,0.4)]">
        <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[18%] bg-gradient-to-b from-amber-200 to-amber-300" />
      </div>
      {/* tutup kotak */}
      <motion.div
        animate={opened ? { y: -74, x: 46, rotate: 24, opacity: 0.95 } : { y: 0, x: 0, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 120, damping: 14 }}
        className="absolute left-0 right-0 top-[26%] h-[22%] z-10"
      >
        <div className="absolute inset-0 rounded-md bg-gradient-to-b from-rose-400 to-rose-500 shadow-lg">
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[18%] bg-gradient-to-b from-amber-100 to-amber-300" />
        </div>
        {/* pita */}
        <div className="absolute -top-5 left-1/2 -translate-x-1/2 flex">
          <div className="w-9 h-7 rounded-full border-[5px] border-amber-300 -rotate-[28deg] -mr-1.5" />
          <div className="w-9 h-7 rounded-full border-[5px] border-amber-300 rotate-[28deg] -ml-1.5" />
        </div>
      </motion.div>
    </motion.button>
  );
}

export default function TheLastGift({ onNext, onPrev }) {
  const content = pages.gift;
  const [opened, setOpened] = useState(false);       // kado sudah dibuka
  const [flapOpen, setFlapOpen] = useState(false);   // tutup amplop terbuka
  const [reading, setReading] = useState(false);     // surat tampil
  const [hasRead, setHasRead] = useState(false);     // syarat lanjut
  const timers = useRef([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Kunci scroll halaman saat surat tampil
  useEffect(() => {
    if (!reading) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => e.key === 'Escape' && closeLetter();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [reading]);

  const openGift = () => {
    if (opened) return;
    setOpened(true);
    triggerRealisticConfetti();
  };

  const openEnvelope = () => {
    if (flapOpen || reading) return;
    setFlapOpen(true);
    timers.current.push(
      setTimeout(() => {
        setReading(true);
        setHasRead(true);
        triggerHeartConfetti();
      }, 550)
    );
  };

  const closeLetter = () => {
    setReading(false);
    setFlapOpen(false);
  };

  const hint = !opened ? content.hintClosed : hasRead ? content.hintRead : content.hintOpened;
  const t = theme.letter;

  return (
    <section className="relative min-h-[calc(100dvh-6rem)] flex flex-col items-center justify-center py-6 sm:py-12 px-3.5 sm:px-4 z-10 w-full max-w-3xl mx-auto text-center overflow-x-clip">
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="mb-3 sm:mb-4"
      >
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-semibold text-rose-700 bg-rose-100/80 border border-rose-300/80 glow-rose-soft mb-3">
          <Gift className="w-3.5 h-3.5 text-rose-600" />
          <span>{content.tag}</span>
        </span>
        <h2 className="font-serif text-[26px] sm:text-5xl font-bold text-gray-900 tracking-tight leading-tight">{content.title}</h2>
      </motion.div>

      {/* Panggung kado + amplop */}
      <div className="relative w-full h-64 sm:h-80 flex items-end justify-center">
        {/* amplop muncul dari dalam kado */}
        <AnimatePresence>
          {opened && (
            <div key="env" className="absolute left-1/2 -translate-x-1/2 top-2 z-20">
              <Envelope open={flapOpen} onClick={openEnvelope} />
            </div>
          )}
        </AnimatePresence>
        <motion.div
          animate={{ y: opened ? 24 : 0 }}
          transition={{ type: 'spring', stiffness: 130, damping: 16 }}
          className="relative z-10 transform-gpu"
        >
          <GiftBox opened={opened} onOpen={openGift} />
        </motion.div>
        {opened && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: [0, 1, 0], scale: [0.4, 1.6, 1.8] }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
            className="absolute left-1/2 -translate-x-1/2 bottom-24 text-amber-400 pointer-events-none"
          >
            <Sparkles className="w-16 h-16" />
          </motion.div>
        )}
      </div>

      <div className="mt-6 min-h-[2.25rem] flex items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.p
            key={hint}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="text-xs sm:text-base font-semibold text-gray-900 bg-white/85 backdrop-blur-sm px-4 py-1.5 rounded-full border border-rose-200 glow-rose-soft max-w-full"
          >
            {hint}
          </motion.p>
        </AnimatePresence>
      </div>

      <StepCheckbox
        label={content.nextLabel}
        sublabel={hasRead ? 'Suratnya sudah kamu buka, lanjut yuk' : content.nextSublabel}
        onNext={onNext}
        onPrev={onPrev}
        prevTitle={content.prevLabel}
        disabled={!hasRead}
      />

      {/* Surat */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {reading && (
              <motion.div
                key="letter"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                onClick={closeLetter}
                className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6 bg-[#fff0f6]/45 backdrop-blur-md"
                style={{ perspective: 1200 }}
                role="dialog"
                aria-modal="true"
              >
                <motion.article
                  onClick={(e) => e.stopPropagation()}
                  initial={{ opacity: 0, y: 40, rotateX: -16, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 24, rotateX: -10, scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 140, damping: 20, mass: 0.9 }}
                  style={{
                    transformOrigin: 'top center',
                    backgroundColor: t.paper,
                    backgroundImage: `${PAPER_TEXTURE}, linear-gradient(180deg, rgba(255,255,255,0.6), rgba(244,225,200,0.35))`,
                    color: t.paperInk,
                    boxShadow: '0 24px 60px -12px rgba(160, 22, 80, 0.24), 0 10px 24px -8px rgba(45, 20, 30, 0.16), inset 0 0 40px rgba(201,150,100,0.12)',
                  }}
                  className="relative w-full max-w-xl max-h-[86dvh] flex flex-col rounded-2xl border border-rose-200/80 overflow-hidden text-left transform-gpu"
                >
                  {/* garis lipatan tipis */}
                  <div className="pointer-events-none absolute inset-x-0 top-1/3 h-px bg-amber-900/5" aria-hidden="true" />
                  <div className="pointer-events-none absolute inset-x-0 top-2/3 h-px bg-amber-900/5" aria-hidden="true" />

                  <motion.button
                    type="button"
                    onClick={closeLetter}
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.92 }}
                    aria-label={content.closeLetter}
                    className="absolute top-3.5 right-3.5 sm:top-5 sm:right-5 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-rose-700 border border-rose-200/80 shadow-sm flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4 sm:w-5 sm:h-5" />
                  </motion.button>

                  <div className="no-scrollbar relative overflow-y-auto px-5 sm:px-11 py-7 sm:py-11 break-words">
                    <p className="text-[11px] tracking-widest uppercase text-rose-600 font-semibold mb-1 pr-10 text-rose-glow">
                      {letter.tag} · {content.letterDateLabel}
                    </p>
                    <h3 className="font-serif text-2xl sm:text-3xl font-bold leading-snug mb-5 pr-8">{letter.title}</h3>

                    <p className="font-script text-2xl mb-4 text-rose-glow" style={{ color: t.accent }}>
                      {letter.greeting}
                    </p>

                    <div className="space-y-4 font-serif text-[15px] sm:text-base leading-[1.95] sm:leading-[2.05]">
                      {letter.paragraphs.map((p, i) => (
                        <motion.p
                          key={i}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.25 + i * 0.08, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                        >
                          {p}
                        </motion.p>
                      ))}
                    </div>

                    <div className="mt-10 text-right">
                      <p className="text-sm italic text-gray-500 mb-1">{letter.closing}</p>
                      <p className="font-script text-2xl sm:text-4xl font-bold text-rose-glow break-words" style={{ color: t.accent }}>
                        {letter.signature}
                      </p>
                    </div>

                    {letter.postscript && (
                      <p className="mt-6 text-xs sm:text-sm text-gray-500 italic">{letter.postscript}</p>
                    )}

                    <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.96 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                        onClick={() => {
                          triggerHeartConfetti();
                          triggerRealisticConfetti();
                        }}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-rose-700 bg-rose-100/80 hover:bg-rose-100 border border-rose-300 glow-rose-soft transition-colors cursor-pointer"
                      >
                        <Heart className="w-3.5 h-3.5 fill-rose-600 text-rose-600" />
                        <span>{content.sendHearts}</span>
                      </motion.button>
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.96 }}
                        transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                        onClick={closeLetter}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white bg-gradient-to-r from-rose-500 to-pink-500 glow-rose glow-rose-pulse cursor-pointer"
                      >
                        {content.closeLetter}
                      </motion.button>
                    </div>
                  </div>
                </motion.article>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
