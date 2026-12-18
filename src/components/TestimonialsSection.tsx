import RevealBlock from './RevealBlock';

const TESTIMONIAL_FIELDS = [
  'Client Quote',
  'Full Name & Role',
  'Company / Brand',
  'Project Outcome',
];

export default function TestimonialsSection() {
  return (
    <section className="border-b border-[#1C1917]/12 bg-[#F2EFEA] py-20 transition-colors duration-300 dark:border-[#F0ECE6]/10 dark:bg-[#1D1B1A] md:py-24">
      <div className="mx-auto max-w-[1280px] px-6 md:px-10">
        <RevealBlock>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <p className="text-[13px] font-medium text-[#A4552C] dark:text-[#D47E50]">
                05. Client Testimonials
              </p>
              <h2 className="mt-3 text-[clamp(1.75rem,2.6vw,2.35rem)] font-semibold leading-[1.15] tracking-[-0.02em] text-[#1C1917] dark:text-[#F0ECE6]">
                Verified client voices coming soon.
              </h2>
              <p className="mt-4 max-w-[48ch] text-[15px] leading-[1.65] text-[#5C544D] dark:text-[#B0A79E]">
                We only publish real feedback from people we work with. This section is ready to
                feature genuine testimonials as projects wrap up.
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-[#1C1917]/10 bg-[#E8E4E0]/65 p-6 transition-colors duration-300 dark:border-[#F0ECE6]/10 dark:bg-[#24211F] sm:p-8">
                <p className="text-[13px] font-semibold text-[#1C1917] dark:text-[#F0ECE6]">
                  Each published review includes:
                </p>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {TESTIMONIAL_FIELDS.map((item, idx) => (
                    <div
                      key={item}
                      className="flex items-center gap-3 border-b border-[#1C1917]/10 pb-2.5 text-[14px] text-[#5C544D] dark:border-[#F0ECE6]/10 dark:text-[#B0A79E]"
                    >
                      <span className="font-mono text-[12px] tabular-nums text-[#A4552C] dark:text-[#D47E50]">
                        0{idx + 1}
                      </span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </RevealBlock>
      </div>
    </section>
  );
}
