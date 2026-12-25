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

import CustomerTiers from "../../features/customers/customerTier/view-customer-tiers";
import CreateCustomerTiers from "../../features/customers/customerTier/create-customer-tiers";
import ShowCustomerTiers from "../../features/customers/customerTier/show-customer-tiers";
import UpdateCustomerTiers from "../../features/customers/customerTier/update-customer-tiers";
import DeleteCustomerTiers from "../../features/customers/customerTier/delete-customer-tiers";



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

                </Route>

                {/* BRANCH ROUTES */}
                <Route path="/branch" element={<BranchLayout />}>

                    <Route element={<PermissionRoute permission="create-customer-tiers" />}>
                        <Route
                            path="customer-tiers/create"
                            element={<CreateCustomerTiers />}
                        />
                    </Route>

                    <Route element={<PermissionRoute permission="view-customer-tiers" />}>
                        <Route path="customer-tiers" element={<CustomerTiers />} />
                        <Route
                            path="customer-tiers/:id"
                            element={<ShowCustomerTiers />}
                        />
                    </Route>

                    <Route element={<PermissionRoute permission="update-customer-tiers" />}>
                        <Route
                            path="customer-tiers/:id/edit"
                            element={<UpdateCustomerTiers />}
                        />
                    </Route>

                    <Route element={<PermissionRoute permission="delete-customer-tiers" />}>
                        <Route
                            path="customer-tiers/:id/delete"
                            element={<DeleteCustomerTiers />}
                        />
                    </Route>

                    <Route element={<PermissionRoute permission="view-services" />}>
                        {/* <Route
                            path="services"
                            element={<Services />}
                        /> */}
                    </Route>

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

        </Routes>
    );
};

export default AppRoutes;
