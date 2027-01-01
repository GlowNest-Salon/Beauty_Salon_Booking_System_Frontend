import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import Sidebar from "../../../components/layout/Sidebar";
import Header from "../../../components/layout/Header";

function AppointmentLayout({
    children,
    contentClassName = "gap-4 sm:gap-5 pb-3 sm:pb-4 lg:pb-5 xl:pb-6",
}) {
    const [expanded, setExpanded] = useState(false);
    const location = useLocation();
    const panelRef = useRef(null);
    const triggerRef = useRef(null);
    const railTriggerRef = useRef(null);
    const closeRef = useRef(null);
    const contentRef = useRef(null);
    const wasOpen = useRef(false);

    useEffect(() => setExpanded(false), [location.pathname, location.search]);

    useEffect(() => {
        const desktop = window.matchMedia("(min-width: 1280px)");
        const onResize = () => { if (desktop.matches) setExpanded(false); };
        desktop.addEventListener("change", onResize);
        return () => desktop.removeEventListener("change", onResize);
    }, []);

    useEffect(() => {
        if (!expanded) {
            if (wasOpen.current) {
                const trigger = window.matchMedia("(min-width: 768px)").matches
                    ? railTriggerRef.current : triggerRef.current;
                trigger?.focus();
            }
            wasOpen.current = false;
            return;
        }
        wasOpen.current = true;
        const content = contentRef.current;
        const oldOverflow = document.body.style.overflow;
        const oldRootOverflow = document.documentElement.style.overflow;
        const oldBodyBackground = document.body.style.backgroundColor;
        const oldRootBackground = document.documentElement.style.backgroundColor;
        document.body.style.backgroundColor = "#17191F";
        document.documentElement.style.backgroundColor = "#17191F";
        document.body.style.overflow = "hidden";
        document.documentElement.style.overflow = "hidden";
        if (content) content.inert = true;
        closeRef.current?.focus();
        function onKeyDown(event) {
            if (event.key === "Escape") setExpanded(false);
            if (event.key !== "Tab") return;
            const nodes = [...(panelRef.current?.querySelectorAll(
                'a[href], button:not([disabled]), input:not([disabled]), [tabindex="0"]'
            ) ?? [])].filter(node => node.getClientRects().length);
            const first = nodes[0], last = nodes[nodes.length - 1];
            if (!first) return;
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault(); last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault(); first.focus();
            }
        }
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.body.style.overflow = oldOverflow;
            document.documentElement.style.overflow = oldRootOverflow;
            document.body.style.backgroundColor = oldBodyBackground;
            document.documentElement.style.backgroundColor = oldRootBackground;
            if (content) content.inert = false;
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [expanded]);

    return (
        <div className={`min-h-dvh ${expanded ? "bg-[#17191F]" : "bg-[#F8F4EF]"}`}>
            {expanded && (
                <div
                    className="
                        fixed inset-0
                        z-[70]
                        bg-black/60
                        backdrop-blur-sm
                        touch-none
                    "
                    aria-hidden="true"
                    onClick={() => setExpanded(false)}
                />
            )}
            <div id="apt-navigation" ref={panelRef} className={`
                    fixed inset-y-0 left-0 z-[80] w-64 overflow-hidden bg-[#17191F] isolate
                    [&>aside]:!absolute [&>aside]:!inset-0 [&>aside]:!z-0
                    [&>aside]:!h-full [&>aside]:!w-full
                    max-md:w-[min(300px,80vw)]
                    [&_nav]:min-h-0
                    [&_nav]:overflow-y-auto
                    [&_nav]:overscroll-contain
                    max-md:[&>aside>div:last-child]:!pb-[calc(1rem+env(safe-area-inset-bottom,0px))]
                    ${expanded ? `
                        visible translate-x-0
                        [&>aside>div:first-child]:!pr-16
                        [&>aside>div:first-child]:!pl-4
                        [&>aside>div:first-child]:!min-h-[80px]
                        [&>aside>div:first-child>div:first-child]:shrink-0
                        [&>aside>div:first-child>div:last-child]:min-w-0
                        [&>aside>div:first-child_h1]:!text-base
                        [&>aside>div:first-child_p]:!text-[10px]
                    ` : `
                        max-md:invisible max-md:-translate-x-full
                        md:max-xl:w-16
                        md:max-xl:[&>aside>div:first-child]:!h-16
                        md:max-xl:[&>aside>div:first-child]:!justify-center
                        md:max-xl:[&>aside>div:first-child]:!p-0
                        md:max-xl:[&>aside>div:first-child>div:last-child]:sr-only
                        md:max-xl:[&_nav>p]:sr-only
                        md:max-xl:[&_nav_span]:sr-only
                        md:max-xl:[&_nav]:!px-2
                        md:max-xl:[&_nav]:!pt-12
                        md:max-xl:[&_nav_a]:!justify-center
                        md:max-xl:[&_nav_a]:!gap-0
                        md:max-xl:[&_nav_a]:!px-0
                        md:max-xl:[&_nav_button]:!justify-center
                        md:max-xl:[&_nav_button]:!px-0
                        md:max-xl:[&_nav_svg]:shrink-0
                        md:max-xl:[&_nav_button>svg:last-child:not(:first-child)]:!hidden
                        md:max-xl:[&_nav_div.ml-5]:!ml-0
                        md:max-xl:[&_nav_div.ml-5]:!pl-1
                        md:max-xl:[&>aside>div:last-child]:!p-2
                        md:max-xl:[&>aside>div:last-child>div]:!justify-center
                        md:max-xl:[&>aside>div:last-child>div]:!px-0
                        md:max-xl:[&>aside>div:last-child>div>div:last-child]:sr-only
                    `}
                `}
                role={expanded ? "dialog" : undefined}
                aria-modal={expanded ? true : undefined}
                aria-label={expanded ? "Navigation menu" : undefined}
                onClick={(event) => {
                    if (expanded && event.target.closest("a[href]")) setExpanded(false);
                }}>
                <Sidebar />
                <button type="button" ref={railTriggerRef} className={`absolute left-3 top-[70px] z-[2] h-9 w-10 items-center justify-center rounded-lg bg-[#292B32] text-white ${expanded ? "hidden" : "hidden md:max-xl:flex"}`}
                    aria-label="Expand navigation" aria-expanded={expanded}
                    aria-controls="apt-navigation" onClick={() => setExpanded(true)}>
                    <Menu size={20} />
                </button>
                {expanded && <button type="button" ref={closeRef} className="absolute right-2 top-4 z-[90] flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                    aria-label="Close navigation" onClick={() => setExpanded(false)}><X size={20} /></button>}
            </div>
            <div ref={contentRef} className="min-h-dvh min-w-0 md:ml-16 xl:ml-64 max-md:pb-[env(safe-area-inset-bottom,0px)]">
                <div className="
                    sticky top-0 z-40 flex items-center border-b border-[#EAE8E3] bg-white
                    [&>header]:!static [&>header]:min-w-0 [&>header]:flex-1 [&>header]:!border-b-0
                    md:max-xl:[&>header]:!h-16 md:max-xl:[&>header]:!px-3
                    md:max-xl:[&>header>div:last-child]:!gap-2
                    md:max-xl:[&>header>div:last-child>div:first-child]:!w-[clamp(100px,19vw,200px)]
                    md:max-xl:[&>header>div:last-child>div:first-child]:!px-2
                    md:max-xl:[&>header_h1]:!text-base
                    md:max-xl:[&>header>div:first-child_p]:!text-xs
                    max-md:[&>header]:!h-[60px] max-md:[&>header]:!px-2 max-md:[&>header]:gap-1.5
                    max-md:[&>header>div:first-child]:min-w-0
                    max-md:[&>header_h1]:!text-[13px] max-md:[&>header_h1]:!leading-tight
                    max-md:[&>header>div:first-child_p]:!text-[10px]
                    max-md:[&>header>div:first-child_p]:!mt-0.5
                    max-md:[&>header>div:first-child_p]:truncate
                    max-md:[&>header>div:last-child]:!gap-1 max-md:[&>header>div:last-child]:shrink-0
                    max-md:[&>header>div:last-child>div:first-child]:!hidden
                    max-md:[&>header>div:last-child>div.w-px]:!hidden
                    max-md:[&>header>div:last-child>button]:!p-1.5
                    max-md:[&>header>div:last-child>div:last-child>button]:!p-[3px]
                    max-md:[&>header>div:last-child>div:last-child>button]:!gap-[3px]
                    max-md:[&>header>div:last-child>div:last-child>button>div:nth-child(2)]:!hidden
                    max-md:[&>header>div:last-child>div:last-child>button>div:first-child]:!h-8
                    max-md:[&>header>div:last-child>div:last-child>button>div:first-child]:!w-8
                    max-md:[&>header>div:last-child>div:last-child>button>div:first-child]:!text-xs
                    max-md:[&>header>div:last-child>div:last-child>button>svg]:!hidden
                ">
                    <button type="button" ref={triggerRef} className="ml-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F1E7DC] text-[#755B43] md:hidden"
                        aria-label="Open navigation" aria-expanded={expanded}
                        aria-controls="apt-navigation" onClick={() => setExpanded(true)}>
                        <Menu size={22} />
                    </button>
                    <Header dashboardType="branch" />
                </div>
                <main className={`flex w-full min-w-0 flex-col bg-[#F8F4EF] px-3 pt-3 sm:px-4 sm:pt-4 lg:px-5 lg:pt-5 xl:px-6 xl:pt-6 ${contentClassName}`}>
                    {children}
                </main>
            </div>
        </div>
    );
}

export default AppointmentLayout;