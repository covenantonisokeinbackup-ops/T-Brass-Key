import RoomForm from "@/components/admin/RoomForm";

export default function NewRoomPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-10 sm:px-6 md:px-10">
      <p className="text-xs uppercase tracking-widest2 text-brass-light">Staff</p>
      <h1 className="mt-1 font-display text-3xl text-ivory">Add a room</h1>
      <div className="mt-8">
        <RoomForm />
      </div>
    </div>
  );
}
