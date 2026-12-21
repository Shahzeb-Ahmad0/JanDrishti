import { ArrowUpRight } from "lucide-react";

function Footer() {
  return (
    <footer className="mx-4 border-t border-gray-300
      py-5 md:mx-6 lg:mx-8 dark:border-gray-700">

      <div className="flex flex-col items-center
        justify-between gap-3 sm:flex-row">

        {/* Left Section */}
        <div className="flex flex-wrap items-center
          justify-center gap-2 text-sm">

          <span className="font-bold text-teal-800
            dark:text-teal-400">
            JanDrishti
          </span>

          <span className="text-gray-400">|</span>

          <span className="text-gray-600 dark:text-gray-400">
            Independent Educational Project
          </span>

        </div>

        {/* Official Census Website */}
        <a
          href="https://censusindia.gov.in/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-sm
          font-semibold text-teal-700 transition-colors
          hover:text-teal-900 dark:text-teal-400
          dark:hover:text-teal-300"
        >
          Census of India
          <ArrowUpRight size={17} />
        </a>

      </div>

      {/* Disclaimer */}
      <p className="mt-3 text-center text-xs
        text-gray-500 sm:text-left dark:text-gray-400">

        JanDrishti is an independent educational project developed by SHAHZEB (4th year B.TECH Student) and is
        not affiliated with the Government of India.
        Statistics are sourced from official Census of India
        datasets, subject to availability.

      </p>
    </footer>
  );
}

export default Footer;