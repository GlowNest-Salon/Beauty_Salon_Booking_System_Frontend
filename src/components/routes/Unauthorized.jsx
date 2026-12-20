import { Link } from "react-router-dom";

const Unauthorized = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <h1 className="text-4xl font-bold text-red-600">403</h1>

      <h2 className="text-xl font-semibold mt-3">Access Denied</h2>

      <p className="text-gray-500 mt-2">
        You don't have permission to access this page.
      </p>

      <Link to="/" className="bg-black text-white px-5 py-2 mt-5 rounded">
        Back to Home
      </Link>
    </div>
  );
};

export default Unauthorized;