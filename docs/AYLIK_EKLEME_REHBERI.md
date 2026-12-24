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
- **Önerilen ana adres (Okul GitHub Pages — okul ağında ve tüm cihazlarda doğrulanmış):** https://izmirnesanitugvo-bit.github.io/
- **Alternatif ayna adres (Cloudflare Pages):** https://itugvoblog.pages.dev *(Not: okul ağı güvenlik duvarında `*.pages.dev` engellenebilir; ev/mobil ağlarda açılır.)*
- **GitHub Deposu:** `izmirnesanitugvo-bit/izmirnesanitugvo-bit.github.io`

Yeni ay eklendikten sonra:
1. `node scripts/validate-data.mjs` çalıştırılır (JSON ve tüm görsel yolları kontrol edilir).
2. `git add . && git commit -m "<Ay> sayısı eklendi" && git push` ile okulun GitHub Pages sitesi otomatik olarak aynı kalıcı linkte güncellenir.
3. İstenirse Cloudflare Pages (`itugvoblog`) yedeği de aynı dosyalarla güncellenir.
