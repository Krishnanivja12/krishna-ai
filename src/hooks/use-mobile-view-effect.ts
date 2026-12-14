"use client";

import { useCallback, useEffect, useState, useSyncExternalStore, RefObject } from "react";
import { useInView } from "framer-motion";
const VIEWPORT_MARGIN_PERCENT = 40;

function getDistanceToBottom(target: EventTarget | null) {
  if (target instanceof Element) {
    return target.scrollHeight - (target.scrollTop + target.clientHeight);
  }

  const root = document.documentElement;
  return root.scrollHeight - ((window.scrollY || root.scrollTop) + window.innerHeight);
}

function useMediaQuery(query: string) {
  const subscribeMedia = useCallback(
    (onStoreChange: () => void) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onStoreChange);
      return () => mq.removeEventListener("change", onStoreChange);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribeMedia,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

export function useIsMobile() {
  return useMediaQuery("(max-width: 1024px)");
}

export function useAutoHighlight(
  ref: RefObject<HTMLElement | null>,
  isMobile: boolean,
) {
  const isInView = useInView(ref, {
    margin: `-${VIEWPORT_MARGIN_PERCENT}% 0px -${VIEWPORT_MARGIN_PERCENT}% 0px`,
  });
  return isMobile && isInView;
}

export function useReducedMotion() {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

// Shared Scroll State
let sharedScrollY = 0
let scrollListeners: Array<() => void> = []
let isScrollInitialized = false

function initSharedScroll() {
  if (isScrollInitialized) return
  isScrollInitialized = true

  window.addEventListener("scroll", () => {
    sharedScrollY = window.scrollY || document.documentElement.scrollTop || 0
    scrollListeners.forEach(fn => fn())
  }, { passive: true, capture: true })
}

function subscribe(fn: () => void) {
  scrollListeners.push(fn)
  return () => {
    scrollListeners = scrollListeners.filter(f => f !== fn)
  }
}

export function useAtTopHighlight(isMobile: boolean, threshold = 20) {
  const [isAtTop, setIsAtTop] = useState(false);

  useEffect(() => {
    if (!isMobile) return;

    initSharedScroll()
    sharedScrollY = window.scrollY || document.documentElement.scrollTop || 0

    const update = () => {
      setIsAtTop(sharedScrollY < threshold)
    }

    update()
    const unsub = subscribe(update)
    return unsub
  }, [isMobile, threshold]);

  return isMobile ? isAtTop : false;
}
export function useAtBottomHighlight(isMobile: boolean, threshold = 20) {
  const [isAtBottom, setIsAtBottom] = useState(false);

  useEffect(() => {
    if (!isMobile) return;

    initSharedScroll()

    const update = () => {
      setIsAtBottom(getDistanceToBottom(document) < threshold)
    }

    update()
    const unsub = subscribe(update)
    return unsub
  }, [isMobile, threshold]);

  return isMobile ? isAtBottom : false;
}