-- La lettera di mezzanotte: tabelle, permessi e funzioni.
-- Regola di fondo: ogni telefono può leggere solo ciò che spetta al suo personaggio.

create extension if not exists pgcrypto with schema extensions;

create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  character_id text unique,
  is_narrator boolean not null default false,
  check (is_narrator or character_id is not null)
);

create table public.characters (
  id text primary key,
  position int not null,
  name text not null,
  age int not null,
  role text not null,
  description text not null
);

alter table public.profiles
  add foreign key (character_id) references public.characters (id);

create table public.character_secrets (
  character_id text primary key references public.characters (id) on delete cascade,
  story text not null,
  secret text not null,
  night text not null,
  alibi text,
  bonds jsonb not null default '[]',
  missions text not null
);

create table public.clues (
  id text primary key,
  position int not null,
  act int not null,
  title text not null,
  style text not null,
  content jsonb not null
);

-- Informazioni riservate alla narratrice, separate perché i giocatori leggono righe di "clues".
create table public.clue_guide (
  clue_id text primary key references public.clues (id) on delete cascade,
  suggested_character text not null references public.characters (id),
  is_key boolean not null default false,
  is_decoy boolean not null default false,
  is_initial boolean not null default false,
  seems text,
  means text,
  involves text,
  warning text
);

-- Storia, cronologia e finale da leggere.
create table public.narrator_docs (
  id text primary key,
  position int not null,
  title text not null,
  body text not null
);

create table public.deliveries (
  clue_id text not null references public.clues (id) on delete cascade,
  character_id text not null references public.characters (id) on delete cascade,
  sent_at timestamptz not null default now(),
  read_at timestamptz,
  primary key (clue_id, character_id)
);
create index on public.deliveries (character_id);

create table public.notes (
  user_id uuid primary key references auth.users (id) on delete cascade,
  body text not null default '' check (length(body) <= 50000),
  updated_at timestamptz not null default now()
);

create table public.push_subscriptions (
  endpoint text primary key,
  character_id text not null references public.characters (id) on delete cascade,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);

-- Chi sta chiedendo?
create function public.is_narrator() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select p.is_narrator from public.profiles p where p.user_id = (select auth.uid())), false)
$$;

create function public.my_character() returns text
language sql stable security definer set search_path = '' as $$
  select p.character_id from public.profiles p where p.user_id = (select auth.uid())
$$;

alter table public.profiles enable row level security;
alter table public.characters enable row level security;
alter table public.character_secrets enable row level security;
alter table public.clues enable row level security;
alter table public.clue_guide enable row level security;
alter table public.narrator_docs enable row level security;
alter table public.deliveries enable row level security;
alter table public.notes enable row level security;
alter table public.push_subscriptions enable row level security;

create policy "il proprio profilo" on public.profiles for select to authenticated
  using (user_id = (select auth.uid()));

create policy "personaggi per chi gioca" on public.characters for select to authenticated
  using ((select public.is_narrator()) or (select public.my_character()) is not null);

create policy "scheda propria o narratrice" on public.character_secrets for select to authenticated
  using ((select public.is_narrator()) or character_id = (select public.my_character()));

create policy "indizi ricevuti o narratrice" on public.clues for select to authenticated
  using (
    (select public.is_narrator())
    or exists (
      select 1 from public.deliveries d
      where d.clue_id = clues.id and d.character_id = (select public.my_character())
    )
  );

create policy "guida solo narratrice" on public.clue_guide for select to authenticated
  using ((select public.is_narrator()));

create policy "storia solo narratrice" on public.narrator_docs for select to authenticated
  using ((select public.is_narrator()));

create policy "consegne proprie o narratrice" on public.deliveries for select to authenticated
  using ((select public.is_narrator()) or character_id = (select public.my_character()));

create policy "note solo proprie" on public.notes for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create policy "avvisi: lettura" on public.push_subscriptions for select to authenticated
  using ((select public.is_narrator()) or character_id = (select public.my_character()));
create policy "avvisi: pulizia" on public.push_subscriptions for delete to authenticated
  using ((select public.is_narrator()) or character_id = (select public.my_character()));

-- Le scritture passano solo dalle funzioni qui sotto.
revoke all on all tables in schema public from anon, authenticated;
grant select on public.profiles, public.characters, public.character_secrets, public.clues,
  public.clue_guide, public.narrator_docs, public.deliveries, public.push_subscriptions to authenticated;
grant select, insert, update on public.notes to authenticated;
grant delete on public.push_subscriptions to authenticated;

-- Invio di un indizio: una volta sola, a una o più persone.
create function public.send_clue(p_clue text, p_characters text[]) returns text[]
language plpgsql security definer set search_path = '' as $$
declare
  v_sent text[];
