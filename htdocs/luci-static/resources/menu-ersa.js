'use strict';
'require baseclass';
'require ui';

return baseclass.extend({
	iconFor(name, title) {
		const key = `${name} ${title}`.toLowerCase();
		const paths = [
			[/status|overview|home/, '<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="5" rx="1"/><rect x="13" y="10" width="8" height="11" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/>'],
			[/network|interface|routing|dhcp|dns/, '<circle cx="12" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M12 7.5V12M6 16.5V14h12v2.5"/>'],
			[/wireless|wifi|air|radio/, '<path d="M3 9a14 14 0 0 1 18 0M6.5 12.5a9 9 0 0 1 11 0M10 16a3.5 3.5 0 0 1 4 0M12 20h.01"/>'],
			[/system|admin|startup|backup|flash|reboot/, '<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4 1.4-1.1a8 8 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a8 8 0 0 1 0 2Z" transform="translate(-1 -1) scale(1.08)"/>'],
			[/service|tailscale|proxy|acme|bandwidth|adblock|vpn/, '<path d="M12 3 3.5 7.5 12 12l8.5-4.5L12 3Z"/><path d="m3.5 12 8.5 4.5 8.5-4.5M3.5 16.5 12 21l8.5-4.5"/>'],
			[/software|package|opkg|apk/, '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8M8 13h8M8 17h4"/>'],
			[/logout|log out/, '<path d="M10 17l5-5-5-5M15 12H3"/><path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6"/>']
		];
		const match = paths.find(([pattern]) => pattern.test(key));
		const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
		for (const [key, value] of Object.entries({ class: 'ersa-menu-icon', viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.7', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }))
			svg.setAttribute(key, value);
		if (match) {
			const markup = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${match[1]}</svg>`, 'image/svg+xml').documentElement;
			for (const child of Array.from(markup.children)) svg.appendChild(document.importNode(child, true));
		}
		return svg;
	},

	controlIcon(kind) {
		const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
		for (const [key, value] of Object.entries({
			class: 'ersa-control-icon', viewBox: '0 0 24 24', fill: 'none',
			stroke: 'currentColor', 'stroke-width': '1.8',
			'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true'
		})) svg.setAttribute(key, value);
		const paths = {
			menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
			moon: '<path d="M20.2 15.4A8.5 8.5 0 0 1 8.6 3.8 8.6 8.6 0 1 0 20.2 15.4Z"/>',
			sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>'
		};
		const markup = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${paths[kind]}</svg>`, 'image/svg+xml').documentElement;
		for (const child of Array.from(markup.children)) svg.appendChild(document.importNode(child, true));
		return svg;
	},

	setThemeIcon(button, light) {
		button.replaceChildren(this.controlIcon(light ? 'sun' : 'moon'));
	},
	__init__() {
		ui.menu.load().then((tree) => this.render(tree));
	},

	render(tree) {
		let node = tree;
		let url = '';

		this.renderModeMenu(tree);
		this.renderErsaControls();

		if (L.env.dispatchpath.length >= 3) {
			for (var i = 0; i < 3 && node; i++) {
				node = node.children[L.env.dispatchpath[i]];
				url = url + (url ? '/' : '') + L.env.dispatchpath[i];
			}

			if (node)
				this.renderTabMenu(node, url);
		}
	},

	renderErsaControls() {
		const header = document.querySelector('header');
		if (!header || header.querySelector('.ersa-theme-toggle')) return;
		const menu = E('button', { 'class': 'ersa-menu-toggle', 'type': 'button', 'aria-label': _('Open navigation'), 'title': _('Open navigation') }, this.controlIcon('menu'));
		menu.addEventListener('click', () => document.body.classList.toggle('ersa-menu-open'));
		header.appendChild(menu);
		const theme = E('button', { 'class': 'ersa-theme-toggle', 'type': 'button', 'aria-label': _('Toggle light mode'), 'title': _('Toggle appearance') }, this.controlIcon('moon'));
		theme.addEventListener('click', () => {
			const light = document.documentElement.getAttribute('data-ersa-light') !== 'true';
			document.documentElement.setAttribute('data-ersa-light', light ? 'true' : 'false');
			localStorage.setItem('ersa-light', light ? 'true' : 'false');
			this.setThemeIcon(theme, light);
		});
		if (localStorage.getItem('ersa-light') === 'true') { document.documentElement.setAttribute('data-ersa-light', 'true'); this.setThemeIcon(theme, true); }
		header.appendChild(theme);
	},

	renderTabMenu(tree, url, level) {
		const container = document.querySelector('#tabmenu');
		const ul = E('ul', { 'class': 'tabs' });
		const children = ui.menu.getChildren(tree);
		let activeNode = null;

		children.forEach(child => {
			const isActive = (L.env.dispatchpath[3 + (level || 0)] == child.name);
			const activeClass = isActive ? ' active' : '';
			const className = 'tabmenu-item-%s %s'.format(child.name, activeClass);

			ul.appendChild(E('li', { 'class': className }, [
				E('a', { 'href': L.url(url, child.name) }, [ _(child.title) ] )]));

			if (isActive)
				activeNode = child;
		});

		if (ul.children.length == 0)
			return E([]);

		container.appendChild(ul);
		container.style.display = '';

		if (activeNode)
			this.renderTabMenu(activeNode, url + '/' + activeNode.name, (level || 0) + 1);

		return ul;
	},

	renderMainMenu(tree, url, level) {
		const ul = level ? E('ul', { 'class': 'dropdown-menu' }) : document.querySelector('#topmenu');
		const children = ui.menu.getChildren(tree);

		if (children.length == 0 || level > 1)
			return E([]);

		children.forEach(child => {
			const submenu = this.renderMainMenu(child, url + '/' + child.name, (level || 0) + 1);
			const hasChildren = !!submenu.firstElementChild;
			const expanded = !level && L.env.requestpath[1] === child.name;
			const link = E('a', {
				'class': hasChildren ? 'menu' : '',
				'href': hasChildren ? '#' : L.url(url, child.name),
				'aria-expanded': hasChildren ? String(expanded) : null
			}, [this.iconFor(child.name, child.title), E('span', { 'class': 'ersa-menu-label' }, _(child.title))]);
			const li = E('li', { 'class': hasChildren ? 'dropdown' + (expanded ? ' ersa-expanded' : '') : '' }, [link, submenu]);
			if (hasChildren && !level) {
				link.addEventListener('click', ev => {
					ev.preventDefault();
					const open = li.classList.contains('ersa-expanded');
					ul.querySelectorAll(':scope > li.ersa-expanded').forEach(other => {
						other.classList.remove('ersa-expanded');
						other.querySelector(':scope > a').setAttribute('aria-expanded', 'false');
					});
					li.classList.toggle('ersa-expanded', !open);
					link.setAttribute('aria-expanded', String(!open));
				});
			}
			ul.appendChild(li);
		});

		ul.style.display = '';

		return ul;
	},

	renderModeMenu(tree) {
		const ul = document.querySelector('#modemenu');
		const children = ui.menu.getChildren(tree);

		children.forEach((child, index) => {
			const isActive = L.env.requestpath.length
				? child.name === L.env.requestpath[0]
				: index === 0;

			ul.appendChild(E('li', { 'class': isActive ? 'active' : '' }, [
				E('a', { 'href': L.url(child.name) }, [ _(child.title) ])
			]));

			if (isActive)
				this.renderMainMenu(child, child.name);
		});

		const logout = children.find(child => child.name === 'logout');
		if (logout) document.querySelector('#topmenu').appendChild(E('li', { 'class': 'ersa-logout' }, E('a', { 'href': L.url('logout') }, _(logout.title))));
		if (ul.children.length > 1)
			ul.style.display = '';
	}
});
