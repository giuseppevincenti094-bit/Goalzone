-- Affida una pagina a un iscritto (il suo nome utente compare sulla pagina). Da eseguire a mano, dopo il suo consenso.
update public.official_pages set manager_id = (select id from public.profiles where username = 'NOME_UTENTE') where slug = 'calcio';
-- Per riprenderla: update public.official_pages set manager_id = null where slug = 'calcio';
