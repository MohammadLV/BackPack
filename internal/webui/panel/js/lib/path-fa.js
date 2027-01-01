// Match only the phrases emitted by pathdiag. Leave addresses and unknown data intact.
const labels = {
  'Looks clean': 'نشانه‌ای از اختلال دیده نشد',
  'Check this': 'نیاز به بررسی',
  'Problem found': 'مشکلی پیدا شد',
  'New analysis': 'تحلیل جدید',
  'Other ports': 'سایر پورت‌ها',
  'Packet size': 'اندازهٔ بسته',
  'OK': 'موفق', 'Check': 'بررسی شود', 'Failed': 'ناموفق',
  'Info': 'اطلاعات', 'Skipped': 'انجام نشد',
  'about 30 s': 'حدود ۳۰ ثانیه',
  'Findings': 'نتایج', 'Measurements': 'اندازه‌گیری‌ها',
  'Name resolution': 'تبدیل نام به آدرس',
  'ICMP echo': 'پینگ ICMP',
  'Other ports on the same address': 'سایر پورت‌های همین آدرس',
  'Packet size the path carries': 'اندازهٔ بستهٔ قابل عبور از مسیر',
  'names resolve normally': 'نام‌ها به‌درستی به آدرس تبدیل شدند',
  'no resolver answered': 'هیچ سرور DNS پاسخ نداد',
  'ping could not be run here': 'اجرای پینگ روی این سرور ممکن نبود',
  'no echo came back': 'هیچ پاسخی به پینگ دریافت نشد',
  'cancelled': 'لغو شد',
  'every connection opened': 'همهٔ اتصال‌ها برقرار شدند',
  'measured on Linux only': 'فقط در لینوکس قابل اندازه‌گیری است',
  'no echo answer, not measured': 'به‌دلیل بی‌پاسخ ماندن پینگ اندازه‌گیری نشد',
  'The port answers with a refusal': 'پورت درخواست اتصال را رد می‌کند',
  'Every connection was refused at once: a closed port, or injected resets.': 'همهٔ درخواست‌ها بلافاصله رد شدند. ممکن است پورت بسته باشد یا در مسیر پیام بازنشانی اتصال ارسال شود.',
  'Check the far end is listening. If it is, change port or transport.': 'بررسی کنید که سرویس سمت مقابل روی این پورت فعال باشد. اگر فعال است، پورت یا روش انتقال را تغییر دهید.',
  'The address looks blackholed': 'به نظر می‌رسد آدرس مقصد در دسترس نیست',
  'No echo and no open port: blocked from here, or the host is down.': 'نه پاسخی به پینگ رسید و نه پورت بازی پیدا شد. ممکن است مسیر مسدود یا سرور مقصد خاموش باشد.',
  'Check it from another network. If it is up, use another IP or a relay.': 'از شبکه‌ای دیگر بررسی کنید. اگر مقصد فعال است، از IP دیگری یا یک سرور واسط استفاده کنید.',
  "Only the tunnel's port is silent": 'فقط پورت تونل پاسخ نمی‌دهد',
  'Other ports connect and this one is silent: a port-based drop.': 'اتصال به سایر پورت‌ها برقرار شد. احتمال دارد بسته‌های این پورت در مسیر حذف شوند.',
  'Use a port that connected (443 is safest), or a web-like transport.': 'یکی از پورت‌های پاسخ‌گو، ترجیحاً ۴۴۳، یا یک روش انتقال مبتنی بر وب را انتخاب کنید.',
  'Connections succeed only some of the time': 'فقط بعضی از اتصال‌ها برقرار می‌شوند',
  'The port opens only some of the time: congestion or throttling.': 'پورت گاهی پاسخ نمی‌دهد. شلوغی مسیر یا محدودیت سرعت می‌تواند علت آن باشد.',
  'Try again at a quiet hour. If it stays, use a multiplexed transport.': 'در ساعت خلوت دوباره آزمایش کنید. اگر مشکل ادامه داشت، از روش انتقال با قابلیت تجمیع اتصال‌ها استفاده کنید.',
  'ICMP is dropped or limited, TCP is fine': 'پاسخ ICMP محدود است اما TCP برقرار می‌شود',
  'Pings were lost while TCP connected. ICMP is often limited.': 'برخی پینگ‌ها بی‌پاسخ ماندند اما اتصال TCP برقرار شد. این وضعیت ممکن است ناشی از محدودیت ICMP باشد.',
  'Trust the TCP result, not the ping loss.': 'برای ارزیابی اتصال، نتیجهٔ TCP را ملاک قرار دهید.',
  'The path carries small packets only': 'فقط بسته‌های کوچک از مسیر عبور می‌کنند',
  "Lower the tunnel's MSS / MTU.": 'مقدار MSS یا MTU تونل را کاهش دهید.',
  "This server's DNS is being rewritten or blocked": 'پاسخ DNS این سرور تغییر کرده یا مسدود شده است',
  'Use an encrypted resolver, or connect by IP address.': 'از DNS رمزنگاری‌شده استفاده کنید یا با آدرس IP وصل شوید.',
  'Names do not resolve here': 'تبدیل نام به آدرس روی این سرور انجام نشد',
  'No resolver answered, so DNS could not be checked.': 'هیچ سرور DNS پاسخ نداد و بررسی ممکن نشد.',
  "Check this server's DNS, or connect by IP address.": 'تنظیمات DNS این سرور را بررسی کنید یا با آدرس IP وصل شوید.',
  'Nothing here looks like interference': 'نشانه‌ای از اختلال دیده نشد',
  'Nothing here looks like interference. If a tunnel still fails, run the Connection test.': 'در این بررسی نشانه‌ای از اختلال دیده نشد. اگر تونل هنوز وصل نمی‌شود، «تست اتصال» را اجرا کنید.',
};

