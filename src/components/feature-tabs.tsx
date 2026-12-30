"use client";

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";

export type Feature = {
  id: "dashboard" | "calendar" | "log" | "detail";
  label: string;
  title: string;
  text: string;
  bullets: string[];
  image: StaticImageData;
  alt: string;
};

const ICON_PATHS: Record<Feature["id"], string> = {
  dashboard: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  calendar: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  log: "M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01",
  detail: "M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7",
};

/** Tallest a framed picture's image gets, so a panel fits on a laptop screen. */
const MAX_IMAGE_HEIGHT = 390;

function FramedShot({ feature, preload }: { feature: Feature; preload: boolean }) {
  const { image, alt } = feature;

  return (
    <div
      className="relative mx-auto w-full"
      style={{ maxWidth: Math.round((MAX_IMAGE_HEIGHT * image.width) / image.height) }}
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 translate-x-3 translate-y-3 rounded-2xl bg-accent/20"
      />
      <a
        href={image.src}
        target="_blank"
        rel="noreferrer"
        aria-label={`Open full-size picture: ${alt}`}
        className="relative block overflow-hidden rounded-2xl border border-field/60 bg-surface shadow-[0_2px_6px_rgb(43_38_32/0.12),0_26px_50px_-14px_rgb(107_58_91/0.45)] transition-transform hover:-translate-y-0.5"
      >
        <span aria-hidden="true" className="flex h-7 items-center gap-1.5 border-b bg-subtle px-3">
          <span className="size-2.5 rounded-full bg-loss-line" />
          <span className="size-2.5 rounded-full bg-field" />
          <span className="size-2.5 rounded-full bg-profit-line" />
        </span>
        <Image
          src={image}
          alt={alt}
          preload={preload}
          sizes="(min-width: 1024px) 560px, 100vw"
          className="h-auto w-full"
        />
      </a>
    </div>
  );
}

export default function FeatureTabs({ features }: { features: Feature[] }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKeyDown(event: React.KeyboardEvent) {
    const last = features.length - 1;
    const next = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;

    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  }

  return (
    <div className="flex flex-col gap-6">
      <div
        role="tablist"
        aria-label="What Trade Journal does"
        onKeyDown={onKeyDown}
        className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:justify-center"
      >
        {features.map((feature, i) => {
          const selected = i === active;
          return (
            <button
              key={feature.id}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`tab-${feature.id}`}
              aria-controls={`panel-${feature.id}`}
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(i)}
              className={`flex cursor-pointer items-center gap-2.5 rounded-full border bg-surface py-2 pl-2 pr-4 text-sm font-semibold transition sm:pr-5 sm:text-base ${
                selected
                  ? "border-accent text-ink shadow-[0_8px_20px_-8px_rgb(107_58_91/0.55)]"
                  : "text-muted hover:bg-hover hover:text-ink"
              }`}
            >
              <span
                className={`flex size-8 shrink-0 items-center justify-center rounded-full sm:size-9 ${
                  selected ? "bg-accent text-white" : "bg-subtle"
                }`}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="size-4.5 fill-none stroke-current stroke-2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d={ICON_PATHS[feature.id]} />
                </svg>
              </span>
              {feature.label}
            </button>
          );
        })}
      </div>

      {features.map((feature, i) => (
        <div
          key={feature.id}
          role="tabpanel"
          id={`panel-${feature.id}`}
          aria-labelledby={`tab-${feature.id}`}
          hidden={i !== active}
          className="grid items-center gap-10 rounded-[28px] border bg-[linear-gradient(110deg,var(--color-surface)_45%,#efe3ea)] p-6 shadow-[0_18px_40px_-24px_rgb(43_38_32/0.25)] sm:p-10 lg:min-h-[500px] lg:grid-cols-[5fr_7fr]"
        >
          <div className="flex flex-col gap-4">
            <p className="eyebrow !text-accent">{feature.label}</p>
            <h3 className="font-serif text-3xl font-semibold leading-tight">
              {feature.title}
            </h3>
            <p className="text-muted">{feature.text}</p>
            <ul className="flex flex-col gap-2 text-sm">
              {feature.bullets.map((bullet) => (
                <li key={bullet} className="flex gap-3">
                  <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                  {bullet}
                </li>
              ))}
            </ul>
            <Link href="/sign-up" className="mt-2 self-start border-b border-field pb-1 font-semibold hover:border-accent hover:text-accent">
              Get started &rarr;
            </Link>
          </div>
          <FramedShot feature={feature} preload={i === 0} />
        </div>
      ))}
    </div>
  );
}
