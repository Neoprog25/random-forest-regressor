# 🌲 Random Forest Regressor — interaktiv taqdimot

| Fayl | Nima uchun |
|---|---|
| `index.html` | 10 ta slayd (proyektorda ko'rsatiladi) |
| `play.html` | Auditoriya uchun: bellashuv o'yini, tajriba maydoni, viktorina (telefonga moslangan) |
| `script.html` | 5 ma'ruzachi uchun matn + savol-javob (chop etish mumkin) |
| `config.js` | **Jamoa ismlari** va o'yin havolasi (shu yerni tahrirlang) |
| `scripts-data.js` | Skript matnlari (slayddagi `N` paneli va `script.html` shu yerdan oladi) |

## Boshqaruv
`→` / `←` / Space / klikker — slayd almashadi · `N` — skript · `F` — to'liq ekran · `1`…`0` — slaydga o'tish · telefonda chapga yoki o'ngga suring.

## Mahalliy ishga tushirish
```
python -m http.server 8765
```
keyin http://localhost:8765 manzilini oching. (Faylni ikki marta bosib ochsa ham ishlaydi, lekin QR-kod faqat sayt internetga joylanganda chiqadi.)

## Internetga joylash (bepul)
Barcha fayllar statik, server kerak emas. GitHub Pages, Netlify Drop (app.netlify.com/drop — papkani sudrab tashlang) yoki Vercel ishlaydi.
Joylagandan keyin QR-kod avtomatik ravishda `.../play.html` sahifasiga yo'naltiradi.
