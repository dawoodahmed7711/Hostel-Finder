export default function ReviewCard({ review }) {
  return (
    <article className="flex h-full flex-col justify-between rounded-2xl border border-[#C6C7C2]/50 bg-white p-5 shadow-sm">
      <div>
        <div
          className="flex items-center gap-1 text-amber-600"
          aria-label={`${review.rating} out of 5 stars`}
        >
          {Array.from({ length: 5 }, (_, index) => (
            <span
              key={index}
              aria-hidden="true"
              className={index < review.rating ? "" : "text-slate-300"}
            >
              ★
            </span>
          ))}
          <span className="ml-1 text-xs font-bold text-[#454744]">
            {review.rating}.0
          </span>
        </div>
        <p className="mt-4 whitespace-pre-line text-sm leading-6 text-[#242424]">
          “{review.comment}”
        </p>
      </div>
      <div className="mt-5 border-t border-[#C6C7C2]/50 pt-4">
        <p className="font-bold text-[#242424]">{review.user.name}</p>
        <p className="mt-1 text-xs text-[#454744]">
          {review.hostel.name} · {review.hostel.city}
        </p>
      </div>
    </article>
  );
}
