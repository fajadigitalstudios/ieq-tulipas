-- Mensagens de exemplo que nunca tiveram vídeo: saem do site (ficam guardadas no painel como arquivadas).
update public.pregacoes set status = 'arquivado'
where demo and midia_url is null and slug in ('jesus-salva', 'crescer-e-se-despir-de-versoes-antigas');
