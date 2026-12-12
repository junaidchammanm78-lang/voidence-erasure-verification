import type { Variants, Transition } from 'framer-motion';

export const VOID_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const MOTION_TIMING = {
  hover: 0.18,
  button: 0.14,
  dropdown: 0.2,
  modal: 0.24,
  page: 0.28,
  reveal: 0.45,
} as const;

export const pageTransition: Transition = {
  duration: MOTION_TIMING.page,
  ease: VOID_EASE,
};

export const pageVariants: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: pageTransition },
  exit: { opacity: 0, y: -6, transition: { duration: 0.18, ease: VOID_EASE } },
};

export const sectionRevealVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: MOTION_TIMING.reveal, ease: VOID_EASE },
  },
};

export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.04,
    },
  },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.38, ease: VOID_EASE },
  },
};

export const dropdownVariants: Variants = {
  hidden: { opacity: 0, y: 6, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: MOTION_TIMING.dropdown, ease: VOID_EASE },
  },
  exit: {
    opacity: 0,
    y: 4,
    scale: 0.98,
    transition: { duration: 0.14, ease: VOID_EASE },
  },
};

export const DEFAULT_VIEWPORT = { once: true, amount: 0.15 } as const;
