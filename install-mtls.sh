#!/usr/bin/env bash
# LV Tunnel, unofficial fork based on BackPack by Amin Mohammadi (AminMGMT).
# Source https://github.com/MohammadLV/BackPack/tree/531c32bcd7352ed49534300ab21492f653b70cb0
set -euo pipefail
[[ $EUID == 0 && $(uname -sm) == "Linux x86_64" ]] || { echo "Run as root on Linux amd64." >&2; exit 1; }
umask 077
echo "LV Tunnel | unofficial mTLS build 531c32b | Linux amd64, no PCK"
base=https://raw.githubusercontent.com/MohammadLV/BackPack/main
hash=d2af69540ae760b37f6f1c8b93e060f80e7a64079e6d213d2b0a1d15d5cf6e47
bin=/usr/local/bin/backpack
unit=backpack-webui.service
mkdir -p /usr/local/bin
tmp=$(mktemp -d /usr/local/bin/.lv.XXXXXXXX)
trap 'rm -f "$tmp/archive.gz" "$tmp/new" "$tmp/old"; rmdir "$tmp"' EXIT
if [[ -n ${LV_LOCAL_FILE:-} ]]; then
    cp "$LV_LOCAL_FILE" "$tmp/new"
else
    curl -fsSL --retry 5 --connect-timeout 15 "$base/packages/lv-531c32b-linux-amd64.gz" -o "$tmp/archive.gz"
    gzip -dc "$tmp/archive.gz" > "$tmp/new"
fi
echo "$hash  $tmp/new" | sha256sum -c -
chmod 755 "$tmp/new"
"$tmp/new" -v
for cfg in /etc/backpack/*.toml; do
    [[ -f $cfg ]] || continue
    "$tmp/new" check -c "$cfg"
done
active=0
if systemctl is-active --quiet "$unit"; then
    active=1
    [[ -f $bin ]] || exit 1
fi
if [[ -f $bin || -d /etc/backpack ]]; then
    backup=$(mktemp -d /root/lv-before.XXXXXXXX)
    echo "Backup $backup"
    for item in "$bin" /etc/backpack /etc/backpack-mtls /etc/systemd/system/backpack-webui.service; do
        [[ -e $item ]] || continue
        cp -a --parents "$item" "$backup/"
    done
fi
if ((active)); then cp -p "$bin" "$tmp/old"; fi
mv -fT "$tmp/new" "$bin"
panel_ok() {
    systemctl restart "$unit" || return 1
    sleep 3
    systemctl is-active --quiet "$unit" || return 1
    local pid
    pid=$(systemctl show -p MainPID --value "$unit") || return 1
    echo "$hash  /proc/$pid/exe" | sha256sum -c -
}
if ((active)) && ! panel_ok; then
    echo "Restoring previous executable" >&2
    mv -fT "$tmp/old" "$bin"
    systemctl restart "$unit"
    exit 1
fi
echo "LV Tunnel installed. Existing tunnels were not restarted. Open menu with sudo backpack."
if (( !active )) && [[ -t 0 ]]; then exec </dev/tty; "$bin"; fi
