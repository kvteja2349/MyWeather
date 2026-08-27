import {
  Sun,
  Moon,
  Cloud,
  CloudSun,
  CloudMoon,
  CloudRain,
  CloudDrizzle,
  CloudLightning,
  CloudSnow,
  Snowflake,
  CloudFog,
  CloudSunRain,
  CloudMoonRain,
  SunDim,
} from 'lucide-react';
import { getWMOIconName } from '../utils/wmoCodes';

interface WeatherIconProps {
  code?: number;
  isDay?: boolean;
  iconName?: string;
  className?: string;
  size?: number;
}

export const WeatherIcon: React.FC<WeatherIconProps> = ({
  code,
  isDay = true,
  iconName,
  className = 'w-6 h-6',
  size,
}) => {
  const name = iconName || (code !== undefined ? getWMOIconName(code, isDay) : 'Sun');

  const props = {
    className,
    size,
    'aria-hidden': true,
  };

  switch (name) {
    case 'Sun':
      return <Sun {...props} className={`${className} text-amber-400 drop-shadow-[0_0_12px_rgba(251,191,36,0.5)]`} />;
    case 'SunDim':
      return <SunDim {...props} className={`${className} text-amber-300 drop-shadow-[0_0_8px_rgba(252,211,77,0.4)]`} />;
    case 'Moon':
      return <Moon {...props} className={`${className} text-indigo-200 drop-shadow-[0_0_10px_rgba(199,210,254,0.4)]`} />;
    case 'CloudSun':
      return <CloudSun {...props} className={`${className} text-sky-300 drop-shadow-[0_0_8px_rgba(125,211,252,0.3)]`} />;
    case 'CloudMoon':
      return <CloudMoon {...props} className={`${className} text-indigo-300 drop-shadow-[0_0_8px_rgba(165,180,252,0.3)]`} />;
    case 'Cloud':
      return <Cloud {...props} className={`${className} text-slate-300`} />;
    case 'CloudRain':
      return <CloudRain {...props} className={`${className} text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.4)]`} />;
    case 'CloudRainWind':
      return <CloudRain {...props} className={`${className} text-cyan-300 drop-shadow-[0_0_10px_rgba(103,232,249,0.5)]`} />;
    case 'CloudDrizzle':
      return <CloudDrizzle {...props} className={`${className} text-sky-400`} />;
    case 'CloudSnow':
      return <CloudSnow {...props} className={`${className} text-sky-200 drop-shadow-[0_0_8px_rgba(186,230,253,0.4)]`} />;
    case 'Snowflake':
      return <Snowflake {...props} className={`${className} text-blue-200 drop-shadow-[0_0_10px_rgba(191,219,254,0.5)]`} />;
    case 'CloudLightning':
      return <CloudLightning {...props} className={`${className} text-amber-400 drop-shadow-[0_0_12px_rgba(251,191,36,0.6)]`} />;
    case 'CloudFog':
      return <CloudFog {...props} className={`${className} text-slate-400`} />;
    case 'CloudSunRain':
      return <CloudSunRain {...props} className={`${className} text-sky-300`} />;
    case 'CloudMoonRain':
      return <CloudMoonRain {...props} className={`${className} text-indigo-300`} />;
    default:
      return <Cloud {...props} className={`${className} text-slate-300`} />;
  }
};
