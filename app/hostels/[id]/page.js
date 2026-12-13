import HostelDetail from "@/components/public/HostelDetail";

export default async function HostelDetailPage({ params }) {
  const { id } = await params;
  return <HostelDetail id={id} />;
}
