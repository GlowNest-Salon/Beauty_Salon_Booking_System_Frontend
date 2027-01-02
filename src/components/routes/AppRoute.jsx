import { Routes, Route } from "react-router-dom";

// Routes
import ProtectedRoute from "./ProtectedRoute";
import PermissionRoute from "./PermissionRoute";
import PublicRoute from "./PublicRoute";
import Unauthorized from "./Unauthorized";
import SystemLayout from "../../layouts/SystemLayout";
import BranchLayout from "../../layouts/BranchLayout";
// import TestLogin from "../../pages/TestLogin";
// import Dashboard from "../../pages/system/Dashboard";
import MenuManagement from "../../features/menus/MenuManagement";
import CreateMenu from "../../features/menus/CreateMenu";
import CustomerLayout from "../../layouts/CustomerLayout";
import CustomerAppointment from "../../features/appointments/pages/customer/CustomerAppointment";
import Branches from "../../features/branches/Branches";


const AppRoutes = () => {
    return (
        <Routes>

            {/* PUBLIC ROUTES */}
            <Route element={<PublicRoute />}
            >
            </Route>

            {/* AUTHENTICATED ROUTES */}
            <Route element={<ProtectedRoute />}>

                {/* SYSTEM ROUTES */}
                <Route path="/system" element={<SystemLayout />}>
                    {/* <Route index element={<Dashboard />} />
                    <Route path="dashboard" element={<Dashboard />} /> */}
                    
                    {/* Menu */}
                    <Route path="menu-management" element={<MenuManagement />} />
                    <Route path="create-menu" element={<CreateMenu />} />

                    {/* Branches */}
                    <Route path="branches" element={<Branches />} />

                </Route>

                {/* BRANCH ROUTES */}
                <Route path="/branch" element={<BranchLayout />}>

                    <Route element={<PermissionRoute permission="view-services" />}>
                        {/* <Route
                            path="services"
                            element={<Services />}
                        /> */}
                    </Route>

                </Route>
                
                {/* CUSTOMER ROUTES */}
                <Route path="/customer" element={<CustomerLayout/>}>
                        
                        <Route path="/my-booking" element={<CustomerAppointment />}/>

                </Route>

            </Route>
            {/* UNAUTHORIZED */}
            <Route
                path="/unauthorized"
                element={<Unauthorized />}
            />


            {/* DEFAULT ROUTE */}
            <Route
                path="*"
                element={<PublicRoute />}
            />
            {/* <Route path="/footer" element={<Footer/>} /> */}

        </Routes>
    );
};

export default AppRoutes;