begin
  if not public.is_narrator() then
    raise exception 'Solo la narratrice può inviare indizi' using errcode = '42501';
  end if;
  -- Blocca l'indizio: due tocchi ravvicinati non lo inviano due volte.
  perform 1 from public.clues where id = p_clue for update;
  if not found then
    raise exception 'Indizio inesistente';
  end if;
  if exists (select 1 from public.deliveries where clue_id = p_clue) then
    raise exception 'Indizio già inviato' using errcode = '23505';
  end if;
  with ins as (
    insert into public.deliveries (clue_id, character_id)
    select p_clue, c.id from public.characters c where c.id = any (p_characters)
    returning character_id
  )
  select array_agg(character_id) into v_sent from ins;
  if v_sent is null then
    raise exception 'Scegli almeno un destinatario';
  end if;
  return v_sent;
end $$;

-- Consegna in un colpo solo le lettere di Alberto non ancora inviate, ognuna al suo destinatario.
create function public.send_letters() returns text[]
language plpgsql security definer set search_path = '' as $$
declare
  v_sent text[];
begin
  if not public.is_narrator() then
    raise exception 'Solo la narratrice può inviare indizi' using errcode = '42501';
  end if;
  perform 1 from public.clues where id like 'L%' order by id for update;
  with ins as (
    insert into public.deliveries (clue_id, character_id)
    select g.clue_id, g.suggested_character from public.clue_guide g
    where g.clue_id like 'L%'
      and not exists (select 1 from public.deliveries d where d.clue_id = g.clue_id)
    returning character_id
  )
  select coalesce(array_agg(character_id), '{}') into v_sent from ins;
  return v_sent;
end $$;

create function public.mark_read(p_clue text) returns void
language sql security definer set search_path = '' as $$
  update public.deliveries set read_at = now()
  where clue_id = p_clue and character_id = public.my_character() and read_at is null
$$;

-- Riporta la partita all'inizio (utile dopo le prove).
create function public.reset_game() returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_narrator() then
    raise exception 'Solo la narratrice può ricominciare' using errcode = '42501';
  end if;
  delete from public.deliveries where true;
  delete from public.notes where true;
  insert into public.deliveries (clue_id, character_id)
    select clue_id, suggested_character from public.clue_guide where is_initial;
end $$;

create function public.save_push(p_endpoint text, p_p256dh text, p_auth text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if public.my_character() is null then
    raise exception 'Nessun personaggio' using errcode = '42501';
  end if;
  -- Lo stesso telefono può cambiare personaggio: vale l'ultimo accesso.
  insert into public.push_subscriptions (endpoint, character_id, p256dh, auth)
  values (p_endpoint, public.my_character(), p_p256dh, p_auth)
  on conflict (endpoint) do update
    set character_id = excluded.character_id, p256dh = excluded.p256dh, auth = excluded.auth;
end $$;

create function public.set_password(p_character text, p_password text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.is_narrator() then
    raise exception 'Solo la narratrice può cambiare le password' using errcode = '42501';
  end if;
  if length(p_password) < 6 then
    raise exception 'La password deve avere almeno 6 caratteri';
  end if;
  update auth.users u
    set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')), updated_at = now()
    from public.profiles p
    where p.user_id = u.id and p.character_id = p_character;
  if not found then
    raise exception 'Accesso non trovato';
  end if;
end $$;

revoke execute on all functions in schema public from public, anon;
grant execute on function public.is_narrator(), public.my_character(), public.send_clue(text, text[]),
  public.send_letters(), public.mark_read(text), public.reset_game(), public.save_push(text, text, text),
  public.set_password(text, text) to authenticated;

-- Crea o aggiorna un accesso. Si usa solo dall'editor SQL, mai dall'app.
create function public.crea_accesso(p_nome text, p_password text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_email text := p_nome || '@villa-aurora.example';
  v_id uuid;
begin
  select id into v_id from auth.users where email = v_email;
  if v_id is null then
    v_id := gen_random_uuid();
    insert into auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change, email_change_token_new
    ) values (
      '00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated', v_email,
      extensions.crypt(p_password, extensions.gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', ''
    );
    insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), v_id, v_id::text, 'email',
      jsonb_build_object('sub', v_id::text, 'email', v_email, 'email_verified', true), now(), now(), now());
  else
    update auth.users set encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')) where id = v_id;
  end if;
  insert into public.profiles (user_id, character_id, is_narrator)
  values (v_id, nullif(p_nome, 'narratrice'), p_nome = 'narratrice')
  on conflict (user_id) do nothing;
end $$;
revoke execute on function public.crea_accesso(text, text) from public, anon, authenticated;

alter publication supabase_realtime add table public.deliveries;
