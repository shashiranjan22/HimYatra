import React from 'react';

export default function EditorialIntro() {
  const stats = [
    { value: '98%', label: 'Customer Satisfaction' },
    { value: '45+', label: 'Himalayan Destinations' },
    { value: '180+', label: 'Experienced Local Guides' },
  ];

  return (
    <section id="about" className="bg-white py-16 sm:py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        {/* Reference-inspired Editorial Headline with Inline Scenic Pills */}
        <div className="text-center max-w-4xl mx-auto mb-16 sm:mb-24">
          <h2 className="text-2xl sm:text-4xl lg:text-[46px] font-medium tracking-tight text-neutral-900 leading-[1.32] sm:leading-[1.25]">
            Take the step and explore{' '}
            <span className="inline-block align-middle mx-1 sm:mx-2 w-20 sm:w-32 h-9 sm:h-12 rounded-full overflow-hidden shadow-sm border border-neutral-200/70">
              <img
                src="/images/dest-shimla.jpg"
                alt="Misty Shimla ridges"
                className="w-full h-full object-cover"
              />
            </span>{' '}
            the{' '}
            <span className="block sm:inline">
              mountains{' '}
              <span className="inline-block align-middle mx-1 sm:mx-2 w-20 sm:w-32 h-9 sm:h-12 rounded-full overflow-hidden shadow-sm border border-neutral-200/70">
                <img
                  src="/images/dest-rishikesh.jpg"
                  alt="Rishikesh Ganga valley"
                  className="w-full h-full object-cover"
                />
              </span>{' '}
              waiting for you.
            </span>
          </h2>

          <p className="mt-5 text-sm sm:text-base text-neutral-500 max-w-2xl mx-auto leading-relaxed">
            Traveling changes you. You cross high Himalayan passes, share chai with
            warm mountain hosts in Himachal & Uttarakhand, and return with a calmer
            version of yourself.
          </p>
        </div>

        {/* Story + Stats Split Layout matching reference */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Left Photo */}
          <div className="lg:col-span-6">
            <div className="relative rounded-[28px] overflow-hidden shadow-lg aspect-[4/4.3] sm:aspect-[5/4] lg:aspect-[4/4.2] group">
              <img
                src="/images/story-lake.jpg"
                alt="Himalayan alpine lake and wooden boat"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-white/90 backdrop-blur-md rounded-2xl px-4 py-3 flex items-center justify-between shadow-sm">
                <div>
                  <p className="text-xs font-semibold text-neutral-900">
                    Registered Himachal Tour Operator
                  </p>
                  <p className="text-[11px] text-neutral-500">
                    Serving Indian travelers from Shimla & Manali since 2016
                  </p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                  HPTDC Verified
                </span>
              </div>
            </div>
          </div>

          {/* Right Narrative & Stat Rows */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <h3 className="text-2xl sm:text-3xl lg:text-[34px] font-medium tracking-tight text-neutral-900 leading-[1.2]">
                Traveling brings you closer to new peaks, people, and memories
              </h3>
              <p className="mt-3 text-sm sm:text-base text-neutral-500 leading-relaxed">
                Unlike generic aggregators, our operations desk sits right in the
                mountains. From road conditions at Rohtang and Kedarnath weather
                updates to handpicked homestays in Spiti and Nainital, we handle every
                mile personally.
              </p>
            </div>

            <div className="divide-y divide-neutral-200 border-t border-b border-neutral-200">
              {stats.map((item) => (
                <div
                  key={item.label}
                  className="py-5 flex items-center justify-between gap-4"
                >
                  <span className="text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-900">
                    {item.value}
                  </span>
                  <span className="text-sm sm:text-base text-neutral-500 text-right max-w-[160px] sm:max-w-none">
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
