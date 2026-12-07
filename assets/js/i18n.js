/*
	Language support (ES / EN).

	- Elements with data-i18n="key" get their content from the dictionary.
	- Elements with data-i18n-attr="attr:key; attr2:key2" get attributes translated.
	- Default language: ?lang=xx in the URL, then the visitor's saved choice,
	  then the device/browser language (Spanish if it prefers Spanish, English otherwise).
*/
(function () {
	'use strict';

	var SUPPORTED = ['es', 'en'];
	var FALLBACK = 'en';
	var STORAGE_KEY = 'portfolio-lang';

	var translations = {
		es: {
			'meta.title': 'Javier Valseca Portfolio',
			'header.avatarAlt': 'Foto Javier Valseca',
			'header.role': 'Desarrollador de Videojuegos',

			'about.title': 'Perfil',
			'about.text': 'Soy un desarrollador de videojuegos con 6 años de experiencia en <strong>Unity y Godot</strong>. <br>' +
				'Me apasiona tanto el apartado artístico como el técnico de los videojuegos. <br>' +
				'He trabajado en proyectos propios como <strong>Zenith’s Bizarre Baseball</strong> o <strong>Memento Mori</strong>, game jams con juegos como <strong>Spinning Spider</strong> o <strong>Patrem Omnipotentem</strong>.',

			'projects.title': 'Proyectos',
			'projects.itch': 'Página Itch.io',
			'projects.zbb.desc': 'Roguelike twin-stick shooter con mecánicas de bateo. Desarrollado en Unity.',
			'projects.mementoMori.desc': 'Novela visual en 3D introspectiva y personal. Desarrollado en Unity.',
			'projects.spinningSpider.desc': 'Un divertido juego arcade endless runner en el que eres una araña. Desarrollado en Unity.',
			'projects.patrem.desc': 'Un corto juego de terror psicológico donde exploras una distópica sociedad cuya religión gira en torno a las máquinas. Desarrollado en Godot.',
			'projects.screenshot': 'Captura de {name}',

			'oms.play': 'Jugar One More Step',
			'oms.text': 'Versión web jugable del proyecto <strong>One More Step</strong>.',

			'skills.title': 'Skills',
			'skills.icon': 'Icono {name}',

			'contact.title': 'Contacto',
			'contact.location': 'Ubicación',
			'contact.city': 'Madrid, España',

			'lang.switch': 'Cambiar idioma'
		},
		en: {
			'meta.title': 'Javier Valseca Portfolio',
			'header.avatarAlt': 'Photo of Javier Valseca',
			'header.role': 'Game Developer',

			'about.title': 'About me',
			'about.text': 'I’m a game developer with 6 years of experience in <strong>Unity and Godot</strong>. <br>' +
				'I’m passionate about both the artistic and the technical side of games. <br>' +
				'I’ve worked on personal projects such as <strong>Zenith’s Bizarre Baseball</strong> and <strong>Memento Mori</strong>, and on game jam games such as <strong>Spinning Spider</strong> and <strong>Patrem Omnipotentem</strong>.',

			'projects.title': 'Projects',
			'projects.itch': 'Itch.io page',
			'projects.zbb.desc': 'Roguelike twin-stick shooter with batting mechanics. Made with Unity.',
			'projects.mementoMori.desc': 'An introspective and personal 3D visual novel. Made with Unity.',
			'projects.spinningSpider.desc': 'A fun arcade endless runner where you play as a spider. Made with Unity.',
			'projects.patrem.desc': 'A short psychological horror game where you explore a dystopian society whose religion revolves around machines. Made with Godot.',
			'projects.screenshot': '{name} screenshot',

			'oms.play': 'Play One More Step',
			'oms.text': 'Playable web version of <strong>One More Step</strong>.',

			'skills.title': 'Skills',
			'skills.icon': '{name} icon',

			'contact.title': 'Contact',
			'contact.location': 'Location',
			'contact.city': 'Madrid, Spain',

			'lang.switch': 'Change language'
		}
	};

	function normalize(code) {
		if (!code) return null;
		var base = String(code).toLowerCase().split(/[-_]/)[0];
		return SUPPORTED.indexOf(base) !== -1 ? base : null;
	}

	function readStored() {
		try { return normalize(window.localStorage.getItem(STORAGE_KEY)); }
		catch (e) { return null; }
	}

	function store(lang) {
		try { window.localStorage.setItem(STORAGE_KEY, lang); }
		catch (e) { /* storage unavailable: the choice lasts for this visit only */ }
	}

	function fromUrl() {
		var match = /[?&]lang=([^&#]+)/.exec(window.location.search);
		return match ? normalize(decodeURIComponent(match[1])) : null;
	}

	function fromDevice() {
		var prefs = navigator.languages && navigator.languages.length
			? navigator.languages
			: [navigator.language || navigator.userLanguage];
		for (var i = 0; i < prefs.length; i++) {
			var lang = normalize(prefs[i]);
			if (lang) return lang;
		}
		return FALLBACK;
	}

	function t(lang, key, name) {
		var text = translations[lang][key];
		if (text === undefined) return null;
		return name !== undefined ? text.replace('{name}', name) : text;
	}

	var current = null;

	function apply(lang) {
		current = lang;
		document.documentElement.lang = lang;

		var title = t(lang, 'meta.title');
		if (title) document.title = title;

		var nodes = document.querySelectorAll('[data-i18n]');
		for (var i = 0; i < nodes.length; i++) {
			var text = t(lang, nodes[i].getAttribute('data-i18n'));
			if (text !== null) nodes[i].innerHTML = text;
		}

		var attrNodes = document.querySelectorAll('[data-i18n-attr]');
		for (var j = 0; j < attrNodes.length; j++) {
			var el = attrNodes[j];
			var pairs = el.getAttribute('data-i18n-attr').split(';');
			for (var k = 0; k < pairs.length; k++) {
				var parts = pairs[k].split(':');
				if (parts.length < 2) continue;
				var value = t(lang, parts[1].trim(), el.getAttribute('data-i18n-name') || undefined);
				if (value !== null) el.setAttribute(parts[0].trim(), value);
			}
		}

		var buttons = document.querySelectorAll('[data-set-lang]');
		for (var b = 0; b < buttons.length; b++) {
			var active = buttons[b].getAttribute('data-set-lang') === lang;
			buttons[b].classList.toggle('is-active', active);
			buttons[b].setAttribute('aria-pressed', active ? 'true' : 'false');
		}
	}

	function init() {
		apply(fromUrl() || readStored() || fromDevice());

		document.addEventListener('click', function (event) {
			var target = event.target.closest ? event.target.closest('[data-set-lang]') : null;
			if (!target) return;
			event.preventDefault();
			var lang = normalize(target.getAttribute('data-set-lang'));
			if (!lang || lang === current) return;
			store(lang);
			apply(lang);
		});
	}

	window.portfolioI18n = {
		get language() { return current; },
		setLanguage: function (lang) {
			lang = normalize(lang);
			if (lang) { store(lang); apply(lang); }
		}
	};

	init();
})();
