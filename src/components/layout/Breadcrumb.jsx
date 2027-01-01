import { Link } from "react-router-dom";
import {
    FiHome,
    FiChevronRight,
    FiArrowLeft,
} from "react-icons/fi";

function Breadcrumb({
    items = [],
    className = "",
    showMobileBack = true,
}) {
    const breadcrumbItems = Array.isArray(items) ? items : [];

    if (breadcrumbItems.length === 0) {
        return null;
    }

    // Find the nearest navigable parent page.
    const previousItem = breadcrumbItems
        .slice(0, -1)
        .reverse()
        .find((item) => item.path);

    return (
        <nav
            aria-label="Breadcrumb"
            className={`w-full min-w-0 ${className}`}
        >
            {/* DESKTOP AND TABLET                 */}
            <ol
                className={`
                    ${showMobileBack && previousItem
                        ? "hidden sm:flex"
                        : "flex"
                    }
                    flex-wrap items-center
                    gap-1.5 sm:gap-2
                    text-xs lg:text-sm
                `}
            >
                {breadcrumbItems.map((item, index) => {
                    const isLast =
                        index === breadcrumbItems.length - 1;

                    const ItemIcon =
                        item.icon || (item.home ? FiHome : null);

                    const content = (
                        <>
                            {ItemIcon && (
                                <span
                                    className="
                                        inline-flex h-7 w-7
                                        shrink-0 items-center
                                        justify-center rounded-md
                                        bg-[#F1E7DC]
                                        text-[#755B43]
                                    "
                                >
                                    <ItemIcon
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                </span>
                            )}

                            <span
                                className={
                                    item.home
                                        ? "hidden lg:inline"
                                        : "break-words"
                                }
                            >
                                {item.label}
                            </span>
                        </>
                    );

                    return (
                        <li
                            key={`${item.label}-${index}`}
                            className="
                                flex min-w-0
                                items-center gap-1.5 sm:gap-2
                            "
                        >
                            {/* SEPARATOR */}

                            {index > 0 && (
                                <FiChevronRight
                                    className="
                                        h-3.5 w-3.5 shrink-0
                                        text-[#B5B0AA]
                                    "
                                    aria-hidden="true"
                                />
                            )}

                            {/* CURRENT PAGE */}

                            {isLast ? (
                                <span
                                    aria-current="page"
                                    className="
                                        inline-flex min-w-0
                                        items-center gap-1.5
                                        rounded-md bg-[#F1E7DC]
                                        px-2.5 py-1
                                        font-medium
                                        text-[#755B43]
                                    "
                                >
                                    {item.label}
                                </span>
                            ) : item.path ? (

                                /* CLICKABLE PARENT PAGE */

                                <Link
                                    to={item.path}
                                    aria-label={item.label}
                                    className="
                                        inline-flex min-w-0
                                        items-center gap-1.5
                                        rounded-md px-1 py-1
                                        font-medium
                                        text-[#666666]
                                        transition-colors
                                        hover:bg-[#F1E7DC]
                                        hover:text-[#755B43]
                                        focus-visible:outline
                                        focus-visible:outline-2
                                        focus-visible:outline-[#C5A68A]
                                    "
                                >
                                    {content}
                                </Link>
                            ) : (

                                /* NON-CLICKABLE ITEM */

                                <span
                                    aria-label={item.label}
                                    className="
                                        inline-flex min-w-0
                                        items-center gap-1.5
                                        text-[#666666]
                                    "
                                >
                                    {content}
                                </span>
                            )}
                        </li>
                    );
                })}
            </ol>

            {/* MOBILE BACK NAVIGATION             */}
            {showMobileBack && previousItem && (
                <Link
                    to={previousItem.path}
                    aria-label={`Back to ${previousItem.label}`}
                    className="
                        inline-flex items-center gap-2
                        rounded-md py-2
                        text-sm font-medium
                        text-[#755B43]
                        transition-colors
                        hover:text-[#1C1C1C]
                        sm:hidden
                    "
                >
                    <FiArrowLeft
                        className="h-4 w-4"
                        aria-hidden="true"
                    />

                    {previousItem.label}
                </Link>
            )}
        </nav>
    );
}

export default Breadcrumb;