/**
 * MIEL — Journal İçerik Veri Kaynağı
 *
 * Yazar: Ege Yazgaç
 * Sıralama: Yeni -> Eski (date azalan)
 */

export const JOURNAL_META = {
  title: "Journal",
  author: "Ege Yazgaç",
  description:
    "Saf beyaz tuval üzerinde 3D WebGL shader'ları, design system kararları, motion design ve edge mimarisi üzerine teknik tasarım notları."
};

export const JOURNAL_POSTS = [
  {
    slug: "saf-beyaz-tuvalde-isik-yontmak",
    title: "Saf Beyaz Tuvalde Işık Yontmak: Minimalism ve Negative Space",
    dek: "Karanlık bir ekranda parlayan küre çizmek kolaydır; asıl mesele #FFFFFF üzerinde ışığa ağırlık ve sessizlik kazandırmaktır.",
    date: "2026-11-24",
    readingMinutes: 4,
    tags: ["Creative Coding", "Design System", "Shader"],
    cover: {
      seed: 1.37,
      colors: [
        [0.96, 0.98, 1.0],
        [0.76, 0.72, 1.0],
        [0.23, 0.48, 1.0],
        [0.48, 0.82, 1.0]
      ]
    },
    accentColor: "#3B7BFF",
    accentRgb: "59, 123, 255",
    body: [
      {
        type: "p",
        text: "Web üzerinde üç boyutlu bir sahne kurmaya karar verdiğimde neredeyse otomatik olarak reflekslerim beni siyah bir arka plana çekiyor. Çünkü koyu zemin affedicidir: eklediğin her ışık kaynağı hemen parlar, additive blending kusurları örter ve en basit Fresnel kenarı bile ekranda dramatik görünür. Miel'i tasarlarken bu kolaylıktan özellikle kaçtım. Saf beyaz (#FFFFFF) bir tuvalde çalışmak, ışığı karanlığın içinde parlatmak değil, aydınlık bir odada camdan ya da porselenden bir kütle yontmak gibidir."
      },
      {
        type: "h2",
        text: "Karanlık Modun Konforundan Çıkmak"
      },
      {
        type: "p",
        text: "Beyaz zemin üzerinde her piksel kendini ele verir. Bir kürenin gölgesi fazla kirliyse sayfa lekeli görünür; rengi fazla soluksa form tuvalin içinde eriyip kaybolur. Kepler-442b'nin porselen kemerini çizerken ilk denemelerimde klasik ışık modellerinin hiçbiri istediğim duruluğu vermedi. Güneş ışığı gibi sert gölgeler beyazı çamura çeviriyor, aşırı kontrast ise dijital bir kesik hissi veriyordu."
      },
      {
        type: "p",
        text: "Sonunda çözümü kaba parlaklık eklemekte değil, renk geçişlerinin doygunluğunu dar bir spektrumda tutup kenar yumuşaklığını (alpha falloff) sıkılaştırmakta buldum. Işık beyazı yakarak değil, beyazın içinden ince bir safir ve lavanta kırılımı süzerek var olmalıydı. Aurelia IX'te ise tam tersi bir problemle uğraştım: bir tarafı bıçak gibi keskin, diğer tarafı mercan ve altın sisine dağılan bir tutulma ufku kurarken sisin beyazla birleştiği sınırda griye çalan ara tonları temizlemek günlerimi aldı."
      },
      {
        type: "quote",
        text: "Beyaz zemin üzerinde tasarım yapmak, ekleyecek hiçbir şey kalmadığında değil, ışığın duracağı yeri bildiğinizde başlar."
      },
      {
        type: "h2",
        text: "Negative Space Bir Boşluk Değil, Taşıyıcı Yapıdır"
      },
      {
        type: "p",
        text: "Arayüz tasarımında negative space çoğu zaman yalnızca içerikler arası mesafe ya da boş bırakılmış piksel alanı gibi düşünülür. Oysa creative coding pratiklerinde boşluk, heykelin görünmeyen kaidesidir. Ekranda başka bir kart, kalın bir çerçeve ya da dekoratif arka plan dokusu olmadığında ziyaretçinin gözü doğrudan formun siluetine ve tipografinin ritmine odaklanır. Bir sayfanın büyük bölümünü beyaz bırakmak ilk bakışta riskli görünür ama o sessizlik sayesinde 3D shader içindeki en küçük hareket bile anlam kazanır."
      },
      {
        type: "p",
        text: "Bu yaklaşım yalnız estetik bir tercih değil, aynı zamanda hiyerarşiyi netleştirme biçimi. Başlıklar serif bir ağırlıkla nefes alırken teknik koordinatların monospace karakterlerle kenara çekilmesi, gözün sahnede kaybolmasını engeller. Sayfanın tepesinden altına inerken hiçbir kutu kenarıyla boğuşmazsın; yalnız beyaz kâğıt, mürekkep ve kendi ağırlığına sahip ışık formları vardır. Nyx-901'in sekiz küresi beyaz boşlukta dönerken her birinin ince prizmatik halesini görebilmenin nedeni de tam olarak bu boşluk disiplinidir."
      },
      {
        type: "h2",
        text: "Alpha Blending ve Işık Kenarlarının İnceliği"
      },
      {
        type: "p",
        text: "Saf beyaz arka planla konuşan bir WebGL sahnesinde kenar yumuşatması hayati bir teknik ayrıntıya dönüşür. Siyah zeminde fark edilmeyen tek piksellik bir sertlik, beyazda hemen dijital bir basamak gibi sırıtır. Bu yüzden her heykelde hem geometri sınırında hem de dış aura katmanında kontrollü bir geçiş kurmak gerekti. Özellikle premultipliedAlpha kapalıyken şeffaflık eğrisini doğru ayarlamazsan kenarlarda koyu haleler belirir."
      },
      {
        type: "list",
        items: [
          "Renk paletini ikisi parlak vurgu, biri doygun çekirdek, biri de yumuşak atmosfer tonu olacak şekilde dört vektörde sabitlemek.",
          "Yüzey normali ile görüş vektörü arasındaki açıyı (Fresnel) saf beyaz yansıma yerine çok hafif bir çevre kırılımıyla yumuşatmak.",
          "Dış hale (halo) katmanında ani kesilmeleri önlemek için üstel sönümlemeyi (exp falloff) sahne sınırından önce sıfıra yaklaştırmak."
        ]
      },
      {
        type: "h2",
        text: "Sessiz Bir Müze Salonu Gibi"
      },
      {
        type: "p",
        text: "Miel'i ve onun yanına eklediğim Journal alanını gezerken hissetmeni istediğim duygu gürültülü bir teknoloji demosu değil, gün ışığı alan sakin bir galeri salonu. Her şey birbiriyle yarışmak zorunda değil. Bazen tek bir renk aksanı, doğru yerde duran bir cümle ve yavaşça dönen bir kütle bütün hikâyeyi anlatmaya yetiyor. Beyazın değeri de burada ortaya çıkıyor: fazlalıkları süpürdüğünde geriye sadece niyet kalıyor."
      }
    ]
  },
  {
    slug: "bir-fragment-shaderin-anatomisi-sdf-ve-raymarching",
    title: "Bir Fragment Shader'ın Anatomisi: SDF ve Raymarching'e Giriş",
    dek: "Poligon ve mesh dosyaları olmadan, yalnızca mesafe fonksiyonları ve birkaç satır GLSL matematiğiyle üç boyutlu form kurmanın mantığı.",
    date: "2026-11-09",
    readingMinutes: 4,
    tags: ["Shader", "Creative Coding", "WebGL"],
    cover: {
      seed: 2.84,
      colors: [
        [1.0, 0.78, 0.24],
        [1.0, 0.44, 0.18],
        [0.95, 0.23, 0.32],
        [1.0, 0.84, 0.86]
      ]
    },
    accentColor: "#F25C3B",
    accentRgb: "242, 92, 59",
    body: [
      {
        type: "p",
        text: "Geleneksel 3D web projelerinde sahneye bir form koymak için önce bir modelleme aracında mesh üretilir, ardından binlerce üçgenden oluşan dosya tarayıcıya indirilir. Miel'de ise hiçbir harici 3D model dosyası yok. Ekranda gördüğün tüm gezegen formları, tam ekran bir dikdörtgenin her pikseli için ayrı ayrı çalışan tek bir fragment shader içinde, saf matematikle hesaplanıyor. Bu da bana hem sıfır ağ yükü hem de her pikselde sonsuz eğrisel keskinlik sağlıyor."
      },
      {
        type: "h2",
        text: "Üçgenlerden Vazgeçip Mesafeyi Ölçmek"
      },
      {
        type: "p",
        text: "Signed Distance Function (SDF), üç boyutlu uzaydaki herhangi bir noktanın hayali bir yüzeye olan en kısa mesafesini döndüren basit bir fonksiyondur. Nokta cismin dışındaysa sonuç pozitif, tam yüzeydeyse sıfır, içindeyse negatiftir. Bu yaklaşımın en sevdiğim yanı, bir küreyi ya da kemeri köşe noktalarıyla değil tek bir denklemle tanımlayabilmek."
      },
      {
        type: "p",
        text: "Çözünürlük ne kadar artarsa artsın kenarlar poligonlara bölünmez; çünkü formun kendisi sürekli bir matematiksel alandır. Küçük bir elips dönüşümü eklemek için üçgenleri yeniden örmen gerekmez, koordinat vektörünü ölçeklemen yeterlidir. Bu esneklik creative coding sürecini hızlı bir eskiz defterine dönüştürür; denediğin her parametre anında hacme yansır ve aynı fonksiyonu hem yakın planda hem küçük bir Journal kapağında bozulma olmadan kullanabilirsin."
      },
      {
        type: "h2",
        text: "Raymarching Döngüsü Nasıl Nefes Alır?"
      },
      {
        type: "p",
        text: "Kameradan her piksele doğru bir ışın göndeririz. Işının üzerinde ilerlerken her adımda sahnedeki SDF fonksiyonuna şu soruyu sorarız: En yakın yüzeye ne kadar uzağım? Aldığımız mesafe değeri kadar güvenle ileri sıçrayabiliriz; çünkü o yarıçap içinde başka hiçbir yüzey bulunmadığından eminizdir. Adım adım ilerleyen bu döngü, mesafe çok küçük bir eşik değerin altına düştüğünde yüzeye çarptığını anlar. Örneğin Kepler-442b sahnesinde yirmi altı adımlık dar bir döngü bile pürüzsüz bir yüzey yakalamaya yetiyor."
      },
      {
        type: "p",
        text: "Işın hiçbir yüzeye çarpmadan sahne sınırını geçerse de eli boş dönmeyiz. Döngü boyunca ölçülen en küçük mesafeyi (minD) saklayıp bunu üstel bir hale fonksiyonuna dönüştürdüğümüzde, cismin etrafında yumuşak bir atmosfer ışıması elde ederiz. Yani ışının ıskaladığı pikseller bile heykelin etrafındaki ışık yayılımını oluşturur."
      },
      {
        type: "code",
        lang: "glsl",
        text: "float smin(float a, float b, float k) {\n  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);\n  return mix(b, a, h) - k * h * (1.0 - h);\n}\n\nfloat mapCrown(vec3 p, float t) {\n  float mainArc = length((p - vec3(0.0, 0.92, 0.0)) * vec3(0.76, 1.08, 1.0)) - 0.72;\n  float lobe = length(p - vec3(-0.44, 0.48 + sin(t) * 0.04, 0.12)) - 0.44;\n  return smin(mainArc, lobe, 0.42);\n}"
      },
      {
        type: "h2",
        text: "Smooth Minimum ile Organik Birleşimler"
      },
      {
        type: "p",
        text: "Yukarıdaki smin fonksiyonu, iki sert mesafe alanını sıvı damlalar gibi birbirine kaynaştırır. Normalde iki küreyi birleştirmek için min(a, b) kullanırsın ve birleşim yerinde keskin bir çizgi oluşur. Smooth minimum ise k parametresi oranında yumuşak bir köprü örer. Kepler-442b'deki porselen kemerin sanki tek parça üflenmiş cam gibi görünmesinin ve zamanla yumuşakça nefes almasının arkasında tam olarak bu küçük polinom geçişi var."
      },
      {
        type: "quote",
        text: "Bir shader yazdığında aslında resim çizmezsin; uzayın her noktasına ışıkla nasıl davranacağını öğreten kurallar koyarsın."
      },
      {
        type: "h2",
        text: "Normaller, Fresnel ve Analog Gren"
      },
      {
        type: "p",
        text: "Yüzeye çarptıktan sonra ışığın hangi yönden sekmesi gerektiğini bulmak için yüzey normalini hesaplamak gerekir. SDF alanı sürekli olduğu için noktanın etrafında dört küçük örnek alıp gradyanı çıkarmak yeterli oluyor. Üzerine üç boyutlu fractional Brownian motion (fbm) dokusu, kenar kırılımı için bir Fresnel terimi ve dijital pürüzsüzlüğü kırmak adına çok hafif bir film grain eklediğimde, matematik bir anda dokunulabilir bir yüzeye dönüşüyor."
      },
      {
        type: "p",
        text: "Benim için shader programlamanın en tatmin edici anı da tam burada yaşanıyor: birkaç satır trigonometri ve mesafe denklemi, ekranda sıcaklığını ve ağırlığını hissedebileceğin sessiz bir ışığa dönüştüğünde."
      }
    ]
  },
  {
    slug: "tek-webgl-context-ile-coklu-sahne",
    title: "Tek WebGL Context ile Çoklu Sahne: Performance Budget ve Scissor Test",
    dek: "Sayfada birden fazla 3D heykel ve üretken kapak çalışırken GPU belleğini tüketmemek için kurduğum paylaşımlı motor mimarisi.",
    date: "2026-10-21",
    readingMinutes: 4,
    tags: ["WebGL", "Performance", "Creative Coding"],
    cover: {
      seed: 4.19,
      colors: [
        [0.06, 0.66, 0.56],
        [0.15, 0.45, 0.96],
        [0.58, 0.96, 0.84],
        [0.91, 0.44, 0.72]
      ]
    },
    accentColor: "#0FA98F",
    accentRgb: "15, 169, 143",
    body: [
      {
        type: "p",
        text: "Bir sitede yalnızca tek bir 3D sahne varsa işler kolaydır. Ama sayfada üç dört gezegen heykeli, bir de üzerine Journal kartlarının her biri için üretken 3D kapaklar eklediğinde tarayıcının sessiz bir sınırıyla karşılaşırsın. Her canvas elemanı için ayrı bir WebGL context açmak, hem GPU belleğini gereksiz yere parçalar hem de tarayıcıların aktif context limiti aşıldığında en eski sahnelerin aniden kararmasına yol açar. Üstelik her yeni sahne için aynı shader kodunu tekrar derlemek ilk açılış süresini fark edilir biçimde ağırlaştırır."
      },
      {
        type: "h2",
        text: "Çoklu Canvas Tuzağı ve Context Limiti"
      },
      {
        type: "p",
        text: "İlk prototiplerde her bölümün kendi küçük shader programını çalıştırması kulağa temiz ve izole geliyordu. Fakat özellikle mobil tarayıcılarda aşağı doğru kaydırırken context kayıpları ve ilk boyama anındaki derleme takılmaları hemen kendini gösterdi. Tarayıcı bir noktadan sonra eski WebGL bağlamlarını bellekten düşürdüğünde, sayfanın üstüne geri dönen kullanıcı boş bir kareyle baş başa kalıyordu."
      },
      {
        type: "p",
        text: "Bir shader programını sekiz kez derlemek yerine bir kez derleyip tek bir merkezden yönetmek, hem bellek hem de pil ömrü açısından çok daha akıllıca bir performance budget kararıydı. Bu sayede sayfa büyüdükçe GPU üzerindeki sabit maliyet hiç artmıyor; yeni eklenen her kart aynı derlenmiş programdan besleniyor."
      },
      {
        type: "h2",
        text: "Offscreen WebGL ve Scissor Test İkilisi"
      },
      {
        type: "p",
        text: "Bu yüzden Miel'deki OrbEngine sınıfını tek bir paylaşımlı 720x720 piksel offscreen WebGL canvas üzerine kurdum. Sayfadaki görünür canvas'ların hiçbiri doğrudan WebGL context tutmuyor; her biri yalnızca hafif bir 2D çizim bağlamına sahip. Motor, sıradaki sahneyi çizmeden önce hedef boyuta göre viewport ve scissor dikdörtgenini daraltıyor, uMode ve uSeed gibi shader uniform değerlerini güncelliyor, altı köşeli tam ekran iki üçgeni çiziyor ve sonucu 2D canvas üzerine kopyalıyor."
      },
      {
        type: "p",
        text: "Scissor test burada küçük ama kritik bir rol oynar: GPU'nun tüm 720x720 tamponu değil, yalnızca hedef tuvalin ihtiyaç duyduğu piksel bölgesini temizlemesini ve işlemesini sağlar. Küçük bir Journal kart kapağı çizerken gereksiz piksel doldurma maliyetinden kurtulmuş oluruz. Kopyalama aşamasında ise WebGL'in alt-sol koordinat sistemini 2D canvas'ın üst-sol düzeniyle hizalamak yeterli."
      },
      {
        type: "code",
        lang: "javascript",
        text: "gl.viewport(0, 0, w, h);\ngl.scissor(0, 0, w, h);\ngl.clear(gl.COLOR_BUFFER_BIT);\ngl.uniform1f(this.u.uMode, st.mode);\ngl.uniform1f(this.u.uSeed, st.seed);\ngl.drawArrays(gl.TRIANGLES, 0, 6);\n\nctx.clearRect(0, 0, canvas.width, canvas.height);\nctx.drawImage(this.glCanvas, 0, glH - h, w, h, 0, 0, canvas.width, canvas.height);"
      },
      {
        type: "quote",
        text: "Performans çoğu zaman daha hızlı kod yazmak değil, kullanıcının o an görmediği işi hiç başlatmamaktır."
      },
      {
        type: "h2",
        text: "IntersectionObserver ile Görünmeyeni Susturmak"
      },
      {
        type: "p",
        text: "Tek context kullanmak yetmez; o context'in ne zaman çalışacağını da yönetmek gerekir. Kayıtlı her canvas bir IntersectionObserver tarafından izlenir. Ekranın 160 piksel uzağının dışında kalan hiçbir sahne animasyon döngüsüne girmez. Bu sayede sayfanın en altında duran bir Journal kartı, kullanıcı yukarıdaki Kepler-442b heykelini incelerken boşuna GPU zamanı tüketmez. Dahası, kullanıcı başka bir sekmeye geçtiğinde document.hidden kontrolü tüm requestAnimationFrame döngüsünü durdurur; geri döndüğünde ise zaman çizelgesi kaldığı yerden akmaya devam eder."
      },
      {
        type: "h2",
        text: "Performance Budget ve Erişilebilir Kare Hızı"
      },
      {
        type: "p",
        text: "Tekil sayfa geçişlerinde (örneğin Journal dizininden bir yazıya geçerken) eski görünümden kalan canvas kayıtlarını unregister ile temizlemek de bellek sağlığı için aynı derecede önemli. Ayrıca nadir de olsa webglcontextlost olayı yaşanırsa motor sessizce durup palet renklerinden oluşan yumuşak bir 2D gradyan fallback çiziyor. Bu disiplini üç temel ilkeye bağladım:"
      },
      {
        type: "list",
        items: [
          "Sayfa ilk açılışında ekran dışındaki sahneleri requestIdleCallback ile tembel biçimde tek kare hazırlamak.",
          "Düşük güçlü cihazları korumak için raymarching adım sayısını heykel moduna göre sınırlı ve deterministik tutmak.",
          "Kullanıcı prefers-reduced-motion tercih etmişse ilk kareyi çizip sürekli animasyonu tamamen kapatmak."
        ]
      }
    ]
  },
  {
    slug: "design-systemden-motion-designa",
    title: "Design System'den Motion Design'a: Mikro Etkileşimlerin Dili",
    dek: "Renk token'larından expo-out zamanlama eğrilerine; bir arayüzün göze çarpmadan canlı hissettirmesini sağlayan sessiz kurallar.",
    date: "2026-09-29",
    readingMinutes: 4,
    tags: ["Design System", "Motion Design"],
    cover: {
      seed: 5.63,
      colors: [
        [0.49, 0.36, 1.0],
        [0.23, 0.48, 1.0],
        [0.95, 0.93, 1.0],
        [0.92, 0.37, 0.65]
      ]
    },
    accentColor: "#7C5CFF",
    accentRgb: "124, 92, 255",
    body: [
      {
        type: "p",
        text: "Bir tasarım sistemini yalnızca renk kodları, köşe yarıçapları ve boşluk katları olarak tanımladığımızda eksik bir resim çıkar ortaya. Kullanıcı statik bir posteri değil, kaydırdıkça ve dokundukça yanıt veren bir yüzeyi deneyimler. Bu yüzden Miel'in design system katmanını kurarken tipografik ölçeğin yanına baştan beri hareket kurallarını da ekledim. Motion design benim için süsleme ya da dikkat dağıtıcı bir gösteri değil, durum değişimini kelimesiz anlatan bir dil."
      },
      {
        type: "h2",
        text: "Tipografi ve Token Disiplini"
      },
      {
        type: "p",
        text: "Sitedeki üç font ailesi farklı görevler üstleniyor: büyük editoryal anlarda Instrument Serif, uzun okuma akışında Plus Jakarta Sans, teknik koordinatlar ve kod satırlarında JetBrains Mono. Bu üçlünün birbirini ezmemesi için boyutları, harf aralıklarını ve satır yüksekliklerini modüler bir ölçekte topladım. Renk tarafında ise sabit bir marka rengi yerine aktif heykele veya yazıya uyum sağlayan --accent ve --accent-rgb token'ları kullanıyorum."
      },
      {
        type: "p",
        text: "Sayfada aşağı indikçe aksan renginin safirden mercana, oradan yeşime evrilmesi arayüzle 3D sahneyi aynı dünyaya bağlıyor. Üstelik bu canlı aksan renklerini saf beyaz zemin üzerinde küçük metinlere doğrudan vermekten kaçınıp metin okunurluğu için koyulaştırılmış bir mürekkep karşılığı tanımlamak, WCAG kontrastını bozmadan renk bütünlüğünü koruyor. Böylece estetik tercih erişilebilirliğin önüne hiç geçmiyor; okuyucu hangi bölümde olursa olsun metinler hep net ve zahmetsiz okunuyor."
      },
      {
        type: "h2",
        text: "Zamanlama Eğrileri: Hız Değil Kararlılık"
      },
      {
        type: "p",
        text: "Bir elemanın ekrana giriş hızı kadar nasıl durduğu da önemli. Varsayılan lineer ya da sıradan ease geçişleri arayüze mekanik bir sertlik verir. Ben neredeyse tüm editoryal açılışlarda hızlı başlayıp uzun, sakin bir frenle yerine oturan expo-out eğrisini tercih ediyorum. İmleci bir heykel etiketinin üzerine getirdiğinde hafifçe manyetik bir karşılık alman, basma anında ince bir ölçek düşüşü hissetmen ya da dossier penceresinin yumuşakça süzülmesi hep aşağıdaki CSS token'larının etrafında şekilleniyor:"
      },
      {
        type: "code",
        lang: "css",
        text: ":root {\n  --dur-fast: 240ms;\n  --dur-reveal: 860ms;\n  --ease-expo: cubic-bezier(0.16, 1, 0.3, 1);\n  --ease-spring: cubic-bezier(0.22, 1, 0.36, 1);\n}"
      },
      {
        type: "quote",
        text: "İyi bir mikro etkileşimi fark etmezsin; yalnızca onsuz bıraktığında sayfanın birden ağırlaştığını hissedersin."
      },
      {
        type: "h2",
        text: "GPU Kompozit Katmanı ve Sıfır Layout Shift"
      },
      {
        type: "p",
        text: "Animasyonların pürüzsüz kalması için katı bir sınırım var: yalnızca transform ve opacity özelliklerini canlandırırım. Genişlik, yükseklik ya da margin değerlerini oynatmak tarayıcıyı her karede yeniden yerleşim hesaplamaya zorlar. Özellikle kart ızgaralarında ve dossier modalında pahalı bulanıklık geçişlerini büyük alanlara yaymaktan kaçınırım."
      },
      {
        type: "p",
        text: "Kartların ve 3D sahne kutularının oranlarını aspect-ratio ile baştan kilitleyerek sıfır layout shift hedefliyorum; böylece sayfa yüklenirken, rota değişirken ya da fontlar yerleşirken hiçbir satır yerinden sıçramıyor. Kullanıcı tıkladığı yerin bir milimetre bile kaymayacağından emin olduğunda arayüze güven duymaya başlıyor."
      },
      {
        type: "h2",
        text: "Prefers-Reduced-Motion Bir Nezaket Değil, Standarttır"
      },
      {
        type: "p",
        text: "Hareket hassasiyeti olan ziyaretçiler için animasyonları kapatmak sonradan eklenen bir yama olmamalı. Sistem tercihi aktif olduğunda tüm reveal geçişleri sıfırlanır, yüzen etiketler sabitlenir, rota geçişlerindeki View Transition animasyonları atlanır ve WebGL motoru yalnızca tek bir sakin kare çizer. Gerçek kalite, farklı kullanım koşullarında da aynı saygıyı koruyabilmektir."
      },
      {
        type: "p",
        text: "Bu yüzden tasarım kararlarını tek başına masaüstündeki şık bir hover durumuna göre değil, klavyeyle gezinen ya da parlak gün ışığında telefon ekranına bakan bir insanın deneyimine göre sınarız. Aşağıdaki üç kural, arayüzün her yeni bileşeninde değişmez ölçütüm olmaya devam ediyor:"
      },
      {
        type: "list",
        items: [
          "Dokunma hedeflerinin en az 44x44 piksel alanında kalması için sanal tıklama katmanları kullanmak.",
          "Klavye ile gezinenler için aksan rengine duyarlı, belirgin focus-visible halkaları tanımlamak.",
          "Yüksek kontrastlı sistemlerde (forced-colors) gradyan metinleri doğrudan sistem mürekkebine döndürmek."
        ]
      }
    ]
  },
  {
    slug: "edgede-yayin-cloudflare-workers-ve-sifir-bagimlilik",
    title: "Edge'de Yayın: Cloudflare Workers, Güvenlik Başlıkları ve Sıfır Bağımlılık",
    dek: "Büyük paketleyiciler ve üçüncü parti kütüphaneler olmadan, sıkı bir CSP altında çalışan tekil bir statik-dinamik mimari kurmak.",
    date: "2026-09-06",
    readingMinutes: 4,
    tags: ["Edge Computing", "Performance", "Design System"],
    cover: {
      seed: 7.05,
      colors: [
        [0.11, 0.34, 0.84],
        [0.28, 0.62, 1.0],
        [0.88, 0.94, 1.0],
        [0.56, 0.64, 0.82]
      ]
    },
    accentColor: "#1D57D6",
    accentRgb: "29, 87, 214",
    body: [
      {
        type: "p",
        text: "Modern frontend projelerinde bazen birkaç paragraf metin ve üç etkileşimli bileşen göstermek için yüzlerce megabaytlık bağımlılık ağacı kuruluyor. Miel'i inşa ederken kendi kendime net bir kısıt koydum: çalışma zamanında sıfır harici kütüphane. Ne Three.js, ne GSAP, ne de bir CSS çatısı. Tarayıcıların yerel ES Module desteği, modern CSS değişkenleri ve doğrudan WebGL API'si zaten ihtiyacım olan her şeyi fazlasıyla veriyor."
      },
      {
        type: "h2",
        text: "Neden Sıfır Çalışma Zamanı Bağımlılığı?"
      },
      {
        type: "p",
        text: "Bağımlılıkları sıfıra indirdiğimde ilk kazancım küçülen dosya boyutu oldu, ama asıl rahatlığı developer experience tarafında yaşadım. Kodu altı ay sonra açtığımda kırılan bir paket sürümüyle ya da derleme aracının eskiyen bir eklentisiyle uğraşmıyorum. Düzenlediğim dosya doğrudan tarayıcıda çalışıyor. Üstelik bu sadelik, edge computing ortamında soğuk başlangıç ve önbellek yönetimini de olağanüstü tahmin edilebilir kılıyor; tarayıcıya giden her baytın ne yaptığını satır satır biliyorum."
      },
      {
        type: "p",
        text: "Bir projeyi küçük tutmanın en güzel yanlarından biri de zihinsel berraklık. Hata ayıklarken karmaşık bir soyutlama katmanının içine gömülmek yerine doğrudan DOM ağacına, CSS kurallarına ya da shader çıktısına bakabiliyorum. Bu doğrudanlık hem üretim hızını artırıyor hem de kodun ömrünü uzatıyor."
      },
      {
        type: "h2",
        text: "Katı CSP ve Inline Kodsuz Disiplin"
      },
      {
        type: "p",
        text: "Miel, Cloudflare Workers Static Assets üzerinde katı bir Content-Security-Policy başlığıyla yayınlanıyor: script-src 'self'. Bu kural HTML içine tek satır bile inline script ya da onclick niteliği yazamayacağın anlamına gelir. İlk başta biraz disiplin istiyor ama kod kalitesini hemen yukarı çekiyor; bütün olay dinleyicileri modüler JavaScript içinde düzenli biçimde bağlanıyor, yapılandırılmış arama motoru verileri ise yalnızca application/ld+json bloklarında yaşıyor."
      },
      {
        type: "p",
        text: "Aynı Worker katmanı kötü amaçlı taramaları ve hassas dosya uzantılarını da en uçta durduruyor. Henüz uygulama mantığına inmeden yasaklı yolların 403 ile geri çevrilmesi, X-Frame-Options ve nosniff gibi başlıkların eklenmesi, tüm yanıtların tek merkezden sertleştirilmiş bir güvenlik duvarından çıkması anlamına geliyor. Kişisel bir tasarım ve shader galerisi için fazla görünse de bu temel hijyenin baştan kurulması içimi hep rahat tutuyor."
      },
      {
        type: "h2",
        text: "Uzantısız SPA Rotaları ve Edge Yönlendirmesi"
      },
      {
        type: "p",
        text: "Journal bölümünü eklerken her yazı için ayrı bir statik HTML dosyası üretmek yerine istemci tarafında History API (pushState ve popstate) ile çalışan bir yönlendirici kurduk. Edge katmanındaki Worker, public altında fiziksel bir dosya karşılığı varsa doğrudan onu sunuyor; uzantısız bir yol (/blog veya yazı adresleri gibi) geldiğinde ise güvenlik başlıklarını koruyarak index.html kabuğunu döndürüyor. Böylece kullanıcı bir yazı bağlantısını doğrudan tarayıcıda yenilediğinde, ya da bir arkadaşından gelen bağlantıya ilk kez tıkladığında bile sayfa kesintisiz açılıyor."
      },
      {
        type: "code",
        lang: "javascript",
        text: "if (ASSET_EXTENSION_RE.test(pathname)) {\n  return new Response(\"Not Found\", { status: 404, headers });\n}\n\nconst indexUrl = new URL(\"/index.html\", request.url);\nconst assetResp = await env.ASSETS.fetch(new Request(indexUrl, request));"
      },
      {
        type: "quote",
        text: "En güvenli ve en hızlı kod, sunucudan istemciye hiç göndermek zorunda kalmadığın koddur."
      },
      {
        type: "h2",
        text: "Developer Experience: Az Hareketli Parça, Yüksek Güven"
      },
      {
        type: "p",
        text: "Alt rotalarda sayfayı doğrudan yenilediğinde göreli yolların kırılmaması için tüm varlık referanslarını /src/... şeklinde köke sabitlemek şart. Aksi halde /blog/yazi-adi adresinde tarayıcı betikleri /blog/src/... altında arar ve 404 yanıtıyla karşılaşır. Küçük gibi görünen bu ayrıntı aslında SPA yönlendirmesinin en sık düşülen tuzağıdır. Bütün bu yapı üç temel güvenlik ve önbellek ilkesiyle tamamlanıyor:"
      },
      {
        type: "list",
        items: [
          "HTML yanıtlarında max-age=0, must-revalidate ile yeni yayınların ve güncellemelerin anında görünmesini sağlamak.",
          "X-Frame-Options: DENY, nosniff ve strict-origin-when-cross-origin başlıklarını hem _headers hem Worker katmanında tutarlı tutmak.",
          "Olmayan varlık uzantılarında sessizce ana sayfaya düşmek yerine net bir 404 yanıtı döndürmek."
        ]
      }
    ]
  },
  {
    slug: "creative-coding-gunlugu-bir-heykelin-yolculugu",
    title: "Creative Coding Günlüğü: Fikirden Yayına Bir Heykelin Yolculuğu",
    dek: "İlk eskizden renk kalibrasyonuna, dossier metinlerinden mobil 390px testlerine kadar bir 3D ışık heykelinin doğum süreci.",
    date: "2026-08-14",
    readingMinutes: 4,
    tags: ["Creative Coding", "Motion Design", "Shader"],
    cover: {
      seed: 8.48,
      colors: [
        [0.85, 0.27, 0.56],
        [1.0, 0.58, 0.38],
        [1.0, 0.93, 0.9],
        [0.46, 0.22, 0.56]
      ]
    },
    accentColor: "#D9468F",
    accentRgb: "217, 70, 143",
    body: [
      {
        type: "p",
        text: "Miel'deki her heykelin başlangıç noktası bir kod editörü değil, aklımda dönen fiziksel bir ışık gözlemi oluyor. Aurelia IX'i tasarlarken bir güneş tutulmasının tam kenarındaki o hem keskin hem de sise karışan sıcak şeridi düşünmüştüm. Nyx-901'de ise birbirinin çekiminde dans eden sekiz küçük kürenin sessiz dengesi vardı. Fikri koda dökmeye başlamadan önce formun neyi temsil ettiğini ve beyaz tuval üzerinde nasıl duracağını tek cümleyle söyleyebilmek işin yarısı."
      },
      {
        type: "p",
        text: "Bazen bu gözlem günlerce zihnimde bekler; ta ki bir matematiksel eğriyle ya da üç satırlık renk denemesiyle karşılık bulana kadar. Aceleyle üretilmiş bir şekil ekranda hemen yorulur ama sabırla demlenen bir fikir daha az satırla çok daha güçlü bir etki bırakır."
      },
      {
        type: "h2",
        text: "Astronomi Notlarından Görsel Metafora"
      },
      {
        type: "p",
        text: "İkinci adımda kâğıt üzerinde ya da doğrudan shader içinde kaba bir siluet kuruyorum. Bu aşamada renkleri neredeyse hiç düşünmem; yalnızca şeklin oranları, dönüş hızı ve işaretçi hareketine verdiği eğim tepkisi (uTilt) üzerinde çalışırım. Eğer bir form tek renkli gri hâliyle bile ekranda dengeli durmuyorsa, üzerine ne kadar parlak gradyan eklersen ekle o eksiklik hemen hissedilir."
      },
      {
        type: "p",
        text: "Hareketin hızı da formun karakterini belirler; fazla hızlı bir yörünge huzursuz görünür, fazla yavaşı ise donmuş sanılır. Bu yüzden her mod için ayrı bir speed katsayısı ve mikro nefes alma ritmi ayarlarım. Ziyaretçi sayfayı kaydırıp bir anlığına durduğunda heykelin hâlâ yaşadığını hissetmeli, ama hareket hiçbir zaman okuma dikkatini dağıtmamalı."
      },
      {
        type: "h2",
        text: "Palet Kalibrasyonu ve Dokunsal Işık Dengesi"
      },
      {
        type: "p",
        text: "Siluet oturduktan sonra sıra renk harmonisine ve arayüz token'larına gelir. Bir rengi yalnızca shader'da güzel göründüğü için seçmem; aynı zamanda beyaz arka plan üzerinde küçük metin, kenarlık ve odak halkası olarak da WCAG kontrastını taşıyabilmesi gerekir. Bu yüzden her heykelin paletini kurarken hem dört kanallı GLSL vektörünü hem de arayüzdeki aksan karşılığını birlikte kalibre ederim. Renk geçişleri ekrandaki ışığı dijital değil, mineral bir derinlik gibi hissettirmelidir; bazen tek bir kanalı yüzde beş kısmak bile bütün atmosferi yumuşatır."
      },
      {
        type: "quote",
        text: "Bir heykel ancak ekranın en dar köşesinde bile nefes alabildiğinde ve sesi kısılmadan sakinleşebildiğinde bitmiş sayılır."
      },
      {
        type: "h2",
        text: "Heykeli Metinle Eşleştirmek: Dossier Yazımı"
      },
      {
        type: "p",
        text: "Görsel taraf tamamlandığında her eser için dossier metinlerini yazarım. Koordinatlar, yörünge süresi ya da sıcaklık değerleri yalnızca dekoratif rakamlar değil, ziyaretçinin hayal gücünü besleyen küçük çapalar. Heykelin üzerine tıklayıp okuyucu penceresini açtığında karşılaştığın iki kısa paragraf, az önce izlediğin ışığın neden o renkte aktığını ve nasıl bir atmosferden doğduğunu açıklar. Görsel ile metin birbirini tekrar etmez, birbirini tamamlar."
      },
      {
        type: "p",
        text: "Journal tarafında da aynı yaklaşımı sürdürüyorum: her yazının üstündeki üretken 3D kapak kendi seed değeri ve dört renkli paletiyle yalnız o makaleye özgü bir iz bırakıyor. Böylece yazılı notlarla görsel heykeller aynı matematiksel kökten besleniyor ve sitenin hiçbir köşesinde yabancı bir stok görsele yer kalmıyor."
      },
      {
        type: "h2",
        text: "Son Kontrol: Küçük Ekranlar ve Sessiz Hatalar"
      },
      {
        type: "p",
        text: "Hiçbir eseri yalnızca büyük masaüstü ekranında test edip yayına almam. Gerçek bir üretimin son adımı her zaman dar ekranlarda, klavye gezintisinde ve otomatik tarayıcı denetimlerinde gizli pürüzleri yakalamaktır. Bazen geniş ekranda mükemmel duran bir heykel başlığı, dar bir telefon ekranında satır kırdığında bütün ritmi bozabiliyor; o an hemen aralığı daraltıp nefes alan bir oran yeniden kurarım. Biri eseri incelerken arkada hiçbir aksaklık sızmasın diye her yeni çalışmayı şu adımlardan geçiririm:"
      },
      {
        type: "list",
        items: [
          "390 piksel mobil genişliğinde yatay taşma (horizontal overflow) olup olmadığını ve dokunma hedeflerinin rahatlığını doğrulamak.",
          "Canvas üzerinde gerçekten şeffaf olmayan pikseller çizildiğini ve context kaybında fallback gradyanın çalıştığını kontrol etmek.",
          "Escape ile modal kapanışını, odak geri dönüşünü ve sıfır konsol hatasını otomatik QA betiklerinden geçirmek."
        ]
      }
    ]
  }
];
