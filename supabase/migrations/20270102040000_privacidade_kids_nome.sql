-- O nome da criança, se a família quiser pôr, fica só no aparelho.
update public.paginas set corpo = replace(corpo, 'A Área Kids não pede cadastro, nome nem e-mail e não tem anúncios.', 'A Área Kids não pede cadastro nem e-mail e não tem anúncios. Se um adulto quiser, pode pôr o primeiro nome ou apelido de até 7 crianças. Esse nome e as pinturas ficam guardados só naquele aparelho: a igreja não recebe, e um adulto pode tirar quando quiser.')
where corpo like '%A Área Kids não pede cadastro, nome nem e-mail e não tem anúncios.%';
