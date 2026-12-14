"use client";
import * as React from "react";
import { motion, HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

export interface TextBlurInProps
    extends Omit<HTMLMotionProps<"p">, "children"> {
    children: string;
    duration?: number;
    delay?: number;
    by?: "character" | "word";
    staggerDelay?: number;
    as?: React.ElementType;
}
export function TextBlurIn({
    children,
    className,
    duration = 0.15,
    delay = 0,
    by: _by,
    staggerDelay: _staggerDelay,
    as: Component = motion.p,
    ...props
}: TextBlurInProps) {
    void _by
    void _staggerDelay
    return (
        <Component
            className={cn(className)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration, delay, ease: "easeOut" }}
            {...props}
        >
            {children}
        </Component>
    );
}
