
// import { Routes, Route, Navigate } from "react-router-dom";

// import Login from "./pages/Login";
// import Register from "./pages/Register";
// import Dashboard from "./pages/Dashboard";
// import Expenses from "./pages/Expenses";
// import Categories from "./pages/Categories";
// import Summary from "./pages/Summary";
// import AdminDashboard from "./pages/AdminDashboard";

// import ProtectedRoute from "./routes/ProtectedRoutes";
// import GuestRoute from "./routes/GuestRoute";

// const App = () => {
//   return (
//     <Routes>

//       {/* Guest routes */}
//       <Route element={<GuestRoute />}>
//         <Route path="/login" element={<Login />} />
//         <Route path="/register" element={<Register />} />
//       </Route>

//       {/* User routes */}
//       <Route element={<ProtectedRoute allowedRoles={["USER"]} />}>
//         <Route path="/dashboard" element={<Dashboard />} />
//         <Route path="/expenses" element={<Expenses />} />
//         <Route path="/categories" element={<Categories />} />
//         <Route path="/summary" element={<Summary />} />
//       </Route>

//       {/* Admin routes */}
//       <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
//         <Route path="/admin" element={<AdminDashboard />} />
//       </Route>

//       <Route path="*" element={<Navigate to="/dashboard" replace />} />

//     </Routes>
//   );
// };

// export default App;



import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";

import ProtectedRoute from "./routes/ProtectedRoutes";
import GuestRoute from "./routes/GuestRoute";

const App = () => {
  return (
    <>
      <Toaster position="top-right" />

      <Routes>
        {/* Guest routes */}
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* User dashboard */}
        <Route element={<ProtectedRoute allowedRoles={["USER"]} />}>
          <Route path="/dashboard" element={<Dashboard />} />

          {/* Redirect old pages */}
          <Route path="/expenses" element={<Navigate to="/dashboard" replace />} />
          <Route path="/categories" element={<Navigate to="/dashboard" replace />} />
          <Route path="/summary" element={<Navigate to="/dashboard" replace />} />
        </Route>

        {/* Admin */}
        <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
          <Route path="/admin" element={<AdminDashboard />} />
        </Route>

        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </>
  );
};

export default App;
