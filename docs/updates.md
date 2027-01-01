# Updates & rollback

For LV Tunnel, check the active executable below before running the [fork installer](install.md) on each host. Keep the backup path printed during installation. Installing an upstream binary can remove support for `encryption = "mtls"`.

## Verify the running panel

Run these read-only commands as root on each host while the panel is active.

```bash
pid=$(systemctl show backpack-webui.service -p MainPID --value)
if [ "${pid:-0}" -gt 0 ]; then
  readlink "/proc/$pid/exe"
  sha256sum "/proc/$pid/exe"
else
  echo "Panel is not running"
fi
```

Compare the SHA-256 with `hash=` in the [installer](../install-mtls.sh) from the intended commit. The installer updates `/usr/local/bin/backpack`. A service pinned to a separate executable keeps using that file. Check its service configuration before updating. The base version alone cannot identify a fork build.

If a tab still has an old icon, open the same panel URL in a private tab. Compare the responses for `icon.svg` and `icons/icon-192.png` under the panel’s base path. Both allow seven days of caching. If a fresh tab shows the LV logo, close the old tab and reopen the panel. A stale tab alone does not justify restarting tunnels.

## Release channel

The **Update** menu checks GitHub releases for the configured repository. A new commit on `main` does not automatically create a release. The release installer expects the prebuilt
`backpack_linux_<arch>.tar.gz`.

## How it downloads

**Direct from GitHub, or through a tunnel peer** when this server cannot reach
GitHub itself. Both paths terminate TLS at GitHub, so the download is verified
against the release's published **SHA-256**.

**An archive that cannot be verified is refused, not installed.** A server that
can reach neither path installs offline instead — see the offline install
section in the main README.

## Safety net

Before touching anything, Update saves a **restore point**. After installing it
health-checks the result and **rolls back by itself** if anything fails to come
back up. You can also roll back on demand from **Update → Restore points**.

### Checking that traffic still passes

A service can come back "active" and carry nothing. To make an update prove
otherwise, name an HTTP address behind a tunnel in
`/etc/backpack/update-health.json`, on the server that forwards the port:

```json
{
  "grace_seconds": 45,
  "checks": [
    {
      "tunnel": "server-8443",
      "url": "http://127.0.0.1:18080/health",
      "expected_body": "ok"
    }
  ]
}
```

The URL is a loopback address on a port that tunnel forwards, and the answer
must be `200` with exactly that body. The check runs **before** installing (if
it already fails, nothing is installed) and again after the restarts; if it
does not pass within the grace period, the update rolls back. Without this
file, only the services are checked.

## Channels

Follow **stable** (default) or **beta** under **Update → Release channel**.

## Updating the two ends of a tunnel one at a time

After v2.0.0, `tcp`, `tcpmux`, `ws`, `wss`, `wsmux` and `wssmux` run a new engine
with a different handshake. Update either server first: the updated one sees
that its peer still runs v2.0.0 and serves the tunnel on v2.0.0's engine. When
the other end is updated too, both move to the new engine by themselves. Each
move is a restart of a few seconds. The Iran server remembers which engine it
is using in `.<name>.compat` beside the config, so a restart picks the right
one first.

## Upgrading a very old install

From a clone-based install (≤ v1.2.0): run Update once; after that it is
release-based.

---

<div dir="rtl">

<a id="lv-fa"></a>

## خلاصهٔ فارسی

### بررسی نسخه و آیکون LV Tunnel

روی هر سرور [دستورهای بررسی نسخه](#verify-the-running-panel) را با کاربر root اجرا کن. هش فایل در حال اجرا را با مقدار `hash=` در نصاب همان کامیت مقایسه کن. نصاب فقط `/usr/local/bin/backpack` را جایگزین می‌کند. اگر پنل از فایل دیگری اجرا می‌شود، به‌روزرسانی این مسیر برای تغییر نسخهٔ پنل کافی نیست.

اگر آیکون تب قدیمی است، همان آدرس را در تب ناشناس باز کن. مرورگر می‌تواند آیکون را هفت روز نگه دارد. اگر لوگوی LV در تب ناشناس درست است، تب قدیمی را ببند و پنل را دوباره باز کن. نیازی به ری‌استارت تونل‌ها نیست.

### به‌روزرسانی از کانال انتشار

منوی **Update** ریلیز جدیدتر گیت‌هاب را پیدا و نصب می‌کند.

**چطور دانلود می‌کند:** مستقیم از گیت‌هاب، یا **از طریق یک تونل** وقتی خود این
سرور به گیت‌هاب دسترسی ندارد. هر دو مسیر TLS را در گیت‌هاب terminate می‌کنند، پس
دانلود با **SHA-256** منتشرشدهٔ ریلیز تأیید می‌شود.
**آرشیوی که تأیید نشود نصب نمی‌شود، رد می‌شود.**

**آپدیت دو سر تونل یکی‌یکی:** بعد از v2.0.0، روی tcp/tcpmux/ws/wss/wsmux/wssmux هر سری که اول آپدیت شود تونل را با موتور v2.0.0 نگه می‌دارد؛ وقتی سر دیگر هم آپدیت شد، هر دو خودشان به موتور جدید می‌روند (هر جابه‌جایی چند ثانیه قطعی).

**تور ایمنی:** قبل از دست زدن به چیزی یک **restore point** ذخیره می‌کند، بعد از
نصب نتیجه را health-check می‌کند و **اگر چیزی بالا نیامد خودش برمی‌گردد عقب**.
دستی هم می‌شود از `Update → Restore points` برگشت.

**کانال:** پیش‌فرض **stable**؛ اگر بخواهی pre-release‌ها را هم بگیری، از
`Update → Release channel` روی **beta** بگذار.

سروری که به هیچ‌کدام دسترسی ندارد، [آفلاین نصب می‌کند](install.md).

</div>

---
[← Back to the docs index](README.md)

---

*Last verified against Backpack v2.2.0.*
