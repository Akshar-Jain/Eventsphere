import React from 'react';
import { motion } from 'framer-motion';

/**
 * Page Transition Wrapper
 * 
 * Smooth crossfade + subtle upward slide on enter,
 * quick fade-down on exit. Feels premium without being distracting.
 */
const pageVariants = {
  initial: {
    opacity: 0,
    y: 24,
    scale: 0.995,
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.4,
      ease: [0.25, 0.46, 0.45, 0.94], // ease-out-quad
      staggerChildren: 0.06,
    },
  },
  exit: {
    opacity: 0,
    y: -12,
    scale: 0.998,
    transition: {
      duration: 0.2,
      ease: [0.55, 0.06, 0.68, 0.19], // ease-in-quad
    },
  },
};

export default function PageTransition({ children }) {
  return (
    <motion.div
      initial="initial"
      animate="animate"
      exit="exit"
      variants={pageVariants}
      className="flex-1 flex flex-col w-full"
    >
      {children}
    </motion.div>
  );
}

/**
 * ScrollReveal — wraps any element to animate it into view on scroll.
 * 
 * Usage:
 *   <ScrollReveal>
 *     <div>This fades in as you scroll down</div>
 *   </ScrollReveal>
 * 
 *   <ScrollReveal direction="left" delay={0.1}>
 *     <Card />
 *   </ScrollReveal>
 */
const directionMap = {
  up:    { y: 40, x: 0 },
  down:  { y: -40, x: 0 },
  left:  { y: 0, x: -50 },
  right: { y: 0, x: 50 },
  none:  { y: 0, x: 0 },
};

export function ScrollReveal({
  children,
  direction = 'up',
  delay = 0,
  duration = 0.5,
  className = '',
  once = true,
}) {
  const offset = directionMap[direction] || directionMap.up;

  return (
    <motion.div
      initial={{ opacity: 0, y: offset.y, x: offset.x, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, x: 0, scale: 1 }}
      viewport={{ once, amount: 0.15 }}
      transition={{
        duration,
        delay,
        ease: [0.25, 0.46, 0.45, 0.94],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * StaggerContainer — wraps a list of items that should animate in sequence.
 * Each direct child gets staggered entrance.
 * 
 * Usage:
 *   <StaggerContainer>
 *     <StaggerItem><Card /></StaggerItem>
 *     <StaggerItem><Card /></StaggerItem>
 *   </StaggerContainer>
 */
const staggerContainerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
};

const staggerItemVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.45,
      ease: [0.25, 0.46, 0.45, 0.94],
    },
  },
};

export function StaggerContainer({ children, className = '' }) {
  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className = '' }) {
  return (
    <motion.div variants={staggerItemVariants} className={className}>
      {children}
    </motion.div>
  );
}
