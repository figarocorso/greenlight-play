import {
  CameraOff,
  Droplets,
  EyeOff,
  Footprints,
  Hand,
  HeartHandshake,
  MessageCircleHeart,
  ShieldAlert,
  ShieldCheck,
  Smile,
  Sparkles,
  Wand2,
} from "lucide-react";

interface IconProps {
  id: string;
  className?: string;
}

/**
 * Classy, artistic minimal-line SVG icons designed specifically for GreenLight Play.
 * Tasteful, modern, instantly recognizable (inspired by Feeld / Dipsea editorial line art).
 */
export function ItemIcon({ id, className = "w-5 h-5" }: IconProps) {
  switch (id) {
    case "mouth":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M2.5 12c2.8-3.6 6-4.8 9.5-2.6 3.5-2.2 6.7-1 9.5 2.6-2.7 4.4-6.1 6.2-9.5 6.2S5.2 16.4 2.5 12Z" />
          <path d="M6.2 12.2c1.9.8 3.8 1 5.8 1s3.9-.2 5.8-1" />
        </svg>
      );
    case "face":
      return <Smile className={className} />;
    case "neck":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M8 4v4.5c0 2.5-1.5 4.2-4 5.5" />
          <path d="M16 4v4.5c0 2.5 1.5 4.2 4 5.5" />
          <path d="M7.5 16.5c1.4 1.6 2.9 2.5 4.5 2.5s3.1-.9 4.5-2.5" />
        </svg>
      );
    case "chest_nipples":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M3 10.5a4.5 4.5 0 0 0 9 0 4.5 4.5 0 0 0 9 0" />
          <circle cx="7.5" cy="11.5" r="1" fill="currentColor" stroke="none" />
          <circle cx="16.5" cy="11.5" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "back_butt":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M5 5.5c0 4.2-2 6.2-2 9.8A4.7 4.7 0 0 0 7.7 20c2 0 3.5-1.1 4.3-2.6.8 1.5 2.3 2.6 4.3 2.6A4.7 4.7 0 0 0 21 15.3c0-3.6-2-5.6-2-9.8" />
          <path d="M12 10v7.4" />
        </svg>
      );
    case "hands":
      return <Hand className={className} />;
    case "penis":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M9.5 13.5V7a2.5 2.5 0 0 1 5 0v6.5" />
          <path d="M9.5 8.5h5" />
          <circle cx="9" cy="16.5" r="3" />
          <circle cx="15" cy="16.5" r="3" />
        </svg>
      );
    case "testicles":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M8.5 5.5v3.5M15.5 5.5v3.5" />
          <circle cx="8.5" cy="14" r="4.2" />
          <circle cx="15.5" cy="14" r="4.2" />
        </svg>
      );
    case "clitoris":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 3c4.2 3.2 6.5 6.8 6.5 10.2A6.5 6.5 0 0 1 12 19.7a6.5 6.5 0 0 1-6.5-6.5C5.5 9.8 7.8 6.2 12 3Z" />
          <circle cx="12" cy="10.5" r="2.2" />
        </svg>
      );
    case "vagina":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M12 3c4.8 3.6 7 7.4 7 11a7 7 0 0 1-14 0c0-3.6 2.2-7.4 7-11Z" />
          <path d="M12 8.5c1.8 2 2.5 4 2.5 5.8a2.5 2.5 0 0 1-5 0c0-1.8.7-3.8 2.5-5.8Z" />
        </svg>
      );
    case "anus":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="7.5" />
          <circle cx="12" cy="12" r="2.2" />
          <path d="M12 4.5v2M12 17.5v2M4.5 12h2M17.5 12h2" />
        </svg>
      );
    case "feet":
      return <Footprints className={className} />;

    // Special actors & give tools
    case "saliva":
      return <Droplets className={className} />;
    case "climax_fluids":
      return <Sparkles className={className} />;
    case "toys":
    case "toys_dildos":
      return <Wand2 className={className} />;
    case "toys_ropes":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M7 17c-2.2 0-4-1.8-4-4s1.8-4 4-4h10c2.2 0 4 1.8 4 4s-1.8 4-4 4" />
          <path d="M9 6.5c0 2.5 6 2.5 6 5s-6 2.5-6 5" />
          <path d="M15 6.5c0 2.5-6 2.5-6 5s6 2.5 6 5" />
        </svg>
      );
    case "toys_blindfold":
      return <EyeOff className={className} />;
    case "light_bites":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M4 9c2.5-2.5 5-3.5 8-3.5s5.5 1 8 3.5" />
          <path d="M5 15c2.5 2.5 4.8 3.5 7 3.5s4.5-1 7-3.5" />
          <path d="M7 9.5l1.5 2.5L10 9.5M14 9.5l1.5 2.5L17 9.5" />
        </svg>
      );
    case "light_pressure":
      return <Hand className={className} />;
    case "spanking":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
          <path d="M14 4l1.5 3.5L19 9l-3.5 1.5L14 14l-1.5-3.5L9 9l3.5-1.5L14 4Z" />
          <path d="M6.5 14.5l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1 1-2.2Z" />
        </svg>
      );

    // Care rules
    case "care_no_marks":
      return <ShieldCheck className={className} />;
    case "care_privacy_cameras":
      return <CameraOff className={className} />;
    case "care_checkins":
      return <MessageCircleHeart className={className} />;
    case "care_lube":
      return <Droplets className={className} />;
    case "care_avoid_fluids":
      return <ShieldAlert className={className} />;
    case "care_aftercare":
      return <HeartHandshake className={className} />;

    default:
      return <Sparkles className={className} />;
  }
}
