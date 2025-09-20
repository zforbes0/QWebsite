(function() {
		var	on = addEventListener,
			off = removeEventListener,
			$ = function(q) { return document.querySelector(q) },
			$$ = function(q) { return document.querySelectorAll(q) },
			$body = document.body,
			$inner = $('.inner'),
			client = (function() {
				var o = {
						browser: 'other',
						browserVersion: 0,
						os: 'other',
						osVersion: 0,
						mobile: false,
						canUse: null,
						flags: {
							lsdUnits: false,
						},
					},
					ua = navigator.userAgent,
					a, i;
					a = [
						[
							'firefox',
							/Firefox\/([0-9\.]+)/,
							null
						],
						[
							'edge',
							/Edge\/([0-9\.]+)/,
							null
						],
						[
							'safari',
							/Version\/([0-9\.]+).+Safari/,
							null
						],
						[
							'chrome',
							/Chrome\/([0-9\.]+)/,
							null
						],
						[
							'chrome',
							/CriOS\/([0-9\.]+)/,
							null
						],
						[
							'ie',
							/Trident\/.+rv:([0-9]+)/,
							null
						],
						[
							'safari',
							/iPhone OS ([0-9_]+)/,
							function(v) { return v.replace('_', '.').replace('_', ''); }
						]
					];
					for (i=0; i < a.length; i++) {
						if (ua.match(a[i][1])) {
							o.browser = a[i][0];
							o.browserVersion = parseFloat( a[i][2] ? (a[i][2])(RegExp.$1) : RegExp.$1 );
							break;
						}
					}
					a = [
						[
							'ios',
							/([0-9_]+) like Mac OS X/,
							function(v) { return v.replace('_', '.').replace('_', ''); }
						],
						[
							'ios',
							/CPU like Mac OS X/,
							function(v) { return 0 }
						],
						[
							'ios',
							/iPad; CPU/,
							function(v) { return 0 }
						],
						[
							'android',
							/Android ([0-9\.]+)/,
							null
						],
						[
							'mac',
							/Macintosh.+Mac OS X ([0-9_]+)/,
							function(v) { return v.replace('_', '.').replace('_', ''); }
						],
						[
							'windows',
							/Windows NT ([0-9\.]+)/,
							null
						],
						[
							'undefined',
							/Undefined/,
							null
						]
					];
					for (i=0; i < a.length; i++) {
						if (ua.match(a[i][1])) {
							o.os = a[i][0];
							o.osVersion = parseFloat( a[i][2] ? (a[i][2])(RegExp.$1) : RegExp.$1 );
							break;
						}
					}
						if (o.os == 'mac'
						&&	('ontouchstart' in window)
						&&	(
								(screen.width == 1024 && screen.height == 1366)
								||	(screen.width == 834 && screen.height == 1112)
								||	(screen.width == 810 && screen.height == 1080)
								||	(screen.width == 768 && screen.height == 1024)
						))
							o.os = 'ios';
					o.mobile = (o.os == 'android' || o.os == 'ios');
					var _canUse = document.createElement('div');
					o.canUse = function(property, value) {
						var style;
							style = _canUse.style;
							if (!(property in style))
								return false;
							if (typeof value !== 'undefined') {
									style[property] = value;
									if (style[property] == '')
										return false;
							}
						return true;
					};
					o.flags.lsdUnits = o.canUse('width', '100dvw');
				return o;
			}()),
			ready = {
				list: [],
				add: function(f) {
					this.list.push(f);
				},
				run: function() {
					this.list.forEach((f) => {
						f();
					});
				},
			},
			trigger = function(t) {
				dispatchEvent(new Event(t));
			},
			cssRules = function(selectorText) {
				var ss = document.styleSheets,
					a = [],
					f = function(s) {
						var r = s.cssRules,
							i;
						for (i=0; i < r.length; i++) {
							if (r[i] instanceof CSSMediaRule && matchMedia(r[i].conditionText).matches)
								(f)(r[i]);
							else if (r[i] instanceof CSSStyleRule && r[i].selectorText == selectorText)
								a.push(r[i]);
						}
					},
					x, i;
				for (i=0; i < ss.length; i++)
					f(ss[i]);
				return a;
			},
			escapeHtml = function(s) {
					if (s === ''
					||	s === null
					||	s === undefined)
						return '';
					var a = {
						'&': '&amp;',
						'<': '&lt;',
						'>': '&gt;',
						'"': '&quot;',
						"'": '&#39;',
					};
					s = s.replace(/[&<>"']/g, function(x) {
						return a[x];
					});
				return s;
			},
			thisHash = function() {
				var h = location.hash ? location.hash.substring(1) : null,
					a;
					if (!h)
						return null;
					if (h.match(/\?/)) {
							a = h.split('?');
							h = a[0];
							history.replaceState(undefined, undefined, '#' + h);
							window.location.search = a[1];
					}
					if (h.length > 0
					&&	!h.match(/^[a-zA-Z]/))
						h = 'x' + h;
					if (typeof h == 'string')
						h = h.toLowerCase();
				return h;
			},
			scrollToElement = function(e, style, duration) {
				var y, cy, dy,
					start, easing, offset, f;
						if (!e)
							y = 0;
						else {
							offset = (e.dataset.scrollOffset ? parseInt(e.dataset.scrollOffset) : 0) * parseFloat(getComputedStyle(document.documentElement).fontSize);
							switch (e.dataset.scrollBehavior ? e.dataset.scrollBehavior : 'default') {
								case 'default':
								default:
									y = e.offsetTop + offset;
									break;
								case 'center':
									if (e.offsetHeight < window.innerHeight)
										y = e.offsetTop - ((window.innerHeight - e.offsetHeight) / 2) + offset;
									else
										y = e.offsetTop - offset;
									break;
								case 'previous':
									if (e.previousElementSibling)
										y = e.previousElementSibling.offsetTop + e.previousElementSibling.offsetHeight + offset;
									else
										y = e.offsetTop + offset;
									break;
							}
						}
					if (!style)
						style = 'smooth';
					if (!duration)
						duration = 750;
					if (style == 'instant') {
						window.scrollTo(0, y);
						return;
					}
					start = Date.now();
					cy = window.scrollY;
					dy = y - cy;
					switch (style) {
						case 'linear':
							easing = function (t) { return t };
							break;
						case 'smooth':
							easing = function (t) { return t<.5 ? 4*t*t*t : (t-1)*(2*t-2)*(2*t-2)+1 };
							break;
					}
					f = function() {
						var t = Date.now() - start;
							if (t >= duration)
								window.scroll(0, y);
							else {
									window.scroll(0, cy + (dy * easing(t / duration)));
									requestAnimationFrame(f);
							}
					};
					f();
			},
			scrollToTop = function() {
					scrollToElement(null);
			},
			loadElements = function(parent) {
				var a, e, x, i;
						a = parent.querySelectorAll('iframe[data-src]:not([data-src=""])');
						for (i=0; i < a.length; i++) {
								a[i].contentWindow.location.replace(a[i].dataset.src);
								a[i].dataset.initialSrc = a[i].dataset.src;
								a[i].dataset.src = '';
						}
						a = parent.querySelectorAll('video[autoplay]');
						for (i=0; i < a.length; i++) {
								if (a[i].paused)
									a[i].play();
						}
						e = parent.querySelector('[data-autofocus="1"]');
						x = e ? e.tagName : null;
						switch (x) {
							case 'FORM':
									e = e.querySelector('.field input, .field select, .field textarea');
									if (e)
										e.focus();
								break;
							default:
								break;
						}
						a = parent.querySelectorAll('unloaded-script');
						for (i=0; i < a.length; i++) {
								x = document.createElement('script');
								x.setAttribute('data-loaded', '');
								if (a[i].getAttribute('src'))
									x.setAttribute('src', a[i].getAttribute('src'));
								if (a[i].textContent)
									x.textContent = a[i].textContent;
								a[i].replaceWith(x);
						}
						x = new Event('loadelements');
						a = parent.querySelectorAll('[data-unloaded]');
						a.forEach((element) => {
								element.removeAttribute('data-unloaded');
								element.dispatchEvent(x);
						});
			},
			unloadElements = function(parent) {
				var a, e, x, i;
						a = parent.querySelectorAll('iframe[data-src=""]');
						for (i=0; i < a.length; i++) {
								if (a[i].dataset.srcUnload === '0')
									continue;
									if ('initialSrc' in a[i].dataset)
										a[i].dataset.src = a[i].dataset.initialSrc;
									else
										a[i].dataset.src = a[i].src;
								a[i].contentWindow.location.replace('about:blank');
						}
						a = parent.querySelectorAll('video');
						for (i=0; i < a.length; i++) {
								if (!a[i].paused)
									a[i].pause();
						}
						e = $(':focus');
						if (e)
							e.blur();
				/*
						a = parent.querySelectorAll('script[data-loaded]');
						for (i=0; i < a.length; i++) {
								x = document.createElement('unloaded-script');
								if (a[i].getAttribute('src'))
									x.setAttribute('src', a[i].getAttribute('src'));
								if (a[i].textContent)
									x.textContent = a[i].textContent;
								a[i].replaceWith(x);
						}
				*/
			};
				window._scrollToTop = scrollToTop;
			var loadHandler = function() {
				setTimeout(function() {
						$body.classList.remove('is-loading');
						$body.classList.add('is-playing');
						setTimeout(function() {
								$body.classList.remove('is-playing');
								$body.classList.add('is-ready');
						}, 1000);
				}, 100);
			};
			on('load', loadHandler);
			loadElements(document.body);
			var style, sheet, rule;
				style = document.createElement('style');
				style.appendChild(document.createTextNode(''));
				document.head.appendChild(style);
				sheet = style.sheet;
			if (client.mobile) {
					(function() {
							if (client.flags.lsdUnits) {
								document.documentElement.style.setProperty('--viewport-height', '100svh');
								document.documentElement.style.setProperty('--background-height', '100lvh');
							}
							else {
								var f = function() {
									document.documentElement.style.setProperty('--viewport-height', window.innerHeight + 'px');
									document.documentElement.style.setProperty('--background-height', (window.innerHeight + 250) + 'px');
								};
								on('load', f);
								on('orientationchange', function() {
										setTimeout(function() {
											(f)();
										}, 100);
								});
							}
					})();
			}
			if (client.os == 'android') {
					(function() {
							sheet.insertRule('body::after { }', 0);
							rule = sheet.cssRules[0];
							var f = function() {
								rule.style.cssText = 'height: ' + (Math.max(screen.width, screen.height)) + 'px';
							};
							on('load', f);
							on('orientationchange', f);
							on('touchmove', f);
					})();
					$body.classList.add('is-touch');
			}
			else if (client.os == 'ios') {
					if (client.osVersion <= 11)
						(function() {
								sheet.insertRule('body::after { }', 0);
								rule = sheet.cssRules[0];
								rule.style.cssText = '-webkit-transform: scale(1.0)';
						})();
					if (client.osVersion <= 11)
						(function() {
								sheet.insertRule('body.ios-focus-fix::before { }', 0);
								rule = sheet.cssRules[0];
								rule.style.cssText = 'height: calc(100% + 60px)';
								on('focus', function(event) {
									$body.classList.add('ios-focus-fix');
								}, true);
								on('blur', function(event) {
									$body.classList.remove('ios-focus-fix');
								}, true);
						})();
					$body.classList.add('is-touch');
			}
		(function() {
			var breakpoints = {
					small: '(max-width: 736px)',
					medium: '(max-width: 980px)',
				},
				elements = $$('[data-reorder]');
				elements.forEach(function(e) {
					var desktop = [],
						mobile = [],
						state = false,
						query,
						a, x, ce, f;
							if ('reorderBreakpoint' in e.dataset
							&&  e.dataset.reorderBreakpoint in breakpoints)
								query = breakpoints[e.dataset.reorderBreakpoint];
							else
								query = breakpoints.small;
						for (ce of e.childNodes) {
								if (ce.nodeType != 1)
									continue;
								desktop.push(ce);
						}
						a = e.dataset.reorder.split(',');
						for (x of a)
							mobile.push(desktop[parseInt(x)]);
						f = function() {
							var order = null,
								ce;
								if (window.matchMedia(query).matches) {
										if (!state) {
												state = true;
												for (ce of mobile)
													e.appendChild(ce);
										}
								}
								else {
										if (state) {
												state = false;
												for (ce of desktop)
													e.appendChild(ce);
										}
								}
						};
						on('resize', f);
						on('orientationchange', f);
						on('load', f);
						on('fullscreenchange', f);
				});
		})();
		var scrollEvents = {
			/**
			 * Items.
			 * @var {array}
			 */
			items: [],
			/**
			 * Adds an event.
			 * @param {object} o Options.
			 */
			add: function(o) {
				this.items.push({
					element: o.element,
					triggerElement: (('triggerElement' in o && o.triggerElement) ? o.triggerElement : o.element),
					enter: ('enter' in o ? o.enter : null),
					leave: ('leave' in o ? o.leave : null),
					mode: ('mode' in o ? o.mode : 4),
					threshold: ('threshold' in o ? o.threshold : 0.25),
					offset: ('offset' in o ? o.offset : 0),
					initialState: ('initialState' in o ? o.initialState : null),
					state: false,
				});
			},
			/**
			 * Handler.
			 */
			handler: function() {
				var	height, top, bottom, scrollPad;
					if (client.os == 'ios') {
						height = document.documentElement.clientHeight;
						top = document.body.scrollTop + window.scrollY;
						bottom = top + height;
						scrollPad = 125;
					}
					else {
						height = document.documentElement.clientHeight;
						top = document.documentElement.scrollTop;
						bottom = top + height;
						scrollPad = 0;
					}
					scrollEvents.items.forEach(function(item) {
						var	elementTop, elementBottom, viewportTop, viewportBottom,
							bcr, pad, state, a, b;
							if (!item.enter
							&&	!item.leave)
								return true;
							if (!item.triggerElement)
								return true;
							if (item.triggerElement.offsetParent === null) {
									if (item.state == true
									&&	item.leave) {
											item.state = false;
											(item.leave).apply(item.element);
											if (!item.enter)
												item.leave = null;
									}
									return true;
							}
							bcr = item.triggerElement.getBoundingClientRect();
							elementTop = top + Math.floor(bcr.top);
							elementBottom = elementTop + bcr.height;
								if (item.initialState !== null) {
										state = item.initialState;
										item.initialState = null;
								}
								else {
									switch (item.mode) {
											case 1:
											default:
													state = (bottom > (elementTop - item.offset) && top < (elementBottom + item.offset));
												break;
											case 2:
													a = (top + (height * 0.5));
													state = (a > (elementTop - item.offset) && a < (elementBottom + item.offset));
												break;
											case 3:
													a = top + (height * (item.threshold));
													if (a - (height * 0.375) <= 0)
														a = 0;
													b = top + (height * (1 - item.threshold));
													if (b + (height * 0.375) >= document.body.scrollHeight - scrollPad)
														b = document.body.scrollHeight + scrollPad;
													state = (b > (elementTop - item.offset) && a < (elementBottom + item.offset));
												break;
											case 4:
													pad = height * item.threshold;
													viewportTop = (top + pad);
													viewportBottom = (bottom - pad);
													if (Math.floor(top) <= pad)
														viewportTop = top;
													if (Math.ceil(bottom) >= (document.body.scrollHeight - pad))
														viewportBottom = bottom;
													if ((viewportBottom - viewportTop) >= (elementBottom - elementTop)) {
														state =	(
																(elementTop >= viewportTop && elementBottom <= viewportBottom)
															||	(elementTop >= viewportTop && elementTop <= viewportBottom)
															||	(elementBottom >= viewportTop && elementBottom <= viewportBottom)
														);
													}
													else
														state =	(
																(viewportTop >= elementTop && viewportBottom <= elementBottom)
															||	(elementTop >= viewportTop && elementTop <= viewportBottom)
															||	(elementBottom >= viewportTop && elementBottom <= viewportBottom)
														);
												break;
									}
								}
							if (state != item.state) {
									item.state = state;
									if (item.state) {
											if (item.enter) {
													(item.enter).apply(item.element);
													if (!item.leave)
														item.enter = null;
											}
									}
									else {
											if (item.leave) {
													(item.leave).apply(item.element);
													if (!item.enter)
														item.leave = null;
											}
									}
							}
					});
			},
			/**
			 * Initializes scroll events.
			 */
			init: function() {
					on('load', this.handler);
					on('resize', this.handler);
					on('scroll', this.handler);
					(this.handler)();
			}
		};
			scrollEvents.init();
		(function() {
			var items = $$('.deferred'),
				loadHandler, enterHandler;
				/**
				 * "On Load" handler.
				 */
				loadHandler = function() {
					var i = this,
						p = this.parentElement,
						duration = 375;
						if (i.dataset.src !== 'done')
							return;
						if (Date.now() - i._startLoad < duration)
							duration = 175;
						i.style.transitionDuration = (duration / 1000.00) + 's';
						p.classList.remove('loading');
						i.style.opacity = 1;
						setTimeout(function() {
								i.style.backgroundImage = 'none';
								i.style.transitionProperty = '';
								i.style.transitionTimingFunction = '';
								i.style.transitionDuration = '';
						}, duration);
				};
				/**
				 * "On Enter" handler.
				 */
				enterHandler = function() {
					var	i = this,
						p = this.parentElement,
						src;
						src = i.dataset.src;
						i.dataset.src = 'done';
						p.classList.add('loading');
						i._startLoad = Date.now();
						i.src = src;
				};
				items.forEach(function(p) {
					var i = p.firstElementChild;
						if (!p.classList.contains('enclosed')) {
							p.style.backgroundImage = 'url(' + i.src + ')';
							p.style.backgroundSize = '100% 100%';
							p.style.backgroundPosition = 'top left';
							p.style.backgroundRepeat = 'no-repeat';
						}
						i.style.opacity = 0;
						i.style.transitionProperty = 'opacity';
						i.style.transitionTimingFunction = 'ease-in-out';
						i.addEventListener('load', loadHandler);
						scrollEvents.add({
							element: i,
							enter: enterHandler,
							offset: 250,
						});
				});
		})();
		var onvisible = {
			/**
			 * Effects.
			 * @var {object}
			 */
			effects: {
				'blur-in': {
					type: 'transition',
					transition: function (speed, delay) {
						return  'opacity ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '') + ', ' +
								'filter ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '');
					},
					rewind: function(intensity) {
						this.style.opacity = 0;
						this.style.filter = 'blur(' + (0.25 * intensity) + 'rem)';
					},
					play: function() {
						this.style.opacity = 1;
						this.style.filter = 'none';
					},
				},
				'zoom-in': {
					type: 'transition',
					transition: function (speed, delay) {
						return  'opacity ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '') + ', ' +
								'transform ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '');
					},
					rewind: function(intensity, alt) {
						this.style.opacity = 0;
						this.style.transform = 'scale(' + (1 - ((alt ? 0.25 : 0.05) * intensity)) + ')';
					},
					play: function() {
						this.style.opacity = 1;
						this.style.transform = 'none';
					},
				},
				'zoom-out': {
					type: 'transition',
					transition: function (speed, delay) {
						return  'opacity ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '') + ', ' +
								'transform ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '');
					},
					rewind: function(intensity, alt) {
						this.style.opacity = 0;
						this.style.transform = 'scale(' + (1 + ((alt ? 0.25 : 0.05) * intensity)) + ')';
					},
					play: function() {
						this.style.opacity = 1;
						this.style.transform = 'none';
					},
				},
				'slide-left': {
					type: 'transition',
					transition: function (speed, delay) {
						return 'transform ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '');
					},
					rewind: function() {
						this.style.transform = 'translateX(100vw)';
					},
					play: function() {
						this.style.transform = 'none';
					},
				},
				'slide-right': {
					type: 'transition',
					transition: function (speed, delay) {
						return 'transform ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '');
					},
					rewind: function() {
						this.style.transform = 'translateX(-100vw)';
					},
					play: function() {
						this.style.transform = 'none';
					},
				},
				'flip-forward': {
					type: 'transition',
					transition: function (speed, delay) {
						return  'opacity ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '') + ', ' +
								'transform ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '');
					},
					rewind: function(intensity, alt) {
						this.style.opacity = 0;
						this.style.transformOrigin = '50% 50%';
						this.style.transform = 'perspective(1000px) rotateX(' + ((alt ? 45 : 15) * intensity) + 'deg)';
					},
					play: function() {
						this.style.opacity = 1;
						this.style.transform = 'none';
					},
				},
				'flip-backward': {
					type: 'transition',
					transition: function (speed, delay) {
						return  'opacity ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '') + ', ' +
								'transform ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '');
					},
					rewind: function(intensity, alt) {
						this.style.opacity = 0;
						this.style.transformOrigin = '50% 50%';
						this.style.transform = 'perspective(1000px) rotateX(' + ((alt ? -45 : -15) * intensity) + 'deg)';
					},
					play: function() {
						this.style.opacity = 1;
						this.style.transform = 'none';
					},
				},
				'flip-left': {
					type: 'transition',
					transition: function (speed, delay) {
						return  'opacity ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '') + ', ' +
								'transform ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '');
					},
					rewind: function(intensity, alt) {
						this.style.opacity = 0;
						this.style.transformOrigin = '50% 50%';
						this.style.transform = 'perspective(1000px) rotateY(' + ((alt ? 45 : 15) * intensity) + 'deg)';
					},
					play: function() {
						this.style.opacity = 1;
						this.style.transform = 'none';
					},
				},
				'flip-right': {
					type: 'transition',
					transition: function (speed, delay) {
						return  'opacity ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '') + ', ' +
								'transform ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '');
					},
					rewind: function(intensity, alt) {
						this.style.opacity = 0;
						this.style.transformOrigin = '50% 50%';
						this.style.transform = 'perspective(1000px) rotateY(' + ((alt ? -45 : -15) * intensity) + 'deg)';
					},
					play: function() {
						this.style.opacity = 1;
						this.style.transform = 'none';
					},
				},
				'tilt-left': {
					type: 'transition',
					transition: function (speed, delay) {
						return  'opacity ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '') + ', ' +
								'transform ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '');
					},
					rewind: function(intensity, alt) {
						this.style.opacity = 0;
						this.style.transform = 'rotate(' + ((alt ? 45 : 5) * intensity) + 'deg)';
					},
					play: function() {
						this.style.opacity = 1;
						this.style.transform = 'none';
					},
				},
				'tilt-right': {
					type: 'transition',
					transition: function (speed, delay) {
						return  'opacity ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '') + ', ' +
								'transform ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '');
					},
					rewind: function(intensity, alt) {
						this.style.opacity = 0;
						this.style.transform = 'rotate(' + ((alt ? -45 : -5) * intensity) + 'deg)';
					},
					play: function() {
						this.style.opacity = 1;
						this.style.transform = 'none';
					},
				},
				'fade-right': {
					type: 'transition',
					transition: function (speed, delay) {
						return  'opacity ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '') + ', ' +
								'transform ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '');
					},
					rewind: function(intensity) {
						this.style.opacity = 0;
						this.style.transform = 'translateX(' + (-1.5 * intensity) + 'rem)';
					},
					play: function() {
						this.style.opacity = 1;
						this.style.transform = 'none';
					},
				},
				'fade-left': {
					type: 'transition',
					transition: function (speed, delay) {
						return  'opacity ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '') + ', ' +
								'transform ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '');
					},
					rewind: function(intensity) {
						this.style.opacity = 0;
						this.style.transform = 'translateX(' + (1.5 * intensity) + 'rem)';
					},
					play: function() {
						this.style.opacity = 1;
						this.style.transform = 'none';
					},
				},
				'fade-down': {
					type: 'transition',
					transition: function (speed, delay) {
						return  'opacity ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '') + ', ' +
								'transform ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '');
					},
					rewind: function(intensity) {
						this.style.opacity = 0;
						this.style.transform = 'translateY(' + (-1.5 * intensity) + 'rem)';
					},
					play: function() {
						this.style.opacity = 1;
						this.style.transform = 'none';
					},
				},
				'fade-up': {
					type: 'transition',
					transition: function (speed, delay) {
						return  'opacity ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '') + ', ' +
								'transform ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '');
					},
					rewind: function(intensity) {
						this.style.opacity = 0;
						this.style.transform = 'translateY(' + (1.5 * intensity) + 'rem)';
					},
					play: function() {
						this.style.opacity = 1;
						this.style.transform = 'none';
					},
				},
				'fade-in': {
					type: 'transition',
					transition: function (speed, delay) {
						return 'opacity ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '');
					},
					rewind: function() {
						this.style.opacity = 0;
					},
					play: function() {
						this.style.opacity = 1;
					},
				},
				'fade-in-background': {
					type: 'manual',
					rewind: function() {
						this.style.removeProperty('--onvisible-delay');
						this.style.removeProperty('--onvisible-background-color');
					},
					play: function(speed, delay) {
						this.style.setProperty('--onvisible-speed', speed + 's');
						if (delay)
							this.style.setProperty('--onvisible-delay', delay + 's');
						this.style.setProperty('--onvisible-background-color', 'rgba(0,0,0,0.001)');
					},
				},
				'zoom-in-image': {
					type: 'transition',
					target: 'img',
					transition: function (speed, delay) {
						return 'transform ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '');
					},
					rewind: function() {
						this.style.transform = 'scale(1)';
					},
					play: function(intensity) {
						this.style.transform = 'scale(' + (1 + (0.1 * intensity)) + ')';
					},
				},
				'zoom-out-image': {
					type: 'transition',
					target: 'img',
					transition: function (speed, delay) {
						return 'transform ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '');
					},
					rewind: function(intensity) {
						this.style.transform = 'scale(' + (1 + (0.1 * intensity)) + ')';
					},
					play: function() {
						this.style.transform = 'none';
					},
				},
				'focus-image': {
					type: 'transition',
					target: 'img',
					transition: function (speed, delay) {
						return  'transform ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '') + ', ' +
								'filter ' + speed + 's ease' + (delay ? ' ' + delay + 's' : '');
					},
					rewind: function(intensity) {
						this.style.transform = 'scale(' + (1 + (0.05 * intensity)) + ')';
						this.style.filter = 'blur(' + (0.25 * intensity) + 'rem)';
					},
					play: function(intensity) {
						this.style.transform = 'none';
						this.style.filter = 'none';
					},
				},
				'wipe-up': {
					type: 'animate',
					keyframes: function(intensity) {
						return [
							{
								maskSize: '100% 0%',
								maskImage: 'linear-gradient(90deg, black 100%, transparent 100%)',
							},
							{
								maskSize: '110% 110%',
								maskImage: 'linear-gradient(90deg, black 100%, transparent 100%)',
							},
						];
					},
					options: function(speed) {
						return {
							duration: speed,
							iterations: 1,
							easing: 'ease',
						};
					},
					rewind: function() {
						this.style.opacity = 0;
						this.style.maskComposite = 'exclude';
						this.style.maskRepeat = 'no-repeat';
						this.style.maskPosition = '0% 100%';
					},
					play: function() {
						this.style.opacity = 1;
					},
				},
				'wipe-down': {
					type: 'animate',
					keyframes: function(intensity) {
						return [
							{
								maskSize: '100% 0%',
								maskImage: 'linear-gradient(90deg, black 100%, transparent 100%)',
							},
							{
								maskSize: '110% 110%',
								maskImage: 'linear-gradient(90deg, black 100%, transparent 100%)',
							},
						];
					},
					options: function(speed) {
						return {
							duration: speed,
							iterations: 1,
							easing: 'ease',
						};
					},
					rewind: function() {
						this.style.opacity = 0;
						this.style.maskComposite = 'exclude';
						this.style.maskRepeat = 'no-repeat';
						this.style.maskPosition = '0% 0%';
					},
					play: function() {
						this.style.opacity = 1;
					},
				},
				'wipe-left': {
					type: 'animate',
					keyframes: function(intensity) {
						return [
							{
								maskSize: '0% 100%',
								maskImage: 'linear-gradient(90deg, black 100%, transparent 100%)',
							},
							{
								maskSize: '110% 110%',
								maskImage: 'linear-gradient(90deg, black 100%, transparent 100%)',
							},
						];
					},
					options: function(speed) {
						return {
							duration: speed,
							iterations: 1,
							easing: 'ease',
						};
					},
					rewind: function() {
						this.style.opacity = 0;
						this.style.maskComposite = 'exclude';
						this.style.maskRepeat = 'no-repeat';
						this.style.maskPosition = '100% 0%';
					},
					play: function() {
						this.style.opacity = 1;
					},
				},
				'wipe-right': {
					type: 'animate',
					keyframes: function(intensity) {
						return [
							{
								maskSize: '0% 100%',
								maskImage: 'linear-gradient(90deg, black 100%, transparent 100%)',
							},
							{
								maskSize: '110% 110%',
								maskImage: 'linear-gradient(90deg, black 100%, transparent 100%)',
							},
						];
					},
					options: function(speed) {
						return {
							duration: speed,
							iterations: 1,
							easing: 'ease',
						};
					},
					rewind: function() {
						this.style.opacity = 0;
						this.style.maskComposite = 'exclude';
						this.style.maskRepeat = 'no-repeat';
						this.style.maskPosition = '0% 0%';
					},
					play: function() {
						this.style.opacity = 1;
					},
				},
				'wipe-diagonal': {
					type: 'animate',
					keyframes: function(intensity) {
						return [
							{
								maskSize: '0% 0%',
								maskImage: 'linear-gradient(45deg, black 50%, transparent 50%)',
							},
							{
								maskSize: '220% 220%',
								maskImage: 'linear-gradient(45deg, black 50%, transparent 50%)',
							},
						];
					},
					options: function(speed) {
						return {
							duration: speed,
							iterations: 1,
							easing: 'ease',
						};
					},
					rewind: function() {
						this.style.opacity = 0;
						this.style.maskComposite = 'exclude';
						this.style.maskRepeat = 'no-repeat';
						this.style.maskPosition = '0% 100%';
					},
					play: function() {
						this.style.opacity = 1;
					},
				},
				'wipe-reverse-diagonal': {
					type: 'animate',
					keyframes: function(intensity) {
						return [
							{
								maskSize: '0% 0%',
								maskImage: 'linear-gradient(135deg, transparent 50%, black 50%)',
							},
							{
								maskSize: '220% 220%',
								maskImage: 'linear-gradient(135deg, transparent 50%, black 50%)',
							},
						];
					},
					options: function(speed) {
						return {
							duration: speed,
							iterations: 1,
							easing: 'ease',
						};
					},
					rewind: function() {
						this.style.opacity = 0;
						this.style.maskComposite = 'exclude';
						this.style.maskRepeat = 'no-repeat';
						this.style.maskPosition = '100% 100%';
					},
					play: function() {
						this.style.opacity = 1;
					},
				},
				'pop-in': {
					type: 'animate',
					keyframes: function(intensity) {
						let diff = (intensity + 1) * 0.025;
						return [
							{
								opacity: 0,
								transform: 'scale(' + (1 - diff) + ')',
							},
							{
								opacity: 1,
								transform: 'scale(' + (1 + diff) + ')',
							},
							{
								opacity: 1,
								transform: 'scale(' + (1 - (diff * 0.25)) + ')',
								offset: 0.9,
							},
							{
								opacity: 1,
								transform: 'scale(1)',
							}
						];
					},
					options: function(speed) {
						return {
							duration: speed,
							iterations: 1,
						};
					},
					rewind: function() {
						this.style.opacity = 0;
					},
					play: function() {
						this.style.opacity = 1;
					},
				},
				'bounce-up': {
					type: 'animate',
					keyframes: function(intensity) {
						let diff = (intensity + 1) * 0.075;
						return [
							{
								opacity: 0,
								transform: 'translateY(' + diff + 'rem)',
							},
							{
								opacity: 1,
								transform: 'translateY(' + (-1 * diff) + 'rem)',
							},
							{
								opacity: 1,
								transform: 'translateY(' + (diff * 0.25) + 'rem)',
								offset: 0.9,
							},
							{
								opacity: 1,
								transform: 'translateY(0)',
							}
						];
					},
					options: function(speed) {
						return {
							duration: speed,
							iterations: 1,
						};
					},
					rewind: function() {
						this.style.opacity = 0;
					},
					play: function() {
						this.style.opacity = 1;
					},
				},
				'bounce-down': {
					type: 'animate',
					keyframes: function(intensity) {
						let diff = (intensity + 1) * 0.075;
						return [
							{
								opacity: 0,
								transform: 'translateY(' + (-1 * diff) + 'rem)',
							},
							{
								opacity: 1,
								transform: 'translateY(' + diff + 'rem)',
							},
							{
								opacity: 1,
								transform: 'translateY(' + (-1 * (diff * 0.25)) + 'rem)',
								offset: 0.9,
							},
							{
								opacity: 1,
								transform: 'translateY(0)',
							}
						];
					},
					options: function(speed) {
						return {
							duration: speed,
							iterations: 1,
						};
					},
					rewind: function() {
						this.style.opacity = 0;
					},
					play: function() {
						this.style.opacity = 1;
					},
				},
				'bounce-left': {
					type: 'animate',
					keyframes: function(intensity) {
						let diff = (intensity + 1) * 0.075;
						return [
							{
								opacity: 0,
								transform: 'translateX(' + diff + 'rem)',
							},
							{
								opacity: 1,
								transform: 'translateX(' + (-1 * diff) + 'rem)',
							},
							{
								opacity: 1,
								transform: 'translateX(' + (diff * 0.25) + 'rem)',
								offset: 0.9,
							},
							{
								opacity: 1,
								transform: 'translateX(0)',
							}
						];
					},
					options: function(speed) {
						return {
							duration: speed,
							iterations: 1,
						};
					},
					rewind: function() {
						this.style.opacity = 0;
					},
					play: function() {
						this.style.opacity = 1;
					},
				},
				'bounce-right': {
					type: 'animate',
					keyframes: function(intensity) {
						let diff = (intensity + 1) * 0.075;
						return [
							{
								opacity: 0,
								transform: 'translateX(' + (-1 * diff) + 'rem)',
							},
							{
								opacity: 1,
								transform: 'translateX(' + diff + 'rem)',
							},
							{
								opacity: 1,
								transform: 'translateX(' + (-1 * (diff * 0.25)) + 'rem)',
								offset: 0.9,
							},
							{
								opacity: 1,
								transform: 'translateX(0)',
							}
						];
					},
					options: function(speed) {
						return {
							duration: speed,
							iterations: 1,
						};
					},
					rewind: function() {
						this.style.opacity = 0;
					},
					play: function() {
						this.style.opacity = 1;
					},
				},
			},
			/**
			 * Regex.
			 * @var {RegExp}
			 */
			regex: new RegExp('([^\\s]+)', 'g'),
			/**
			 * Adds one or more animatable elements.
			 * @param {string} selector Selector.
			 * @param {object} settings Settings.
			 */
			add: function(selector, settings) {
				var	_this = this,
					style = settings.style in this.effects ? settings.style : 'fade',
					speed = parseInt('speed' in settings ? settings.speed : 0),
					intensity = parseInt('intensity' in settings ? settings.intensity : 5),
					delay = parseInt('delay' in settings ? settings.delay : 0),
					replay = 'replay' in settings ? settings.replay : false,
					stagger = 'stagger' in settings ? (parseInt(settings.stagger) >= 0 ? parseInt(settings.stagger) : false) : false,
					staggerOrder = 'staggerOrder' in settings ? settings.staggerOrder : 'default',
					staggerSelector = 'staggerSelector' in settings ? settings.staggerSelector : null,
					threshold = parseInt('threshold' in settings ? settings.threshold : 3),
					state = 'state' in settings ? settings.state : null,
					effect = this.effects[style],
					enter, leave, scrollEventThreshold;
					switch (threshold) {
						case 1:
							scrollEventThreshold = 0;
							break;
						case 2:
							scrollEventThreshold = 0.125;
							break;
						default:
						case 3:
							scrollEventThreshold = 0.25;
							break;
						case 4:
							scrollEventThreshold = 0.375;
							break;
						case 5:
							scrollEventThreshold = 0.475;
							break;
					}
					switch (effect.type) {
						default:
						case 'transition':
								intensity = ((intensity / 10) * 1.75) + 0.25;
								enter = function(children, staggerDelay=0) {
									var _this = this,
										transitionOrig;
										if (effect.target)
											_this = this.querySelector(effect.target);
										transitionOrig = _this.style.transition;
										_this.style.setProperty('backface-visibility', 'hidden');
										_this.style.transition = effect.transition.apply(_this, [ speed / 1000, (delay + staggerDelay) / 1000 ]);
										effect.play.apply(_this, [ intensity, !!children ]);
										setTimeout(function() {
												_this.style.removeProperty('backface-visibility');
												_this.style.transition = transitionOrig;
										}, (speed + delay + staggerDelay) * 2);
								};
								leave = function(children) {
									var _this = this,
										transitionOrig;
										if (effect.target)
											_this = this.querySelector(effect.target);
										transitionOrig = _this.style.transition;
										_this.style.setProperty('backface-visibility', 'hidden');
										_this.style.transition = effect.transition.apply(_this, [ speed / 1000 ]);
										effect.rewind.apply(_this, [ intensity, !!children ]);
										setTimeout(function() {
												_this.style.removeProperty('backface-visibility');
												_this.style.transition = transitionOrig;
										}, speed * 2);
								};
							break;
						case 'animate':
								enter = function(children, staggerDelay=0) {
									var _this = this,
										transitionOrig;
										if (effect.target)
											_this = this.querySelector(effect.target);
										setTimeout(() => {
												effect.play.apply(_this, [ ]);
												_this.animate(
													effect.keyframes.apply(_this, [ intensity ]),
													effect.options.apply(_this, [ speed, delay ])
												);
										}, delay + staggerDelay);
								};
								leave = function(children) {
									var _this = this,
										transitionOrig;
										if (effect.target)
											_this = this.querySelector(effect.target);
											let a = _this.animate(
												effect.keyframes.apply(_this, [ intensity ]),
												effect.options.apply(_this, [ speed, delay ])
											);
											a.reverse();
											a.addEventListener('finish', () => {
													effect.rewind.apply(_this, [ ]);
											});
								};
							break;
						case 'manual':
								enter = function(children, staggerDelay=0) {
									var _this = this,
										transitionOrig;
										if (effect.target)
											_this = this.querySelector(effect.target);
										effect.play.apply(_this, [ speed / 1000, (delay + staggerDelay) / 1000, intensity ]);
								};
								leave = function(children) {
									var _this = this,
										transitionOrig;
										if (effect.target)
											_this = this.querySelector(effect.target);
										effect.rewind.apply(_this, [ intensity, !!children ]);
								};
							break;
					}
					$$(selector).forEach(function(e) {
						var children, targetElement, triggerElement;
							if (stagger !== false
							&&	staggerSelector == ':scope > *')
								_this.expandTextNodes(e);
							children = (stagger !== false && staggerSelector) ? e.querySelectorAll(staggerSelector) : null;
								if (effect.target)
									targetElement = e.querySelector(effect.target);
								else
									targetElement = e;
								if (children)
									children.forEach(function(targetElement) {
										effect.rewind.apply(targetElement, [ intensity, true ]);
									});
								else
									effect.rewind.apply(targetElement, [ intensity ]);
							triggerElement = e;
								if (e.parentNode) {
										if (e.parentNode.dataset.onvisibleTrigger)
											triggerElement = e.parentNode;
										else if (e.parentNode.parentNode) {
												if (e.parentNode.parentNode.dataset.onvisibleTrigger)
													triggerElement = e.parentNode.parentNode;
										}
								}
							scrollEvents.add({
								element: e,
								triggerElement: triggerElement,
								initialState: state,
								threshold: scrollEventThreshold,
								enter: children ? function() {
									var staggerDelay = 0,
										childHandler = function(e) {
												enter.apply(e, [children, staggerDelay]);
												staggerDelay += stagger;
										},
										a;
										if (staggerOrder == 'default') {
												children.forEach(childHandler);
										}
										else {
												a = Array.from(children);
												switch (staggerOrder) {
													case 'reverse':
															a.reverse();
														break;
													case 'random':
															a.sort(function() {
																return Math.random() - 0.5;
															});
														break;
												}
												a.forEach(childHandler);
										}
								} : enter,
								leave: (replay ? (children ? function() {
										children.forEach(function(e) {
												leave.apply(e, [children]);
										});
								} : leave) : null),
							});
					});
			},
			/**
			 * Expand text nodes within an element into <text-node> elements.
			 * @param {DOMElement} e Element.
			 */
			expandTextNodes: function(e) {
				var s, i, w, x;
					for (i = 0; i < e.childNodes.length; i++) {
							x = e.childNodes[i];
							if (x.nodeType != Node.TEXT_NODE)
								continue;
							s = x.nodeValue;
							s = s.replace(
								this.regex,
								function(x, a) {
									return '<text-node>' + escapeHtml(a) + '</text-node>';
								}
							);
								w = document.createElement('text-node');
								w.innerHTML = s;
								x.replaceWith(w);
								while (w.childNodes.length > 0) {
										w.parentNode.insertBefore(
											w.childNodes[0],
											w
										);
								}
								w.parentNode.removeChild(w);
						}
			},
		};
		/**
		 * Slideshow background.
		 * @param {string} id ID.
		 * @param {object} settings Settings.
		 */
		function slideshowBackground(id, settings) {
			var _this = this;
				if (!('images' in settings)
				||	!('target' in settings))
					return;
				this.id = id;
				this.wait = ('wait' in settings ? settings.wait : 0);
				this.defer = ('defer' in settings ? settings.defer : false);
				this.navigation = ('navigation' in settings ? settings.navigation : false);
				this.order = ('order' in settings ? settings.order : 'default');
				this.preserveImageAspectRatio = ('preserveImageAspectRatio' in settings ? settings.preserveImageAspectRatio : false);
				this.transition = ('transition' in settings ? settings.transition : { style: 'crossfade', speed: 1000, delay: 6000, resume: 12000 });
				this.images = settings.images;
				this.preload = true;
				this.locked = false;
				this.$target = $(settings.target);
				this.$wrapper = ('wrapper' in settings ? $(settings.wrapper) : null);
				this.pos = 0;
				this.lastPos = 0;
				this.$slides = [];
				this.img = document.createElement('img');
				this.preloadTimeout = null;
				this.resumeTimeout = null;
				this.transitionInterval = null;
				if (this.preserveImageAspectRatio
				&&	this.transition.style == 'crossfade')
					this.transition.style = 'fade';
				if (this.transition.delay !== false)
					switch (this.transition.style) {
						case 'crossfade':
							this.transition.delay = Math.max(this.transition.delay, this.transition.speed * 2);
							break;
						case 'fade':
							this.transition.delay = Math.max(this.transition.delay, this.transition.speed * 3);
							break;
						case 'instant':
						default:
							break;
					}
				if (!this.$wrapper)
					this.navigation = false;
				if (this.defer) {
						scrollEvents.add({
							element: this.$target,
							enter: function() {
								_this.preinit();
							}
						});
				}
				else {
						this.preinit();
				}
		};
			/**
			 * Gets the speed class name for a given speed.
			 * @param {int} speed Speed.
			 * @return {string} Speed class name.
			 */
			slideshowBackground.prototype.speedClassName = function(speed) {
				switch (speed) {
					case 1:
						return 'slow';
					default:
					case 2:
						return 'normal';
					case 3:
						return 'fast';
				}
			};
			/**
			 * Pre-initializes the slideshow background.
			 */
			slideshowBackground.prototype.preinit = function() {
				var _this = this;
					if (this.preload) {
							this.preloadTimeout = setTimeout(function() {
								_this.$target.classList.add('is-loading');
							}, this.transition.speed);
							setTimeout(function() {
								_this.init();
							}, 0);
					}
					else {
							this.init();
					}
			};
			/**
			 * Initializes the slideshow background.
			 */
			slideshowBackground.prototype.init = function() {
				var	_this = this,
					loaded = 0,
					hasLinks = false,
					dragStart = null,
					dragEnd = null,
					$slide, intervalId, i;
					this.$target.classList.add('slideshow-background');
					this.$target.classList.add(this.transition.style);
					if (this.navigation) {
							this.$next = document.createElement('div');
								this.$next.classList.add('nav', 'next');
								this.$next.addEventListener('click', function(event) {
										_this.stopTransitioning();
										_this.next('default');
								});
								this.$wrapper.appendChild(this.$next);
							this.$previous = document.createElement('div');
								this.$previous.classList.add('nav', 'previous');
								this.$previous.addEventListener('click', function(event) {
										_this.stopTransitioning();
										_this.previous('default');
								});
								this.$wrapper.appendChild(this.$previous);
							this.$wrapper.addEventListener('touchstart', function(event) {
									if (event.touches.length > 1)
										return;
									dragStart = {
										x: event.touches[0].clientX,
										y: event.touches[0].clientY
									};
							});
							this.$wrapper.addEventListener('touchmove', function(event) {
								var dx, dy;
									if (!dragStart
									||	event.touches.length > 1)
										return;
									dragEnd = {
										x: event.touches[0].clientX,
										y: event.touches[0].clientY
									};
									dx = dragStart.x - dragEnd.x;
									dy = dragStart.y - dragEnd.y;
									if (Math.abs(dx) < 50)
										return;
									event.preventDefault();
									if (dx > 0) {
											_this.stopTransitioning();
											_this.next('default');
									}
									else if (dx < 0) {
											_this.stopTransitioning();
											_this.previous('default');
									}
							});
							this.$wrapper.addEventListener('touchend', function(event) {
									dragStart = null;
									dragEnd = null;
							});
					}
					for (i=0; i < this.images.length; i++) {
							if (this.preload) {
									this.$img = document.createElement('img');
										this.$img.src = this.images[i].src;
										this.$img.addEventListener('load', function(event) {
												loaded++;
										});
							}
							$slide = document.createElement('div');
								$slide.style.backgroundImage = 'url(\'' + this.images[i].src + '\')';
								$slide.style.backgroundPosition = this.images[i].position;
								$slide.style.backgroundRepeat = 'no-repeat';
								$slide.style.backgroundSize = (this.preserveImageAspectRatio ? 'contain' : 'cover');
								$slide.setAttribute('role', 'img');
								$slide.setAttribute('aria-label', this.images[i].caption);
								this.$target.appendChild($slide);
								if (this.images[i].motion != 'none') {
									$slide.classList.add(this.images[i].motion);
									$slide.classList.add(this.speedClassName(this.images[i].speed));
								}
								if ('linkUrl' in this.images[i]) {
										$slide.style.cursor = 'pointer';
										$slide._linkUrl = this.images[i].linkUrl;
										hasLinks = true;
								}
							this.$slides.push($slide);
					}
					if (hasLinks)
						this.$target.addEventListener('click', function(event) {
							var slide;
								if (!('_linkUrl' in event.target))
									return;
								slide = event.target;
								if ('onclick' in slide._linkUrl) {
										(slide._linkUrl.onclick)(event);
									return;
								}
								if ('href' in slide._linkUrl) {
										if (slide._linkUrl.href.charAt(0) == '#') {
												window.location.href = slide._linkUrl.href;
											return;
										}
										if ('target' in slide._linkUrl
										&&	slide._linkUrl.target == '_blank')
											window.open(slide._linkUrl.href);
										else
											window.location.href = slide._linkUrl.href;
								}
						});
					switch (this.order) {
						case 'random':
								this.pos = (Math.ceil(Math.random() * this.$slides.length) - 1);
							break;
						case 'reverse':
								this.pos = this.$slides.length - 1;
							break;
						case 'default':
						default:
								this.pos = 0;
							break;
					}
						this.lastPos = this.pos;
					if (this.preload)
						intervalId = setInterval(function() {
								if (loaded >= _this.images.length) {
										clearInterval(intervalId);
										clearTimeout(_this.preloadTimeout);
										_this.$target.classList.remove('is-loading');
										_this.start();
								}
						}, 250);
					else {
							this.start();
					}
			};
			/**
			 * Moves to an adjacent slide.
			 * @param {int} direction Direction (1 = forwards, -1 = backwards).
			 * @param {string} activeOrder Active order.
			 */
			slideshowBackground.prototype.move = function(direction, activeOrder) {
				var pos, order;
					if (!activeOrder)
						activeOrder = this.order;
					switch (direction) {
							case 1:
								order = activeOrder;
								break;
							case -1:
								switch (activeOrder) {
									case 'random':
										order = 'random';
										break;
									case 'reverse':
										order = 'default';
										break;
									case 'default':
									default:
										order = 'reverse';
										break;
								}
								break;
							default:
								return;
					}
					switch (order) {
						case 'random':
								for (;;) {
									pos = (Math.ceil(Math.random() * this.$slides.length) - 1);
										if (pos != this.pos)
											break;
								}
							break;
						case 'reverse':
								pos = this.pos - 1;
								if (pos < 0)
									pos = this.$slides.length - 1;
							break;
						case 'default':
						default:
								pos = this.pos + 1;
								if (pos >= this.$slides.length)
									pos = 0;
							break;
					}
					this.show(pos);
			};
			/**
			 * Moves to next slide.
			 * @param {string} activeOrder Active order.
			 */
			slideshowBackground.prototype.next = function(activeOrder) {
					this.move(1, activeOrder);
			};
			/**
			 * Moves to previous slide.
			 * @param {string} activeOrder Active order.
			 */
			slideshowBackground.prototype.previous = function(activeOrder) {
					this.move(-1, activeOrder);
			};
			/**
			 * Shows a slide.
			 * @param {int} pos Position.
			 */
			slideshowBackground.prototype.show = function(pos) {
				var _this = this;
					if (this.locked)
						return;
					this.lastPos = this.pos;
					this.pos = pos;
					switch (this.transition.style) {
						case 'instant':
								this.$slides[this.lastPos].classList.remove('top');
								this.$slides[this.pos].classList.add('top');
								this.$slides[this.pos].classList.add('visible');
								this.$slides[this.pos].classList.add('is-playing');
								this.$slides[this.lastPos].classList.remove('visible');
								this.$slides[this.lastPos].classList.remove('initial');
								this.$slides[this.lastPos].classList.remove('is-playing');
							break;
						case 'crossfade':
								this.locked = true;
								this.$slides[this.lastPos].classList.remove('top');
								this.$slides[this.pos].classList.add('top');
								this.$slides[this.pos].classList.add('visible');
								this.$slides[this.pos].classList.add('is-playing');
								setTimeout(function() {
										_this.$slides[_this.lastPos].classList.remove('visible');
										_this.$slides[_this.lastPos].classList.remove('initial');
										_this.$slides[_this.lastPos].classList.remove('is-playing');
										_this.locked = false;
								}, this.transition.speed);
							break;
						case 'fade':
								this.locked = true;
								this.$slides[this.lastPos].classList.remove('visible');
								setTimeout(function() {
										_this.$slides[_this.lastPos].classList.remove('is-playing');
										_this.$slides[_this.lastPos].classList.remove('top');
										_this.$slides[_this.pos].classList.add('top');
										_this.$slides[_this.pos].classList.add('is-playing');
										_this.$slides[_this.pos].classList.add('visible');
										_this.locked = false;
								}, this.transition.speed);
							break;
						default:
							break;
					}
			};
			/**
			 * Starts the slideshow.
			 */
			slideshowBackground.prototype.start = function() {
				var _this = this;
					this.$slides[_this.pos].classList.add('visible');
					this.$slides[_this.pos].classList.add('top');
					this.$slides[_this.pos].classList.add('initial');
					this.$slides[_this.pos].classList.add('is-playing');
					if (this.$slides.length == 1)
						return;
					setTimeout(function() {
							_this.startTransitioning();
					}, this.wait);
			};
			/**
			 * Starts transitioning.
			 */
			slideshowBackground.prototype.startTransitioning = function() {
				var _this = this;
					if (this.transition.delay === false)
						return;
					this.transitionInterval = setInterval(function() {
							_this.next();
					}, this.transition.delay);
			};
			/**
			 * Stops transitioning.
			 */
			slideshowBackground.prototype.stopTransitioning = function() {
				var _this = this;
					clearInterval(this.transitionInterval);
					if (this.transition.resume !== false) {
							clearTimeout(this.resumeTimeout);
							this.resumeTimeout = setTimeout(function() {
									_this.startTransitioning();
							}, this.transition.resume);
					}
			};
		/**
		* Lightbox gallery.
		*/
		function lightboxGallery() {
		var _this = this;
		/**
		 * ID.
		 * @var {string}
		 */
		this.id = 'gallery';
		/**
		 * Wrapper.
		 * @var {DOMElement}
		 */
		this.$wrapper = $('#' + this.id);
		/**
		 * Modal.
		 * @var {DOMElement}
		 */
		this.$modal = null;
		/**
		 * Modal caption.
		 * @var {DOMElement}
		 */
		this.$modalCaption = null;
		/**
		 * Modal image.
		 * @var {DOMElement}
		 */
		this.$modalImage = null;
		/**
		 * Modal next.
		 * @var {DOMElement}
		 */
		this.$modalNext = null;
		/**
		 * Modal previous.
		 * @var {DOMElement}
		 */
		this.$modalPrevious = null;
		/**
		 * Links.
		 * @var {nodeList}
		 */
		this.$links = null;
		/**
		 * Lock state.
		 * @var {bool}
		 */
		this.locked = false;
		/**
		 * Captions state.
		 * @var {bool}
		 */
		this.captions = null;
		/**
		 * Current index.
		 * @var {integer}
		 */
		this.current = null;
		/**
		 * Transition delay (must match CSS).
		 * @var {integer}
		 */
		this.delay = 375;
		/**
		 * Navigation state.
		 * @var {bool}
		 */
		this.navigation = null;
		/**
		 * Mobile state.
		 * @var {bool}
		 */
		this.mobile = null;
		/**
		 * Protect state.
		 * @var {bool}
		 */
		this.protect = null;
		/**
		 * Zoom interval ID.
		 * @var {integer}
		 */
		this.zoomIntervalId = null;
			this.initModal();
		};
		/**
		 * Initialize.
		 * @param {object} config Config.
		 */
		lightboxGallery.prototype.init = function(config) {
			var _this = this,
				$links = $$('#' + config.id + ' .thumbnail'),
				navigation = config.navigation,
				captions = config.captions,
				mobile = config.mobile,
				mobileNavigation = config.mobileNavigation,
				scheme = config.scheme,
				protect = ('protect' in config ? config.protect : false),
				i, j;
				j = 0;
					for (i = 0; i < $links.length; i++) {
							if ($links[i].dataset.lightboxIgnore != '1')
								j++;
					}
					if (j < 2)
						navigation = false;
				for (i=0; i < $links.length; i++) {
						if ($links[i].dataset.lightboxIgnore == '1')
							continue;
						(function(index) {
							$links[index].addEventListener('click', function(event) {
									event.stopPropagation();
									event.preventDefault();
									_this.show(index, {
										$links: $links,
										navigation: navigation,
										captions: captions,
										mobile: mobile,
										mobileNavigation: mobileNavigation,
										scheme: scheme,
										protect: protect,
									});
							});
						})(i);
				}
		};
		/**
		 * Init modal.
		 */
		lightboxGallery.prototype.initModal = function() {
			var	_this = this,
				dragStart = null,
				dragEnd = null,
				$modal,
				$modalInner,
				$modalImage,
				$modalNext,
				$modalPrevious;
				$modal = document.createElement('div');
					$modal.id = this.id + '-modal';
					$modal.tabIndex = -1;
					$modal.className = 'gallery-modal';
					$modal.innerHTML = '<div class="inner"><img src="" /></div><div class="caption"></div><div class="nav previous"></div><div class="nav next"></div><div class="close"></div>';
					$body.appendChild($modal);
					$modalInner = $modal.querySelector('.inner');
					$modalImage = $modal.querySelector('img');
						$modalImage.addEventListener('load', function() {
								$modalImage.style.setProperty('--natural-width', $modalImage.naturalWidth + 'px');
								$modalImage.style.setProperty('--natural-height', $modalImage.naturalHeight + 'px');
								$modal.classList.add('done');
								setTimeout(function() {
										if (!$modal.classList.contains('visible'))
											return;
										$modal.classList.add('loaded');
										setTimeout(function() {
											$modal.classList.remove('switching', 'from-left', 'from-right', 'done');
										}, _this.delay);
								}, ($modal.classList.contains('switching') ? 0 : _this.delay));
						});
						$modalImage.addEventListener('contextmenu', function() {
								if (_this.protect)
									event.preventDefault();
						}, true);
						$modalImage.addEventListener('dragstart', function() {
								if (_this.protect)
									event.preventDefault();
						}, true);
					$modalCaption = $modal.querySelector('.caption');
					$modalNext = $modal.querySelector('.next');
					$modalPrevious = $modal.querySelector('.previous');
				switch (client.browser) {
					case 'safari':
					case 'firefox':
							$modalInner.style.boxShadow = 'none';
						break;
					default:
						break;
				}
				$modal.show = function(index, offset, direction) {
					var item,
						i, j, found;
						if (_this.locked)
							return;
						if (typeof index != 'number')
							index = _this.current;
						if (typeof offset == 'number') {
							found = false;
							j = 0;
								for (j = 0; j < _this.$links.length; j++) {
										index += offset;
										if (index < 0)
											index = _this.$links.length - 1;
										else if (index >= _this.$links.length)
											index = 0;
										if (index == _this.current)
											break;
										item = _this.$links.item(index);
										if (!item)
											break;
										if (item.dataset.lightboxIgnore != '1') {
											found = true;
											break;
										}
								}
								if (!found)
									return;
						}
						else {
									if (index < 0)
										index = _this.$links.length - 1;
									else if (index >= _this.$links.length)
										index = 0;
									if (index == _this.current)
										return;
								item = _this.$links.item(index);
								if (!item)
									return;
								if (item.dataset.lightboxIgnore == '1')
									return;
						}
						if (client.mobile)
							_this.zoomIntervalId = setInterval(function() {
								_this.zoomHandler();
							}, 250);
						_this.locked = true;
						if (_this.current !== null) {
								$modal.classList.remove('loaded');
								$modal.classList.add('switching');
								switch (direction) {
									case -1:
										$modal.classList.add('from-left');
										break;
									case 1:
										$modal.classList.add('from-right');
										break;
									default:
										break;
								}
								setTimeout(function() {
										_this.current = index;
										$modalImage.src = item.href;
										if (_this.captions)
											$modalCaption.innerHTML = item.querySelector('[data-caption]').dataset.caption;
										setTimeout(function() {
												$modal.focus();
												_this.locked = false;
										}, _this.delay);
								}, _this.delay);
						}
						else {
								_this.current = index;
								$modalImage.src = item.href;
								if (_this.captions)
									$modalCaption.innerHTML = item.querySelector('[data-caption]').dataset.caption;
								$modal.classList.add('visible');
								setTimeout(function() {
										$modal.focus();
										_this.locked = false;
								}, _this.delay);
						}
				};
				$modal.hide = function() {
						if (_this.locked)
							return;
						if (!$modal.classList.contains('visible'))
							return;
						_this.locked = true;
						$modal.classList.remove('visible');
						$modal.classList.remove('loaded');
						$modal.classList.remove('switching', 'from-left', 'from-right', 'done');
						clearInterval(_this.zoomIntervalId);
						setTimeout(function() {
								$modalImage.src = '';
								_this.locked = false;
								$body.focus();
								_this.current = null;
						}, _this.delay);
				};
				$modal.next = function(direction) {
					$modal.show(null, 1, direction);
				};
				$modal.previous = function(direction) {
					$modal.show(null, -1, direction);
				};
				$modal.first = function() {
					$modal.show(0);
				};
				$modal.last = function() {
					$modal.show(_this.$links.length - 1);
				};
				$modalInner.addEventListener('touchstart', function(event) {
						if (!_this.navigation)
							return;
						if (event.touches.length > 1)
							return;
						dragStart = {
							x: event.touches[0].clientX,
							y: event.touches[0].clientY
						};
				});
				$modalInner.addEventListener('touchmove', function(event) {
					var dx, dy;
						if (!_this.navigation)
							return;
						if (!dragStart
						||	event.touches.length > 1)
							return;
						dragEnd = {
							x: event.touches[0].clientX,
							y: event.touches[0].clientY
						};
						dx = dragStart.x - dragEnd.x;
						dy = dragStart.y - dragEnd.y;
						if (Math.abs(dx) < 50)
							return;
						event.preventDefault();
						if (dx > 0)
							$modal.next(-1);
						else if (dx < 0)
							$modal.previous(1);
				});
				$modalInner.addEventListener('touchend', function(event) {
						if (!_this.navigation)
							return;
						dragStart = null;
						dragEnd = null;
				});
				$modal.addEventListener('click', function(event) {
						if (event.target
						&&	(event.target.tagName == 'A' || event.target.tagName == 'SPOILER-TEXT'))
							return;
						$modal.hide();
				});
				$modal.addEventListener('keydown', function(event) {
						if (!$modal.classList.contains('visible'))
							return;
					switch (event.keyCode) {
							case 39:
							case 32:
								if (!_this.navigation)
									break;
								event.preventDefault();
								event.stopPropagation();
								$modal.next();
								break;
							case 37:
								if (!_this.navigation)
									break;
								event.preventDefault();
								event.stopPropagation();
								$modal.previous();
								break;
							case 36:
								if (!_this.navigation)
									break;
								event.preventDefault();
								event.stopPropagation();
								$modal.first();
								break;
							case 35:
								if (!_this.navigation)
									break;
								event.preventDefault();
								event.stopPropagation();
								$modal.last();
								break;
							case 27:
								event.preventDefault();
								event.stopPropagation();
								$modal.hide();
								break;
					}
				});
				$modalNext.addEventListener('click', function(event) {
					$modal.next();
				});
				$modalPrevious.addEventListener('click', function(event) {
					$modal.previous();
				});
				this.$modal = $modal;
				this.$modalImage = $modalImage;
				this.$modalCaption = $modalCaption;
				this.$modalNext = $modalNext;
				this.$modalPrevious = $modalPrevious;
		};
		/**
		 * Show.
		 * @param {string} href Image href.
		 */
		lightboxGallery.prototype.show = function(href, config) {
				this.$links = config.$links;
				this.navigation = config.navigation;
				this.captions = config.captions;
				this.mobile = config.mobile;
				this.mobileNavigation = config.mobileNavigation;
				this.scheme = config.scheme;
				this.protect = config.protect;
					this.$modal.classList.remove('light', 'dark');
					switch (this.scheme) {
						case 'light':
							this.$modal.classList.add('light');
							break;
						case 'dark':
							this.$modal.classList.add('dark');
							break;
						case 'auto':
								if (window.matchMedia('(prefers-color-scheme: light)').matches)
									this.$modal.classList.add('light');
								else
									this.$modal.classList.add('dark');
							break;
					}
				if (this.navigation) {
					this.$modalNext.style.display = '';
					this.$modalPrevious.style.display = '';
						if (client.mobile
						&&	!this.mobileNavigation) {
							this.$modalNext.style.display = 'none';
							this.$modalPrevious.style.display = 'none';
						}
				}
				else {
					this.$modalNext.style.display = 'none';
					this.$modalPrevious.style.display = 'none';
				}
				if (this.captions)
					this.$modalCaption.style.display = '';
				else
					this.$modalCaption.style.display = 'none';
				if (this.protect) {
					this.$modalImage.style.WebkitTouchCallout = 'none';
					this.$modalImage.style.userSelect = 'none';
				}
				else {
					this.$modalImage.style.WebkitTouchCallout = '';
					this.$modalImage.style.userSelect = '';
				}
				if (client.mobile && !this.mobile)
					return;
				this.$modal.show(href);
		};
		/**
		 * Zoom handler.
		 */
		lightboxGallery.prototype.zoomHandler = function() {
			var threshold = window.matchMedia('(orientation: portrait)').matches ? 50 : 100;
				if (window.outerWidth > window.innerWidth + threshold)
					this.$modal.classList.add('zooming');
				else
					this.$modal.classList.remove('zooming');
		};
		var _lightboxGallery = new lightboxGallery;
		_lightboxGallery.init({
			id: 'gallery01',
			navigation: true,
			captions: false,
			mobile: true,
			mobileNavigation: true,
			scheme: 'dark',
		});
		(function() {
			new slideshowBackground('slideshow01', {
				target: '#slideshow01 .bg',
				wrapper: '#slideshow01 .content',
				wait: 0,
				defer: true,
				navigation: false,
				order: 'default',
				preserveImageAspectRatio: true,
				transition: {
					style: 'crossfade',
					speed: 1500,
					delay: 1500,
					resume: false,
				},
				images: [
					{
						src: 'assets/images/slideshow01-c06a268d.png',
						position: 'center',
						motion: 'none',
						speed: 2,
						caption: 'Untitled',
					},
					{
						src: 'assets/images/slideshow01-f8905373.png',
						position: 'center',
						motion: 'none',
						speed: 2,
						caption: 'Untitled',
					},
					{
						src: 'assets/images/slideshow01-c2b191cc.png',
						position: 'center',
						motion: 'none',
						speed: 2,
						caption: 'Untitled',
					},
					{
						src: 'assets/images/slideshow01-b835d0a3.png',
						position: 'center',
						motion: 'none',
						speed: 2,
						caption: 'Untitled',
					},
					{
						src: 'assets/images/slideshow01-171d930e.png',
						position: 'center',
						motion: 'none',
						speed: 2,
						caption: 'Untitled',
					},
					{
						src: 'assets/images/slideshow01-eadcd196.png',
						position: 'center',
						motion: 'none',
						speed: 2,
						caption: 'Untitled',
					},
					{
						src: 'assets/images/slideshow01-384226c4.png',
						position: 'center',
						motion: 'none',
						speed: 2,
						caption: 'Untitled',
					},
					{
						src: 'assets/images/slideshow01-363a1741.png',
						position: 'center',
						motion: 'none',
						speed: 2,
						caption: 'Untitled',
					},
					{
						src: 'assets/images/slideshow01-f164efbc.png',
						position: 'center',
						motion: 'none',
						speed: 2,
						caption: 'Untitled',
					},
				]
			});
		})();
		onvisible.add('#image04', { style: 'zoom-in', speed: 2375, intensity: 4, threshold: 3, delay: 375, replay: false });
		ready.run();
})();