import { motion } from 'framer-motion';
import type { WeatherCategory } from '../types/weather';

interface AtmosphericBackgroundProps {
  category: WeatherCategory;
  isDay: boolean;
}

export const AtmosphericBackground: React.FC<AtmosphericBackgroundProps> = ({ category, isDay }) => {
  // Define ambient color glows based on weather category and day/night state
  const getGlowColors = () => {
    if (!isDay) {
      // Night atmospheres
      switch (category) {
        case 'clear':
          return {
            blob1: 'rgba(99, 102, 241, 0.18)', // Indigo
            blob2: 'rgba(168, 85, 247, 0.15)', // Purple
            blob3: 'rgba(14, 165, 233, 0.12)', // Cyan
          };
        case 'cloudy':
          return {
            blob1: 'rgba(71, 85, 105, 0.25)', // Slate
            blob2: 'rgba(99, 102, 241, 0.15)', // Indigo
            blob3: 'rgba(51, 65, 85, 0.20)',
          };
        case 'rain':
          return {
            blob1: 'rgba(14, 165, 233, 0.20)', // Sky/Cyan
            blob2: 'rgba(30, 58, 138, 0.30)', // Deep blue
            blob3: 'rgba(79, 70, 229, 0.15)',
          };
        case 'storm':
          return {
            blob1: 'rgba(147, 51, 234, 0.25)', // Purple
            blob2: 'rgba(30, 58, 138, 0.35)', // Dark blue
            blob3: 'rgba(219, 39, 119, 0.15)', // Dark pink highlight
          };
        case 'snow':
          return {
            blob1: 'rgba(186, 230, 253, 0.15)', // Ice blue
            blob2: 'rgba(129, 140, 248, 0.15)',
            blob3: 'rgba(224, 231, 255, 0.10)',
          };
        default:
          return {
            blob1: 'rgba(79, 70, 229, 0.18)',
            blob2: 'rgba(14, 165, 233, 0.15)',
            blob3: 'rgba(139, 92, 246, 0.15)',
          };
      }
    } else {
      // Day atmospheres
      switch (category) {
        case 'clear':
          return {
            blob1: 'rgba(56, 189, 248, 0.25)', // Bright sky cyan
            blob2: 'rgba(251, 146, 60, 0.18)', // Warm amber sun glow
            blob3: 'rgba(129, 140, 248, 0.20)', // Cool violet contrast
          };
        case 'cloudy':
          return {
            blob1: 'rgba(148, 163, 184, 0.22)', // Soft slate cloud
            blob2: 'rgba(56, 189, 248, 0.15)', // Cyan highlight
            blob3: 'rgba(100, 116, 139, 0.18)',
          };
        case 'rain':
          return {
            blob1: 'rgba(14, 165, 233, 0.25)', // Deep cyan
            blob2: 'rgba(99, 102, 241, 0.20)', // Blue-violet
            blob3: 'rgba(71, 85, 105, 0.25)', // Rain slate
          };
        case 'storm':
          return {
            blob1: 'rgba(124, 58, 237, 0.28)', // Storm violet
            blob2: 'rgba(2, 132, 199, 0.25)', // Deep cyan
            blob3: 'rgba(71, 85, 105, 0.30)',
          };
        case 'snow':
          return {
            blob1: 'rgba(186, 230, 253, 0.25)', // Soft glacier
            blob2: 'rgba(224, 231, 255, 0.20)',
            blob3: 'rgba(56, 189, 248, 0.15)',
          };
        default:
          return {
            blob1: 'rgba(56, 189, 248, 0.22)',
            blob2: 'rgba(129, 140, 248, 0.18)',
            blob3: 'rgba(251, 146, 60, 0.12)',
          };
      }
    }
  };

  const glows = getGlowColors();

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 bg-[#0A0D14]">
      {/* Dynamic ambient radial gradients */}
      <motion.div
        className="absolute -top-32 -left-32 w-[600px] h-[600px] rounded-full blur-[140px]"
        animate={{
          backgroundColor: glows.blob1,
          scale: [1, 1.1, 1],
          x: [0, 20, 0],
          y: [0, 30, 0],
        }}
        transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute top-1/4 -right-32 w-[650px] h-[650px] rounded-full blur-[160px]"
        animate={{
          backgroundColor: glows.blob2,
          scale: [1.1, 1, 1.1],
          x: [0, -30, 0],
          y: [0, -20, 0],
        }}
        transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute -bottom-32 left-1/3 w-[700px] h-[700px] rounded-full blur-[150px]"
        animate={{
          backgroundColor: glows.blob3,
          scale: [1, 1.15, 1],
          x: [0, 15, 0],
          y: [0, -25, 0],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Subtle glass mesh noise overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/[0.03] via-transparent to-black/40" />
    </div>
  );
};
