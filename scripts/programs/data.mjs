// Windows programs for the pharmacy. Single source of truth for the /programas/
// pages — edit here, then `npm run gen:programs` (see scripts/gen-programs.mjs).
// Each program lives in its own public repository; the download button points
// at that repository's latest GitHub release, so a new version needs no change
// here.

export const LANGS = ['es', 'ca', 'eu', 'gl'];

export const PROGRAMS = [
  {
    slug: 'cnr',
    name: 'CNr',
    repo: 'https://github.com/nuncaeslupus/cnr',
    // Fixed-name copy of the installer that every release carries, so this
    // link always downloads the latest version.
    asset: 'CNr-instalador.exe',
    img: 'cnr-demo.gif',
    imgW: 800,
    imgH: 450,
  },
];

export const T = {
  es: {
    indexTitle: 'Programas para la farmacia',
    indexDesc:
      'Programas gratuitos y de código abierto para el día a día con Farmatic, para instalar en un PC de la farmacia.',
    indexIntro:
      'Programas gratuitos y de código abierto para el día a día con Farmatic. Se instalan en un PC de la farmacia con Windows.',
    download: 'Descargar para Windows',
    source: 'Código fuente',
    programs: {
      cnr: {
        tagline: 'Códigos nacionales libres para Farmatic',
        desc: 'Al abrirlo muestra el código nacional libre más bajo, con su dígito de control, para dar de alta un artículo propio. Comprueba que no choque con ningún artículo, base externa, sinónimo ni código del catálogo del Consejo. Un clic lo copia y «Generar otro» da el siguiente.',
        facts: ['Windows 10 u 11', 'Farmatic con SQL Server', 'Solo lee: nunca escribe en Farmatic', 'Licencia MIT'],
        alt: 'CNr se abre, muestra un código libre, lo copia y genera otro',
      },
    },
    faqTitle: 'Preguntas frecuentes',
    faq: [
      [
        'Windows dice que ha protegido el equipo. ¿Es seguro?',
        'El instalador no está firmado con un certificado de pago, y por eso Windows SmartScreen lo avisa. Pulsa «Más información» y luego «Ejecutar de todas formas». Descárgalo solo desde este botón: cada versión publica en GitHub su código y la huella SHA-256 del instalador.',
      ],
      [
        '¿Hay que configurar algo?',
        'Normalmente no. CNr usa la misma conexión con la que Farmatic entra en ese PC. Si no la encuentra, pide el servidor, el usuario y la contraseña una sola vez.',
      ],
      [
        '¿Puede estropear algo en Farmatic?',
        'No. Solo hace consultas de lectura: nunca escribe ni cambia nada en la base de datos de Farmatic.',
      ],
      [
        '¿Envía datos fuera de la farmacia?',
        'No. Solo habla con el servidor SQL de la farmacia. A internet solo se conecta para comprobar en GitHub si hay una versión nueva, y eso se puede desactivar.',
      ],
    ],
  },
  ca: {
    indexTitle: 'Programes per a la farmàcia',
    indexDesc:
      'Programes gratuïts i de codi obert per al dia a dia amb Farmatic, per instal·lar en un PC de la farmàcia.',
    indexIntro:
      'Programes gratuïts i de codi obert per al dia a dia amb Farmatic. S’instal·len en un PC de la farmàcia amb Windows.',
    download: 'Descarregar per a Windows',
    source: 'Codi font',
    programs: {
      cnr: {
        tagline: 'Codis nacionals lliures per a Farmatic',
        desc: 'En obrir-lo mostra el codi nacional lliure més baix, amb el dígit de control, per donar d’alta un article propi. Comprova que no coincideixi amb cap article, base externa, sinònim ni codi del catàleg del Consell. Un clic el copia i «Generar otro» en dona el següent.',
        facts: ['Windows 10 o 11', 'Farmatic amb SQL Server', 'Només llegeix: mai escriu a Farmatic', 'Llicència MIT'],
        alt: 'CNr s’obre, mostra un codi lliure, el copia i en genera un altre',
      },
    },
    faqTitle: 'Preguntes freqüents',
    faq: [
      [
        'Windows diu que ha protegit l’equip. És segur?',
        'L’instal·lador no està signat amb un certificat de pagament, i per això Windows SmartScreen n’avisa. Prem «Més informació» i després «Executa igualment». Descarrega’l només des d’aquest botó: cada versió publica a GitHub el seu codi i l’empremta SHA-256 de l’instal·lador.',
      ],
      [
        'Cal configurar res?',
        'Normalment no. CNr fa servir la mateixa connexió amb què Farmatic entra en aquest PC. Si no la troba, demana el servidor, l’usuari i la contrasenya una sola vegada.',
      ],
      [
        'Pot espatllar res a Farmatic?',
        'No. Només fa consultes de lectura: mai escriu ni canvia res a la base de dades de Farmatic.',
      ],
      [
        'Envia dades fora de la farmàcia?',
        'No. Només parla amb el servidor SQL de la farmàcia. A internet només s’hi connecta per comprovar a GitHub si hi ha una versió nova, i això es pot desactivar.',
      ],
    ],
  },
  eu: {
    indexTitle: 'Farmaziarako programak',
    indexDesc:
      'Farmaticekin egunero lan egiteko programa doakoak eta kode irekikoak, farmaziako ordenagailu batean instalatzeko.',
    indexIntro:
      'Farmaticekin egunero lan egiteko programa doakoak eta kode irekikoak. Windows duen farmaziako ordenagailu batean instalatzen dira.',
    download: 'Deskargatu Windowserako',
    source: 'Iturburu-kodea',
    programs: {
      cnr: {
        tagline: 'Kode nazional libreak Farmaticerako',
        desc: 'Irekitzean, kode nazional libre baxuena erakusten du, kontrol-digituarekin, artikulu propio bat altan emateko. Egiaztatzen du ez dela bat etortzen artikulu, kanpoko base, sinonimo edo Kontseiluaren katalogoko inongo koderekin. Klik batez kopiatzen da, eta «Generar otro» botoiak hurrengoa ematen du.',
        facts: ['Windows 10 edo 11', 'Farmatic SQL Serverrekin', 'Irakurri bakarrik egiten du: ez du inoiz Farmaticen idazten', 'MIT lizentzia'],
        alt: 'CNr irekitzen da, kode libre bat erakusten du, kopiatzen du eta beste bat sortzen du',
      },
    },
    faqTitle: 'Ohiko galderak',
    faq: [
      [
        'Windowsek ordenagailua babestu duela dio. Segurua da?',
        'Instalatzailea ez dago ordainpeko ziurtagiri batekin sinatuta, eta horregatik ohartarazten du Windows SmartScreenek. Sakatu «Informazio gehiago» eta, ondoren, «Exekutatu hala ere». Deskargatu botoi honetatik bakarrik: bertsio bakoitzak bere kodea eta instalatzailearen SHA-256 hatz-marka argitaratzen ditu GitHuben.',
      ],
      [
        'Ezer konfiguratu behar da?',
        'Normalean ez. CNr-k Farmaticek ordenagailu horretan erabiltzen duen konexio bera erabiltzen du. Aurkitzen ez badu, zerbitzaria, erabiltzailea eta pasahitza behin bakarrik eskatzen ditu.',
      ],
      [
        'Farmaticen zerbait honda dezake?',
        'Ez. Irakurtzeko kontsultak bakarrik egiten ditu: ez du inoiz ezer idazten edo aldatzen Farmaticen datu-basean.',
      ],
      [
        'Daturik bidaltzen du farmaziatik kanpora?',
        'Ez. Farmaziako SQL zerbitzariarekin bakarrik hitz egiten du. Internetera bertsio berririk dagoen GitHuben egiaztatzeko bakarrik konektatzen da, eta hori desaktiba daiteke.',
      ],
    ],
  },
  gl: {
    indexTitle: 'Programas para a farmacia',
    indexDesc:
      'Programas gratuítos e de código aberto para o día a día con Farmatic, para instalar nun PC da farmacia.',
    indexIntro:
      'Programas gratuítos e de código aberto para o día a día con Farmatic. Instálanse nun PC da farmacia con Windows.',
    download: 'Descargar para Windows',
    source: 'Código fonte',
    programs: {
      cnr: {
        tagline: 'Códigos nacionais libres para Farmatic',
        desc: 'Ao abrilo amosa o código nacional libre máis baixo, co seu díxito de control, para dar de alta un artigo propio. Comproba que non coincida con ningún artigo, base externa, sinónimo nin código do catálogo do Consello. Un clic cópiao e «Generar otro» dá o seguinte.',
        facts: ['Windows 10 ou 11', 'Farmatic con SQL Server', 'Só le: nunca escribe en Farmatic', 'Licenza MIT'],
        alt: 'CNr ábrese, amosa un código libre, cópiao e xera outro',
      },
    },
    faqTitle: 'Preguntas frecuentes',
    faq: [
      [
        'Windows di que protexeu o equipo. É seguro?',
        'O instalador non está asinado cun certificado de pago, e por iso Windows SmartScreen avisa. Preme «Máis información» e logo «Executar de todos os xeitos». Descárgao só desde este botón: cada versión publica en GitHub o seu código e a pegada SHA-256 do instalador.',
      ],
      [
        'Hai que configurar algo?',
        'Normalmente non. CNr usa a mesma conexión coa que Farmatic entra nese PC. Se non a atopa, pide o servidor, o usuario e o contrasinal unha soa vez.',
      ],
      [
        'Pode estragar algo en Farmatic?',
        'Non. Só fai consultas de lectura: nunca escribe nin cambia nada na base de datos de Farmatic.',
      ],
      [
        'Envía datos fóra da farmacia?',
        'Non. Só fala co servidor SQL da farmacia. A internet só se conecta para comprobar en GitHub se hai unha versión nova, e iso pódese desactivar.',
      ],
    ],
  },
};
