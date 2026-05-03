# Aile Mesaj

Bu proje hazır bir mini aile mesajlaşma uygulaması.

Telefonda kullanılabilir, PWA olarak ekrana eklenebilir ve Vercel'e atılabilir.

## Nasıl Kullanılır?

1. Uygulamayı aç.
2. İsmini yaz.
3. Aile kodunu yaz. Örnek: `ailem`
4. Aynı aile kodunu yazan herkes aynı odaya girer.
5. Mesaj yazıp gönder.

## Vercel İçin Gerekli Ayar

Mesajların herkeste ortak görünmesi için Vercel'de Redis gerekir.

Vercel panelinde Storage bölümünden Redis/KV ekle. Sonra şu iki değişken otomatik ya da elle tanımlı olmalı:

```text
KV_REST_API_URL
KV_REST_API_TOKEN
```

Upstash kullanırsan bunlar da çalışır:

```text
UPSTASH_REDIS_REST_URL
UPSTASH_REDIS_REST_TOKEN
```

## GitHub'a Gönderme

Bu klasörde uygulama hazır ve commit alındı.

Sadece GitHub repo adresi eksik. Repo adresini ekleyince:

```powershell
git remote add origin GITHUB_REPO_URL
git push -u origin master
```

`GITHUB_REPO_URL` yerine kendi GitHub repo linkini yaz.
