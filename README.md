# Aile Mesaj

Mobil odakli mini aile mesajlasma PWA uygulamasi.

## Vercel kurulum

1. Projeyi Vercel'e bagla.
2. Vercel Storage veya Upstash Redis ekle.
3. Su env degiskenlerini tanimla:
   - `KV_REST_API_URL`
   - `KV_REST_API_TOKEN`

Upstash isimleri kullaniliyorsa uygulama bunlari da okur:

- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

## Kullanım

Herkes kendi ismini ve ayni aile kodunu yazarak girer. Ayni kodu kullananlar ayni mesaj odasini gorur.
