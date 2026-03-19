import * as React from "react"
import { cn } from "@/src/lib/utils"

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
  size?: "default" | "sm" | "lg" | "icon"
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", ...props }, ref) => {
    return (
      <button
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00ff88]/50 disabled:pointer-events-none disabled:opacity-50",
          {
            "bg-[#00ff88] text-[#0a0a0a] hover:bg-[#00cc6a] shadow-md shadow-[#00ff88]/10": variant === "default",
            "bg-red-500/10 text-red-500 hover:bg-red-500/20": variant === "destructive",
            "border border-white/10 bg-transparent shadow-sm hover:bg-[#1a1a1a] hover:text-zinc-50 text-zinc-50": variant === "outline",
            "bg-[#1a1a1a] text-zinc-50 hover:bg-[#222] shadow-sm": variant === "secondary",
            "hover:bg-[#1a1a1a] hover:text-zinc-50 text-zinc-50": variant === "ghost",
            "text-zinc-50 underline-offset-4 hover:underline": variant === "link",
            "h-10 px-4 py-2": size === "default",
            "h-8 rounded-md px-3 text-xs": size === "sm",
            "h-12 rounded-xl px-8": size === "lg",
            "h-10 w-10": size === "icon",
          },
          className
        )}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button }
