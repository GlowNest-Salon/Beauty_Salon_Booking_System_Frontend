import { Outlet } from "react-router-dom";

function CustomerLayout() {

    return (
        <div className="flex min-h-screen w-full flex-col font-sans antialiased text-[#1C1C1C] bg-[#F8F4EF]">
            {/* CUSTOMER HEADER */}

            {/* PAGE CONTENT */}
            <main className="flex-1 w-full min-w-0">
                <Outlet />
            </main>

            {/* CUSTOMER FOOTER */}

        </div>
    );
}

export default CustomerLayout;