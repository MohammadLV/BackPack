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
| Kharej · Prepare mTLS | خارج · آماده‌سازی mTLS |
| Trust Iran and generate reply | اعتماد به ایران و ساخت پاسخ |
| Verify and trust Kharej | بررسی و اعتماد به سرور خارج |
| Security → Certificate exchange | امنیت ← تبادل گواهی |

۱. هر دو پنل را به‌روز کنید. در ایران «افزودن تونل» و «معکوس» را انتخاب کنید. نوع انتقال را TCP، پورت را مثلاً `128` و رمزنگاری را **Mutual TLS 1.3** بگذارید. هویت محلی به‌صورت خودکار ساخته یا از هویت قبلی استفاده می‌شود.

۲. کد تبادل ایران را از مسیری مطمئن به پنل خارج ببرید. در اولین صفحهٔ «افزودن تونل» قسمت «خارج · آماده‌سازی mTLS» را باز کنید. پس از بررسی پورت، «اعتماد به ایران و ساخت پاسخ» را بزنید. این مرحله گواهی ایران را روی سرور خارج ثبت می‌کند.

۳. پاسخ امضاشدهٔ خارج را در همان فرم ایران وارد کنید و «بررسی و اعتماد به سرور خارج» را بزنید. با تغییر پورت یا باز کردن دوبارهٔ فرم، از کد تازه استفاده کنید. گواهی متفاوت جایگزین گواهی ثبت‌شده نمی‌شود. لغو فرم، اعتماد ثبت‌شده را لغو نمی‌کند.

۴. پس از تأیید، تونل را بسازید. لینک راه‌اندازی را در پنل خارج اعمال و اتصال واقعی را آزمایش کنید. کد تبادل و لینک راه‌اندازی دو مقدار جدا هستند.

## Panel setup

Use authenticated admin sessions over HTTPS or trusted local connections. Update both panels first.

1. In Iran choose **Add a tunnel → Reverse → Tunnel → TCP → Encryption → Mutual TLS 1.3**. Enter the port. The wizard creates or reuses the local identity and displays a fresh exchange code.
2. Transfer that code over a trusted channel to **Add tunnel → Kharej · Prepare mTLS** on the remote panel. Check the port and select **Trust Iran and generate reply**. This creates or reuses the client identity and saves the server pin.
3. Return the signed reply to the same wizard in Iran. Choose **Verify and trust Kharej**. A port change or a new wizard requires a fresh code. The panel checks the signed reply and local pin again before creating the tunnel.
4. Apply the separate setup link on the remote server and test connectivity. The reply confirms the exchange at signing time. It does not check network reachability or subsequent changes on the remote host.

For existing tunnels use **Pencil → Security → Encryption → Certificate exchange**. The manual editor and CLI use public certificates, not wizard codes.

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
