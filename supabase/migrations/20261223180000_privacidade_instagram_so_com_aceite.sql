-- O Instagram grava cookie próprio e agora só carrega com o aceite ou a pedido da pessoa.
update public.paginas set corpo = replace(corpo,
  '- **Instagram e Spotify:** publicações e áudios.',
  '- **Instagram:** publicações. Ele usa cookies próprios e só carrega se você aceitar o aviso ou tocar em Ver os posts.' || E'\n' || '- **Spotify:** áudios.')
where slug = 'privacidade';
