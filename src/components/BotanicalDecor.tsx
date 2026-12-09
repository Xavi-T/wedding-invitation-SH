"use client";

import { motion } from "motion/react";

export function BotanicalDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`}>
      <motion.span
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="h-px w-14 origin-right bg-gradient-to-l from-rose-main/60 to-transparent"
      />
      <motion.svg
        width="36"
        height="22"
        viewBox="0 0 36 22"
        fill="none"
        className="text-rose-main"
        initial={{ opacity: 0, scale: 0.85 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.7 }}
      >
        <motion.path
          d="M18 19C18 19 10 14.2 10 8.5C10 5.9 12 4 14.4 4C16 4 17.3 4.9 18 6.2C18.7 4.9 20 4 21.6 4C24 4 26 5.9 26 8.5C26 14.2 18 19 18 19Z"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.1, ease: "easeInOut" }}
        />
        <motion.path
          d="M3 12C6 10.5 8 11.5 9.5 13.5M33 12C30 10.5 28 11.5 26.5 13.5"
          stroke="#8CA896"
          strokeWidth="1.1"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, delay: 0.25 }}
        />
      </motion.svg>
      <motion.span
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="h-px w-14 origin-left bg-gradient-to-r from-rose-main/60 to-transparent"
      />
    </div>
  );
}

export function SectionHeading({
  script,
  title,
  subtitle,
}: {
  script: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mx-auto mb-10 max-w-xl text-center md:mb-14">
      <motion.p
        initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.7 }}
        className="font-script text-3xl text-rose-deep/90 sm:text-4xl"
      >
        {script}
      </motion.p>
      <motion.h2
        initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ duration: 0.75, delay: 0.08 }}
        className="mt-1 font-serif text-3xl font-semibold tracking-wide text-ink sm:text-4xl"
      >
        {title}
      </motion.h2>
      <BotanicalDivider className="mt-4" />
      {subtitle && (
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.7, delay: 0.16 }}
          className="mt-4 text-sm leading-relaxed text-ink-soft sm:text-base"
        >
          {subtitle}
        </motion.p>
      )}
    </div>
  );
}

export function PastelPhotoPlaceholder({
  label,
  sublabel,
  aspectClass = "aspect-[3/4]",
  arch = false,
}: {
  label: string;
  sublabel?: string;
  aspectClass?: string;
  arch?: boolean;
}) {
  return (
    <div
      className={`relative flex w-full flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#FDF1F3] via-[#FFF9F5] to-[#EDF4EF] p-6 text-center ${aspectClass} ${
        arch ? "arch-frame" : "rounded-2xl"
      }`}
    >
      <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-rose-light/40 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-10 -left-10 h-32 w-32 rounded-full bg-sage-soft/70 blur-2xl" />

      <svg
        width="54"
        height="54"
        viewBox="0 0 64 64"
        fill="none"
        className="relative mb-3 text-rose-main/75"
      >
        <path
          d="M32 52C32 52 12 39.5 12 24.5C12 17.8 17.1 13 23.2 13C27.2 13 30.3 15.1 32 18.2C33.7 15.1 36.8 13 40.8 13C46.9 13 52 17.8 52 24.5C52 39.5 32 52 32 52Z"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M22 26C22 21.8 25.1 19 28.5 19"
          stroke="#8CA896"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>

      <p className="relative font-serif text-lg font-medium text-ink/85">
        {label}
      </p>
      {sublabel && (
        <p className="relative mt-1 max-w-[200px] text-xs leading-relaxed text-ink-muted">
          {sublabel}
        </p>
      )}
    </div>
  );
}
