import Link from 'next/link';

export default function Home() {
  return (
    <div className="w-full">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="my-10">
          <div className="flex min-h-[480px] flex-col gap-6 bg-cover bg-center bg-no-repeat rounded-xl items-start justify-end px-6 pb-10 sm:px-10"
            style={{
              backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.2) 0%, rgba(0, 0, 0, 0.6) 100%), url("https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1200&h=600&fit=crop")'
            }}
          >
            <div className="flex flex-col gap-4 text-left max-w-3xl">
              <h1 className="text-white text-4xl font-black leading-tight tracking-[-0.033em] sm:text-5xl">
                The Premier Off-Market Property Exchange for Professionals
              </h1>
              <h2 className="text-gray-200 text-base font-normal leading-normal sm:text-lg">
                Gain access to exclusive listings and powerful tools designed for the modern real estate professional.
              </h2>
            </div>
            <div className="flex-wrap gap-3 flex mt-4">
              <Link
                href="/properties"
                className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 sm:h-12 sm:px-5 bg-primary text-white text-sm font-bold leading-normal tracking-[0.015em] sm:text-base hover:bg-opacity-90 transition-opacity"
              >
                <span className="truncate">View Properties</span>
              </Link>
              <Link
                href="/about"
                className="flex min-w-[84px] max-w-[480px] cursor-pointer items-center justify-center overflow-hidden rounded-lg h-10 px-4 sm:h-12 sm:px-5 bg-background-light text-text-light text-sm font-bold leading-normal tracking-[0.015em] sm:text-base hover:bg-opacity-80 transition-opacity"
              >
                <span className="truncate">Tour Now</span>
              </Link>
            </div>
          </div>
        </div>

        <section className="py-10" aria-label="Propiedades destacadas">
          <h2 className="text-text-light dark:text-text-dark text-2xl font-bold leading-tight tracking-[-0.015em] pb-5">
            Featured Off-Market Properties
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="flex flex-col gap-3 group">
              <div className="w-full bg-center bg-no-repeat aspect-video bg-cover rounded-lg overflow-hidden">
                <img
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  src="https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800&h=600&fit=crop"
                  alt="Modern suburban house"
                />
              </div>
              <div>
                <p className="text-text-light dark:text-text-dark text-lg font-medium leading-normal">
                  Luxury Residential Complex
                </p>
                <p className="text-text-secondary-light dark:text-text-secondary-dark text-sm font-normal leading-normal">
                  Miami, FL | Multi-Family | 120 Units
                </p>
                <Link
                  href="/properties/1"
                  className="text-primary text-sm font-medium leading-normal mt-1 inline-block hover:underline"
                >
                  View Details
                </Link>
              </div>
            </div>

            <div className="flex flex-col gap-3 group">
              <div className="w-full bg-center bg-no-repeat aspect-video bg-cover rounded-lg overflow-hidden">
                <img
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&h=600&fit=crop"
                  alt="Downtown commercial building"
                />
              </div>
              <div>
                <p className="text-text-light dark:text-text-dark text-lg font-medium leading-normal">
                  Downtown Commercial Hub
                </p>
                <p className="text-text-secondary-light dark:text-text-secondary-dark text-sm font-normal leading-normal">
                  New York, NY | Commercial | 50,000 sqft
                </p>
                <Link
                  href="/properties/2"
                  className="text-primary text-sm font-medium leading-normal mt-1 inline-block hover:underline"
                >
                  View Details
                </Link>
              </div>
            </div>

            <div className="flex flex-col gap-3 group">
              <div className="w-full bg-center bg-no-repeat aspect-video bg-cover rounded-lg overflow-hidden">
                <img
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  src="https://images.unsplash.com/photo-1565008576549-57569a49371d?w=800&h=600&fit=crop"
                  alt="Industrial warehouse"
                />
              </div>
              <div>
                <p className="text-text-light dark:text-text-dark text-lg font-medium leading-normal">
                  Logistics & Distribution Center
                </p>
                <p className="text-text-secondary-light dark:text-text-secondary-dark text-sm font-normal leading-normal">
                  Houston, TX | Industrial | 250,000 sqft
                </p>
                <Link
                  href="/properties/3"
                  className="text-primary text-sm font-medium leading-normal mt-1 inline-block hover:underline"
                >
                  View Details
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="py-10">
          <div className="flex flex-col gap-10">
            <div className="flex flex-col gap-4">
              <h1 className="text-text-light dark:text-text-dark tracking-light text-3xl font-bold leading-tight sm:text-4xl max-w-[720px]">
                Unlock Your Business Advantage
              </h1>
              <p className="text-text-secondary-light dark:text-text-secondary-dark text-base font-normal leading-normal max-w-[720px]">
                Leverage our powerful platform to find exclusive opportunities and streamline your workflow.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex flex-1 gap-4 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark p-6 flex-col">
                <div className="text-primary">
                  <span className="material-symbols-outlined !text-3xl">star</span>
                </div>
                <div className="flex flex-col gap-1">
                  <h2 className="text-text-light dark:text-text-dark text-lg font-bold leading-tight">
                    Exclusive Listings
                  </h2>
                  <p className="text-text-secondary-light dark:text-text-secondary-dark text-sm font-normal leading-normal">
                    Access a curated inventory of off-market properties not available anywhere else.
                  </p>
                </div>
              </div>

              <div className="flex flex-1 gap-4 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark p-6 flex-col">
                <div className="text-primary">
                  <span className="material-symbols-outlined !text-3xl">hub</span>
                </div>
                <div className="flex flex-col gap-1">
                  <h2 className="text-text-light dark:text-text-dark text-lg font-bold leading-tight">
                    Seamless Integration
                  </h2>
                  <p className="text-text-secondary-light dark:text-text-secondary-dark text-sm font-normal leading-normal">
                    Integrate with your existing tools and systems through our robust API for brokerages.
                  </p>
                </div>
              </div>

              <div className="flex flex-1 gap-4 rounded-lg border border-border-light dark:border-border-dark bg-background-light dark:bg-background-dark p-6 flex-col">
                <div className="text-primary">
                  <span className="material-symbols-outlined !text-3xl">monitoring</span>
                </div>
                <div className="flex flex-col gap-1">
                  <h2 className="text-text-light dark:text-text-dark text-lg font-bold leading-tight">
                    Powerful Insights
                  </h2>
                  <p className="text-text-secondary-light dark:text-text-secondary-dark text-sm font-normal leading-normal">
                    Utilize market data and analytics to make informed investment decisions.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
