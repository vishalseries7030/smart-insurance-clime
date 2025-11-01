import { RouterProvider, createBrowserRouter } from "react-router-dom";

import HomePage from "./routes/HomePage";
import Login from "./routes/Login";
import Register from "./routes/Register";
import ClaimDetails from "./routes/ClaimDetails";
import ClaimDocuments from "./routes/ClaimDocuments";
import ClaimProcessing from "./routes/ClaimProcessing";
import AdminDashboard from "./routes/AdminDashboard";
import { Layout } from "./routes/Layout";

function App() {
  const router = createBrowserRouter([
    // Public routes
    {
      element: <Layout />,
      children: [
        { path: "/login", element: <Login /> },
        { path: "/register", element: <Register /> },
      ],
    },
    // Protected routes
    {
      // element: <RequireAuth />,
      children: [
        { path: "/", element: <HomePage /> },
        { path: "/home", element: <HomePage /> }, // optional duplicate for convenience
        { path: "/claim/details", element: <ClaimDetails /> },
        { path: "/claim/documents", element: <ClaimDocuments /> },
        { path: "/claim/processing", element: <ClaimProcessing /> },
        { path: "/admin", element: <AdminDashboard /> },
      ],
    },
  ]);

  return <RouterProvider router={router} />;
}

export default App;
