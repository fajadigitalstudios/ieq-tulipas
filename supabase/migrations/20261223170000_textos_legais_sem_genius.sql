-- As letras saíram do site: a política e os termos param de citar o Genius.
-- A política também passa a falar do nome completo e da informação pública do guia.
update public.paginas set corpo = replace(replace(replace(corpo,
  E'- **Genius:** letras dos louvores.\n', ''),
  '- **Conta:** nome, apelido', '- **Conta:** nome completo, apelido'),
  E'\n\n## Cookies e memória do aparelho', E'\n\n## Negócios do bairro no guia\nAlguns cartões do guia de empresários usam só informação pública de comércios do bairro, como nome, endereço e telefone da loja no Google Maps. Eles vêm marcados. Se o negócio é seu, peça para corrigir ou tirar pela página [Contato](/contato).\n\n## Cookies e memória do aparelho')
where slug = 'privacidade' and corpo not like '%## Negócios do bairro no guia%';

update public.paginas set corpo = replace(replace(corpo,
  'Os vídeos aparecem pelo YouTube e as letras dos louvores pelo Genius. Os direitos são dos autores, das gravadoras e desses serviços.',
  'Os vídeos aparecem pelo YouTube. Os direitos são dos autores, das gravadoras e desse serviço.'),
  '- Use seus dados verdadeiros e', '- Use seu nome completo e dados verdadeiros e')
where slug = 'termos';
