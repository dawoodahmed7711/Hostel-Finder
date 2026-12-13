import Image from "next/image";
import Link from "next/link";

export default function HostelCard({
  hostel,
  imageLoading = "lazy",
  isFavorite = false,
  onToggleFavorite,
}) {
  const image = hostel.images?.[0] || "/hostel-fallback.svg";
  const rent = Number(hostel.monthlyRent).toLocaleString("en-PK");

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#C6C7C2]/60 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="relative h-56 overflow-hidden bg-[#E9DDC8]">
        <Image
          src={image}
          alt={hostel.name}
          fill
          unoptimized
          loading={imageLoading}
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-[#064E3B]/10 bg-white/95 px-3 py-1.5 text-xs font-bold text-[#064E3B] shadow-sm">
          <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
            <path fillRule="evenodd" d="M10 1.7 12.2 3l2.5.2 1.1 2.2 2 1.5-.5 2.5.5 2.5-2 1.5-1.1 2.2-2.5.2L10 17.1l-2.2-1.3-2.5-.2-1.1-2.2-2-1.5.5-2.5-.5-2.5 2-1.5 1.1-2.2 2.5-.2L10 1.7Zm3.2 6.1a.8.8 0 0 0-1.1-1.1L9 9.8 7.9 8.7a.8.8 0 0 0-1.1 1.1l1.7 1.7a.8.8 0 0 0 1.1 0l3.6-3.7Z" clipRule="evenodd" />
          </svg>
          Verified
        </span>
        <span className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#242424] shadow-sm">
          {hostel.availableRooms} {hostel.availableRooms === 1 ? "room" : "rooms"} available
        </span>
        {onToggleFavorite && (
          <button
            type="button"
            onClick={() => onToggleFavorite(hostel)}
            aria-label={isFavorite ? "Remove from saved hostels" : "Save hostel"}
            aria-pressed={isFavorite}
            className={`absolute bottom-3 right-3 grid h-10 w-10 place-items-center rounded-full shadow-sm transition ${
              isFavorite
                ? "bg-[#064E3B] text-white"
                : "bg-white/95 text-[#064E3B] hover:bg-white"
            }`}
          >
            <svg viewBox="0 0 24 24" fill={isFavorite ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" className="h-5 w-5" aria-hidden="true">
              <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
            </svg>
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="line-clamp-1 font-[family-name:var(--font-jakarta)] text-lg font-bold text-[#242424]">
              {hostel.name}
            </h2>
            <p className="mt-1 break-words text-sm leading-5 text-[#454744]">
              {hostel.address}, {hostel.city}
            </p>
          </div>
          {hostel.rating != null && hostel.reviewCount > 0 && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#FCEFDA] px-2.5 py-1 text-xs font-bold text-[#8A4B08]">
              <span aria-hidden="true">★</span> {hostel.rating}
              <span className="font-medium text-[#767774]">({hostel.reviewCount})</span>
            </span>
          )}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#E9DDC8] px-3 py-1.5 text-xs font-semibold text-[#242424]">
            {hostel.roomType || "Room type not specified"}
          </span>
        </div>

        <div className="mt-3 flex min-h-7 flex-wrap gap-2">
          {hostel.facilities?.length ? hostel.facilities.map((facility) => (
            <span key={facility} className="rounded-md bg-[#F1F1EC] px-2.5 py-1 text-xs text-[#454744]">
              {facility}
            </span>
          )) : <span className="text-xs text-[#767774]">Facilities not listed</span>}
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t border-[#C6C7C2]/50 pt-4">
          <p>
            <span className="block text-xs text-[#767774]">Monthly rent</span>
            <span className="mt-0.5 block font-[family-name:var(--font-jakarta)] text-lg font-bold text-[#064E3B]">
              PKR {rent}
            </span>
          </p>
          <Link
            href={`/hostels/${hostel._id}`}
            className="rounded-full bg-[#064E3B] px-4 py-2.5 text-center text-sm font-bold text-white transition hover:bg-[#0B513D]"
          >
            View details
          </Link>
        </div>
      </div>
    </article>
  );
}
