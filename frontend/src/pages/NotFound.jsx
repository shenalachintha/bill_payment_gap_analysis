import React from 'react';
import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 text-center p-4">
      <h1 className="text-6xl font-extrabold text-slate-400">404</h1>
      <p className="text-xl font-semibold text-slate-700 mt-4">Page Not Found</p>
      <p className="text-slate-500 mt-2">The requested page does not exist or has been moved.</p>
      <Link to="/" className="mt-6 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium">
        Back to Dashboard
      </Link>
    </div>
  );
};

export default NotFound;
