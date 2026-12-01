"use client";

import { useTheme } from "next-themes";
import { Toaster as SonnerToaster, toast } from "sonner";

export { toast };

export const Toaster = (props: React.ComponentPropsWithoutRef<typeof SonnerToaster>) => {
  const { theme } = useTheme();
  const resolved = theme === "light" || theme === "dark" ? theme : "system";

  return (
    <SonnerToaster
      theme={resolved}
      position="bottom-right"
      toastOptions={{
        classNames: {
          toast:
            "group toast !rounded-md !border-border !bg-popover !text-popover-foreground !shadow-md",
          description: "!text-muted-foreground",
          actionButton: "!rounded-sm !bg-primary !text-primary-foreground",
          cancelButton: "!rounded-sm !bg-muted !text-muted-foreground",
          error: "!border-destructive/40 !text-destructive",
          success: "!border-success/40 !text-success",
        },
      }}
      {...props}
    />
  );
};