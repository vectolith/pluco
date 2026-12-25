-- Market data index for PLUCO: listings, sales and per-collection stats
-- (floor, last price, all-time high, market cap).
-- Fed by scripts/market-index.mjs from PLUCO marketplace events on Base.

create table if not exists market_listings (
  listing_id     numeric primary key,
  collection     text not null,
  token_id       numeric not null,
  seller         text not null,
  price          numeric not null,          -- wei
  active         boolean not null default true,
  updated_block  numeric not null,
  updated_at     timestamptz not null default now()
);

create index if not exists market_listings_collection_active
  on market_listings (collection, active, price);

create table if not exists market_sales (
  id            bigserial primary key,
  listing_id    numeric not null,
  collection    text not null,
  token_id      numeric not null,
  buyer         text not null,
  price         numeric not null,           -- wei, total paid
  royalty       numeric not null default 0,
  fee           numeric not null default 0,
  block_number  numeric not null,
  tx_hash       text not null,
  log_index     integer not null,
  unique (tx_hash, log_index)
);

create index if not exists market_sales_collection_block
  on market_sales (collection, block_number);

create table if not exists market_tokens (
  collection  text not null,
  token_id    numeric not null,
  primary key (collection, token_id)
);

-- Per-token market data.
create or replace view token_stats as
select
  l.collection,
  l.token_id,
  min(l.price) filter (where l.active)                        as floor_price,
  (select s.price
     from market_sales s
    where s.collection = l.collection and s.token_id = l.token_id
    order by s.block_number desc, s.log_index desc
    limit 1)                                                  as last_price,
  (select max(s.price)
     from market_sales s
    where s.collection = l.collection and s.token_id = l.token_id) as ath_price
from market_listings l
group by l.collection, l.token_id;

-- Per-collection market data.
create or replace view collection_stats as
select
  t.collection,
  count(*)::numeric                                            as supply,
  (select min(l.price) from market_listings l
    where l.collection = t.collection and l.active)            as floor_price,
  (select s.price from market_sales s
    where s.collection = t.collection
    order by s.block_number desc, s.log_index desc
    limit 1)                                                   as last_price,
  (select max(s.price) from market_sales s
    where s.collection = t.collection)                         as ath_price,
  (select count(*) from market_sales s
    where s.collection = t.collection)                         as sales_count,
  (select min(l.price) from market_listings l
    where l.collection = t.collection and l.active) * count(*) as market_cap
from market_tokens t
group by t.collection;
