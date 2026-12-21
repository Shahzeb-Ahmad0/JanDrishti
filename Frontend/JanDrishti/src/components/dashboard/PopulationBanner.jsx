import {
  formatNumber,
  formatPopulation,
} from "../../utils/formatNumber";

function PopulationBanner({ population, male, female }) {
  return (
    <div className="relative overflow-hidden rounded-2xl
      bg-gradient-to-r from-[#064E49] to-[#00796B]
      px-6 py-8 text-white shadow-sm md:px-10 md:py-10">

      {/* Decorative Geometric Pattern */}
      <div className="pointer-events-none absolute
        -right-20 top-1/2 -translate-y-1/2 opacity-20">

        <svg
          width="350"
          height="350"
          viewBox="0 0 350 350"
          fill="none"
          aria-hidden="true"
        >
          {Array.from({ length: 36 }).map((_, index) => (
            <ellipse
              key={index}
              cx="175"
              cy="175"
              rx="160"
              ry="65"
              stroke="white"
              strokeWidth="1"
              transform={`rotate(${index * 5} 175 175)`}
            />
          ))}
        </svg>

      </div>

      {/* Population Content */}
      <div className="relative z-10 grid grid-cols-2
        items-center gap-6 md:grid-cols-4 md:gap-0">

        {/* Total Population */}
        <div className="col-span-2">

          <h2 className="mb-3 text-lg font-medium
            text-teal-50 md:text-xl">
            Total Population
          </h2>

          <h1 className="text-4xl font-bold tracking-tight
            lg:text-5xl xl:text-6xl">
            {formatPopulation(population)}
          </h1>

          <p className="mt-3 text-lg font-medium
            text-teal-50 md:text-2xl">
            {formatNumber(population)}
          </p>

        </div>

        {/* Male Population */}
        <div className="md:border-l md:border-white/40
          md:px-6 lg:px-8">

          <h3 className="mb-2 text-lg font-medium text-teal-50">
            Male
          </h3>

          <p
            title={formatNumber(male)}
            className="text-2xl font-bold lg:text-3xl"
          >
            {formatPopulation(male)}
          </p>

        </div>

        {/* Female Population */}
        <div className="border-l border-white/40
          pl-6 lg:pl-8">

          <h3 className="mb-2 text-lg font-medium text-teal-50">
            Female
          </h3>

          <p
            title={formatNumber(female)}
            className="text-2xl font-bold lg:text-3xl"
          >
            {formatPopulation(female)}
          </p>

        </div>

      </div>

    </div>
  );
}

export default PopulationBanner;