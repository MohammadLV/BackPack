import { el } from '../lib/dom.js';

// Match the submitted field or its visible control, never its position in the wizard.
const info = {
  alink:'Paste the setup link from the first server. It contains a secret token. Keep it private.',
  name:'Choose a unique tunnel name using English letters, digits and hyphens.',
  kharejDial:'The Iran endpoint the remote server will dial. Leave blank to use this panel’s address.',
  iranAddr:'Reachable address of the Iran server for the setup link.',
  kharejAddr:'Remote server address for the setup link. Leave blank if unnecessary.',
  peerAddr:'Enter the public peer address, not the private tunnel address.',
  serverAddr:'Address of the Iran server to connect to.',
  tunnelPort:'Both servers must use the same tunnel port. Random suggests a free port on this server.',
  ports:'443=8080 forwards port 443 in Iran to port 8080 abroad. A single number keeps the port. Separate routes with commas.',
  'ft-portProtocol':'Choose TCP for streams, UDP for datagrams or both for a mixed service.',
  'ft-encryption':'Match encryption on both ends. For mutual authentication over TCP, choose Mutual TLS 1.3.',
  'ft-speed':'Stripe splits a stream across multiple connections and uses more resources.',
  'tune.stripeConns':'Parallel sockets per stream. Higher values use more memory. The default is 8.',
  token:'Shared secret for both ends. Setup links include it. Keep it private.',
  tlsName:'The TLS certificate domain must point to the Iran server.',
  visionCover:'Website for regular web requests. Leave blank for automatic selection.',
  'tune.covers':'Use the same additional ports on both servers.',
  kharejEdge:'CDN endpoint used by the remote server.',
  kharejBackups:'Alternate addresses if the main one is unavailable.',
  'ft-keepAlive':'TCP keepalive interval in seconds. Shorter intervals add control traffic.',
  'ft-heartbeat':'Tunnel health check interval in seconds. Zero turns checks off.',
  'ft-channelSize':'Internal server queue capacity. Larger queues use more memory.',
  'ft-connectionPool':'Ready connections on the remote server. More connections use more sockets and may reduce startup delay.',
  'ft-logLevel':'Use debug for troubleshooting, info for daily use and warn or error for important events.',
  'ft-mss':'Maximum TCP payload per segment in bytes. Zero selects the automatic value.',
  'ft-muxCon':'Underlying connections shared by parallel streams.',
  'ft-muxVersion':'Multiplexing protocol version. Match it on both ends.',
  'ft-muxFrameSize':'Maximum size of a multiplexed frame in bytes.',
  'ft-muxRecvBuffer':'Total receive buffer per session. Larger buffers use more memory.',
  'ft-muxStreamBuffer':'Buffer per stream. Memory use increases with the stream count.',
  'ft-kcpMTU':'KCP packet size in bytes. Oversized packets may fragment.',
  'ft-kcpInterval':'KCP processing interval in milliseconds. Shorter intervals use more CPU.',
  'ft-kcpSndWnd':'Packets that can be in flight before acknowledgement.',
  'ft-kcpRcvWnd':'Packets the receiver can hold at once.',
  'ft-kcpDataShards':'Data shards per recovery group. Zero disables recovery. Match both ends.',
  'ft-kcpParityShards':'Extra recovery shards use more bandwidth. Match both ends.',
  'ft-nodelay':'Send small packets immediately. This may increase the packet count.',
  'ft-logJSON':'Write structured JSON logs for monitoring tools.',
  'ft-aggressivePool':'Refill ready connections faster at the cost of more sockets.',
  'ft-zeroCopy':'Experimental TCP transfer with fewer memory copies.',
  'ft-splash':'Adds extra data to initial packets. Match both ends.',
  'cn-simpleAuth':'Sends a plain token. Use only over TLS with matching settings.',
  'cn-peerAuth':'Checks the peer identity. Both servers need compatible versions.',
  'cn-edgeIP':'Choose the CDN endpoint independently of the domain name.',
  'cn-proxy':'Outbound proxy address. Leave blank for a direct connection.',
  'cn-interface':'Outbound network interface. Automatic follows system routing.',
  'cn-localAddr':'Local source address. Leave blank on a single-address host.',
  'cn-fallbackAddrs':'Try these addresses in order after a disconnect.',
  'cn-loadBalance':'Spread connections across addresses that reach the same server.',
  'cn-healthFailover':'Switch to a healthier alternate when the path degrades.',
  maxConnections:'Maximum concurrent connections. Zero removes the limit.',
  bandwidthMbps:'Rate cap in megabits per second. Zero means unlimited.',
  ipv6:'Accept incoming IPv6 connections.',
  proxyProtocol:'Pass the original address to a service that supports PROXY protocol.',
  'pk-flags':'Packet flags for the PCK carrier.',
  'pk-interface':'Outbound network adapter for the carrier.',
  'pk-gatewayMAC':'Gateway hardware address. Leave blank for automatic detection.',
  'sp-profile':'Carrier packet format. Match both ends.',
  'sp-uplink':'Format from the remote server to Iran. Defaults to the main profile.',
  'sp-downlink':'Format from Iran to the remote server. Defaults to the main profile.',
  'sp-peerIP':'Peer IPv4 address.',
  'sp-srcIPs':'Source addresses in the experimental network configuration.',
  'sp-interface':'Outbound interface for packets.',
  'sp-xdpIface':'Experimental XDP receive interface.',
  'sp-peerSrcIP':'Expected source address for this carrier.',
  'sp-mtu':'Packet splitting threshold in bytes. Zero disables splitting.',
  'sp-sockBuf':'Socket buffer size. Zero uses the system default.',
  'sp-icmpReply':'ICMP message type. Match both ends.',
  'sp-ttlJitter':'Variation in packet lifetime.',
  'sp-randomDSCP':'Variation in IP priority markings.',
  'sp-shufflePort':'Variable source port.',
  'sp-portMin':'Lower bound of the source port range.',
  'sp-portMax':'Upper bound of the source port range.',
  'sp-padding':'Additional packet data consumes bandwidth.',
  'sp-paddingMax':'Maximum extra bytes per packet.',
  'sp-fakeTLS':'A TLS-like header does not provide encryption.',
  masqueServerName:'Domain on the Iran server certificate used for verification.',
  masqueCert:'Path to the PEM certificate chain on the Iran server.',
  masqueKey:'Local path to the private key. Never paste the key here.',
  masqueTarget:'Private MASQUE destination. Match both ends.',
  masqueCa:'Private CA certificate path. Usually blank for public certificates.',
  sniDomain:'Domain for the SNI field.',
  spoofPeerIp:'Iran server address for this route.',
  stealth:'Changes packet format and adds overhead. Does not authenticate the peer.',
  fec:'Recovery data can compensate for some packet loss at a bandwidth cost.',
  localIp:'Local private tunnel address, distinct from the public server address.',
  peerIp:'Private peer address inside the tunnel.',
  greLocal:'Local public GRE address. Leave blank for automatic selection.',
  greKey:'A shared GRE identifier separates tunnels but does not encrypt traffic.',
  pckConns:'Concurrent KCP sessions. More sessions require more resources.',
  'pck-mode':'Faster KCP modes use more CPU.',
  'pck-block':'KCP encryption algorithm. Match both ends.',
  localHost:'Public address of this server for the peer.',
  remoteHost:'Public IPv4 address of the remote server.',
  port:'UDP port between peers. It must be free on the host.',
  mtu:'Maximum packet size on the tunnel interface in bytes.',
  acceptUdp:'Also forward UDP traffic on these ports.',
};

