# Her Kafadan Bir Ses — Aylık İçerik Ekleme Rehberi

Bu site **İTÜ Geliştirme Vakfı Özel İzmir Ortaokulu** için tek şablon üzerinden çalışır.
Her ay sonunda Canva'da yeni tasarım yapmak yerine, öğrenci metinlerini ve fotoğraflarını sohbet üzerinden göndermeniz yeterlidir.

## Sohbette Göndereceğiniz Bilgiler
Yeni bir ay (ör. **Aralık**) eklemek için:
1. **Ay adı ve ana tema** (ör. *Aralık — Kış Hikâyeleri ve Bilim*)
2. **Bölüm başlıkları** ve hangi sırayla görünmesini istediğiniz
3. **Öğrenci yazıları / şiirleri / mektupları / röportajları** (metin veya Word/PDF olarak)
4. **Öğrenci adı, soyadı ve sınıfı** (ör. `Ayşe Yılmaz • 6/A`)
5. **Fotoğraflar / afişler** (hangi çalışmaya ait olduğunu belirterek)

## Standart İçerik Blokları
Her ay `data/months/<ay-id>.json` dosyası ile tanımlanır ve aşağıdaki blok tiplerinden istediğinizi kullanabilir:

| Blok Tipi | Kullanım Alanı |
|---|---|
| `intro` | Bölüm giriş yazısı / editör notu |
| `qa_cards` | Öğrenci soru-cevap görüş kartları |
| `interview` | Konuşmacı vurgulu, içi fotoğraflı röportaj / söyleşi |
| `author_spotlight` | Ayın yazarı: portre, biyografi, eser tablosu veya kapaklı kitap listesi |
| `qa_article` | Numaralı soru-cevap veya tavsiye listesi |
| `research_collection` | Çok öğrencili araştırma köşesi (başlık, metin, maddeler, mekan kartı, kişi profil kartı, galeri, poster) |
| `poem_grid` | 2 sütunlu şiir köşesi |
| `letter_collection` | Ödül rozeti destekli mektup / kompozisyon kartları |
| `film_review` | Film incelemesi / önerisi (afiş, künye, sahneler, altın mesaj) |
| `gallery` | Etkinlik, gezi veya resim sergisi fotoğraf galerisi |
| `rich_article` | Serbest öğrenci makalesi, video/link kartları |

## Yayınlama
- **Önerilen ana adres (Okul GitHub Pages — okul ağında ve tüm cihazlarda doğrulanmış):** https://izmirnesanitugvo-bit.github.io/herkafadanbirses/
- **Alternatif ayna adres (Cloudflare Pages):** https://itugvoblog.pages.dev *(Not: okul ağı güvenlik duvarında `*.pages.dev` engellenebilir; ev/mobil ağlarda açılır.)*
- **GitHub Deposu:** `izmirnesanitugvo-bit/herkafadanbirses`

Yeni ay eklendikten sonra:
1. `node scripts/validate-data.mjs` çalıştırılır (JSON ve tüm görsel yolları kontrol edilir).
2. `git add . && git commit -m "<Ay> sayısı eklendi" && git push` ile okulun GitHub Pages sitesi otomatik olarak aynı kalıcı linkte güncellenir.
3. **Zorunlu Yerel Yedek:** Her aylık güncellemenin ardından mutlaka `powershell -ExecutionPolicy Bypass -File scripts\yedek-al.ps1` çalıştırılarak `yedekler\` klasöründeki güncel ZIP yedeği yenilenir (bu klasör GitHub'a yüklenmez).
4. İstenirse Cloudflare Pages (`itugvoblog`) yedeği de aynı dosyalarla güncellenir.

## Yerel Yedekleme ve Acil Taşıma (Başka Hesaba Yükleme)
Tüm blog sayıları ve görseller zaten **bilgisayarınızda aylara göre düzenli şekilde** saklanmaktadır:
- Metinler (aylara göre JSON): `c:\Users\pc\Desktop\AntigravityProjeler\BlogSitesi\data\months\<ay>.json`
- Görseller (aylara göre klasör): `c:\Users\pc\Desktop\AntigravityProjeler\BlogSitesi\assets\months\<ay>\`

### Tek Dosya Taşınabilir ZIP Yedeği Alma
PowerShell'de proje klasöründeyken şu komutu çalıştırmanız yeterlidir:
```powershell
powershell -ExecutionPolicy Bypass -File scripts\yedek-al.ps1
```
Oluşan `yedekler\HerKafadanBirSes-Yedek-YYYY-AA-GG.zip` dosyası, GitHub'a gönderilmez ve yalnızca bilgisayarınızda saklanır. (İsterseniz bu ZIP dosyasını bir USB belleğe veya Google Drive'a da kopyalayabilirsiniz.)

### Acil Durumda Farklı Bir Hesapta / Sunucuda Yayınlama
Mevcut GitHub hesabına ulaşılamazsa veya taşınmak istenirse ZIP içeriğini çıkartıp aşağıdakilerden herhangi birine yüklemeniz yeterlidir (site tamamen statik olduğu için başka ayar gerekmez):
1. **Yeni bir GitHub hesabı:** Yeni bir public depo açıp ZIP içindeki dosyaları yükleyin → *Settings → Pages → main / (root)* seçin.
2. **Netlify Drop / Cloudflare Pages / Okul web sunucusu:** Aynı klasörü doğrudan sürükleyip bırakın veya sunucunun web kök dizinine kopyalayın.
