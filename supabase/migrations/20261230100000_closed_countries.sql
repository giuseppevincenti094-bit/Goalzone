-- Paesi con regole più pesanti sui social: iscrizioni chiuse finché non ci sono le verifiche richieste.
-- Per riaprirne uno: update public.country_rules set is_open = true where code = 'GB';
insert into public.country_rules (code, minimum_age, is_open)
values ('GB', 16, false), ('TR', 16, false), ('AE', 16, false), ('GA', 16, false)
on conflict (code) do update set is_open = false;
