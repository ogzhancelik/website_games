# Bayrak Etiketleme Kuralları (`docs/tagging-rules.md`)

Bu kurallar 195 ülke bayrağının tamamında tutarlılığı garanti etmek için uygulanır.

## 1. Arma (`coat_of_arms`) Tek Parça Kuralı
- Bayrakta devlet arması, kalkanlı resmi mühür veya çok bileşenli hanedanlık arması bulunuyorsa (örn. İspanya, Meksika, Sırbistan, Portekiz, Hırvatistan, Ekvador, Belize, Karadağ, Andorra, San Marino):
  - Sembol listesine arma için **yalnızca `'coat_of_arms'`** eklenir.
  - **Arma içindeki detay semboller (taç, kartal, aslan, yıldız, kılıç, bitki, yazı vb.) ayrıca sembol olarak EKLENMEZ.**
  - **Arma içindeki renkler `colors` listesine DAHİL EDİLMEZ.** Yalnızca bayrağın ana zemin/şerit/bölme renkleri ve arma dışında kalan bağımsız sembollerin renkleri sayılır.
    - Örn. İspanya: `['red', 'yellow']` (armadaki pembe/aslan, mavi, beyaz, yeşil sayılmaz).
    - Örn. Meksika: `['green', 'white', 'red']` (armadaki kahverengi kartal/yılan sayılmaz).
  - **Sembol Sayısı (`symbolCount`) içinde her arma tam `1` adet sembol olarak sayılır.**

## 2. Yıldız ve Silah Kuralları
- Arma dışındaki tek veya çok tüm yıldızlar tek bir `'star'` (`Yıldız`) sembolünde birleştirilir.
- **`symbolCount`:** Görseldeki yıldızlar tek tek sayılır (örn. Türkiye: 1 hilal + 1 yıldız = `2`; Çin: 5 yıldız = `5`; ABD: 50 yıldız = `50`). İstisna: Brezilya gibi yıldızların tek bir merkezi küre/amblem içinde toplandığı kompozit amblemler veya kantondaki `union_jack` tek parça kabul edilir.
- Trident gibi tekil silahlar ayrı kategori yapılmaz, `'weapon'` (`Silah / Kılıç`) kategorisine dahil edilir (örn. Barbados).

## 3. Güneş (`sun`) ve Disk (`disc`) Ayrımı
- Işınları olan güneş figürü → `'sun'` (Arjantin, Uruguay, Kazakistan, Filipinler, Ruanda, Namibya, Kuzey Makedonya — Kuzey Makedonya'da ışınlı güneş merkezde olduğu için `'sun'`).
- Işınsız düz daire → `'disc'` (Japonya, Bangladeş, Palau, Laos).

## 4. Biçim (`layout`) ve Şerit (`bandCount`) Kuralları
- `plain`: Tek düz renkli zemin (Türkiye, Japonya, Fas, Vietnam, Suudi Arabistan). `bandCount: null`.
- `horizontal_bands`: Yatay şeritler (Almanya: 3, Rusya: 3, İspanya: 3, Tayland: 5). Eşit veya farklı kalınlıkta (Kolombiya: 3, Letonya: 3) tüm yatay bantlı bayraklar buraya girer.
- `vertical_bands`: Dikey şeritler (Fransa: 3, Romanya: 3, Barbados: 3, Nijerya: 3).
- `diagonal`: Köşeden köşeye çapraz şerit veya çapraz ikiye bölünmüş zemin (Tanzanya, Kongo Cum., Kongo DC, Trinidad ve Tobago, Namibya, Brunei).
- `cross`: Düz dik haç (İsveç, Norveç, Danimarka, Finlandiya, İzlanda, İsviçre, Gürcistan, Dominika, Dominik Cumhuriyeti).
- `saltire`: Köşegen X haçı (Jamaika, Burundi).
- `hoist_triangle`: Gönder kenarından çıkan üçgen/yamuk (Çekya, Filipinler, Küba, Bahamalar, Ürdün, Filistin, Sudan, Güney Sudan, Doğu Timor).
- `canton`: Sol üst köşede ayrı dikdörtgen kutu (ABD, Yunanistan, Avustralya, Yeni Zelanda, Malezya, Liberya, Şili, Tayvan/Samoa, Togo).
- `quartered`: Dört eşit dikdörtgene bölünmüş (Panama).
- `bordered`: Dış kenarları belirgin çerçeveli (Sri Lanka, Grenada, Karadağ, Maldivler).
- `other`: Yukarıdakilere uymayan özgün geometrik düzenler (Nepal, Seyşeller, Güney Afrika, Kuzey Makedonya, Britanya/Union Jack).

## 5. Renk Paleti (9 Kanonik Renk)
`red`, `maroon` (Katar, Letonya, Sri Lanka), `orange` (İrlanda, Fildişi Sahili, Hindistan, Nijer, Ermenistan, Butan), `yellow` (altın sarısı dahil), `green`, `blue` (lacivert ve standart mavi), `lightblue` (açık gök mavisi / turkuaz: Arjantin, Bahamalar, Kazakistan, Botsvana, Somali, Ukrayna? Ukrayna standart `blue`, Palau/Mikronezya/Fiji/Tuvalu/Lüksemburg/San Marino `lightblue`), `white`, `black`.
