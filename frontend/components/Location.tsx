import { hotel } from "@/lib/data";

export default function Location() {
  return (
    <section id="location" className="border-t border-white/5">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-28 md:grid-cols-2 md:px-10">
        <div>
          <p className="text-xs uppercase tracking-widest2 text-brass-light">Find us</p>
          <h2 className="mt-3 font-display text-4xl text-ivory md:text-5xl">Location</h2>
          <p className="mt-6 max-w-sm text-ivory/60">{hotel.address}</p>
          <p className="mt-2 text-ivory/60">Tel: {hotel.phone}</p>
        </div>
        <div className="aspect-video overflow-hidden rounded-2xl border border-white/10">
          <iframe
            title="T Brass Key location map"
            src="https://www.google.com/maps?q=T+Brass+Key+Luxury+Hotel+and+Suites+Port+Harcourt&output=embed"
            className="h-full w-full"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}
