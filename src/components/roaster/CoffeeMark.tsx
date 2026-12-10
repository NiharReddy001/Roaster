import { cn } from "@/lib/cn";

export function CoffeeMark({
  size = 18,
  className,
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <path
        d="M4 9H17V16C17 18.7614 14.7614 21 12 21H9C6.23858 21 4 18.7614 4 16V9Z"
        className="fill-sun stroke-ink"
        strokeWidth="2"
      />
      <path
        d="M17 10.5H19.5C20.6046 10.5 21.5 11.3954 21.5 12.5V13.5C21.5 14.6046 20.6046 15.5 19.5 15.5H17"
        className="stroke-ink"
        strokeWidth="2"
      />
      <path d="M8 3.5V6" className="stroke-ember" strokeWidth="2" strokeLinecap="square" />
      <path d="M12.5 3.5V6" className="stroke-ember" strokeWidth="2" strokeLinecap="square" />
    </svg>
  );
}
