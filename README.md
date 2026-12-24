# REQUIEM YT LIVE

Folder ini adalah project web terpisah untuk command `.ytlive`.

## Deploy
1. Upload/deploy isi folder `ytlive-web` sebagai project Vercel.
2. Tambahkan Environment Variable:
   - `YOUTUBE_API_KEY` = API key dari Google Cloud Console (YouTube Data API v3 enabled).
3. Deploy ulang.
4. Salin URL production, misalnya `https://requiem-ytlive.vercel.app`.
5. Di `config.js` bot, isi:
   `global.ytLiveUrl = 'https://requiem-ytlive.vercel.app'`
6. Restart bot. Jalankan `.ytlive`.

API key hanya dipakai di serverless function `api/videos.js`, bukan dikirim ke browser.

## Batasan
- Pemutaran memakai YouTube official embedded player; video yang melarang embedding tidak dapat diputar di dalam player dan perlu dibuka di YouTube.
- Mini app tidak login ke akun Google dan tidak mengakses subscription, history, atau playlist pribadi.
- Antarmuka ini bukan APK YouTube dan tidak menyediakan download, pemutaran background, atau fitur Premium berbayar.
- Rich HTML card memerlukan dukungan HTML Rich Response pada versi WhatsApp pengguna. Jika iframe ditolak oleh renderer WhatsApp, link "Buka di aplikasi YouTube" tetap tersedia.
