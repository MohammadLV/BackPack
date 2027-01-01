# Mutual TLS 1.3 for reverse TCP

دستور نصب و به‌روزرسانی روی هر دو سرور لینوکس amd64 با کاربر root

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/MohammadLV/BackPack/feature/reverse-tcp-mtls/install-mtls.sh)
```

This fork adds `encryption = "mtls"` to standalone reverse TCP. Both ends must run a build with this option. Existing tunnels keep their current settings.

## راه‌اندازی از پنل

برای نمایش راهنما به فارسی، بالای پنل یا صفحهٔ ورود **فارسی** را انتخاب کنید. در «ساخت تونل» دکمهٔ «راهنمای گزینه‌ها» را روشن کنید. برای ویرایش، از مداد وارد «امنیت» و سپس «تبادل گواهی» شوید.

| English | فارسی |
| --- | --- |
| Add tunnel → Reverse | افزودن تونل ← معکوس |
| Encryption | رمزنگاری |
| Get local certificate | دریافت گواهی این سرور |
| Trust peer certificate | اعتماد به گواهی سرور مقابل |
| Security → Certificate exchange | امنیت ← تبادل گواهی |

Select **English** or **فارسی** on the sign-in screen or in the panel header. **Field help** toggles explanations without changing the tunnel settings.

۱. نسخهٔ فورک را روی هر دو سرور نصب کنید. در پنل ایران از **Add a tunnel** گزینهٔ **Reverse** را بزنید. در مرحلهٔ **Tunnel** خانواده و نوع انتقال را **TCP** انتخاب کنید. پورت آزاد را تعیین کنید و در **Encryption** گزینهٔ **Mutual TLS 1.3** را بزنید. برای ویرایش تونل موجود، مسیر **مداد ← Security ← Certificate exchange** را باز کنید.

۲. با **Get local certificate** گواهی عمومی ایران را دریافت کنید. اگر هنوز تونلی روی سرور خارج ندارید، از دستورهای **client** در بخش خط فرمان پایین استفاده کنید. گواهی عمومی هر سرور را از مسیری مطمئن به سرور دیگر بدهید. در پنل با **Trust peer certificate** یا در خط فرمان با `mtls trust` آن را ثبت کنید. ثبت اعتماد فوری است و با لغو ویرایش برنمی‌گردد.

۳. پورت تونل، توکن و حالت رمزنگاری را در دو سمت هماهنگ کنید. در سمت خارج، آدرس واقعی سرور ایران را وارد کنید. پس از ذخیره، اتصال و سرویس مقصد را آزمایش کنید. تغییر یک‌طرفه باعث قطع ارتباط می‌شود.

۴. برای انتقال از stunnel ابتدا مسیر جدید را با پورت جدا تست کنید. گزینهٔ جدید داخل خود برنامه اجرا می‌شود. برای اندازه‌گیری مسیر واقعی نباید آدرس واسط محلی را به‌جای سرور مقابل وارد کنید.

## Panel setup

Use an authenticated admin session over HTTPS or a trusted local connection. On Iran choose **Add a tunnel → Reverse → Tunnel → TCP → Encryption → Mutual TLS 1.3**. Set the port before using **Get local certificate**. For existing tunnels open **Pencil → Security → Encryption**, then expand **Certificate exchange**.

For a new remote client, use the client commands below to prepare its identity before applying the setup link. Exchange only public certificates over a trusted channel. Pin each peer with **Trust peer certificate** or `mtls trust` before starting the tunnel.

The credentials are indexed by role and tunnel port. When multiple clients on one host connect to different servers, use distinct tunnel ports for distinct identities. Trust is saved immediately and cannot be overwritten by the panel. A setup link carries the mode and the normal tunnel settings, including the tunnel token. Keep it secret. It does not provision trust.

## CLI alternative

For example, for tunnel port 4430, run on the server that accepts the connection:

```sh
sudo backpack mtls init server 4430
sudo backpack mtls trust server 4430 CLIENT_PUBLIC_CERT
```

On the connecting host:

```sh
sudo backpack mtls init client 4430
sudo backpack mtls trust client 4430 SERVER_PUBLIC_CERT
```

Run both init commands before either trust command. Replace each placeholder with the other host's public output. Use `backpack mtls public ROLE PORT` to display it again.

In both the `[server]` and `[client]` sections of the corresponding files, set

```toml
transport = "tcp"
encryption = "mtls"
```

Use an actual peer address for the client and the corresponding listening address for the server. The existing transport now sees the remote socket directly. The panel's existing ping is a network measurement, not an application response time. TLS protects both the control channel and pooled connections. It does not conceal endpoints or traffic volume.

## Migration and recovery

- Check each config with `backpack check -c FILE`. Test a spare port and a real forwarded service first. Use a new random tunnel token if the old one travelled in plaintext.
- Disable transport fallback before selecting mutual TLS. Older tunnel engines cannot provide this mode. The client and server both skip legacy engine negotiation.
- Keep the old service and configs available until both ends have been tested. Restore both original configs together to roll back.
- Identities live under `/etc/backpack-mtls/ROLE/PORT/`, outside the tunnel config backup. Protect `identity.pem` as a private key (0600). Keep a separate secure backup of that directory.
- Certificates expire after two years. Inspect expiry with `openssl x509 -in /etc/backpack-mtls/server/4430/identity.pem -noout -enddate`. For rotation, provision a new port pair and migrate after testing. An existing pin is never silently replaced.
- An upstream binary without this feature cannot run a tunnel configured with this mode. Keep both hosts on compatible builds.