const outcomes = { ok:'موفق', refused:'رد شد', reset:'بازنشانی شد', unreachable:'دور از دسترس', timeout:'پایان مهلت', error:'خطا' };
const status = { ok:'موفق', warn:'هشدار', bad:'ناموفق', info:'اطلاعات', skip:'انجام نشد' };
const counts = s => s.replace(/\b(ok|refused|reset|unreachable|timeout|error)\b/g, key => outcomes[key]).replaceAll(', ', '، ');
const patterns = [
  [/^of (\d+)$/, 'از $1'],
  [/^(\d+) of (\d+) names failed or were rewritten here(\. This looks like DNS filtering\.)?$/, (_,n,total,detail) =>
    'برای ' + n + ' نام از ' + total + ' نام پاسخی دریافت نشد یا پاسخ تغییر کرد' + (detail ? '. احتمال فیلتر شدن DNS وجود دارد.' : '')],
  [/^(\d+)% of the echoes were lost$/, '$1٪ از پینگ‌ها بی‌پاسخ ماندند'],
  [/^(\d+) ms, (\d+)% lost$/, '$1 میلی‌ثانیه، $2٪ افت بسته'],
  [/^(\d+) of (\d+) opened$/, '$1 اتصال از $2 اتصال برقرار شد'],
  [/^(\d+) open, (\d+) refused, (\d+) silent$/, '$1 پورت باز، $2 اتصال ردشده، $3 پورت بی‌پاسخ'],
  [/^path MTU about (\d+), a little under Ethernet's 1500$/, 'MTU مسیر حدود $1 بایت است، کمی کمتر از ۱۵۰۰ بایت اترنت'],
  [/^path MTU about (\d+) — small\. Large transfers may stall\.$/, 'MTU مسیر حدود $1 بایت و کم است. انتقال داده‌های حجیم ممکن است متوقف شود.'],
  [/^path MTU about (\d+) — small$/, 'MTU مسیر کم است، حدود $1 بایت'],
  [/^path MTU about (\d+)$/, 'MTU مسیر حدود $1 بایت است'],
  [/^largest echo that crossed whole: (\d+) bytes of payload$/, 'بزرگ‌ترین حجم دادهٔ پینگ که یک‌جا عبور کرد، $1 بایت بود'],
  [/^(\d+) sent, (\d+) answered$/, '$1 ارسال، $2 پاسخ'],
  [/^round trip ([\d.]+) ms, jitter ([\d.]+) ms$/, 'زمان رفت‌وبرگشت $1 میلی‌ثانیه، نوسان $2 میلی‌ثانیه'],
  [/^connect time median (\d+) ms, slowest (\d+) ms$/, 'میانهٔ زمان اتصال $1 میلی‌ثانیه، کندترین اتصال $2 میلی‌ثانیه'],
  [/^no connection opened: (.+)$/, (_,s) => 'هیچ اتصالی برقرار نشد. ' + counts(s)],
  [/^(\d+) attempts: (.+)$/, (_,n,s) => n + ' تلاش، ' + counts(s)],
  [/^(\d+): (ok|refused|reset|unreachable|timeout|error)(?: \((\d+) ms\))?$/, (_,p,k,t) =>
    'پورت ' + p + '، ' + outcomes[k] + (t ? ' (' + t + ' میلی‌ثانیه)' : '')],
  [/^(\S+): this server's resolver failed, a public resolver answered (.+)$/, 'پاسخ DNS محلی برای $1 ناموفق بود. پاسخ DNS عمومی $2 بود'],
  [/^(\S+): this server's resolver answered (.+) — a private or reserved address$/, 'پاسخ DNS محلی برای $1 یک آدرس خصوصی یا رزروشده بود ($2)'],
  [/^(\S+): (.+) \(system\) · (.+) \((8\.8\.(?:8\.8|x\.x))\)$/, '$1 · پاسخ محلی $2 · پاسخ عمومی $3 ($4)'],
  [/^(\S+): no resolver answered$/, 'هیچ سرور DNS برای $1 پاسخ نداد'],
  [/^TCP connections to port (\d+)$/, 'اتصال‌های TCP به پورت $1'],
  [/^Path analysis — (.+) port (\d+)$/, 'تحلیل مسیر — $1 پورت $2'],
  [/^Taken (.+) from this server$/, 'زمان بررسی از این سرور $1'],
  [/^Far end: (.+)$/, 'سمت مقابل $1'],
];

export function pathFa(s) {
  if (Object.hasOwn(labels,s)) return labels[s];
  for (const [pattern, replacement] of patterns) {
    if (pattern.test(s)) return s.replace(pattern,replacement);
  }
  return s;
}

// Only translate the selected text. Never reconstruct a masked report from raw checks.
export function pathReportFa(text) {
  return text.split('\n').map(line => {
    const indent = line.match(/^\s*/)[0];
    const body = line.slice(indent.length);
    const row = body.match(/^\[(ok|warn|bad|info|skip)\] (.+)$/);
    if (row) {
      const parts = row[2].split(' — ');
      const name = pathFa(parts.shift());
      return indent + '[' + status[row[1]] + '] ' + name + (parts.length ? ' — ' + pathFa(parts.join(' — ')) : '');
    }
    if (body.startsWith('What to do: ')) return indent + 'پیشنهاد: ' + pathFa(body.slice(12));
    return indent + pathFa(body);
  }).join('\n');
}
