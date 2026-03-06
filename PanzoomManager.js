class PanzoomManager {
	constructor(options = {}) {
		// 기본 옵션
		this.defaultOptions = {
			// ===== 줌 관련 설정 =====
			maxScale: 3, // 최대 확대 배율
			minScale: 1, // 최소 축소 배율
			startScale: 1, // 초기 배율
			step: 1.0, // 줌 단계

			// ===== 이동(Pan) 관련 설정 =====
			disablePan: false, // 이동 비활성화
			disableXAxis: false, // X축 이동 비활성화
			disableYAxis: false, // Y축 이동 비활성화
			panOnlyWhenZoomed: true, // 줌인 상태에서만 이동 가능

			// ===== 애니메이션 관련 설정 =====
			animate: true, // 애니메이션 사용 여부
			duration: 200, // 애니메이션 지속 시간 (ms)
			easing: "ease-in-out", // 애니메이션 이징 함수

			// ===== 기타 설정 =====
			cursor: "move", // 마우스 커서 스타일
			contain: true, // 요소가 컨테이너를 벗어나지 않도록 제한
			overflow: "visible", // 컨테이너의 overflow 설정

			// ===== 터치/모바일 관련 설정 =====
			pinchAndPan: false, // 핀치줌과 동시에 이동 가능 여부
			touch: true, // 터치 이벤트 활성화
			touchAction: "none", // 터치 액션 스타일

			// ===== 변환(Transform) 관련 설정 =====
			transformOrigin: "center center", // 변환 기준점

			// ===== 이벤트 콜백 =====
			onZoomStart: null, // 줌 시작시 콜백
			onZoomChange: null, // 줌 변경시 콜백
			onZoomEnd: null, // 줌 종료시 콜백
			onPanStart: null, // 이동 시작시 콜백
			onPanChange: null, // 이동 변경시 콜백
			onPanEnd: null // 이동 종료시 콜백
		};

		// 사용자 옵션과 기본 옵션 병합
		this.options = { ...this.defaultOptions, ...options };

		// 인스턴스들을 저장할 Map
		this.instances = new Map();
	}

	// 여러 요소 초기화
	initAll(selector) {
		const elements = document.querySelectorAll(selector);
		elements.forEach((element) => {
			// 컨테이너 생성
			const container = document.createElement("div");
			container.style.overflow = this.options.overflow;
			
			// 원본 요소의 스타일 유지
			const computedStyle = window.getComputedStyle(element);
			container.style.width = computedStyle.width;
			container.style.height = computedStyle.height;
			container.style.position = 'relative';
			
			// 요소를 컨테이너로 감싸기
			element.parentNode.insertBefore(container, element);
			container.appendChild(element);
			
			// 요소와 그 하위 요소들의 스타일 설정
			element.style.width = '100%';
			element.style.height = '100%';
			element.style.transformOrigin = this.options.transformOrigin;
			
			this.initSingle(element);
		});
		return this.instances;
	}

	// 단일 요소 초기화
	initSingle(element) {
		if (!element) {
			throw new Error("Element is required");
		}

		// 이미 초기화된 요소인지 확인
		if (this.instances.has(element)) {
			return this.instances.get(element);
		}

		// transform 옵션이 있다면 요소에 적용
		if (this.options.transform) {
			element.style.transform = this.options.transform;
		}

		// 요소와 그 하위 요소들의 스타일 설정
		element.style.transformOrigin = this.options.transformOrigin;

		// scale 추적을 위한 데이터 속성 사용 (모든 곳에서 접근 가능)
		element.dataset.panzoomScale = this.options.startScale || 1;
		
		const instance = Panzoom(element, {
			...this.options,
			// 확대하지 않았을 때 pan 비활성화
			disablePan: true,
			cursor: "default", // 초기 커서는 default (드래그 가능)
			// handleStartEvent 오버라이드: 확대하지 않았을 때는 preventDefault 하지 않음
			handleStartEvent: (event) => {
				// 확대하지 않았을 때는 드래그를 허용하기 위해 preventDefault 하지 않음
				const scale = parseFloat(element.dataset.panzoomScale) || 1;
				if (scale <= 1) {
					// 드래그 허용을 위해 preventDefault 하지 않음
					// panzoom의 이벤트가 실행되지 않도록 stopPropagation
					event.stopPropagation();
				} else {
					// 확대 상태에서는 기본 동작 (panzoom 활성화)
					event.preventDefault();
					event.stopPropagation();
				}
			},
			setTransform: (elem, { x, y, scale }) => {
				// 요소와 모든 하위 요소에 transform 적용
				elem.style.transform = `translate(${x}px, ${y}px) scale(${scale})`;
				// scale 추적 (데이터 속성에 저장)
				elem.dataset.panzoomScale = scale;
			}
		});
		
		this.instances.set(element, instance);

		// 이벤트 리스너 설정
		this._setupEventListeners(element, instance);

		return instance;
	}

	// 이벤트 리스너 설정
	_setupEventListeners(element, instance) {
		// 확대하지 않았을 때 드래그를 허용하기 위한 플래그
		let isDragging = false;
		
		// mousedown 이벤트: 확대하지 않았을 때 드래그 허용
		element.addEventListener("mousedown", (event) => {
			const scale = instance.getScale();
			if (scale <= 1) {
				// 확대하지 않았을 때는 드래그 허용
				// panzoom의 preventDefault를 막기 위해 이벤트를 먼저 처리
				isDragging = true;
				// 드래그 시작을 위해 약간의 지연 후 draggable 활성화
				setTimeout(() => {
					if (isDragging && element.draggable) {
						// 드래그 이벤트가 정상적으로 시작되도록 함
					}
				}, 10);
			} else {
				isDragging = false;
			}
		}, true); // capture phase에서 먼저 처리

		// mouseup 이벤트: 드래그 종료 감지
		document.addEventListener("mouseup", () => {
			isDragging = false;
		});

		// 휠 이벤트 처리
		element.parentElement.addEventListener("wheel", (event) => {
			event.preventDefault();
			const delta = event.deltaY;
			// 줌 기준점을 마우스 커서 위치로 설정
			const point = {
				clientX: event.clientX,
				clientY: event.clientY
			};

			let scaleFactor = 1.5; // 줌 속도 조절
			if (delta > 0) {
				// 줌 아웃
				scaleFactor = 1 / scaleFactor;
			}

			const currentScale = instance.getScale();
			const newScale = currentScale * scaleFactor;

			instance.zoomToPoint(newScale, point);

			if (newScale <= 1) {
				instance.reset({ animate: true });
			}
		});


		element.parentElement.addEventListener(
			"touchmove",
			(e) => {
				if (e.touches.length === 2) {
					e.preventDefault();
					const currentScale = instance.getScale();

					if (currentScale <= 1) {
						instance.reset({ animate: true });
					}
				}
			},
			{ passive: false }
		);

		// 더블클릭으로 리셋
		element.parentElement.addEventListener("dblclick", () => {
			instance.reset();
		});

		// 줌 이벤트 리스너
		// panzoomchange 이벤트: scale에 따라 이미지 드래그 가능 여부 및 커서 제어
		element.addEventListener("panzoomchange", (event) => {
			const scale = event.detail.scale || instance.getScale();
			element.dataset.panzoomScale = scale; // scale 추적 업데이트
			// scale이 1일 때만 드래그 가능, 확대 상태에서는 panzoom으로 이동
			if (scale <= 1) {
				element.setAttribute("draggable", "true");
				// 커서를 default로 변경 (드래그 가능 상태)
				if (instance.setOptions) {
					instance.setOptions({ 
						disablePan: true, // 확대하지 않았을 때는 pan 완전 비활성화
						cursor: "default" // 드래그 가능한 커서
					});
				}
				element.style.cursor = "default";
			} else {
				element.setAttribute("draggable", "false");
				// 커서를 move로 변경 (pan 가능 상태)
				if (instance.setOptions) {
					instance.setOptions({ 
						disablePan: false, // 확대했을 때는 pan 활성화
						cursor: "move" // 이동 가능한 커서
					});
				}
				element.style.cursor = "move";
			}
			// 사용자 정의 콜백 호출
			if (this.options.onZoomChange) {
				this.options.onZoomChange(event.detail, element);
			}
		});

		// 드래그 시작 시 panzoom의 pan 동작 방지
		element.addEventListener("dragstart", (event) => {
			const scale = instance.getScale();
			// 확대하지 않았을 때만 드래그 허용
			if (scale <= 1) {
				// 드래그 허용 (기본 동작 유지)
				// panzoom의 이벤트가 방해하지 않도록 stopPropagation
				event.stopPropagation();
				return true;
			} else {
				// 확대 상태에서는 드래그 방지
				event.preventDefault();
				event.stopPropagation();
				return false;
			}
		}, true); // capture phase에서 먼저 처리

		if (this.options.onZoomStart) {
			element.addEventListener("panzoomstart", (event) => {
				this.options.onZoomStart(event.detail, element);
			});
		}

		if (this.options.onZoomEnd) {
			element.addEventListener("panzoomend", (event) => {
				this.options.onZoomEnd(event.detail, element);
			});
		}
	}

	// 특정 요소에 대한 인스턴스 가져오기
	getInstance(element) {
		return this.instances.get(element);
	}

	// 모든 인스턴스에 대해 작업 수행
	_executeOnAll(action) {
		this.instances.forEach((instance) => action(instance));
	}

	// 공개 메서드들 - 모든 인스턴스에 적용
	zoomIn(options = {}) {
		this._executeOnAll((instance) => instance.zoomIn(options));
	}

	zoomOut(options = {}) {
		this._executeOnAll((instance) => instance.zoomOut(options));
	}

	reset(options = {}) {
		this._executeOnAll((instance) => instance.reset(options));
	}

	// 특정 요소에 대한 메서드들
	zoomInElement(element, options = {}) {
		const instance = this.getInstance(element);
		if (instance) instance.zoomIn(options);
	}

	zoomOutElement(element, options = {}) {
		const instance = this.getInstance(element);
		if (instance) instance.zoomOut(options);
	}

	resetElement(element, options = {}) {
		const instance = this.getInstance(element);
		if (instance) instance.reset(options);
	}

	zoomElement(element, scale, options = {}) {
		const instance = this.getInstance(element);
		if (instance) instance.zoom(scale, options);
	}

	panElement(element, x, y, options = {}) {
		const instance = this.getInstance(element);
		if (instance) instance.pan(x, y, options);
	}

	getScale(element) {
		const instance = this.getInstance(element);
		return instance ? instance.getScale() : null;
	}

	getPan(element) {
		const instance = this.getInstance(element);
		return instance ? instance.getPan() : null;
	}

	// 모든 인스턴스 제거
	destroyAll() {
		this._executeOnAll((instance) => instance.destroy());
		this.instances.clear();
	}

	// 특정 요소의 인스턴스 제거
	destroyElement(element) {
		const instance = this.getInstance(element);
		if (instance) {
			instance.destroy();
			this.instances.delete(element);
		}
	}

	// 옵션 설정
	setOptions(options = {}) {
		this.options = { ...this.options, ...options };
		this._executeOnAll((instance) => instance.setOptions(options));
	}
}
