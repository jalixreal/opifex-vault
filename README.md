<div align="center">

# OPİFEX VAULT

**AES-256-GCM + scrypt Şifreli Yerel Parola ve 2FA Kasası**

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Zero Deps](https://img.shields.io/badge/Dependencies-Zero-8B5CF6?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)
[![Opifex](https://img.shields.io/badge/Web-opifex.com.tr-7C3AED?style=for-the-badge)](https://opifex.com.tr/)

</div>

---

## Önizleme

<div align="center">
  <img src="preview.svg" alt="OPİFEX VAULT Önizleme" width="100%" />
</div>

## Özellikler

- **Güçlü Yerel Kriptografi:** Ana paroladan `scrypt` ile türetilen anahtar ve `AES-256-GCM` kimlik doğrulamalı şifreleme
- **Dahili 2FA (TOTP) Üretici:** Parolalarınızla birlikte 6 haneli tek kullanımlık doğrulama kodlarını tek kasada yönetin
- **Tamamen Çevrimdışı:** Verileriniz buluta gönderilmez, yalnızca şifreli yerel kasa dosyasında saklanır

## Kullanım

```bash
node server.js
# Tarayıcıda açın: http://127.0.0.1:4810/
```

## Lisans

Bu proje [MIT Lisansı](LICENSE) ile lisanslanmıştır.

---

<div align="center">

⚡ **[Opifex](https://opifex.com.tr/)** tarafından geliştirildi · **[opifex.com.tr](https://opifex.com.tr/)**

</div>
