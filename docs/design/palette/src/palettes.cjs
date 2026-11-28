// Tres direcciones de paleta. Cada var es un rol; los hex se justifican en 00/01-*.md
const common = { 'tel-marco': '#121212' };

const A = {
  letter: 'A', name: 'La hora ámbar',
  concept: 'Awanta es la pausa, y la pausa tiene color: el ámbar de la arena que cae en el reloj, del ají amarillo y de la luz de la tarde en Lima. La espera deja de ser un estado escondido y se vuelve la marca. Ámbar y tinta, nada más.',
  aaaFrom: '#1C1309', aaaTo: '#FFE7C2',
  vars: {
    ...common,
    page: '#FFF8EE', paper: '#FFF8EE', 'paper-2': '#F6EADA', surface: '#FFFFFF',
    ink: '#1C1309', 'ink-2': '#5E4B36', line: '#EEDFCA', 'line-strong': '#9C8A72',
    'hero-bg': '#F7961C', 'hero-ink': '#1C1309', 'hero-ink-2': '#5C2E00', acento: '#FFF8EE', 'acento-bg': '#1C1309',
    'btn-hero-bg': '#1C1309', 'btn-hero-ink': '#FFD08A', 'btn-hero-edge': '#000',
    'logo-band': '#F7961C', 'punto': '#1C1309',
    'chip-on-bg': '#1C1309', 'chip-on-ink': '#FFD08A',
    'wait-bg': '#FFEBC9', 'wait-text': '#7A4300', 'wait-mark': '#F7961C', 'wait-ic': '#1C1309', 'wincha-mark': '#1C1309',
    'ok-bg': '#E0F0E6', 'ok-text': '#1D6B4C',
    stop: '#A8382D', 'on-stop': '#FFFFFF', 'stop-edge': '#6E1F18', sello: '#A8382D',
    prac: '#3346A0', 'prac-bg': '#E6E9F8',
    'home-bg': '#F7961C', 'home-ink': '#1C1309', 'home-ink-2': '#5C2E00', 'home-card': '#1C1309', 'home-card-ink': '#FFD08A', 'home-card-ink-2': '#F6EADA',
    'bar-bg': '#F7961C', 'bar-ink': '#1C1309',
    'acc-bg': '#1C1309', 'acc-ink': '#F7961C',
    'app-bg': '#F6EADA', 'recibo-bg': '#FFFDF7',
    btn: '#F7961C', 'on-btn': '#1C1309',
  },
  heroDeco: `<div class="deco-a" aria-hidden="true"></div>`,
  css: `
.deco-a{position:absolute;left:0;right:0;bottom:0;height:34px;background:
 repeating-linear-gradient(90deg,#1C1309 0 3px,transparent 3px 120px) bottom/100% 30px no-repeat,
 repeating-linear-gradient(90deg,#1C1309 0 2px,transparent 2px 20px) bottom/100% 14px no-repeat;border-bottom:4px solid #1C1309;z-index:1}
.dir-a .hero{padding-bottom:96px}
.dir-a .titular .acento{padding:0 .12em .02em}
.dir-a .panel{box-shadow:10px 10px 0 #1C1309;border:2.5px solid #1C1309}
.dir-a .tel-bar .pill-prac{background:#E6E9F8}
.dir-a .home-top{padding-bottom:26px}
.dir-a .btn-prim{box-shadow:0 4px 0 #1C1309;border:2px solid #1C1309}
.dir-a .resultado{border:2px dashed #1C1309}
`,
  swatches: [
    { name: 'Ámbar ají (dominante)', hex: '#F7961C', on: '#1C1309', use: 'Fondo de marca, saldo, botón principal. Tinta encima 8.14:1' },
    { name: 'Tinta tostada', hex: '#1C1309', on: '#FFD08A', use: 'Texto, botón de la landing, acciones. 17.9:1 sobre papel' },
    { name: 'Papel arroz', hex: '#FFF8EE', on: '#1C1309', use: 'Fondo de app' },
    { name: 'Ámbar texto', hex: '#7A4300', on: '#FFFFFF', use: 'Texto de espera. 7.98:1 sobre blanco' },
    { name: 'Espera fondo', hex: '#FFEBC9', on: '#7A4300', use: 'Tarjeta de espera' },
    { name: 'Salvo', hex: '#1D6B4C', on: '#FFFFFF', use: 'Éxito / a salvo. 5.45:1 sobre su fondo' },
    { name: 'Ladrillo (solo frenar)', hex: '#A8382D', on: '#FFFFFF', use: 'Frenar y sello. Blanco 6.42:1' },
    { name: 'Añil cuaderno (práctica)', hex: '#3346A0', on: '#FFFFFF', use: 'Solo Modo práctica. 6.88:1 sobre su fondo' },
  ],
};

