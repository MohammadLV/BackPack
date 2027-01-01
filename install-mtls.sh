#!/usr/bin/env bash
# LV Tunnel, unofficial fork based on BackPack by Amin Mohammadi (AminMGMT).
# Source https://github.com/MohammadLV/BackPack/tree/c6800033636803ba63718d2ee0bc4e2425d34f4c
set -euo pipefail
[[ $EUID == 0 && $(uname -sm) == "Linux x86_64" ]] || { echo "Run as root on Linux amd64." >&2; exit 1; }
umask 077
echo "LV Tunnel | unofficial mTLS build c680003 | Linux amd64, no PCK"
rev=c6800033636803ba63718d2ee0bc4e2425d34f4c
hash=81ff99f94f2b603200c78aaa792e8b6142288acec433375764096641a1c81242
bin=/usr/local/bin/backpack
unit=backpack-webui.service
mkdir -p /usr/local/bin
tmp=$(mktemp -d /usr/local/bin/.lv.XXXXXXXX)
trap 'rm -rf -- "$tmp"' EXIT
if [[ -n ${LV_LOCAL_FILE:-} ]]; then
    cp "$LV_LOCAL_FILE" "$tmp/new"
    echo "$hash  $tmp/new" | sha256sum -c -
else
    echo "Building pinned source $rev"
    curl -fsSL --retry 4 "https://codeload.github.com/MohammadLV/BackPack/tar.gz/$rev" -o "$tmp/src.tgz"
    mkdir "$tmp/src"
    tar xzf "$tmp/src.tgz" --strip-components=1 -C "$tmp/src"
    export GOTOOLCHAIN=local
    if [[ $(go env GOVERSION 2>/dev/null || true) != go1.26.12 ]]; then
        curl -fsSL --retry 4 https://go.dev/dl/go1.26.12.linux-amd64.tar.gz -o "$tmp/go.tgz"
        echo "625e6b3f7170876645a980a9c5813c1bba8b3182ba2d06f002b8dcbb599b9f1f  $tmp/go.tgz" | sha256sum -c -
        tar xzf "$tmp/go.tgz" -C "$tmp"
        export PATH="$tmp/go/bin:$PATH"
    fi
    (cd "$tmp/src" && CGO_ENABLED=0 go build -mod=readonly -trimpath -buildvcs=false -tags netgo,osusergo -ldflags "-s -w" -o "$tmp/new" .)
    hash=$(sha256sum "$tmp/new" | cut -d" " -f1)
fi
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
