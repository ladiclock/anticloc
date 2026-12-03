"use client";

import {
    CSSProperties,
    ReactElement,
    KeyboardEvent as ReactKeyboardEvent,
    ReactNode,
    useCallback,
    useEffect,
    useId,
    useLayoutEffect,
    useRef,
    useState,
} from "react";
import { createPortal } from "react-dom";

type Props = {
    trigger: ReactElement;
    children: ReactNode;
};

const MENU_WIDTH = 224; // w-56
const ANIMATION_MS = 150;
const START_SCALE = 0.5;

export default function Dropdown({ trigger, children }: Props) {
    const [isOpen, setIsOpen] = useState(false);
    const [mounted, setMounted] = useState(false);
    const [visible, setVisible] = useState(false);
    const [openedByKeyboard, setOpenedByKeyboard] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const innerRef = useRef<HTMLDivElement>(null);

    const anchorName = `--dropdown-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

    const openMenu = (isKeyboard: boolean) => {
        setOpenedByKeyboard(isKeyboard);
        setMounted(true);
        setIsOpen(true);
    };

    const dismiss = useCallback(() => {
        setIsOpen(false);
        setVisible(false);
        setOpenedByKeyboard(false);
    }, []);

    const closeMenu = useCallback(() => {
        dismiss();
        containerRef.current?.querySelector<HTMLElement>('button, [role="button"], a')?.focus();
    }, [dismiss]);

    const updateOrigin = useCallback(() => {
        const container = containerRef.current;
        const menu = menuRef.current;
        const inner = innerRef.current;
        if (!container || !menu || !inner) return;

        const t = container.getBoundingClientRect();
        const m = menu.getBoundingClientRect();

        const opensDown = m.top + m.height / 2 >= t.top + t.height / 2;
        const originX = Math.max(0, Math.min(t.left + t.width / 2 - m.left, m.width));

        inner.style.transformOrigin = `${Math.round(originX)}px ${opensDown ? "0%" : "100%"}`;
    }, []);

    useLayoutEffect(() => {
        if (mounted) updateOrigin();
    }, [mounted, isOpen, updateOrigin]);

    useEffect(() => {
        if (!isOpen) return;

        let id2 = 0;
        const id1 = requestAnimationFrame(() => {
            id2 = requestAnimationFrame(() => setVisible(true));
        });
        return () => {
            cancelAnimationFrame(id1);
            cancelAnimationFrame(id2);
        };
    }, [isOpen]);

    useEffect(() => {
        if (isOpen || !mounted) return;

        const timeout = setTimeout(() => setMounted(false), ANIMATION_MS);
        return () => clearTimeout(timeout);
    }, [isOpen, mounted]);

    useEffect(() => {
        if (!isOpen) return;

        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node;
            if (containerRef.current?.contains(target) || menuRef.current?.contains(target)) return;
            dismiss();
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [isOpen, dismiss]);

    const handleKeyDown = (e: ReactKeyboardEvent) => {
        if (!isOpen) {
            if (e.key === "Enter" || e.key === " " || e.key === "ArrowDown") {
                e.preventDefault();
                openMenu(true);
            }
            return;
        }

        const menuItems = menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"], button, a');
        if (!menuItems) return;

        const items = Array.from(menuItems);
        const currentIndex = items.indexOf(document.activeElement as HTMLElement);

        switch (e.key) {
            case "Escape":
            case "Tab":
                closeMenu();
                break;
            case "ArrowDown": {
                e.preventDefault();
                items[(currentIndex + 1) % items.length]?.focus();
                break;
            }
            case "ArrowUp": {
                e.preventDefault();
                items[(currentIndex - 1 + items.length) % items.length]?.focus();
                break;
            }
            case "Home":
                e.preventDefault();
                items[0]?.focus();
                break;
            case "End":
                e.preventDefault();
                items[items.length - 1]?.focus();
                break;
        }
    };

    useEffect(() => {
        if (isOpen && openedByKeyboard && mounted && menuRef.current) {
            menuRef.current.querySelector<HTMLElement>('[role="menuitem"], button, a')?.focus();
        }
    }, [isOpen, openedByKeyboard, mounted]);

    const menuStyle = {
        width: MENU_WIDTH,
        positionAnchor: anchorName,
        positionArea: "bottom span-right",
        positionTryFallbacks: "flip-block, flip-inline, flip-block flip-inline",
        pointerEvents: isOpen ? "auto" : "none",
    } as CSSProperties;

    const innerStyle: CSSProperties = {
        opacity: visible ? 1 : 0,
        transform: `scale(${visible ? 1 : START_SCALE})`,
        transition: `opacity ${ANIMATION_MS}ms ease-out, transform ${ANIMATION_MS}ms ease-out`,
    };

    return (
        <div
            className="relative inline-flex"
            ref={containerRef}
            onKeyDown={handleKeyDown}
            style={{ anchorName } as CSSProperties}
        >
            <div
                className="flex"
                onClick={() => (isOpen ? closeMenu() : openMenu(false))}
                aria-haspopup="true"
                aria-expanded={isOpen}
                aria-controls="dropdown-menu"
            >
                {trigger}
            </div>

            {mounted &&
                createPortal(
                    <div
                        ref={menuRef}
                        id="dropdown-menu"
                        role="menu"
                        tabIndex={-1}
                        aria-orientation="vertical"
                        style={menuStyle}
                        className="fixed z-50"
                    >
                        <div ref={innerRef} style={innerStyle} className="py-1" onClick={dismiss}>
                            {children}
                        </div>
                    </div>,
                    document.body
                )}
        </div>
    );
}
