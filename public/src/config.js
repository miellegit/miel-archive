/**
 * MIEL — Site Ayarları ve 4 Özgün 3D Işık & Gezegen Formu
 *
 * Tek kaynak (Single Source of Truth):
 * - Marka, yazar ve doğrulama bağlantıları (GitHub, E-posta)
 * - 4 heykelin renk paleti, telemetri verileri ve dossier metinleri
 */
export const SITE_CONFIG = {
  brand: "Miel",
  author: "Ege Yazgaç",
  year: "2026",
  siteUrl: "https://miel-archive.egeyazgac2006.workers.dev",
  email: "merhaba@miel.design",
  links: [
    { label: "GitHub", href: "https://github.com/miellegit", icon: "github" },
    { label: "E-posta", href: "mailto:merhaba@miel.design", icon: "mail" }
  ]
};

/**
 * 4 Farklı Şekil ve Yüksek Kontrastlı Renk Harmonisine Sahip 3D Heykel Formları
 * - 01 · Kepler-442b: Kompakt, sade üst kenar 3D porselen-safir kemeri (mode 0)
 * - 02 · Aurelia IX:  Yarı keskin / yarı sis grenli 3D güneş tutulması ufku (mode 1)
 * - 03 · Nyx-901:     İnce yörünge halkaları üzerinde dönen 8 mermer dokulu 3D küre takımyıldızı (mode 2)
 * - 04 · Lyra-7c:     Kendi ışığını büken kıvrımlı 3D prizma halkası ve merkez inci (mode 3)
 */