const B = {
  letter: 'B', name: 'Lomas',
  concept: 'En invierno, el cielo panza de burro de Lima no da sol, pero su garúa hace florecer las lomas: el cerro gris se vuelve verde. Eso es Awanta: lo que aguanta, florece. Gris de neblina arriba, verde de loma abajo; la espera, en ámbar.',
  aaaFrom: '#F2C46B', aaaTo: '#FFF1CF',
  vars: {
    ...common,
    page: '#F4F5F1', paper: '#F4F5F1', 'paper-2': '#E6E8E3', surface: '#FFFFFF',
    ink: '#0E1A14', 'ink-2': '#44524B', line: '#DCDFD8', 'line-strong': '#87918B',
    'hero-bg': '#00804F', 'hero-ink': '#FFFFFF', 'hero-ink-2': '#D2F0DE', acento: '#0E1A14', 'acento-bg': '#F2C46B', 'hero-ink-2b': '#FFFFFF',
    word: '#FFFFFF', kicker: '#FFFFFF',
    'btn-hero-bg': '#0E1A14', 'btn-hero-ink': '#FFFFFF', 'btn-hero-edge': '#000',
    'logo-band': '#00804F', punto: '#F2C46B', 'logo-ink': '#006B45', 'nav-ink': '#0E1A14',
    'chip-on-bg': '#006B45', 'chip-on-ink': '#FFFFFF',
    'wait-bg': '#FBEBCB', 'wait-text': '#7A4D06', 'wait-mark': '#F2C46B', 'wincha-mark': '#B07A1E',
    'ok-bg': '#DCF3E4', 'ok-text': '#006B45',
    stop: '#A3443A', 'on-stop': '#FFFFFF', 'stop-edge': '#6B2A23', sello: '#A3443A',
    prac: '#3346A0', 'prac-bg': '#E6E9F8',
    'home-bg': '#00804F', 'home-ink': '#FFFFFF', 'home-ink-2': '#FFFFFF', 'home-card': '#00573A', 'home-card-ink': '#FFFFFF', 'home-card-ink-2': '#CDEBD9',
    'bar-bg': '#00804F', 'bar-ink': '#FFFFFF',
    'acc-bg': '#DCF3E4', 'acc-ink': '#006B45',
    'app-bg': '#D7D9D4', 'recibo-bg': '#FFFEFA',
    btn: '#006B45', 'on-btn': '#FFFFFF',
  },
  heroDeco: `<svg class="deco-b" viewBox="0 0 1440 300" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H1440 V150 C 1300 200 1180 120 1040 150 S 760 230 560 170 S 200 120 0 190 Z" fill="#D7D9D4"/><path d="M0 0 H1440 V110 C 1250 150 1150 90 980 120 S 700 170 520 130 S 180 90 0 140 Z" fill="#C9CCC6"/></svg>`,
  css: `
.deco-b{position:absolute;left:0;right:0;top:0;width:100%;height:230px;z-index:1}
@media(max-width:700px){.deco-b{height:150px}}
.dir-b .hero{padding-bottom:80px}
.dir-b .palabra{margin-top:clamp(70px,9vw,130px)}
.dir-b .palabra .w{text-shadow:0 .03em 0 #00573A}
.dir-b .btn-hero{background:#FFFFFF;color:#00573A;box-shadow:0 4px 0 #00402A}
.dir-b .link-hero{color:#fff}
.dir-b .titular .acento{padding:0 .12em .02em}
.dir-b .btn-nav{background:#006B45;color:#fff}
.dir-b .home-top::after{content:"";position:absolute;right:-40px;bottom:-60px;width:220px;height:140px;border-radius:50%;background:#00965C;opacity:.55}
.dir-b .resultado{border:2px solid #F2C46B}
`,
  swatches: [
    { name: 'Verde loma (dominante)', hex: '#00804F', on: '#FFFFFF', use: 'Fondo de marca, saldo. Blanco 5.0:1' },
    { name: 'Loma honda', hex: '#006B45', on: '#FFFFFF', use: 'Botón principal, palabra. Blanco 6.59:1' },
    { name: 'Neblina (panza de burro)', hex: '#D7D9D4', on: '#0E1A14', use: 'Cielo del hero, fondos. Tinta 12.55:1' },
    { name: 'Tinta', hex: '#0E1A14', on: '#FFFFFF', use: 'Texto principal' },
    { name: 'Ámbar espera', hex: '#7A4D06', on: '#FFFFFF', use: 'Texto de espera. 6.17:1 sobre su fondo' },
    { name: 'Espera marca', hex: '#F2C46B', on: '#0E1A14', use: 'Marcas de hora (decorativo)' },
    { name: 'Ladrillo (solo frenar)', hex: '#A3443A', on: '#FFFFFF', use: 'Frenar y sello. Blanco 6.10:1' },
    { name: 'Añil cuaderno (práctica)', hex: '#3346A0', on: '#FFFFFF', use: 'Solo Modo práctica' },
  ],
};

