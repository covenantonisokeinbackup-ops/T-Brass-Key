import { hotel } from "@/lib/data";

export default function Footer() {
  return (
    <footer className="border-t border-white/5">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-6 py-14 md:flex-row md:items-center md:px-10">
        <div>
          <p className="font-display text-xl text-ivory">{hotel.shortName}</p>
          <p className="mt-1 text-sm text-ivory/40">{hotel.city}, Rivers State</p>
        </div>
        <div className="flex gap-6 text-sm text-ivory/50">
          <a href="#" className="hover:text-brass-light">Instagram</a>
          <a href="#" className="hover:text-brass-light">Facebook</a>
          <a href={`https://wa.me/234${hotel.phone.replace(/\D/g, "").slice(1)}`} className="hover:text-brass-light">
            WhatsApp
          </a>
          <a href={`tel:${hotel.phone}`} className="hover:text-brass-light">Call</a>
        </div>
      </div>
    </footer>
  );
}
