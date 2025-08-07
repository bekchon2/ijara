import { Home } from "lucide-react";
import { cn } from "@/lib/utils";

interface LogoProps {
  onClick?: () => void;
  className?: string;
  showText?: boolean;
}

export function Logo({ onClick, className, showText = true }: LogoProps) {
  return (
    <div 
      className={cn(
        "flex items-center cursor-pointer group",
        className
      )}
      onClick={onClick}
    >
      <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center mr-3 group-hover:scale-105 transition-transform duration-200 shadow-lg">
        <Home className="w-6 h-6 text-white" />
      </div>
      {showText && (
        <span className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">
          ijaraNazorat
        </span>
      )}
    </div>
  );
}