export const SCULPTURES = [
  {
    id: "kepler-442b",
    index: "01",
    name: "Kepler-442b",
    subtitle: "Porselen Kemer",
    shortCoords: "RA 19h 01m · +39°",
    footnote: "Yaşanabilir kuşakta, yüksek bulut örtülü porselen kemer.",
    category: "Süper Dünya · Lyra",
    coords: "RA 19h 01m · +39° 16′",
    accentColor: "#3B7BFF",
    accentRgb: "59, 123, 255",
    accentGradient: "linear-gradient(90deg, #3B7BFF 0%, #8E7BFF 100%)",
    glowTint: "radial-gradient(ellipse at 50% -10%, rgba(59, 123, 255, 0.13) 0%, rgba(142, 123, 255, 0.05) 45%, rgba(255, 255, 255, 0) 76%)",
    shape: "crown",
    colors: [
      [1.00, 1.00, 1.00], // Saf porselen beyazı
      [0.80, 0.75, 1.00], // Canlı iris lavanta
      [0.14, 0.46, 1.00], // Parlak elektrik safir
      [0.54, 0.86, 1.00]  // Berrak gök mavisi
    ],
    grain: 0.016,
    speed: 0.32,
    seed: 1.4,
    title: "Kepler-442b",
    date: "KEŞİF · 2015",
    specs: [
      { label: "Uzaklık", value: "1.206 Işık Yılı", icon: "distance" },
      { label: "Yörünge", value: "112,3 Gün", icon: "orbit" },
      { label: "Yarıçap", value: "1,34 × Dünya", icon: "radius" }
    ],
    quote: "Turuncu bir cüce yıldızın sakin ışığında dönen, yaşanabilir kuşaktaki kayalık dünya.",
    body: [
      "2015’te Kepler teleskobuyla keşfedilen Kepler-442b, 1.206 ışık yılı uzakta yer alır ve Dünya’nın 1,34 katı yarıçapıyla en güçlü yaşanabilirlik adaylarından biridir.",
      "112,3 günlük istikrarlı yörüngesi ve berrak yüksek bulut örtüsü, üst kenardaki porselen-safir ışık kemerine ilham verir."
    ]
  },
  {
    id: "aurelia-ix",
    index: "02",
    name: "Aurelia IX",
    subtitle: "Tutulma Ufku",
    shortCoords: "RA 06h 42m · -18°",
    footnote: "Ebedi gün batımında asılı kalan kilitli ufuk.",
    category: "Kilit Yörünge · Alacakaranlık",
    coords: "RA 06h 42m · -18° 04′",
    accentColor: "#F25C3B",
    accentRgb: "242, 92, 59",
    accentGradient: "linear-gradient(90deg, #FF3B52 0%, #FF7E26 52%, #FFC83D 100%)",
    glowTint: "radial-gradient(ellipse at 50% -10%, rgba(255, 118, 46, 0.14) 0%, rgba(255, 59, 82, 0.05) 45%, rgba(255, 255, 255, 0) 76%)",
    shape: "eclipse-horizon",
    colors: [
      [1.00, 0.78, 0.22], // Parlayan güneş altını
      [1.00, 0.47, 0.16], // Canlı solar turuncu çekirdek
      [0.98, 0.21, 0.32], // Kıpkızıl mercan kıvrımı
      [1.00, 0.80, 0.85]  // Yumuşak gül-şeftali dış sis halesi
    ],
    grain: 0.068,
    speed: 0.36,
    seed: 3.9,
    title: "Aurelia IX",
    date: "SINIF · TERMİNATÖR",
    specs: [
      { label: "Uzaklık", value: "482 Işık Yılı", icon: "distance" },
      { label: "Yörünge", value: "19,4 Gün", icon: "orbit" },
      { label: "Sıcaklık", value: "+340° / -45°C", icon: "temp" }
    ],
    quote: "Bir yüzü sonsuz tutulmaya, diğer yüzü derin geceye bakan kütleçekim kilitli sınır dünyası.",
    body: [
      "Kendi dönüş süresi yörünge süresine eşit olduğundan bir yarımkürede hiç batmayan kızıl bir güneş, diğerinde kesintisiz gece sürer.",
      "Dar terminatör kuşağında asılı kalan mineral sisleri yıldız ışığını keskin bir yayla kırar; mercan ve altın geçişi bu ebedi gün batımını yansıtır."
    ]
  },
  {
    id: "nyx-901",
    index: "03",
    name: "Nyx-901",
    subtitle: "Işık Yörüngesi",
    shortCoords: "RA 23h 14m · -44°",
    footnote: "Sekiz küre, tek bir sessiz merkez.",
    category: "Çoklu Uydu · Rezonans",
    coords: "RA 23h 14m · -44° 09′",
    accentColor: "#0FA98F",
    accentRgb: "15, 169, 143",
    accentGradient: "linear-gradient(90deg, #2563EB 0%, #14C8A8 38%, #EA6AB4 72%, #FF6B2B 100%)",
    glowTint: "radial-gradient(ellipse at 50% -10%, rgba(20, 200, 168, 0.13) 0%, rgba(59, 123, 255, 0.05) 45%, rgba(255, 255, 255, 0) 76%)",
    shape: "orbital-constellation",
    colors: [
      [0.14, 0.46, 0.98], // Buzul safir
      [1.00, 0.44, 0.16], // Solar mercan
      [0.12, 0.82, 0.66], // Biyolüminesans yeşim
      [0.92, 0.44, 0.74]  // Orkide gül
    ],
    grain: 0.015,
    speed: 0.34,
    seed: 8.5,
    title: "Nyx-901",
    date: "SİSTEM · 8 UYDU",
    specs: [
      { label: "Uzaklık", value: "2.140 Işık Yılı", icon: "distance" },
      { label: "Yapı", value: "8 Rezonans Küresi", icon: "system" },
      { label: "Atmosfer", value: "Metan · Buz", icon: "atmosphere" }
    ],
    quote: "Tek bir sessiz çekim merkezi etrafında harmonik rezonansla dönen sekiz ışıklı uydu.",
    body: [
      "Nyx-901, tekil bir gezegen yerine yörünge oranlarıyla birbirine kilitlenmiş sekiz uydu küresinden oluşan bir mikro sistemdir.",
      "Donmuş metan ve silikat fırtınaları her küreye ayrı bir renk verir; ritmik gelgitler atmosferlerde mermer akıntıları ve prizmatik haleler oluşturur."
    ]
  },
  {
    id: "lyra-7c",
    index: "04",
    name: "Lyra-7c",
    subtitle: "Prizma Halkası",
    shortCoords: "RA 18h 36m · +38°",
    footnote: "Kendi ışığını büken kıvrımlı prizma halkası ve merkez inci.",
    category: "Prizma Halkası · Çift Yıldız",
    coords: "RA 18h 36m · +38° 47′",
    accentColor: "#7C5CFF",
    accentRgb: "124, 92, 255",
    accentGradient: "linear-gradient(90deg, #7C5CFF 0%, #EC5FA7 55%, #3B7BFF 100%)",
    glowTint: "radial-gradient(ellipse at 50% -10%, rgba(124, 92, 255, 0.14) 0%, rgba(236, 95, 167, 0.05) 45%, rgba(255, 255, 255, 0) 76%)",
    shape: "prism-ring",
    colors: [
      [0.96, 0.95, 1.00], // Porselen inci beyazı
      [0.49, 0.36, 1.00], // Derin iris moru
      [0.92, 0.37, 0.65], // Prizmatik gül kuvars
      [0.23, 0.48, 1.00]  // Safir kırılımı
    ],
    grain: 0.015,
    speed: 0.34,
    seed: 12.4,
    title: "Lyra-7c",
    date: "OPTİK · PRİZMA",
    specs: [
      { label: "Uzaklık", value: "940 Işık Yılı", icon: "distance" },
      { label: "Kırılım", value: "3 Katmanlı Halka", icon: "system" },
      { label: "Yörünge", value: "44,8 Gün", icon: "orbit" }
    ],
    quote: "İki yıldız arasındaki çekim düğümünde kendi spektrumunu büken kristal halka ve merkezdeki porselen çekirdek.",
    body: [
      "Lyra-7c, üçgen kesitli bir torus geometrisinin yörünge boyunca bükülmesiyle oluşan kesintisiz bir optik halkadır. Çift yıldız sisteminden gelen çapraz ışık, halkanın yüzeyinde iris ve gül kuvars tonlarına ayrılır.",
      "Merkezde askıda duran porselen inci, çevresindeki halkanın gelgit rezonansıyla senkronize biçimde nefes alır ve saf beyaz tuvalde sakin bir odak noktası kurar."
    ]
  }
];
