/**
 * Shared motion tokens — smooth easing (close to CSS `ease`).
 */
export const easeSmooth = [0.25, 0.1, 0.25, 1];

export const DURATION = {
  page: 0.48,
  pageExit: 0.4,
  enter: 0.42,
  micro: 0.4,
  hover: 0.38,
};

/** Mobile drawer — soft spring */
export const springDrawer = {
  type: "spring",
  stiffness: 380,
  damping: 42,
  mass: 0.75,
};

export const outletVariants = {
  initial: { opacity: 0, y: 8 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.page, ease: easeSmooth },
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: { duration: DURATION.pageExit, ease: easeSmooth },
  },
};

export const pageHeaderContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      duration: DURATION.micro,
      ease: easeSmooth,
      staggerChildren: 0.07,
      delayChildren: 0.04,
    },
  },
};

export const pageHeaderItem = {
  hidden: { opacity: 0, y: 6 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.enter, ease: easeSmooth },
  },
};
