import { useState } from "react";
import { Server, X, LoaderCircle } from "lucide-react";

function ServerNotice({ loading }) {
  const [dismissed, setDismissed] = useState(false);

  if (!loading || dismissed) return null;

  return (
    <div className="fixed bottom-5 right-5 left-5 sm:left-auto 
      sm:w-96 z-50 rounded-2xl border border-teal-200 
      bg-white p-5 shadow-xl dark:bg-gray-900 
      dark:border-gray-700">

      <div className="flex items-start gap-3">

        <div className="rounded-xl bg-teal-100 p-3 
          text-teal-700 dark:bg-teal-950">
          <Server size={24} />
        </div>

        <div className="flex-1">
          <h2 className="font-bold text-gray-900 dark:text-white">
            Welcome to JanDrishti!
          </h2>

          <p className="text-xs text-gray-500">
            Server startup notice
          </p>
        </div>

        <button
          onClick={() => setDismissed(true)}
          className="text-gray-500 hover:text-red-500"
          aria-label="Dismiss notification"
        >
          <X size={20} />
        </button>

      </div>

      <p className="mt-4 text-sm leading-6 text-gray-600 
        dark:text-gray-300">
        JanDrishti is hosted on free-tier cloud services.
        The initial loading of census data may take a few
        minutes while the server initializes.
      </p>

      <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
        Thank you for your patience.
      </p>

      <div className="mt-4 flex items-center gap-2 
        rounded-lg bg-teal-50 p-3 text-sm text-teal-700
        dark:bg-teal-950 dark:text-teal-400">

        <LoaderCircle size={18} className="animate-spin" />
        Connecting to census services...

      </div>

      <button
        onClick={() => setDismissed(true)}
        className="mt-4 w-full rounded-lg bg-teal-700 
          py-2.5 text-sm font-medium text-white 
          hover:bg-teal-800"
      >
        Continue to Dashboard
      </button>

    </div>
  );
}

export default ServerNotice;