// Содержимое сайта Error Noir по умолчанию. Всё правится в админке (/admin) и хранится в KV под ключом "content".
// Основной язык — английский: поле `key`. Русский перевод — поле `key_ru`; если оно пустое, на /ru показывается английский текст.

export const DEFAULT_CONTENT = {
  // Какие блоки показывать на сайте ('1' — показывать)
  visible: { announce: '', stream: '1', music: '1', releases: '1', news: '1', reels: '1', video: '1', band: '1', members: '1', gallery: '1', live: '1', past: '1', press: '1', merch: '1', products: '1', custom: '1', booking: '1' },

  // Оформление: логотипы и иконка сайта (пусто — стандартные), полоса-объявление над первым экраном
  brand: { logo: '', logo_footer: '', favicon: '', hero_anim: '1', header_social: '1' },
  announce: {
    text: 'New single Witch is out', text_ru: 'Вышел новый сингл Witch', link_label: 'Listen', link_label_ru: 'Слушать', url: '/listen',
    // ближайший концерт из «Концертов» — сам появляется в этой полосе и сам исчезает, когда концертов нет
    gig: '1', gig_label: 'Next show', gig_label_ru: 'Ближайший концерт', gig_tickets: 'Tickets', gig_tickets_ru: 'Билеты', gig_more: 'Details', gig_more_ru: 'Подробнее',
  },

  // Порядок и подписи пунктов меню. Заполняется само (normMenu в worker.js), здесь пусто.
  menu: [],

  hero: {
    tag: 'Gothic noir · rock band', tag_ru: 'Готик-нуар · рок-группа',
    title: 'Aesthetic melancholy', title_ru: 'Эстетика меланхолии',
    accent: 'and fierce passion', accent_ru: 'и неистовая страсть',
    btn_listen: 'Listen now', btn_listen_ru: 'Слушать',
    btn_video: 'Watch video', btn_video_ru: 'Смотреть клип',
    btn_book: 'Contact us', btn_book_ru: 'Связаться с нами',
    hear: 'Hear Witch', hear_ru: 'Послушать Witch',
    hear_on: 'Witch is playing', hear_on_ru: 'Играет Witch',
    photo_wide: '/media/stage-wide.webp', photo_tall: '/media/stage-tall.webp',
  },

  stream: {
    text: 'Witch is out on all platforms', text_ru: 'Witch уже на всех площадках',
    all_label: 'All platforms →', all_label_ru: 'Все площадки →',
    all_url: '/listen',
    // страница «Все площадки» (/listen): обложка, название песни и ссылки
    page_tag: 'Listen everywhere', page_tag_ru: 'Слушайте везде',
    page_btn: 'Play', page_btn_ru: 'Слушать',
    page_back: '← Error Noir', page_back_ru: '← Error Noir',
  },
  // Площадки, где есть песня. strip: '1' — ещё и в красной полосе на главной; на странице «Все площадки» — все.
  platforms: [
    { name: 'Spotify', url: 'https://found.ee/Rpb6aY', strip: '1' },
    { name: 'Apple Music', url: 'https://found.ee/C1ukMH', strip: '1' },
    { name: 'YouTube Music', url: 'https://music.youtube.com/watch?v=LX-eMs_y-z4', strip: '1' },
    { name: 'Bandcamp', url: 'https://errornoir.bandcamp.com/track/witch', strip: '1' },
    { name: 'YouTube', url: 'https://youtu.be/LX-eMs_y-z4', strip: '' },
    { name: 'Tidal', url: 'https://tidal.com/track/568876005', strip: '' },
    { name: 'Deezer', url: 'https://found.ee/DqrMWx', strip: '' },
    { name: 'Amazon Music', url: 'https://found.ee/9Yx6w5', strip: '' },
    { name: 'iTunes', url: 'https://found.ee/O0oAKd', strip: '' },
    { name: 'Pandora', url: 'https://found.ee/w3vDTk', strip: '' },
  ],

  single: {
    tag: 'New single', tag_ru: 'Новый сингл',
    title: 'Witch',
    text: 'A story of accepting otherness and the freedom to be yourself.', text_ru: 'История о принятии непохожести и свободе быть собой.',
    cover: '/media/witch-cover.webp', label: 'sun', label_img: '', audio: '/media/witch-preview.mp3',
    play: 'Play a fragment', play_ru: 'Включить фрагмент',
    playing: 'Now playing', playing_ru: 'Играет',
    f1_label: 'Released', f1_label_ru: 'Релиз', f1: '30.10.2026',
    f2_label: 'Video', f2_label_ru: 'Клип', f2: '31.10.2026',
    f3_label: 'Format', f3_label_ru: 'Формат', f3: 'Single', f3_ru: 'Сингл',
    btn_listen: 'Listen on all platforms', btn_listen_ru: 'Слушать на всех площадках',
    listen_url: '/listen',
    btn_video: 'Watch the video', btn_video_ru: 'Смотреть клип',
  },

  news_head: {
    title: 'News &', title_ru: 'Новости и',
    accent: 'backstage', accent_ru: 'бэкстейдж',
    reels_title: 'From the set · Witch', reels_title_ru: 'Со съёмок · Witch',
    reels_soon: 'Video coming soon', reels_soon_ru: 'Видео скоро',
  },
  news: [
    { date: 'Soon', date_ru: 'Скоро', title: 'Behind the scenes of Witch', title_ru: 'Как снимали Witch', text: 'How we shot the video — short films from the set.', text_ru: 'Как мы снимали клип — короткие ролики со съёмок.', tag: 'coming soon', tag_ru: 'скоро', url: '', link: '', link_ru: '' },
    { date: '31.10.2026', title: 'Official video for Witch', title_ru: 'Клип на песню Witch', text: 'A story of accepting otherness and the freedom to be yourself.', text_ru: 'История о принятии непохожести и свободе быть собой.', tag: '', url: 'https://youtu.be/LX-eMs_y-z4', link: 'Watch', link_ru: 'Смотреть' },
    { date: '30.10.2026', title: 'Witch is out', title_ru: 'Вышел сингл Witch', text: 'The new single on all streaming platforms.', text_ru: 'Новый сингл на всех стриминговых площадках.', tag: '', url: '/listen', link: 'Listen', link_ru: 'Слушать' },
  ],
  reels: [
    { caption: '', video: '', poster: '/media/band-van.webp' },
    { caption: '', video: '', poster: '/media/band-door.webp' },
    { caption: '', video: '', poster: '/media/band-street.webp' },
  ],

  video: {
    title: 'Official', title_ru: 'Официальный',
    accent: 'video', accent_ru: 'клип',
    text: 'Witch. A story of accepting otherness and the freedom to be yourself.', text_ru: 'Witch. История о принятии непохожести и свободе быть собой.',
    youtube: '', poster: '',
    soon: 'The video is coming soon', soon_ru: 'Клип скоро появится',
    more: 'More videos', more_ru: 'Ещё видео',
    play: 'Play the video', play_ru: 'Смотреть',
  },
  // Клипы и видео: первый — большой экран, остальные — превью под ним
  videos: [
    { title: 'Witch — official video', title_ru: 'Witch — официальный клип', src: 'https://youtu.be/LX-eMs_y-z4', poster: '' },
  ],

  // Релизы: дискография (обложка, название, год, ссылка)
  releases_head: { title: 'Our', title_ru: 'Наши', accent: 'records', accent_ru: 'релизы', listen: 'Listen', listen_ru: 'Слушать' },
  // Релизы. У каждого (кроме Witch — у него /listen и список platforms) своя страница /listen/<slug> со ссылками из поля links: «Площадка | ссылка» по строке.
  releases: [
    { cover: '/media/witch-cover.webp', title: 'Witch', type: 'Single', type_ru: 'Сингл', year: '2026', slug: '', url: '/listen', links: '' },
    { cover: 'https://f4.bcbits.com/img/a1154385701_16.jpg', title: 'Sadness Goes By', type: 'Single', type_ru: 'Сингл', year: '2026', slug: 'sadness-goes-by', url: '/listen/sadness-goes-by',
      links: 'Spotify | https://open.spotify.com/track/22VQKtGcxbXvn3PXH2qiyS\nApple Music | https://music.apple.com/us/album/sadness-goes-by-single/6789235833\nYouTube Music | https://music.youtube.com/watch?v=czFRCPCftxI\nBandcamp | https://errornoir.bandcamp.com/track/sadness-goes-by\nTidal | https://listen.tidal.com/track/541571448\nDeezer | https://www.deezer.com/album/1024895411\nAmazon Music | https://music.amazon.com/albums/B0H88FHF3R?trackAsin=B0H889ZCZV\nPandora | https://www.pandora.com/TR:209120550' },
    { cover: 'https://f4.bcbits.com/img/a2103834015_16.jpg', title: 'Infinity', type: 'EP', type_ru: 'EP', year: '2025', tracks: 'Infinity | infinity-track\nTime | time', slug: 'infinity', url: '/listen/infinity',
      links: 'Spotify | https://open.spotify.com/album/0cdZYITH1HK5PFOp16GueT\nApple Music | https://music.apple.com/us/album/infinity-single/1823461544\nYouTube Music | https://music.youtube.com/watch?v=E3Y3jRYyons\nDeezer | https://www.deezer.com/album/779876911\nTidal | https://tidal.com/album/444760858\nAmazon Music | https://music.amazon.com/albums/B0FFWNPNR5\nBandcamp | https://errornoir.bandcamp.com/track/infinity' },
    // треки EP Infinity — без своей карточки, только страница площадок (ссылки из строки «Треки» у EP)
    { cover: 'https://f4.bcbits.com/img/a2103834015_16.jpg', title: 'Infinity', type: 'Track', type_ru: 'Трек', year: '2025', hide: '1', slug: 'infinity-track', url: '/listen/infinity-track',
      links: 'Spotify | https://open.spotify.com/track/1TTzGQjght4MofsX9wP0Kk\nApple Music | https://music.apple.com/us/song/infinity/1823461547\nYouTube Music | https://music.youtube.com/watch?v=E3Y3jRYyons\nBandcamp | https://errornoir.bandcamp.com/track/infinity\nTidal | https://listen.tidal.com/track/444760860\nAmazon Music | https://music.amazon.com/albums/B0FFWNPNR5?trackAsin=B0FFWNJFHN\nPandora | https://www.pandora.com/TR:164459115' },
    { cover: 'https://f4.bcbits.com/img/a0208987410_16.jpg', title: 'Time', type: 'Track', type_ru: 'Трек', year: '2025', hide: '1', slug: 'time', url: '/listen/time',
      links: 'Spotify | https://open.spotify.com/track/1UIuo7NgP35AcZYCQGs7oF\nApple Music | https://music.apple.com/us/song/time/1823461545\nYouTube Music | https://music.youtube.com/watch?v=sik-ZBFg6TM\nBandcamp | https://errornoir.bandcamp.com/track/time\nTidal | https://listen.tidal.com/track/444760859\nDeezer | https://www.deezer.com/track/3436045771\nAmazon Music | https://music.amazon.com/albums/B0FFWNPNR5?trackAsin=B0FFWHM23Z\nPandora | https://www.pandora.com/TR:164459114' },
  ],

  // Участники группы
  members_head: { title: 'The', title_ru: 'Состав', accent: 'line-up', accent_ru: 'группы', more: 'Read more', more_ru: 'Читать ещё' },
  members: [],

  // Фотогалерея
  gallery_head: { title: 'Photo', title_ru: 'Фото', accent: 'gallery', accent_ru: 'галерея', show: '12', more: 'Show all photos', more_ru: 'Показать все фото', less: 'Show less', less_ru: 'Свернуть', credit_label: 'Photo:', credit_label_ru: 'Фото:', max: 'Full quality', max_ru: 'Макс. качество', orig: 'Original', orig_ru: 'Оригинал', orig_all: '', orig_all_label: 'All photos in full resolution', orig_all_label_ru: 'Все фото в оригинале' },
  gallery: [],

  // Отзывы и пресса
  press_head: { tag: 'Press', tag_ru: 'Пресса', title: 'They', title_ru: 'О нас', accent: 'say', accent_ru: 'говорят' },
  press: [
    { text: 'A dark, theatrical composition… a powerful, visceral work.', text_ru: 'Тёмная, театральная композиция… мощная, пробирающая до глубины работа.',
      author: 'Radio Castor · France', author_ru: 'Radio Castor · Франция', source: 'On Witch · translated from French', source_ru: 'О песне Witch · перевод с французского',
      url: 'https://www.radiocastor.com/index.php/error-noir-explore-les-tenebres-de-lhysterie-collective-avec-le-single-alt-rock-et-grunge-witch/' },
    { text: '“Witch” is one of the best releases of 2026.', text_ru: '«Witch» — один из лучших релизов 2026 года.',
      author: 'Music For All · Brazil', author_ru: 'Music For All · Бразилия', source: 'Translated from Portuguese', source_ru: 'Перевод с португальского',
      url: 'https://musicforall.com.br/error-noir-lanca-a-cinematografica-witch-e-promete-invadir-o-mundo-com-sua-musica/' },
    { text: 'The guitar brings weight, melody and a quality solo, while the vocals deliver all the emotion and power the song calls for. Simply unmissable!',
      text_ru: 'Гитара даёт тяжесть, мелодию и качественное соло, а вокал передаёт всю эмоцию и силу, которых требует песня. Просто нельзя пропустить!',
      author: 'Roadie Music · Brazil', author_ru: 'Roadie Music · Бразилия', source: 'On Witch · translated from Portuguese', source_ru: 'О песне Witch · перевод с португальского',
      url: 'https://roadie-music.com/error-noir-esbanja-talento-na-empolgante-witch/' },
    { text: 'The raw guitars hit hard from the start, while the drums keep everything moving with so much power.',
      text_ru: 'Сырые гитары бьют с первых секунд, а барабаны держат всё в движении с огромной силой.',
      author: 'Yellow & Black', source: 'On Sadness Goes By', source_ru: 'О песне Sadness Goes By · перевод с английского',
      url: 'https://yellowblackmusic.com/error-noir-sadness-goes-by/' },
    { text: 'A hypnotic confession filled with dark secrets and deep emotions.', text_ru: 'Гипнотическая исповедь, наполненная тёмными тайнами и глубокими эмоциями.',
      author: 'Rocker.am · Armenia', author_ru: 'Rocker.am · Армения', source: '', source_ru: 'Перевод с английского', url: '' },
  ],

  // Свои блоки: любой дополнительный раздел (текст, фото, кнопка) перед формой букинга
  custom: [],

  band: {
    tag: 'The band', tag_ru: 'Группа',
    title: 'Who', title_ru: 'Кто',
    accent: 'we are', accent_ru: 'мы',
    text: 'Error Noir is an independent alternative rock band based in Tbilisi, working at the crossroads of music, philosophy and visual art.\n\nThe band blends alternative rock, psychedelia, touches of grunge and trip-hop, and a gothic aesthetic.\n\nAt the heart of Error Noir’s work is an exploration of human nature and its contradictions: freedom, identity, love, fear and the finiteness of existence.\n\nTheir music is built on contrasts — sensuality and aggression, melancholy and expressiveness, hypnotic melodies and a powerful guitar sound.\n\nThe visual side of the project carries the musical statement further through symbolism, cinematic imagery and mystical iconography.',
    text_ru: 'Error Noir — независимая альтернативная рок-группа, базирующаяся в Тбилиси, на пересечении музыки, философии и визуального искусства.\n\nВ своём творчестве коллектив соединяет альтернативный рок, психоделику, элементы гранжа, трип-хопа и готическую эстетику.\n\nВ основе творчества Error Noir — исследование человеческой природы, её противоречий, свободы, идентичности, любви, страха и конечности существования.\n\nМузыка группы строится на контрастах: чувственность и агрессия, меланхолия и экспрессия, гипнотические мелодии и мощное гитарное звучание.\n\nВизуальная составляющая проекта продолжает музыкальное высказывание через символизм, кинематографичность и мистическую образность.',
    photo: '/media/band-door.webp',
  },

  live: {
    title: 'On', title_ru: 'На',
    accent: 'stage', accent_ru: 'сцене',
    text: 'Alternative rock with psychedelia, grunge and a gothic soul. Clubs, festivals and promoters — let’s talk.',
    text_ru: 'Альтернативный рок с психоделикой, гранжем и готической душой. Клубы, фестивали, промоутеры — давайте обсудим.',
    btn_book: 'Let’s collaborate', btn_book_ru: 'Обсудить сотрудничество',
    presskit_label: 'Press kit', presskit_label_ru: 'Пресс-кит', presskit_url: '/press-kit', presskit_file: '',
    card_tag: 'Error Noir · live',
    card_title: 'Next dates', card_title_ru: 'Ближайшие концерты',
    tickets: 'Tickets', tickets_ru: 'Билеты',
    empty_title: 'New shows', empty_title_ru: 'Новые концерты',
    empty_text: 'Tbilisi · Batumi', empty_text_ru: 'Тбилиси · Батуми',
    ask_title: 'Your city?', ask_title_ru: 'Ваш город?',
    ask_text: 'write us', ask_text_ru: 'напишите нам',
    tba: 'TBA', tba_ru: 'скоро',
    photo: '/media/band-street.webp',
  },
  gigs: [],

  // Афиши прошедших концертов: стена под блоком «На сцене». Порядок — как в списке (новые сверху).
  past_head: {
    tag: 'Archive', tag_ru: 'Архив',
    title: 'Past', title_ru: 'Прошедшие',
    accent: 'shows', accent_ru: 'концерты',
    show: '8',
    sort: 'date',
    more: 'Show all posters', more_ru: 'Показать все афиши',
    less: 'Hide', less_ru: 'Свернуть',
  },
  past: [
    ['loft4-new-years-night', 'New Year’s Night', '', '31.12.2025', 'Loft4, Batumi', 'Loft4, Батуми'],
    ['loft4-halloween-2025', 'Halloween in Loft4', '', '31.10.2025', 'Loft4, Batumi', 'Loft4, Батуми'],
    ['yahe-yerevan', 'Error Noir & Yahe', '', '03.10.2025', 'Muha Bar, Yerevan', 'Muha Bar, Ереван'],
    ['dilirock', 'DiliRock Forest Festival', '', '28–30.08.2026', 'Armenia', 'Армения'],
    ['rocklesque', 'Rocklesque', '', '02.08.2026', 'Sound Club Mechanica, Tbilisi', 'Sound Club Mechanica, Тбилиси'],
    ['mechanica-rock-concert', 'Rock Concert: Mike Nagaraev & The Band, Aguna, Error Noir', '', '11.07.2026', 'Mechanica Club, Tbilisi', 'Mechanica Club, Тбилиси'],
    ['loft4-infinity-show', 'Infinity Show — EP presentation', 'Infinity Show — презентация EP', '21.06.2025', 'Loft4, Batumi', 'Loft4, Батуми'],
    ['uncovered-fest', 'Uncovered Fest', '', '24.05.2025', 'Location Bar, Batumi', 'Location Bar, Батуми'],
    ['revolution-9-may', 'Wychez, Quasar, Pink Mouse, Jammie Dong, Error Noir', '', '09.05.2026', 'Revolution, Tbilisi', 'Revolution, Тбилиси'],
    ['puss-in-fuzz', 'Puss in Fuzz — female-fronted music fest', 'Puss in Fuzz — фестиваль групп с вокалистками', '06.03.2026', 'Sound Club Mechanica, Tbilisi', 'Sound Club Mechanica, Тбилиси'],
    ['imbolc', 'Imbolc', '', '01.02.2026', 'Revolution, Tbilisi', 'Revolution, Тбилиси'],
    ['loft4-new-year-2025', 'New Year Party', '', '01.01.2025', 'Loft4, Batumi', 'Loft4, Батуми'],
    ['sight-to-the-past', 'Sight to the Past', '', '14.12.2025', 'Revolution, Tbilisi', 'Revolution, Тбилиси'],
    ['dark-side', 'Live music', 'Живая музыка', '07.12.2025', 'Dark Side, Tbilisi', 'Dark Side, Тбилиси'],
    ['loft4-remember-november', 'Remember November with Loft4', '', '23.11.2024', 'Loft4, Batumi', 'Loft4, Батуми'],
    ['drop-bar', 'Live concert of original music', 'Концерт авторской музыки', '22.11.2024', 'Drop Bar, Batumi', 'Drop Bar, Батуми'],
    ['loft4-halloween-2024', 'Halloween Party', '', '31.10.2024', 'Loft4, Batumi', 'Loft4, Батуми'],
    ['loft4-freaky-halloween', 'Freaky Halloween', '', '31.10.2025', 'Loft4, Batumi', 'Loft4, Батуми'],
    ['revolution-3-august', 'Roditeli Leshi, my188mm, Error Noir', '', '03.08.2025', 'Revolution, Tbilisi', 'Revolution, Тбилиси'],
    ['loft4-die-hard-monday', 'Die Hard Monday', '', '13.05.2024', 'Loft4, Batumi', 'Loft4, Батуми'],
  ].map(([id, title, title_ru, date, place, place_ru]) => ({ img: '/media/posters/' + id + '.webp', title, title_ru, date, place, place_ru, url: '' })),

  merch: {
    tag: 'Merch', tag_ru: 'Мерч',
    title: 'The Error Noir', title_ru: 'Колода',
    accent: 'deck', accent_ru: 'Error Noir',
    text: 'Our own metaphoric cards — a line from our world on every card. A deck no other band has.',
    text_ru: 'Наши собственные метафорические карты — на каждой строчка из нашего мира. Такой колоды нет ни у одной группы.',
    soon: 'Coming soon', soon_ru: 'Скоро в продаже',
    buy_label: 'Buy the deck', buy_label_ru: 'Купить колоду', buy_url: '',
    products_title: 'Merch', products_title_ru: 'Мерч', buy: 'Buy', buy_ru: 'Купить', sold_out: 'Sold out', sold_out_ru: 'Нет в наличии',
  },
  // Товары мерча (футболки, винил…), показываются под колодой
  products: [],
  cards: [
    ['wolf', 'You will never leave his side'], ['crown', 'Until the sun sleeps'], ['sadness', 'The world is yours'],
    ['goodnight', 'Good night and forget my name'], ['impossible', 'Impossible things'], ['ouroboros', 'Everything will end someday'],
    ['chains', 'Nothing to lose'], ['eye', 'Always in your mind'], ['joy', 'Another’s joy'], ['river', 'One reflection'],
    ['door', 'Open door'], ['numbers', 'Numbers'], ['drummer', 'The drummer'], ['portrait', 'The portrait'], ['wolf2', 'The wolf'],
  ].map(([id, name]) => ({ img: '/media/cards/' + id + '.webp', name })),

  // Страница пресс-кита (/press-kit). Дискография — из «Релизов», цитаты — из «Прессы», фото — с первого экрана, «О группе» и галереи, ссылки — из «Контактов».
  presskit: {
    tag: 'Electronic press kit', tag_ru: 'Пресс-кит',
    h_about: 'About', h_about_ru: 'О группе',
    about: 'Error Noir is an independent alternative rock band from Tbilisi, working at the intersection of music, philosophy and cinematic art.\n\nThe band’s sound combines melancholic melodies, hypnotic rhythms, expressive vocals and powerful guitar energy. Its musical drama rests on the contrast between intimacy and expression, contemplation and inner protest.\n\nIn their songs, Error Noir explores identity, the nature of human relationships, freedom, time and existence. The personal intertwines with the universal, the philosophical with the social.\n\nVisual storytelling holds a special place in the band’s work: noir aesthetics, symbolism and cinematic imagery become an extension of the musical statement.\n\nFrom the existential reflections of Time and the exploration of human connection in Infinity to the social critique of Witch, Error Noir looks at human nature from different angles while keeping its emotional depth and recognisable atmosphere.\n\nThe band performs live in Georgia and Armenia, plays festivals and takes part in projects that bring music together with other art forms.',
    about_ru: 'Error Noir — независимая альтернативная рок-группа из Тбилиси, работающая на пересечении музыки, философии и кинематографического искусства.\n\nЗвучание коллектива объединяет меланхоличную мелодику, гипнотические ритмы, выразительный вокал и мощную гитарную энергетику. В основе музыкальной драматургии — контраст между интимностью и экспрессией, созерцательностью и внутренним протестом.\n\nВ своих композициях Error Noir обращается к вопросам идентичности, природы человеческих отношений, свободы, времени и существования. Личное переплетается с универсальным, а философское — с социальным.\n\nОсобое место в творчестве группы занимает визуальное повествование. Эстетика нуара, символизм и кинематографические образы становятся продолжением музыкального высказывания.\n\nОт экзистенциальных размышлений в Time и исследования человеческой взаимосвязи в Infinity до социальной критики в Witch — Error Noir рассматривает человеческую природу с разных сторон, сохраняя эмоциональную глубину и узнаваемую атмосферу.\n\nГруппа ведёт концертную деятельность в Грузии и Армении, выступает на фестивалях и участвует в проектах, объединяющих музыку с другими формами искусства.',
    h_sound: 'Sound', h_sound_ru: 'Звучание',
    sound: 'Alternative Rock / Psychedelic Rock / Trip-Hop Influences',
    h_disco: 'Discography', h_disco_ru: 'Дискография',
    h_press: 'Press', h_press_ru: 'Пресса',
    h_live: 'Live', h_live_ru: 'Концерты',
    live: '**Festivals:** DiliRock Forest Festival (Armenia, 2026), Kupalle (Georgia, 2026), Puss in Fuzz, Uncovered Fest\n**Shows:** Rocklesque — rock & burlesque at Sound Club Mechanica, Monsters of Tease\n**Clubs:** Mechanica, Revolution (Tbilisi) · Loft4 (Batumi) · Muha Bar (Yerevan)',
    live_ru: '**Фестивали:** DiliRock Forest Festival (Армения, 2026), Kupalle (Грузия, 2026), Puss in Fuzz, Uncovered Fest\n**Шоу:** Rocklesque — рок и бурлеск в Sound Club Mechanica, Monsters of Tease\n**Клубы:** Mechanica, Revolution (Тбилиси) · Loft4 (Батуми) · Muha Bar (Ереван)',
    posters: '0',
    posters_link: 'Posters of past shows — on the website →', posters_link_ru: 'Афиши прошедших концертов — на сайте →',
    h_photos: 'Photos', h_photos_ru: 'Фото',
    photos_note: 'Click a photo to open it in full size.', photos_note_ru: 'Нажмите на фото, чтобы открыть его в полном размере.',
    photos_fallback: '1',
    credit_label: 'Photo:', credit_label_ru: 'Фото:',
    download: 'Download original', download_ru: 'Скачать оригинал', orig_all: '', orig_all_label: '', orig_all_label_ru: '',
    h_links: 'Official links', h_links_ru: 'Официальные ссылки',
    h_contact: 'Contact', h_contact_ru: 'Связь',
    back: '← errornoir site', back_ru: '← на сайт',
  },

  // Фото для пресс-кита (свой список, галерея сайта сюда не попадает). Пока пуст — фото с первого экрана и «О группе».
  presskit_photos: [],

  booking: {
    tag: 'Contact', tag_ru: 'Связь',
    title: 'Get in', title_ru: 'Свяжитесь',
    accent: 'touch', accent_ru: 'с нами',
    text: 'Concerts, festivals, private events and collaborations. Leave a contact — we will get back to you.',
    text_ru: 'Концерты, фестивали, частные события и коллаборации. Оставьте контакт — мы ответим.',
    f_name: 'Your name', f_name_ru: 'Ваше имя', f_name_ph: 'Name', f_name_ph_ru: 'Имя',
    f_contact: 'Email, Telegram or phone', f_contact_ru: 'Почта, Telegram или телефон', f_contact_ph: 'How to reach you', f_contact_ph_ru: 'Как с вами связаться',
    f_msg: 'What is it about?', f_msg_ru: 'О чём речь?', f_msg_ph: 'Date, city, venue…', f_msg_ph_ru: 'Дата, город, площадка…',
    f_send: 'Send', f_send_ru: 'Отправить',
    form_done: 'Thank you! We will get back to you soon.', form_done_ru: 'Спасибо! Скоро ответим.',
    err_fill: 'Please fill in your name and contact.', err_fill_ru: 'Заполните имя и контакт.',
    err_send: 'Could not send. Please write to us directly.', err_send_ru: 'Не получилось отправить. Напишите нам напрямую.',
    write_us: 'Or write directly:', write_us_ru: 'Или напишите напрямую:',
    with_social: '',
  },

  contacts: {
    email: '', phone: '+995 568 533 526',
    instagram: 'https://www.instagram.com/error_noir', youtube: 'https://www.youtube.com/@ErrorNoir', facebook: '', tiktok: 'https://www.tiktok.com/@error.noir', bandcamp: 'https://errornoir.bandcamp.com',
    telegram_channel: 'https://t.me/errornoir', telegram: 'holymollymo', whatsapp: '+995 568 533 526',
    // страницы группы на стриминговых сервисах (артист, а не отдельная песня) — в пресс-ките
    spotify: 'https://open.spotify.com/artist/565jGOF76qoKSt0izqHL21', apple_music: 'https://music.apple.com/us/artist/error-noir/1790461863',
    deezer: 'https://www.deezer.com/artist/298437541', tidal: 'https://tidal.com/artist/53279559', youtube_music: '', amazon_music: '',
    city: 'Tbilisi · Batumi, Georgia', city_ru: 'Тбилиси · Батуми, Грузия',
  },
  contacts_extra: [],

  footer: { copy: 'Error Noir', note: '', link_label: '', url: '' },

  seo: {
    title: 'Error Noir — alternative rock band from Tbilisi', title_ru: 'Error Noir — альтернативная рок-группа из Тбилиси',
    desc: 'Error Noir is an independent alternative rock band from Tbilisi: alternative rock, psychedelia, grunge, trip-hop and a gothic aesthetic. New single Witch, video, concerts and booking.',
    desc_ru: 'Error Noir — независимая альтернативная рок-группа из Тбилиси: альтернативный рок, психоделика, гранж, трип-хоп и готическая эстетика. Новый сингл Witch, клип, концерты и сотрудничество.',
    image: '',
  },

  ui: {
    menu_more: 'More', menu_more_ru: 'Ещё',
  },
};