const aliases = {
  aname:'name', aaddr:'serverAddr', aport:'tunnelPort', aports:'ports', atok:'token',
  'dt-portProtocol':'ft-portProtocol', 'cn-maxConnections':'maxConnections',
  'cn-bandwidthMbps':'bandwidthMbps', pckKcpSndWnd:'ft-kcpSndWnd',
  pckKcpRcvWnd:'ft-kcpRcvWnd', pckKcpMtu:'ft-kcpMTU',
};

const methods = {
  tcp:'Standard stream transport. Built-in mTLS is available under Security.',
  tcpmux:'Share TCP connections across multiple streams.',
  udp:'Datagrams without guaranteed delivery or ordering.',
  ws:'Carry a stream over WebSocket.',
  wss:'WebSocket encrypted with TLS.',
  wsmux:'Multiple streams over one WebSocket.',
  wssmux:'Multiple streams over a TLS-protected WebSocket.',
  kcp:'Reliable UDP transport with optional error correction.',
  quic:'Encrypted streams over UDP.',
  xdi:'Experimental KCP transport with error correction over ICMP.',
  naive:'HTTPS proxy with an application-generated private certificate.',
  xhttp:'HTTP transport with a domain name.',
  vision:'TLS connection with a secondary website.',
  stealth:'Built-in token-based encryption.',
  'stealth+':'Additional processing and overhead compared with Stealth.',
  scrap:'Encryption with HTTP-like packet formatting.',
  sudoku:'Experimental text representation of encrypted data.',
  ledger:'Experimental text log format.',
  tide:'Experimental transfer across several connections.',
  chameleon:'Experimental per-connection format.',
  pck:'Raw packet carrier. This installer does not include PCK support.',
  masque:'UDP over HTTP/3 with a valid certificate. Iran listens.',
  gre:'Kernel network tunnel without built-in encryption.',
  'fou-gre':'IPv4 over GRE and UDP without built-in encryption.',
  'gue-ipip':'IPv4 over UDP using GUE without built-in encryption.',
  xgre:'GRE with a 32-bit identifier and no built-in encryption.',
  awg:'Encrypted private network using AmneziaWG.',
  ipip:'IPv4 inside IPv4 without built-in encryption.',
  sit:'IPv6 over IPv4 without built-in encryption.',
  ip6tnl:'Network packets over IPv6.',
  vxlan:'Layer 2 networks over UDP.',
  geneve:'Virtual network encapsulation over UDP.',
  gretap:'Ethernet frames over GRE.',
  ip6gre:'GRE over IPv6.',
  mtls:'Both servers verify certificates. Set the port first, then exchange public certificates.',
  none:'No extra tunnel encryption.',
};
const profiles = {
  balance:'Lower CPU and memory use for small servers.',
  turbo:'A balance of speed and resource use for daily use.',
  aggressive:'More connections and larger buffers use more resources.',
  finland:'Experimental reverse TCP profile with 48 ready client connections, TCP_NODELAY and a 10-second heartbeat. Speed gains vary.',
  throughput:'Prioritizes throughput. Latency may fluctuate.',
};
const guideNote = text => el('div', {class:'add-fa',text});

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
    const desc = guideNote(text);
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
            local ? el('small', {text:'Local only'}) : null));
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
    if (key && !b.querySelector('.add-fa')) b.append(guideNote(methods[key] || 'Use the same transport on both servers.'));
  });
}

