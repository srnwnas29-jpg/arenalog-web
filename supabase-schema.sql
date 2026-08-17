-- 観戦ログ用テーブル
create table if not exists entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  category text not null,
  title text not null,
  score_a text,
  score_b text,
  date date,
  venue text,
  seat text,
  ticket_price text,
  rating int default 0,
  notes text,
  tags text[] default '{}',
  photo text,
  created_at timestamptz default now()
);

-- 行レベルセキュリティを有効化(自分のデータだけ読み書きできるようにする)
alter table entries enable row level security;

create policy "Users can manage their own entries"
on entries
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);
