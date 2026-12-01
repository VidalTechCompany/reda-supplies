"use client";

import { Check, Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

type ThemeValue = (typeof OPTIONS)[number]["value"];

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();

  const active: ThemeValue = (theme as ThemeValue) ?? "system";
  const ActiveIcon = OPTIONS.find((option) => option.value === active)?.icon ?? Monitor;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          aria-label={`Theme: ${active}. Change theme`}
          className={cn(
            "touch-target h-10 w-10 rounded-full text-success hover:bg-accent",
            className,
          )}
        >
          <ActiveIcon className="h-5 w-5" aria-hidden />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-40 rounded-md">
        {OPTIONS.map((option) => {
          const Icon = option.icon;
          const selected = active === option.value;
          return (
            <DropdownMenuItem
              key={option.value}
              onSelect={() => setTheme(option.value)}
              className={cn("gap-2 rounded-sm", selected && "font-semibold")}
            >
              <Icon className="h-4 w-4" aria-hidden />
              <span className="flex-1">{option.label}</span>
              {selected && <Check className="h-3.5 w-3.5 text-primary" aria-hidden />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default ThemeToggle;