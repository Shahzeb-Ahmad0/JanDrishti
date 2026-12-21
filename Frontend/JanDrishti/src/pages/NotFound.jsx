import { Link, useNavigate } from "react-router-dom";
import { House, ArrowLeft, SearchX } from "lucide-react";

function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-[70vh] flex-col items-center
      justify-center px-6 text-center">

      <div className="mb-6 rounded-full bg-teal-100
        p-6 dark:bg-teal-950">

        <SearchX
          size={60}
          strokeWidth={1.5}
          className="text-teal-700 dark:text-teal-400"
        />

      </div>

      <h1 className="text-8xl font-extrabold tracking-tight
        text-[#075E59] md:text-9xl dark:text-teal-400">
        404
      </h1>

      <h2 className="mt-5 text-2xl font-bold
        text-gray-900 md:text-3xl dark:text-white">
        Page Not Found
      </h2>

      <p className="mt-4 max-w-md text-base leading-7
        text-gray-500 dark:text-gray-400">
        The page you are looking for does not exist
        or has been moved.
      </p>

      <div className="mt-8 flex flex-col gap-4 sm:flex-row">

        {/* Back Button */}
        <button
          onClick={() => navigate(-1)}
          className="flex cursor-pointer items-center
          justify-center gap-2 rounded-xl border
          border-gray-300 bg-white px-6 py-3
          font-medium text-gray-700 transition-colors
          hover:bg-gray-100 dark:border-gray-600
          dark:bg-gray-800 dark:text-gray-200
          dark:hover:bg-gray-700"
        >
          <ArrowLeft size={19} />
          Go Back
        </button>

        {/* Home Button */}
        <Link
          to="/"
          className="flex items-center justify-center
          gap-2 rounded-xl bg-[#075E59] px-6 py-3
          font-medium text-white transition-colors
          hover:bg-teal-800"
        >
          <House size={19} />
          Back to Home
        </Link>

      </div>

    </div>
  );
}

export default NotFound;