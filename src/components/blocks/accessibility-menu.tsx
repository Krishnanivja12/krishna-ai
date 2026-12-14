"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Accessibility, Monitor, Contrast, Type } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useAccessibility } from "@/contexts/accessibility-context";
import { useNavigationHub } from "@/contexts/navigation-hub-context";

export function AccessibilityMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const { isOpen: isNavOpen } = useNavigationHub();

  const {
    reducedMotion,
    highContrast,
    largeText,
    toggleReducedMotion,
    toggleHighContrast,
    toggleLargeText,
  } = useAccessibility();

  const settings = [
    {
      id: "reduced-motion",
      icon: Monitor,
      label: "Reduce Motion",
      description: "Disable background animations",
      checked: reducedMotion,
      onToggle: toggleReducedMotion,
    },
    {
      id: "high-contrast",
      icon: Contrast,
      label: "High Contrast",
      description: "Increase text contrast",
      checked: highContrast,
      onToggle: toggleHighContrast,
    },
    {
      id: "large-text",
      icon: Type,
      label: "Large Text",
      description: "Increase base font size",
      checked: largeText,
      onToggle: toggleLargeText,
    },
  ];

  return (
    <div className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-50">
      <Popover open={isOpen && !isNavOpen} onOpenChange={setIsOpen}>
        <AnimatePresence>
          {!isNavOpen && (
            <PopoverTrigger asChild>
              <button
                className="group flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card shadow-stripe-sm transition-colors duration-150 hover:bg-accent hover:border-input focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                aria-label="Toggle accessibility settings"
              >
                <Accessibility className="h-4 w-4 text-muted-foreground transition-colors duration-150 group-hover:text-foreground" strokeWidth={1.5} />
              </button>
            </PopoverTrigger>
          )}
        </AnimatePresence>

        <PopoverContent
          side="top"
          align="start"
          sideOffset={14}
          className="w-72 max-w-[calc(100vw-2rem)] rounded-lg border border-border bg-card p-0 shadow-stripe-md"
          role="dialog"
          aria-label="Accessibility settings"
        >
          {/* Header */}
          <div className="flex items-center gap-2 border-b border-border px-4 py-3">
            <Accessibility className="h-3.5 w-3.5 text-muted-foreground" strokeWidth={1.5} aria-hidden="true" />
            <span className="font-mono text-[10px] tracking-widest text-muted-foreground uppercase">
              accessibility
            </span>
          </div>

          {/* Settings */}
          <div className="divide-y divide-border">
            {settings.map((setting) => (
              <label
                key={setting.id}
                htmlFor={`a11y-${setting.id}`}
                className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-accent/60"
              >
                <div className="flex items-center gap-3">
                  <setting.icon className="h-4 w-4 shrink-0 text-muted-foreground" strokeWidth={1.5} aria-hidden="true" />
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-foreground leading-tight">
                      {setting.label}
                    </span>
                    <span className="font-mono text-[10px] text-muted-foreground leading-tight">
                      {setting.description}
                    </span>
                  </div>
                </div>
                <Switch
                  id={`a11y-${setting.id}`}
                  checked={setting.checked}
                  onCheckedChange={setting.onToggle}
                />
              </label>
            ))}
          </div>

          {/* Footer hint */}
          <div className="border-t border-border px-3 py-1">
            <span className="font-mono text-[9px] text-muted-foreground tracking-wide leading-none">
              Settings saved locally
            </span>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
