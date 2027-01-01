import { el } from '../lib/dom.js';

// Match the submitted field or its visible control, never its position in the wizard.
const info = {
  alink:'لینک راه‌اندازی را از سرور اول بگیرید و اینجا وارد کنید. لینک حاوی توکن است و باید محرمانه بماند.',
  name:'نامی یکتا برای تشخیص تونل در پنل و گزارش‌ها انتخاب کنید. از حروف انگلیسی، عدد و خط تیره استفاده کنید.',
  kharejDial:'آدرسی از ایران که سرور خارج به آن وصل می‌شود. اگر آدرس پنل مناسب است، خالی بگذارید.',
  iranAddr:'آدرس قابل دسترس سرور ایران برای ساخت لینک راه‌اندازی سمت مقابل.',
  kharejAddr:'آدرس سرور خارج برای تکمیل لینک راه‌اندازی. اگر لازم نیست، خالی بگذارید.',
  peerAddr:'آدرس عمومی سرور مقابل را وارد کنید، نه نشانی خصوصی داخل تونل.',
  serverAddr:'آدرس سرور ایران که این سرور به آن وصل می‌شود.',
  tunnelPort:'پورت ارتباط دو سرور است. در دو سمت یکسان باشد. Random یک پورت آزاد روی همین سرور پیشنهاد می‌دهد.',
  ports:'مثلاً 443=8080 یعنی ورودی ۴۴۳ ایران به پورت ۸۰۸۰ خارج می‌رود. عدد تنها یعنی پورت یکسان. چند مسیر را با ویرگول انگلیسی جدا کنید.',
  'ft-portProtocol':'نوع ترافیک سرویس مقصد را انتخاب کنید. TCP برای اتصال‌های جریانی، UDP برای دیتاگرام و TCP + UDP برای هر دو است.',
  'ft-encryption':'روش رمزنگاری باید در دو سمت یکسان باشد. برای احراز هویت دوطرفه روی TCP گزینهٔ Mutual TLS 1.3 را انتخاب کنید.',
  'ft-speed':'در حالت عادی هر ارتباط یک مسیر دارد. Stripe آن را روی چند اتصال تقسیم می‌کند و منابع بیشتری می‌خواهد.',
  'tune.stripeConns':'تعداد اتصال‌های موازی برای هر جریان. مقدار بیشتر مصرف سوکت و حافظه را بالا می‌برد. پیش‌فرض ۸ است.',
  token:'رمز مشترک دو سمت است. در لینک راه‌اندازی هم قرار می‌گیرد. آن را عمومی نکنید.',
  tlsName:'نام دامنه‌ای که گواهی TLS برای آن صادر می‌شود. باید به سرور ایران اشاره کند.',
  visionCover:'سایت جانبی برای درخواست‌های معمول وب. در حالت خالی برنامه انتخاب می‌کند.',
  'tune.covers':'پورت‌های جانبی این روش را در هر دو سمت یکسان وارد کنید.',
  kharejEdge:'آدرس لبهٔ CDN که سرور خارج برای اتصال استفاده می‌کند.',
  kharejBackups:'نشانی‌های جایگزین برای زمانی که آدرس اصلی در دسترس نیست.',
  'ft-keepAlive':'فاصلهٔ بررسی زنده بودن اتصال TCP به ثانیه. مقدار کمتر، ترافیک کنترلی را بیشتر می‌کند.',
  'ft-heartbeat':'فاصلهٔ پیام‌های بررسی سلامت تونل به ثانیه. صفر این بررسی را خاموش می‌کند.',
  'ft-channelSize':'ظرفیت صف داخلی سرور. صف بزرگ‌تر حافظهٔ بیشتری مصرف می‌کند.',
  'ft-connectionPool':'تعداد اتصال‌های آمادهٔ سمت خارج. اتصال آماده تأخیر شروع درخواست را کم می‌کند.',
  'ft-logLevel':'سطح جزئیات گزارش‌ها. debug برای عیب‌یابی، info برای کار روزانه و warn یا error برای رخدادهای مهم است.',
  'ft-mss':'حداکثر اندازهٔ دادهٔ هر قطعهٔ TCP به بایت. صفر یعنی انتخاب خودکار.',
  'ft-muxCon':'تعداد اتصال‌های پایه که جریان‌های هم‌زمان بین آن‌ها تقسیم می‌شوند.',
  'ft-muxVersion':'نسخهٔ پروتکل اشتراک اتصال. در دو سمت یکسان انتخاب کنید.',
  'ft-muxFrameSize':'حد اندازهٔ هر قاب داده در اتصال مشترک، به بایت.',
  'ft-muxRecvBuffer':'حافظهٔ دریافت برای یک نشست مشترک. افزایش آن مصرف حافظه را بالا می‌برد.',
  'ft-muxStreamBuffer':'حد حافظهٔ هر جریان داخل نشست. در تعداد زیاد، مصرف کل حافظه بیشتر می‌شود.',
  'ft-kcpMTU':'اندازهٔ بستهٔ KCP به بایت. مقدار بیش از ظرفیت مسیر ممکن است بسته را چندتکه کند.',
  'ft-kcpInterval':'فاصلهٔ پردازش KCP به میلی‌ثانیه. مقدار کمتر پردازندهٔ بیشتری می‌خواهد.',
  'ft-kcpSndWnd':'تعداد بسته‌هایی که فرستنده می‌تواند پیش از دریافت تأیید در مسیر داشته باشد.',
  'ft-kcpRcvWnd':'تعداد بسته‌هایی که گیرنده می‌تواند هم‌زمان نگه دارد.',
  'ft-kcpDataShards':'تعداد قطعات اصلی هر گروه تصحیح خطا. صفر آن را خاموش می‌کند. دو سمت باید یکسان باشند.',
  'ft-kcpParityShards':'تعداد قطعات اضافی برای بازیابی دادهٔ گمشده. سربار شبکه دارد و باید در دو سمت یکسان باشد.',
  'ft-nodelay':'بسته‌های کوچک را بدون انتظار برای تجمیع ارسال می‌کند. تعداد بسته‌ها ممکن است بیشتر شود.',
  'ft-logJSON':'گزارش‌ها را برای خواندن توسط ابزارهای پایش در قالب JSON می‌نویسد.',
  'ft-aggressivePool':'اتصال‌های آماده را سریع‌تر جایگزین می‌کند و سوکت بیشتری مصرف می‌کند.',
  'ft-zeroCopy':'روش آزمایشی انتقال با کپی کمتر داده در حافظه. مخصوص TCP است.',
  'ft-splash':'به بسته‌های آغازین دادهٔ اضافی می‌افزاید. باید در دو سمت هماهنگ باشد.',
  'cn-simpleAuth':'توکن را به شکل ساده منتقل می‌کند. فقط در مسیر محافظت‌شده با TLS و با تنظیم یکسان در دو سمت استفاده شود.',
  'cn-peerAuth':'هویت سمت مقابل را هم بررسی می‌کند. به نسخهٔ سازگار در هر دو سرور نیاز دارد.',
  'cn-edgeIP':'آدرس اتصال به لبهٔ CDN را مستقل از نام دامنه تعیین می‌کند.',
  'cn-proxy':'نشانی پراکسی خروجی اتصال. برای ارتباط مستقیم خالی بگذارید.',
  'cn-interface':'کارت شبکهٔ خروجی را مشخص می‌کند. حالت خودکار از مسیریابی سیستم استفاده می‌کند.',
  'cn-localAddr':'آدرس مبدأ محلی اتصال. اگر چند IP ندارید، خالی بگذارید.',
  'cn-fallbackAddrs':'اگر اتصال اصلی قطع شود، این نشانی‌ها به ترتیب بررسی می‌شوند.',
  'cn-loadBalance':'اتصال‌ها را بین چند آدرس تقسیم می‌کند. همه باید به همان سرور برسند.',
  'cn-healthFailover':'با افت سلامت مسیر، آدرس جایگزین سالم‌تر را انتخاب می‌کند.',
  maxConnections:'حد اتصال‌های هم‌زمان. صفر محدودیت تعداد را برمی‌دارد.',
  bandwidthMbps:'سقف سرعت به مگابیت بر ثانیه. صفر یعنی بدون محدودیت.',
  ipv6:'دریافت اتصال از آدرس‌های IPv6 را فعال می‌کند.',
  proxyProtocol:'آدرس اصلی کاربر را به سرویس مقصد می‌فرستد. مقصد باید PROXY protocol را پشتیبانی کند.',
  'pk-flags':'الگوی پرچم‌های بسته در حامل PCK را مشخص می‌کند.',
  'pk-interface':'کارت شبکهٔ خروجی حامل بسته را تعیین می‌کند.',
  'pk-gatewayMAC':'آدرس سخت‌افزاری دروازهٔ شبکه. حالت خالی یعنی تشخیص خودکار.',
  'sp-profile':'قالب بسته‌های حامل را تعیین می‌کند. در دو سمت باید هماهنگ باشد.',
  'sp-uplink':'قالب بسته‌ها از خارج به ایران. پیش‌فرض از پروفایل اصلی گرفته می‌شود.',
  'sp-downlink':'قالب بسته‌ها از ایران به خارج. پیش‌فرض از پروفایل اصلی گرفته می‌شود.',
  'sp-peerIP':'آدرس واقعی IPv4 سرور مقابل.',
  'sp-srcIPs':'فهرست آدرس‌های مبدأ در پیکربندی آزمایشی شبکه.',
  'sp-interface':'رابط خروجی بسته‌ها در سیستم‌عامل.',
  'sp-xdpIface':'رابط دریافت بسته با XDP. این قابلیت آزمایشی است.',
  'sp-peerSrcIP':'آدرس مبدأ مورد انتظار برای ورودی‌های این حامل.',
  'sp-mtu':'آستانهٔ تقسیم بستهٔ بزرگ، به بایت. صفر یعنی غیرفعال.',
  'sp-sockBuf':'ظرفیت حافظهٔ سوکت. صفر یعنی پیش‌فرض سیستم.',
  'sp-icmpReply':'نوع پیام‌های ICMP را تعیین می‌کند. تنظیم دو طرف باید هماهنگ باشد.',
  'sp-ttlJitter':'مقدار طول عمر بسته‌ها را متغیر می‌کند.',
  'sp-randomDSCP':'علامت اولویت ترافیک در سرآیند IP را متغیر می‌کند.',
  'sp-shufflePort':'پورت مبدأ را متغیر می‌کند.',
  'sp-portMin':'ابتدای محدودهٔ پورت مبدأ.',
  'sp-portMax':'انتهای محدودهٔ پورت مبدأ.',
  'sp-padding':'دادهٔ اضافی به بسته‌ها می‌افزاید و پهنای باند مصرف می‌کند.',
  'sp-paddingMax':'حداکثر حجم دادهٔ اضافی برای هر بسته.',
  'sp-fakeTLS':'یک سرآیند شبیه TLS اضافه می‌کند و جای رمزنگاری واقعی را نمی‌گیرد.',
  masqueServerName:'دامنهٔ روی گواهی سرور ایران برای بررسی هویت.',
  masqueCert:'مسیر فایل زنجیرهٔ گواهی PEM روی سرور ایران.',
  masqueKey:'مسیر فایل کلید خصوصی روی همین سرور. خود کلید را در فرم وارد نکنید.',
  masqueTarget:'مقصد خصوصی MASQUE. تنظیمش در دو طرف باید یکسان باشد.',
  masqueCa:'مسیر گواهی مرجع خصوصی. برای گواهی عمومی معمولاً خالی می‌ماند.',
  sniDomain:'نام دامنهٔ درج‌شده در بخش SNI اتصال.',
  spoofPeerIp:'آدرس واقعی سرور ایران در این مسیر.',
  stealth:'قالب بسته‌ها را تغییر می‌دهد و سربار دارد. جایگزین احراز هویت نیست.',
  fec:'با ارسال دادهٔ اضافی بخشی از اتلاف بسته را جبران می‌کند و پهنای باند بیشتری می‌خواهد.',
  localIp:'آدرس خصوصی همین سمت داخل تونل. با آدرس عمومی سرور فرق دارد.',
  peerIp:'آدرس خصوصی سرور مقابل در شبکهٔ تونل.',
  greLocal:'آدرس عمومی همین سرور برای GRE. در حالت خالی سیستم انتخاب می‌کند.',
  greKey:'شناسهٔ مشترک برای تفکیک تونل‌های GRE است و ترافیک را رمز نمی‌کند.',
  pckConns:'تعداد نشست‌های KCP هم‌زمان. افزایش آن منابع بیشتری نیاز دارد.',
  'pck-mode':'سرعت کار KCP را تعیین می‌کند. حالت سریع‌تر مصرف پردازنده را افزایش می‌دهد.',
  'pck-block':'الگوریتم رمزنگاری KCP. انتخاب دو طرف باید یکسان باشد.',
  localHost:'آدرس عمومی این سرور برای اتصال سمت مقابل.',
  remoteHost:'آدرس عمومی IPv4 سرور خارج.',
  port:'پورت UDP ارتباط دو سمت. باید روی میزبان مربوطه آزاد باشد.',
  mtu:'حداکثر اندازهٔ بسته روی رابط تونل، به بایت.',
  acceptUdp:'علاوه بر TCP، ترافیک UDP را هم از این پورت‌ها عبور می‌دهد.',
};

