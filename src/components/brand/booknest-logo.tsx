import Image from "next/image";
import greenLogo from "../../../public/logos/booknest-green.png";
import goldLogo from "../../../public/logos/booknest-gold.png";

const logos = {
  primary: greenLogo,
  gold: goldLogo,
} as const;

type BookNestLogoProps = {
  variant?: keyof typeof logos;
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  className?: string;
};

const sizes = {
  sm: { icon: 24, text: "text-lg" },
  md: { icon: 36, text: "text-2xl" },
  lg: { icon: 64, text: "text-display" },
};

export function BookNestLogo({
  variant = "primary",
  size = "md",
  showWordmark = true,
  className,
}: BookNestLogoProps) {
  const logo = logos[variant];
  const { icon, text } = sizes[size];
  const color = variant === "gold" ? "text-accent" : "text-primary";

  return (
    <span
      className={`inline-flex max-w-full items-center gap-3 ${color} ${className ?? ""}`}
    >
      <Image
        src={logo}
        alt={showWordmark ? "" : "BookNest"}
        width={icon}
        height={Math.round((icon * logo.height) / logo.width)}
        unoptimized
        className="h-auto shrink-0"
      />
      {showWordmark && (
        <span className={`font-display leading-tight ${text}`}>BookNest</span>
      )}
    </span>
  );
}
