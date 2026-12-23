-- A agência passou a somar também botões, tipo de aparelho e origem da visita, sem código no aparelho.
update public.paginas set corpo = replace(corpo, 'Se você escolher só o necessário, contamos apenas que a página foi aberta, sem código nenhum. Na Área Kids nunca usamos esse código.', 'Se você escolher só o necessário, esse código não é usado. Na Área Kids nunca usamos esse código.

**Soma sem identificar ninguém:** a agência que cuida do site, a Fajã Publicidade, soma as páginas abertas, os botões tocados, o tipo de aparelho e de onde veio a visita. Não guarda nome, endereço de internet nem código do aparelho. A Área Kids e as páginas da sua conta ficam de fora. Nas páginas de orações, testemunhos e contato, os botões tocados não são contados. Essa soma fica no Cloudflare.')
where slug = 'privacidade';