const aliases = {
  aname:'name', aaddr:'serverAddr', aport:'tunnelPort', aports:'ports', atok:'token',
  'dt-portProtocol':'ft-portProtocol', 'cn-maxConnections':'maxConnections',
  'cn-bandwidthMbps':'bandwidthMbps', pckKcpSndWnd:'ft-kcpSndWnd',
  pckKcpRcvWnd:'ft-kcpRcvWnd', pckKcpMtu:'ft-kcpMTU',
};

const methods = {
  tcp:'اتصال استاندارد جریانی با امکان فعال‌کردن mTLS داخلی در بخش امنیت.',
  tcpmux:'چند جریان را روی اتصال‌های مشترک TCP عبور می‌دهد.',
  udp:'ارسال دیتاگرام بدون تضمین تحویل یا ترتیب بسته‌ها.',
  ws:'انتقال جریان در اتصال وب‌سوکت.',
  wss:'وب‌سوکت با رمزنگاری TLS.',
  wsmux:'چند جریان روی یک وب‌سوکت مشترک.',
  wssmux:'چند جریان روی وب‌سوکت مشترک با TLS.',
  kcp:'انتقال قابل‌اعتماد روی UDP با امکان تصحیح خطا.',
  quic:'جریان‌های رمزگذاری‌شده روی UDP.',
  xdi:'روش آزمایشی انتقال KCP همراه با تصحیح خطا روی ICMP.',
  naive:'پراکسی HTTPS با گواهی خصوصی که برنامه می‌سازد.',
  xhttp:'انتقال روی HTTP با تنظیم نام دامنه.',
  vision:'اتصال مبتنی بر TLS با تنظیم سایت جانبی.',
  stealth:'روش رمزنگاری داخلی مبتنی بر توکن.',
  'stealth+':'نسخهٔ دارای پردازش و سربار اضافه نسبت به Stealth.',
  scrap:'رمزنگاری با قالب بسته‌های شبیه HTTP.',
  sudoku:'روش آزمایشی با نمایش متنی داده‌های رمزگذاری‌شده.',
  ledger:'روش آزمایشی با قالب گزارش متنی.',
  tide:'روش آزمایشی انتقال داده روی چند اتصال.',
  chameleon:'روش آزمایشی با قالب متغیر برای هر اتصال.',
  pck:'حامل مبتنی بر بسته‌های خام. این نسخهٔ نصاب بدون پشتیبانی PCK ساخته شده است.',
  masque:'انتقال UDP روی HTTP/3 با گواهی معتبر. در این روش ایران گوش می‌دهد.',
  gre:'تونل شبکه در هستهٔ سیستم‌عامل، بدون رمزنگاری داخلی.',
  'fou-gre':'انتقال GRE روی UDP برای ترافیک IPv4، بدون رمزنگاری داخلی.',
  'gue-ipip':'انتقال IPv4 روی UDP با قالب GUE، بدون رمزنگاری داخلی.',
  xgre:'اتصال به همتای GRE با شناسهٔ ۳۲ بیتی، بدون رمزنگاری داخلی.',
  awg:'شبکهٔ خصوصی رمزگذاری‌شده با AmneziaWG.',
  ipip:'انتقال بسته‌های IPv4 داخل IPv4 بدون رمزنگاری داخلی.',
  sit:'انتقال IPv6 از مسیر IPv4، بدون رمزنگاری داخلی.',
  ip6tnl:'انتقال بسته‌های شبکه از طریق IPv6.',
  vxlan:'اتصال شبکه‌های لایهٔ دوم روی UDP.',
  geneve:'کپسوله‌سازی شبکهٔ مجازی روی UDP.',
  gretap:'عبور فریم‌های اترنت از طریق GRE.',
  ip6gre:'انتقال GRE روی شبکهٔ IPv6.',
  mtls:'گواهی هر دو سرور بررسی می‌شود. ابتدا پورت را تعیین و گواهی‌های عمومی را مبادله کنید.',
  none:'رمزنگاری اضافهٔ تونل فعال نمی‌شود.',
};
const profiles = {
  balance:'مصرف کمتر حافظه و پردازنده برای سرور کوچک.',
  turbo:'تعادل بین سرعت و مصرف منابع برای استفادهٔ روزمره.',
  aggressive:'اتصال‌ها و بافرهای بیشتر با مصرف منابع بالاتر.',
  finland:'آزمایشی برای TCP معکوس، با ۴۸ اتصال آماده در کلاینت، TCP_NODELAY روشن و ضربان هر ۱۰ ثانیه. سرعت بیشتر تضمین نمی‌شود.',
  throughput:'اولویت با حجم انتقال است و تأخیر ممکن است نوسان کند.',
};
const fa = text => el('div', {class:'add-fa',dir:'rtl',lang:'fa',text});

