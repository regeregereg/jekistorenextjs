'use client';

import { useRef, useState } from 'react';
import { useLightbox } from '@/app/components/lightbox/LightboxProvider';
import { spotlightTestimonials, founderStory } from '@/lib/data/testimonials';
import { siteConfig } from '@/lib/config/site';
import type { TextSegment } from '@/types';

function renderSegments(segments: TextSegment[]) {
  return segments.map((seg, i) => (seg.bold ? <b key={i}>{seg.text}</b> : <span key={i}>{seg.text}</span>));
}

/**
 * Slider testimoni "spotlight": satu kartu besar tampil penuh, digeser
 * (swipe) untuk pindah ke testimoni berikutnya - nama, tanggal, dan pesan
 * ikut berganti bersama fotonya. Dibangun dengan CSS scroll-snap native
 * (bukan library carousel) supaya ringan dan swipe di HP langsung jalan
 * tanpa JS tambahan; JS di sini hanya untuk menyinkronkan titik indikator.
 */
export function TestimonialSpotlight() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { open } = useLightbox();
  const rafRef = useRef<number | null>(null);

  function handleScroll() {
    const el = trackRef.current;
    if (!el) return;
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const index = Math.round(el.scrollLeft / el.clientWidth);
      setActive(Math.min(spotlightTestimonials.length - 1, Math.max(0, index)));
    });
  }

  function goTo(index: number) {
    const el = trackRef.current;
    if (!el) return;
    el.scrollTo({ left: index * el.clientWidth, behavior: 'smooth' });
  }

  return (
    <section className="spotlight" aria-label="Testimoni pelanggan">
      <div className="container spotlight-head">
        <h2 className="spotlight-heading">Kata mereka yang merasa terbantu dengan jasa/service yang kita sediakan.</h2>
      </div>

      <div className="container">
        {/* .spotlight-frame adalah "kotak" tetap (border, rounded corner,
            posisi) yang tidak ikut bergeser - hanya isi di dalamnya
            (.spotlight-track) yang di-scroll horizontal saat swipe, supaya
            terasa seperti satu kotak yang kontennya berganti, bukan
            beberapa kotak terpisah yang bergeser. */}
        <div className="spotlight-frame">
          <div
            className="spotlight-track"
            ref={trackRef}
            onScroll={handleScroll}
            role="group"
            aria-roledescription="carousel"
          >
            {spotlightTestimonials.map((t, i) => (
              <article
                className="spotlight-slide"
                key={t.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`Testimoni ${i + 1} dari ${spotlightTestimonials.length}`}
              >
                <div className="spotlight-text">
                  <p className="spotlight-message">&ldquo;{t.message}&rdquo;</p>
                  <div className="spotlight-who">
                    <b>{t.customerName}</b>
                    <span>{t.dateYear}</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="spotlight-shot"
                  onClick={() => open(t.image, `Chat dari ${t.customerName}`)}
                  aria-label={`Lihat chat utuh dari ${t.customerName}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={t.image}
                    alt=""
                    loading={i === 0 ? 'eager' : 'lazy'}
                    style={{ objectPosition: `50% ${t.focus}%` }}
                  />
                  <span className="spotlight-zoom">Lihat chat utuh</span>
                </button>
              </article>
            ))}
          </div>
        </div>

        <div className="spotlight-nav">
          <button type="button" onClick={() => goTo(active - 1)} disabled={active === 0} aria-label="Testimoni sebelumnya">
            &larr;
          </button>
          <span aria-live="polite">
            {active + 1} / {spotlightTestimonials.length}
          </span>
          <button
            type="button"
            onClick={() => goTo(active + 1)}
            disabled={active === spotlightTestimonials.length - 1}
            aria-label="Testimoni berikutnya"
          >
            &rarr;
          </button>
        </div>
      </div>

      <div className="container spotlight-story">
        {founderStory.map((block, bIndex) =>
          block.type === 'list' ? (
            <ul className="spotlight-story-list" key={bIndex}>
              {block.items.map((item, iIndex) => (
                <li key={iIndex}>{renderSegments(item)}</li>
              ))}
            </ul>
          ) : (
            <p key={bIndex}>{renderSegments(block.segments)}</p>
          ),
        )}
      </div>

      <div className="spotlight-watermark text-impact" aria-hidden="true">
        {siteConfig.name.replace(/\s+/g, '')}
      </div>
    </section>
  );
}
