import ExploreHostels from "@/components/public/ExploreHostels";

export default async function ExplorePage({ searchParams }) {
  const params = await searchParams;

  return (
    <ExploreHostels
      initialFilters={{
        q: typeof params?.q === "string" ? params.q : "",
        city: typeof params?.city === "string" ? params.city : "",
        location: typeof params?.location === "string" ? params.location : "",
        minPrice: typeof params?.minPrice === "string" ? params.minPrice : "",
        maxPrice: typeof params?.maxPrice === "string" ? params.maxPrice : "",
        facilities: Array.isArray(params?.facility)
          ? params.facility
          : typeof params?.facility === "string"
            ? [params.facility]
            : [],
      }}
    />
  );
}
