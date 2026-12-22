import type { Metadata } from "next";
import { WeddingExperience } from "@/components/WeddingExperience";
import {
  getBothDaysSummary,
  resolveInvitationContext,
  weddingConfig,
} from "@/config/wedding";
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

export async function generateMetadata({
  searchParams,
}: HomePageProps): Promise<Metadata> {
  const params = await searchParams;
  const invitation = resolveInvitationContext({
    to: firstParam(params.to),
    side: firstParam(params.side),
    slot: firstParam(params.slot),
    time: firstParam(params.time),
    date: firstParam(params.date),
  });

  const media = getMediaManifest();
  const ogImage = media.ogCover || media.heroCover || media.gallery[0]?.src;
  const familyLabel = weddingConfig.families[invitation.preferredSide].label;

  const title = invitation.guestName
    ? `Thiệp Mời ${invitation.guestName} — Đám Cưới ${weddingConfig.couple.displayTitle}`
    : `Thiệp Cưới Online | ${weddingConfig.couple.displayTitle} — 17.01.2027`;

  const greetingTarget = invitation.guestName || "quý vị cùng gia đình";
  let description: string;

  if (invitation.invitedAllDays) {
    description = `Trân trọng mời ${greetingTarget} đến chung vui cả 2 ngày cùng gia đình ${familyLabel}: ${getBothDaysSummary(invitation.preferredSide)}.`;
  } else if (invitation.spotlightSlot) {
    const slot = invitation.spotlightSlot;
    description = `Trân trọng kính mời ${greetingTarget} đến dự ${slot.title} lúc ${slot.timeText} ${slot.weekday}, ${slot.dateText}${
      slot.lunarDate ? ` (${slot.lunarDate})` : ""
    }.`;
  } else {
    description = `Trân trọng kính mời ${greetingTarget} đến chung vui trong ngày trọng đại của ${weddingConfig.couple.displayTitle} (${weddingConfig.couple.officialDateFull} — ${weddingConfig.couple.officialLunarDate}).`;
  }

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      locale: "vi_VN",
      ...(ogImage
        ? { images: [{ url: ogImage, width: 1200, height: 630, alt: title }] }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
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