let helpID = 0;
export function explainFields(container) {
  container.querySelectorAll('.f3, .tg3').forEach(row => {
    if (row.dataset.explained) return;
    const control = row.querySelector('input,textarea,select,.sw3,.sel4');
    if (!control) return;
    const key = control.id || control.dataset.nf || control.name || control.dataset.name;
    const text = info[aliases[key] || key];
    if (!text) return;
    row.dataset.explained = key;
    const desc = fa(text);
    desc.id = 'add-help-' + key.replaceAll('.', '-') + '-' + (++helpID);
    control.setAttribute('aria-describedby',desc.id);
    const label = row.querySelector('label, .tx b')?.textContent;
    if (label) control.setAttribute('aria-label',label);
    if (control.id === 'ft-encryption' && control.nextElementSibling) control.nextElementSibling.after(desc);
    else (row.querySelector('.tx') || row).append(desc);
    if (key === 'atok' || key === 'token') control.spellcheck = false;
    if (key === 'aports' || key === 'ports') {
      const preview = el('div', {class:'port-preview', dir:'ltr'});
      row.append(preview);
      const paint = () => {
        preview.replaceChildren();
        const routes = control.value.split(',').map(v => v.trim()).filter(Boolean);
        for (const route of routes.slice(0, 5)) {
          const [src, dest] = route.split('=').map(v => v.trim());
          if (!src || dest === '') continue;
          const local = /^(127\.|\[::1\]:)/.test(src);
          preview.append(el('div', {}, el('code', {text:src}), el('span', {text:'→'}),
            el('code', {text:dest || src.split(':').pop()}),
            local ? el('small', {lang:'fa', text:'فقط محلی'}) : null));
        }
        if (routes.length > 5) preview.append(el('small', {text:'+' + (routes.length - 5)}));
      };
      control.addEventListener('input', paint);
      paint();
    }
  });
}

