// Содержимое сайта Error Noir по умолчанию. Всё правится в админке (/admin) и хранится в KV под ключом "content".
// Основной язык — английский: поле `key`. Русский перевод — поле `key_ru`; если оно пустое, на /ru показывается английский текст.

export const DEFAULT_CONTENT = {
  // Какие блоки показывать на сайте ('1' — показывать)
  visible: { announce: '', stream: '1', music: '1', releases: '1', news: '1', reels: '1', video: '1', band: '1', members: '1', gallery: '1', live: '1', press: '1', merch: '1', products: '1', custom: '1', booking: '1' },

  // Оформление: логотипы и иконка сайта (пусто — стандартные), полоса-объявление над первым экраном
  brand: { logo: '', logo_footer: '', favicon: '', hero_anim: '1', header_social: '1' },
  announce: { text: 'New single Witch is out', text_ru: 'Вышел новый сингл Witch', link_label: 'Listen', link_label_ru: 'Слушать', url: '/listen' },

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
  releases: [],

  // Участники группы
  members_head: { title: 'The', title_ru: 'Состав', accent: 'line-up', accent_ru: 'группы', more: 'Read more', more_ru: 'Читать ещё' },
  members: [],

  // Фотогалерея
  gallery_head: { title: 'Photo', title_ru: 'Фото', accent: 'gallery', accent_ru: 'галерея' },
  gallery: [],

  // Отзывы и пресса
  press_head: { tag: 'Press', tag_ru: 'Пресса', title: 'They', title_ru: 'О нас', accent: 'say', accent_ru: 'говорят' },
  press: [],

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
    presskit_label: 'Press kit', presskit_label_ru: 'Пресс-кит', presskit_url: '', presskit_file: '',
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
    instagram: 'https://www.instagram.com/error_noir', youtube: 'https://www.youtube.com/@ErrorNoir', facebook: '', tiktok: '',
    telegram_channel: 'https://t.me/errornoir', telegram: 'holymollymo', whatsapp: '+995 568 533 526',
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
