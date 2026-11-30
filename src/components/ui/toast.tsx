"use client";

import { Toaster as SonnerToaster, toast } from "sonner";

export { toast };

export const Toaster = (props: React.ComponentPropsWithoutRef<typeof SonnerToaster>) => {
  return <SonnerToaster richColors position="bottom-right" {...props} />;
};
