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

import ViewStaffBranches from "../../features/staff/view-staff";
import CreateStaffBranches from "../../features/staff/create-staff";
import ShowStaff from "../../features/staff/show-staff";
import UpdateStaffBranches from "../../features/staff/update-staff";
import DeleteStaffBranches from "../../features/staff/delete-staff";

import Login from "../../features/authentication/Login"
import Register from "../../features/authentication/Register"

const AppRoutes = () => {
    return (
        <Routes>

            {/* PUBLIC ROUTES */}
            <Route element={<PublicRoute />}
            >
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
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

                    {/* Staff-to-branch assignments */}
                    <Route path="staff-branches" element={<ViewStaffBranches />} />
                    <Route path="create-staff" element={<CreateStaffBranches />} />
                    <Route path="show-staff/:staffId" element={<ShowStaff />} />
                    <Route path="update-staff/:assignmentId" element={<UpdateStaffBranches />} />
                    <Route path="delete-staff/:assignmentId" element={<DeleteStaffBranches />} />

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
                        
                        <Route path="my-booking" element={<CustomerAppointment />}/>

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
