// import { createBrowserRouter, Navigate } from "react-router-dom";

// import AdminLayout from "../layouts/AdminLayout";
// import TheatreLayout from "../layouts/TheatreLayout";
// import AuthLayout from "../layouts/AuthLayout";

// // Temporary pages
// import Login from "../features/auth/pages/Login";
// import AdminDashboard from "../features/admin/dashboard/AdminDashboard";
// import TheatreDashboard from "../features/theatre/dashboard/TheatreDashboard";

// export const router = createBrowserRouter([
//   {
//     element: <AuthLayout />,
//     children: [
//       {
//         path: "/login",
//         element: <Login />,
//       },
//     ],
//   },

//   {
//     path: "/admin",
//     element: <AdminLayout />,
//     children: [
//       {
//         index: true,
//         element: <AdminDashboard />,
//       },
//     ],
//   },

//   {
//     path: "/theatre",
//     element: <TheatreLayout />,
//     children: [
//       {
//         index: true,
//         element: <TheatreDashboard />,
//       },
//     ],
//   },

//   {
//     path: "/",
//     element: <Navigate to="/login" replace />,
//   },
// ]);