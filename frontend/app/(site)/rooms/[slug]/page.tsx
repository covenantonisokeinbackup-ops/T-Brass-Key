import { notFound } from "next/navigation";
import RoomBookingSection from "@/components/RoomBookingSection";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

interface Room {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceNaira: number;
  capacity: number;
  amenities: string[];
  images: string[];
  videoUrl: string | null;
  available: boolean;
}

async function getRoom(slug: string): Promise<Room | null> {
  try {
    const res = await fetch(`${API_URL}/rooms/${slug}`, { cache: "no-store" });
    if (!res.ok) return null;
    const data = await res.json();
    return data ?? null;
  } catch {
    return null;
  }
}

export default async function RoomDetailPage({ params }: { params: { slug: string } }) {
  const room = await getRoom(params.slug);

  if (!room) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-5xl px-5 pb-20 pt-28 sm:px-6 md:px-10">
      {room.videoUrl ? (
        <video
          src={room.videoUrl}
          poster={room.images?.[0]}
          controls
          className="aspect-video w-full rounded-2xl border border-white/10 object-cover"
        />
      ) : room.images?.[0] ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={room.images[0]}
          alt={room.name}
          className="aspect-video w-full rounded-2xl border border-white/10 object-cover"
        />
      ) : null}

      {room.images && room.images.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto">
          {room.images.slice(1).map((url, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={i}
              src={url}
              alt={`${room.name} photo ${i + 2}`}
              className="h-20 w-32 flex-shrink-0 rounded-lg border border-white/10 object-cover"
            />
          ))}
        </div>
      )}

      <p className="mt-8 text-xs uppercase tracking-widest2 text-brass-light">Rooms</p>
      <h1 className="mt-3 font-display text-4xl text-ivory md:text-5xl">{room.name}</h1>
      <p className="mt-4 max-w-xl text-ivory/60">{room.description}</p>

      <ul className="mt-4 flex flex-wrap gap-2">
        {room.amenities.map((a) => (
          <li key={a} className="rounded-full border border-white/10 px-3 py-1 text-xs text-ivory/60">
            {a}
          </li>
        ))}
      </ul>

      <p className="mt-6 font-display text-2xl text-brass-light">
        ₦{room.priceNaira.toLocaleString()}
        <span className="text-sm text-ivory/40"> / night</span>
      </p>

      <div className="mt-10">
        <RoomBookingSection roomId={room.id} nightlyRate={room.priceNaira} available={room.available} />
      </div>
    </div>
  );
}
