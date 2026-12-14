'use strict';
'require view';
'require rpc';
'require network';
'require uci';

const board = rpc.declare({ object: 'system', method: 'board' });
const info = rpc.declare({ object: 'system', method: 'info' });

function node(tag, cls, content) {
	return E(tag, { class: cls }, content);
}
function escapedWifi(s) {
	return String(s || '').replace(/[\\;,:]/g, c => '\\' + c);
}
function nickname(mac, fallback) {
	return localStorage.getItem('ersa-nick-' + mac) || fallback || mac;
}
function card(label, value, detail, accent) {
	return node('article', 'ersa-dash-card' + (accent ? ' ersa-dash-accent' : ''), [
		node('span', 'ersa-dash-label', label),
		node('strong', 'ersa-dash-value', value),
		node('span', 'ersa-dash-detail', detail)
	]);
}
return view.extend({
	load() {
		return Promise.all([
			L.resolveDefault(board(), {}),
			L.resolveDefault(info(), {}),
			L.resolveDefault(network.getWANNetworks(), []),
			L.resolveDefault(network.getWifiNetworks(), []),
			L.resolveDefault(uci.load('wireless'), null)
		]);
	},
	render(data) {
		const [boardData, system, wans, wifi] = data;
		const wan = wans.find(n => n.isUp()) || wans[0];
		const active = !!wan && wan.isUp();
		const address = wan?.getIPAddrs()?.[0] || _('No address');
		const stations = [];
		const ssids = wifi.filter(n => !n.isDisabled() && n.getActiveSSID());
		const tasks = wifi.map(n => L.resolveDefault(n.getAssocList(), []));
		const root = node('div', 'ersa-dashboard', [
			node('div', 'ersa-dash-heading', [
				node('div', '', [node('p', 'ersa-dash-kicker', _('Network overview')), node('h1', '', _('Home network')), node('p', '', boardData.model || _('Router status'))]),
				node('span', 'ersa-dash-state', active ? _('Internet connected') : _('Internet disconnected'))
			]),
			node('div', 'ersa-dash-grid', [
				card(_('Internet'), active ? _('Online') : _('Offline'), address, true),
				card(_('Wi-Fi'), ssids.length ? ssids.map(n => n.getActiveSSID()).join(', ') : _('Off'), '%d %s'.format(ssids.length, _('networks')), false)
			]),
			node('h2', 'ersa-dash-section-title', _('System health')),
			node('div', 'ersa-health-grid', [
				card(_('Uptime'), system.uptime ? '%t'.format(system.uptime) : '—', _('Since last restart')),
				card(_('Memory free'), system.memory?.free ? '%1024.2mB'.format(system.memory.free) : '—', _('Available now')),
				card(_('Load average'), system.load?.length ? (system.load[0] / 65535).toFixed(2) : '—', _('Last minute'))
			]),
			node('div', 'ersa-dash-section-heading', [node('h2', '', _('Connected devices')), E('a', { href: L.url('admin/status/overview') }, _('Full LuCI status'))]),
			node('div', 'ersa-device-list', _('Loading devices…')),
			node('h2', 'ersa-dash-section-title', _('Join Ersa Air')),
			node('div', 'ersa-air-panel', [node('div', '', [node('strong', '', ssids[0]?.getActiveSSID() || _('Wi-Fi is off')), node('p', '', _('Scan the code with a phone to join this network.'))]), node('div', 'ersa-qr', '')])
		]);
		Promise.all(tasks).then(lists => {
			const target = root.querySelector('.ersa-device-list');
			target.replaceChildren();
			lists.forEach((list, i) => list.forEach(client => {
				const mac = client.mac || client.macaddr;
				if (!mac || stations.includes(mac)) return;
				stations.push(mac);
				const name = node('strong', '', nickname(mac, client.hostname));
				const rename = E('button', { type: 'button', class: 'ersa-rename' }, _('Rename'));
				rename.addEventListener('click', () => {
					const next = prompt(_('Device nickname'), name.textContent);
					if (next?.trim()) { localStorage.setItem('ersa-nick-' + mac, next.trim()); name.textContent = next.trim(); }
				});
				target.appendChild(node('div', 'ersa-device-row', [node('div', '', [name, node('small', '', mac + ' · ' + (wifi[i]?.getActiveSSID() || 'Wi-Fi'))]), rename]));
			}));
			if (!stations.length) target.textContent = _('No wireless devices connected.');
		});
		const net = ssids[0];
		if (net && window.qrcode) {
			const sid = net.sid;
			const key = uci.get('wireless', sid, 'key') || '';
			const encryption = uci.get('wireless', sid, 'encryption') || 'none';
			const type = encryption === 'none' ? 'nopass' : (encryption.includes('wep') ? 'WEP' : 'WPA');
			const payload = 'WIFI:T:' + type + ';S:' + escapedWifi(net.getActiveSSID()) + ';P:' + escapedWifi(key) + ';;';
			const qr = qrcode(0, 'M');
			qr.addData(payload); qr.make();
			root.querySelector('.ersa-qr').innerHTML = qr.createSvgTag({ cellSize: 4, margin: 8 });
		}
		return root;
	},
	handleSaveApply: null,
	handleSave: null,
	handleReset: null
});
