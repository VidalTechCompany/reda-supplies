import * as React from "react";
import { cn } from "@/lib/utils";

const Separator = React.forwardRef<HTMLHRElement, React.HTMLAttributes<HTMLHRElement>>(
  ({ className, ...props }, ref) => (
    <hr
      ref={ref}
      className={cn(
        "mx-auto border-border dark:border-border [&>hr]:bg-border dark:[&>hr]:bg-border",
        className
      )}
      {...props}
    />
  )
);
Separator.displayName = "Separator";

export { Separator };
