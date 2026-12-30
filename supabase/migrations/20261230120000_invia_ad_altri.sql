-- Un indizio già dato si può mandare anche ad altri: chi ce l'ha non lo riceve due volte.
create or replace function public.send_clue(p_clue text, p_characters text[]) returns text[]
language plpgsql security definer set search_path = '' as $$
declare
  v_sent text[];
begin
  if not public.is_narrator() then
    raise exception 'Solo la narratrice può inviare indizi' using errcode = '42501';
  end if;
  if coalesce(cardinality(p_characters), 0) = 0 then
    raise exception 'Scegli almeno un destinatario';
  end if;
  perform 1 from public.clues where id = p_clue for update;
  if not found then
    raise exception 'Indizio inesistente';
  end if;
  with ins as (
    insert into public.deliveries (clue_id, character_id)
    select p_clue, c.id from public.characters c where c.id = any (p_characters)
    on conflict do nothing
    returning character_id
  )
  select array_agg(character_id) into v_sent from ins;
  if v_sent is null then
    raise exception 'Indizio già inviato' using errcode = '23505';
  end if;
  return v_sent;
end $$;