export function explainMethods(grid) {
  grid.querySelectorAll('button').forEach(b => {
    const key = b.dataset.car || b.querySelector('.key2')?.textContent;
    if (key && !b.querySelector('.add-fa')) b.append(fa(methods[key] || 'روش انتقال شبکه را در هر دو سرور یکسان انتخاب کنید.'));
  });
}

export function guideWizard(root) {
  const toggle = el('button', {type:'button',class:'guide-toggle',lang:'fa',dir:'rtl','aria-pressed':'true',text:'راهنمای فارسی'});
  root.querySelector('.dh button.x').before(toggle);
  toggle.addEventListener('click', () => {
    const off = root.classList.toggle('help-off');
    toggle.setAttribute('aria-pressed',String(!off));
  });
  explainFields(root);
  const families = {
    TCP:'برای سرویس‌هایی که به تحویل مرتب داده نیاز دارند. برای mTLS داخلی، کارت TCP را انتخاب کنید.',
    UDP:'برای ترافیک بسته‌ای. ابتدا مطمئن شوید UDP بین دو سرور برقرار است.',
    WebSocket:'برای ارتباط وب‌سوکتی. گزینه‌های WSS از TLS استفاده می‌کنند.',
    HTTPS:'اتصال رمزگذاری‌شدهٔ مبتنی بر وب. نسخهٔ برنامه در دو سرور باید سازگار باشد.',
    ICMP:'روش آزمایشی مبتنی بر پیام‌های ICMP که به دسترسی ریشه نیاز دارد.',
    Experimental:'روش‌های آزمایشی که ممکن است بین نسخه‌ها تغییر کنند. دو سمت را هم‌نسخه نگه دارید.',
  };
  const familyHint = fa('');
  root.querySelector('#trlist').before(familyHint);
  const showFamily = () => {
    const name = root.querySelector('[data-fn="setFam"].on b')?.textContent;
    familyHint.textContent = families[name] || '';
  };
  root.addEventListener('pick', showFamily);
  showFamily();
  for (const [id, text] of Object.entries({
    'dw-ft':'زمان‌بندی اتصال، حافظه و گزارش‌ها. برای شروع می‌توانید مقادیر پروفایل را نگه دارید.',
    'dw-cn':'احراز هویت، مسیر اتصال و سقف مصرف منابع.',
    'dw-pk':'تنظیمات بسته‌ها و کارت شبکهٔ حامل PCK.',
    'dw-pck':'پارامترهای اختصاصی KCP که جای مقادیر پروفایل را می‌گیرند.',
    'dw-sp':'گزینه‌های آزمایشی قالب و پردازش بسته‌ها.',
  })) {
    const button = root.querySelector('#' + id + ' > .h4b');
    if (button) button.after(fa(text));
  }
  root.querySelectorAll('.rp2').forEach(b => {
    const key = b.querySelector('.key2')?.textContent;
    if (profiles[key]) b.querySelector('.rp-tx').append(fa(profiles[key]));
  });
  root.querySelectorAll('#ft-encryption .sel4opt').forEach(b => {
    if (methods[b.dataset.value]) b.append(fa(methods[b.dataset.value]));
  });
  const sections = {aport:'اتصال بین دو سرور', aports:'ورودی و مقصد', 'ft-encryption':'امنیت و رمزنگاری'};
  for (const [id,title] of Object.entries(sections)) {
    const row = root.querySelector('#' + id)?.closest('.f3');
    if (row) row.prepend(el('div',{class:'add-section',lang:'fa',dir:'rtl',text:title}));
  }
  const names = ['نوع اتصال','تنظیمات تونل','کارایی','تنظیمات پیشرفته','نتیجه'];
  const header = root.querySelector('#dlgSub');
  const update = () => {
    root.querySelector('.body5').scrollTop = 0;
    const step = root.querySelector('.step:not([hidden])');
    if (step && header) {
      header.lang = 'fa';
      header.dir = 'rtl';
      header.textContent = names[Number(step.dataset.s)] || '';
    }
  };
  root.addEventListener('step',update);
  update();
}
