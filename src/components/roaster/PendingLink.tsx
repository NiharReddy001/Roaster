"use client";

import { ArrowRight, Loader2 } from "lucide-react";
import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";

const PendingLinkContext = createContext(false);

export function PendingArrow({ className }: { className?: string }) {
  const isClickedPending = useContext(PendingLinkContext);
  const { pending } = useLinkStatus();

  if (isClickedPending || pending) {
    return (
      <Loader2
        aria-hidden="true"
        className="h-4 w-4 shrink-0 animate-spin stroke-[2.5]"
      />
    );
  }

  return <ArrowRight aria-hidden="true" className={className} />;
}

function LinkStatusObserver({
  isPending,
  onSettled,
}: {
  isPending: boolean;
  onSettled: () => void;
}) {
  const { pending } = useLinkStatus();
  const sawPendingRef = useRef(false);

  useEffect(() => {
    if (pending) {
      sawPendingRef.current = true;
    } else if (sawPendingRef.current) {
      sawPendingRef.current = false;
      if (isPending) {
        onSettled();
      }
    }
  }, [pending, isPending, onSettled]);

  return null;
}

type NextLinkProps = ComponentProps<typeof Link>;

export interface PendingLinkProps extends NextLinkProps {
  showInlineSpinner?: boolean;
  spinnerClassName?: string;
  pressedClassName?: string;
  children: ReactNode;
}

export function PendingLink({
  href,
  prefetch = true,
  className,
  showInlineSpinner = false,
  spinnerClassName = "h-3.5 w-3.5 shrink-0 animate-spin stroke-[2.5]",
  pressedClassName = "translate-x-[2px] translate-y-[2px] shadow-none cursor-wait",
  onClick,
  children,
  ...props
}: PendingLinkProps) {
  const pathname = usePathname();
  const [isPending, setIsPending] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    if (isPending) {
      setIsPending(false);
    }
  }

  const handleSettled = useCallback(() => {
    setIsPending(false);
  }, []);

  useEffect(() => {
    if (!isPending) return undefined;
    const timeoutId = window.setTimeout(() => setIsPending(false), 12000);
    return () => window.clearTimeout(timeoutId);
  }, [isPending]);

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);

    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      props.target === "_blank"
    ) {
      return;
    }

    const rawHref = typeof href === "string" ? href : (href.pathname ?? "");
    if (
      !rawHref ||
      rawHref.startsWith("#") ||
      rawHref.startsWith("mailto:") ||
      rawHref.startsWith("tel:")
    ) {
      return;
    }

    try {
      const targetUrl = new URL(
        event.currentTarget.href,
        window.location.origin
      );
      if (targetUrl.origin !== window.location.origin) {
        return;
      }
      if (
        targetUrl.pathname === window.location.pathname &&
        targetUrl.search === window.location.search
      ) {
        return;
      }
    } catch {
      return;
    }

    setIsPending(true);
  }

  return (
    <Link
      href={href}
      prefetch={prefetch}
      aria-busy={isPending ? "true" : undefined}
      data-pending={isPending ? "true" : undefined}
      onClick={handleClick}
      className={cn(className, isPending && pressedClassName)}
      {...props}
    >
      <PendingLinkContext.Provider value={isPending}>
        <LinkStatusObserver isPending={isPending} onSettled={handleSettled} />
        {children}
        {isPending && showInlineSpinner ? (
          <Loader2 aria-hidden="true" className={spinnerClassName} />
        ) : null}
      </PendingLinkContext.Provider>
    </Link>
  );
}
