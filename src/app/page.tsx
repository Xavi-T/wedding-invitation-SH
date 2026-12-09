import { WeddingExperience } from "@/components/WeddingExperience";
import { resolveInvitationContext } from "@/config/wedding";
import { listFallbackWishes } from "@/lib/fallbackStore";
import { getMediaManifest } from "@/lib/media";
import { getSupabaseServerClient, type WishRecord } from "@/lib/supabase";

export const dynamic = "force-dynamic";

interface HomePageProps {
  searchParams: Promise<{
    to?: string | string[];
    side?: string | string[];
    slot?: string | string[];
    time?: string | string[];
    date?: string | string[];
  }>;
}

function firstParam(value?: string | string[]): string | undefined {
  if (Array.isArray(value)) return value[0];
  return value;
}

async function fetchInitialWishes(): Promise<WishRecord[]> {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return listFallbackWishes();
  }

  const { data, error } = await supabase
    .from("wishes")
    .select("id, sender_name, side, message, likes_count, created_at")
    .order("created_at", { ascending: false })
    .limit(120);

  if (error || !data) {
    return listFallbackWishes();
  }

  return data as WishRecord[];
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;

  const invitation = resolveInvitationContext({
    to: firstParam(params.to),
    side: firstParam(params.side),
    slot: firstParam(params.slot),
    time: firstParam(params.time),
    date: firstParam(params.date),
  });

  const media = getMediaManifest();
  const initialWishes = await fetchInitialWishes();

  return (
    <WeddingExperience
      invitation={invitation}
      media={media}
      initialWishes={initialWishes}
    />
  );
}
