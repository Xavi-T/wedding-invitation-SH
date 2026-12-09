-- ============================================================
-- Schema Supabase (Free Tier) cho Website Thiệp Cưới Online
-- Chú rể Văn Sơn & Cô dâu Lan Hương (17/01/2027)
-- Hướng dẫn: Copy toàn bộ nội dung này dán vào Supabase -> SQL Editor -> Run
-- ============================================================

-- 1. Bảng Lời Chúc Công Khai (wishes)
create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  sender_name text not null check (char_length(sender_name) between 2 and 80),
  side text not null default 'both' check (side in ('groom', 'bride', 'both')),
  message text not null check (char_length(message) between 4 and 500),
  likes_count integer not null default 0 check (likes_count >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_wishes_created_at on public.wishes (created_at desc);

alter table public.wishes enable row level security;

-- Cho phép mọi người đọc và gửi lời chúc công khai
drop policy if exists "Public can read wishes" on public.wishes;
create policy "Public can read wishes"
  on public.wishes
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Public can insert wishes" on public.wishes;
create policy "Public can insert wishes"
  on public.wishes
  for insert
  to anon, authenticated
  with check (true);

-- Function tăng lượt thả tim an toàn (chỉ cộng +1, không cho sửa nội dung lời chúc)
create or replace function public.increment_wish_like(target_wish_id uuid)
returns integer
language plpgsql
security definer
as $$
declare
  new_likes integer;
begin
  update public.wishes
  set likes_count = likes_count + 1
  where id = target_wish_id
  returning likes_count into new_likes;

  return new_likes;
end;
$$;

grant execute on function public.increment_wish_like(uuid) to anon, authenticated;

-- Bật Realtime cho bảng wishes để lời chúc mới hiện tức thì cho mọi khách đang xem
alter publication supabase_realtime add table public.wishes;

-- 2. Bảng Xác Nhận Tham Dự (rsvps — riêng tư, chỉ lưu và gửi email về chủ tiệc)
create table if not exists public.rsvps (
  id uuid primary key default gen_random_uuid(),
  guest_name text not null check (char_length(guest_name) between 2 and 100),
  side text not null default 'groom' check (side in ('groom', 'bride', 'both')),
  event_slot text not null,
  attendance text not null check (attendance in ('attending', 'declined', 'maybe')),
  guest_count integer not null default 1 check (guest_count between 0 and 20),
  note text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_rsvps_created_at on public.rsvps (created_at desc);

alter table public.rsvps enable row level security;

-- Chỉ cho phép ghi mới RSVP; danh sách khách chỉ bạn xem trong Supabase Dashboard
drop policy if exists "Public can submit rsvp" on public.rsvps;
create policy "Public can submit rsvp"
  on public.rsvps
  for insert
  to anon, authenticated
  with check (true);