const C = {
  letter: 'C', name: 'Chicha',
  concept: 'El color de Lima no está en los bancos: está en los carteles chicha de la calle, los que anuncian la fiesta del sábado en fucsia y negro. Awanta habla como la calle y se viste como la calle: fucsia que se ve desde la combi, negro de imprenta y el amarillo solo para la espera.',
  aaaFrom: '#FFD60A', aaaTo: '#FF7AB8',
  vars: {
    ...common,
    page: '#FFF6F0', paper: '#FFF6F0', 'paper-2': '#F6E6DF', surface: '#FFFFFF',
    ink: '#16101A', 'ink-2': '#5A4B57', line: '#F0DDD6', 'line-strong': '#998790',
    'hero-bg': '#DE007A', 'hero-ink': '#FFFFFF', 'hero-ink-2': '#FFFFFF', acento: '#16101A', 'acento-bg': '#FFD60A', 'hero-ink-2b': '#FFFFFF',
    'btn-hero-bg': '#16101A', 'btn-hero-ink': '#FFFFFF', 'btn-hero-edge': '#000',
    'logo-band': '#DE007A', punto: '#FFD60A',
    'chip-on-bg': '#16101A', 'chip-on-ink': '#FFFFFF',
    'wait-bg': '#FFF2C2', 'wait-text': '#6E4A00', 'wait-mark': '#FFD60A', 'wincha-mark': '#16101A',
    'ok-bg': '#DDF1E5', 'ok-text': '#0F7044',
    stop: '#A3443A', 'on-stop': '#FFFFFF', 'stop-edge': '#6B2A23', sello: '#A3443A',
    prac: '#3D3FA6', 'prac-bg': '#E9E8F8',
    'home-bg': '#DE007A', 'home-ink': '#FFFFFF', 'home-ink-2': '#FFFFFF', 'home-card': '#16101A', 'home-card-ink': '#FFFFFF', 'home-card-ink-2': '#F3D9E6',
    'bar-bg': '#DE007A', 'bar-ink': '#FFFFFF',
    'acc-bg': '#16101A', 'acc-ink': '#FFFFFF',
    'app-bg': '#16101A', 'recibo-bg': '#FFFDF7',
    btn: '#D6006F', 'on-btn': '#FFFFFF',
  },
  heroDeco: `<div class="deco-c" aria-hidden="true"><i></i><i></i><i></i></div>`,
  css: `
.deco-c{position:absolute;left:0;right:0;top:0;display:grid;z-index:1}
.deco-c i{display:block;height:6px}.deco-c i:nth-child(1){background:#16101A}.deco-c i:nth-child(2){background:#FFD60A}.deco-c i:nth-child(3){background:#FF5FA8}
.dir-c .nav{padding-top:30px}
.dir-c .palabra .w{color:#fff;text-shadow:.035em .035em 0 #16101A}
.dir-c .palabra .cola span{text-shadow:.04em .04em 0 #16101A}
.dir-c .titular{text-shadow:3px 3px 0 #16101A}
.dir-c .titular .acento{text-shadow:none;padding:0 .12em .02em}
.dir-c .hero .kicker{color:#fff}
.dir-c .panel{box-shadow:12px 12px 0 #16101A}
.dir-c .resultado{border:2px solid #16101A}
.dir-c .k-app{color:#F3D9E6}
.dir-c .hero{border-bottom:10px solid #16101A}
.dir-c .home-saldo{text-shadow:3px 3px 0 #16101A}
.dir-c .tel{box-shadow:0 0 0 8px #2a2230,0 40px 70px -30px rgba(0,0,0,.6)}
.dir-c .link-hero{color:#fff}
`,
  swatches: [
    { name: 'Fucsia chicha (dominante)', hex: '#DE007A', on: '#FFFFFF', use: 'Fondo de marca y saldo. Blanco 4.79:1' },
    { name: 'Fucsia botón', hex: '#D6006F', on: '#FFFFFF', use: 'Botón principal. Blanco 5.14:1' },
    { name: 'Fucsia texto', hex: '#B80064', on: '#FFFFFF', use: 'Texto de marca sobre papel. 6.11:1' },
    { name: 'Negro imprenta', hex: '#16101A', on: '#FFFFFF', use: 'Texto, bloques, sombras duras' },
    { name: 'Amarillo espera', hex: '#FFD60A', on: '#16101A', use: 'SOLO espera (sobre negro 13.2:1)' },
    { name: 'Espera texto', hex: '#6E4A00', on: '#FFFFFF', use: '7.09:1 sobre su fondo' },
    { name: 'Salvo', hex: '#0F7044', on: '#FFFFFF', use: 'Éxito / a salvo' },
    { name: 'Ladrillo (solo frenar)', hex: '#A3443A', on: '#FFFFFF', use: 'Frenar y sello. Blanco 6.10:1' },
    { name: 'Añil (práctica)', hex: '#3D3FA6', on: '#FFFFFF', use: 'Solo Modo práctica. 7.06:1 sobre su fondo' },
  ],
};

module.exports = [A, B, C];
