# Mutual TLS 1.3 for reverse TCP

دستور نصب و به‌روزرسانی روی هر دو سرور لینوکس amd64 با کاربر root

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/MohammadLV/BackPack/feature/reverse-tcp-mtls/install-mtls.sh)
```

This fork adds `encryption = "mtls"` to standalone reverse TCP. Both ends must run a build with this option. Existing tunnels keep their current settings.

## راه‌اندازی از پنل

۱. ابتدا روی هر دو سرور این نسخه را نصب کنید. برای آزمایش، یک تونل **Reverse → TCP** با پورت آزاد بسازید. در قسمت **Fine Tune → Encryption** گزینهٔ **Mutual TLS 1.3** را انتخاب کنید.

۲. در هر سمت **Get local certificate** را بزنید. گواهی عمومی ایران را در کادر گواهی طرف مقابل روی سرور خارج قرار دهید و برعکس. از یک مسیر مطمئن برای تبادل استفاده کنید. در هر دو سمت **Trust peer certificate** را بزنید. این کار بلافاصله اعتماد را برای آن نقش و پورت ثبت می‌کند. کلید خصوصی روی همان سرور باقی می‌ماند.

۳. پورت تونل، توکن و حالت رمزنگاری را در دو سمت هماهنگ کنید. در سمت خارج، آدرس واقعی سرور ایران را وارد کنید. پس از ذخیره، اتصال و سرویس مقصد را آزمایش کنید. تغییر یک‌طرفه باعث قطع ارتباط می‌شود.

۴. برای انتقال از stunnel ابتدا مسیر جدید را با پورت جدا تست کنید. گزینهٔ جدید داخل خود برنامه اجرا می‌شود. برای اندازه‌گیری مسیر واقعی نباید آدرس واسط محلی را به‌جای سرور مقابل وارد کنید.

## Panel setup

Use an authenticated admin session over HTTPS or a trusted local connection. Select **Reverse → TCP → Fine Tune → Encryption → Mutual TLS 1.3** on both hosts. Set the tunnel port before clicking **Get local certificate**. Exchange the displayed public certificates over a trusted channel. On each host paste the other certificate and click **Trust peer certificate**. Provision both sides before saving the tunnel.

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