export function guideWizard(root) {
  const toggle = el('button', {type:'button',class:'guide-toggle','aria-pressed':'true',text:'Field help'});
  root.querySelector('.dh button.x').before(toggle);
  toggle.addEventListener('click', () => {
    const off = root.classList.toggle('help-off');
    toggle.setAttribute('aria-pressed',String(!off));
  });
  explainFields(root);
  const families = {
    TCP:'For ordered streams. Choose TCP for built-in mTLS.',
    UDP:'For datagrams. Check UDP connectivity between servers first.',
    WebSocket:'WebSocket connections. WSS variants use TLS.',
    HTTPS:'Encrypted web transport. Both servers need compatible versions.',
    ICMP:'Experimental ICMP transport requiring root privileges.',
    Experimental:'Experimental methods may change between versions. Keep both ends on the same version.',
  };
  const familyHint = guideNote('');
  root.querySelector('#trlist').before(familyHint);
  const showFamily = () => {
    const name = root.querySelector('[data-fn="setFam"].on b')?.textContent;
    familyHint.textContent = families[name] || '';
  };
  root.addEventListener('pick', showFamily);
  showFamily();
  for (const [id, text] of Object.entries({
    'dw-ft':'Connection timing, memory and logs. Start with the preset defaults.',
    'dw-cn':'Authentication, routing and resource limits.',
    'dw-pk':'PCK packet and network adapter settings.',
    'dw-pck':'KCP parameters that override the preset.',
    'dw-sp':'Experimental packet format and processing options.',
  })) {
    const button = root.querySelector('#' + id + ' > .h4b');
    if (button) button.after(guideNote(text));
  }
  root.querySelectorAll('.rp2').forEach(b => {
    const key = b.querySelector('.key2')?.textContent;
    if (profiles[key]) b.querySelector('.rp-tx').append(guideNote(profiles[key]));
  });
  root.querySelectorAll('#ft-encryption .sel4opt').forEach(b => {
    if (methods[b.dataset.value]) b.append(guideNote(methods[b.dataset.value]));
  });
  const sections = {aport:'Server connection', aports:'Source and destination', 'ft-encryption':'Security and encryption'};
  for (const [id,title] of Object.entries(sections)) {
    const row = root.querySelector('#' + id)?.closest('.f3');
    if (row) row.prepend(el('div',{class:'add-section',text:title}));
  }
  const names = ['Connection type','Tunnel settings','Performance','Advanced settings','Result'];
  const header = root.querySelector('#dlgSub');
  const update = () => {
    root.querySelector('.body5').scrollTop = 0;
    const step = root.querySelector('.step:not([hidden])');
    if (step && header) {
      header.textContent = names[Number(step.dataset.s)] || '';
    }
  };
  root.addEventListener('step',update);
  update();
}
