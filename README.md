# Customed Panzoom

Panzoom 라이브러리를 커스터마이징한 매니저 클래스로, 확대 상태에 따라 이미지 드래그와 pan/zoom 기능을 자동으로 전환합니다.

## 주요 기능

- ✅ **확대 상태 자동 감지**: scale에 따라 드래그/pan 모드 자동 전환
- ✅ **드래그 지원**: 확대하지 않았을 때 (scale = 1) 이미지를 드래그하여 다른 앱으로 이동 가능
- ✅ **Pan/Zoom 지원**: 확대했을 때 (scale > 1) 마우스로 이미지 이동 및 휠로 확대/축소
- ✅ **커서 자동 변경**: 확대 상태에 따라 커서 자동 변경 (default ↔ move)
- ✅ **다중 요소 지원**: 여러 이미지 요소를 한 번에 초기화 가능
- ✅ **이벤트 콜백**: zoom/pan 시작/변경/종료 시점에 콜백 함수 제공
- ✅ **이동속도 개선**: 확대 시 이동속도 계산 로직 개선 (scale로 나누는 로직 제거)

## 커스터마이징 사항

### PanzoomManager.js
- 확대 상태에 따른 드래그/pan 모드 자동 전환
- `handleStartEvent` 오버라이드로 드래그 허용
- scale에 따른 `disablePan` 및 커서 동적 변경
- 초기 상태에서 드래그 가능하도록 설정

### panzoom.min.js (수정)
- **확대 시 이동속도 개선**: 속도 계산 시 scale로 나누는 로직 제거
  - 커밋: `840eb15e7818c14`
  - 확대 상태에서 이미지 이동 시 더 자연스러운 속도로 동작

## 설치

```html
<!-- Panzoom 라이브러리 (커스터마이징 버전) -->
<script src="panzoom.min.js"></script>

<!-- PanzoomManager -->
<script src="PanzoomManager.js"></script>
```

## 사용법

### 기본 사용법

```javascript
// 단일 이미지 초기화
const imgElement = document.getElementById('myImage');
const manager = new PanzoomManager();
manager.initSingle(imgElement);

// 여러 이미지 한 번에 초기화
const manager = new PanzoomManager();
manager.initAll('.zoomable-image');
```

### 옵션 설정

```javascript
const manager = new PanzoomManager({
    maxScale: 3,           // 최대 확대 배율
    minScale: 1,           // 최소 축소 배율
    startScale: 1,         // 초기 배율
    panOnlyWhenZoomed: true, // 확대 상태에서만 이동 가능
    cursor: "default",      // 초기 커서 (확대하지 않았을 때)
    // ... 기타 옵션
});

manager.initSingle(imgElement);
```

### 동작 방식

1. **초기 상태 (scale = 1)**
   - 이미지 드래그 가능 (`draggable="true"`)
   - 커서: `default`
   - Pan 비활성화
   - 다른 앱으로 이미지 드래그 가능

2. **확대 상태 (scale > 1)**
   - Pan/Zoom 활성화
   - 커서: `move`
   - 드래그 비활성화 (`draggable="false"`)
   - **개선된 이동속도**: scale로 나누는 로직 제거로 더 자연스러운 이동

3. **다시 축소 (scale = 1)**
   - 자동으로 드래그 모드로 복원

### 이벤트 콜백

```javascript
const manager = new PanzoomManager({
    onZoomChange: (detail, element) => {
        console.log('Zoom changed:', detail.scale);
    },
    onZoomStart: (detail, element) => {
        console.log('Zoom started');
    },
    onZoomEnd: (detail, element) => {
        console.log('Zoom ended');
    },
    onPanStart: (detail, element) => {
        console.log('Pan started');
    },
    onPanChange: (detail, element) => {
        console.log('Pan changed');
    },
    onPanEnd: (detail, element) => {
        console.log('Pan ended');
    }
});
```

### API 메서드

```javascript
const manager = new PanzoomManager();
manager.initSingle(element);

// 줌 제어
manager.zoomInElement(element);           // 확대
manager.zoomOutElement(element);          // 축소
manager.zoomElement(element, 2.0);        // 특정 배율로 설정
manager.resetElement(element);            // 초기 상태로 리셋

// 이동 제어
manager.panElement(element, 100, 50);     // x, y 좌표로 이동

// 상태 확인
const scale = manager.getScale(element);   // 현재 배율
const pan = manager.getPan(element);       // 현재 이동 위치

// 제거
manager.destroyElement(element);          // 특정 요소 제거
manager.destroyAll();                     // 모든 요소 제거
```

## 옵션

| 옵션 | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `maxScale` | number | 3 | 최대 확대 배율 |
| `minScale` | number | 1 | 최소 축소 배율 |
| `startScale` | number | 1 | 초기 배율 |
| `step` | number | 1.0 | 줌 단계 |
| `panOnlyWhenZoomed` | boolean | true | 확대 상태에서만 이동 가능 |
| `disablePan` | boolean | false | 이동 비활성화 |
| `disableXAxis` | boolean | false | X축 이동 비활성화 |
| `disableYAxis` | boolean | false | Y축 이동 비활성화 |
| `cursor` | string | "default" | 마우스 커서 스타일 |
| `animate` | boolean | true | 애니메이션 사용 여부 |
| `duration` | number | 200 | 애니메이션 지속 시간 (ms) |
| `easing` | string | "ease-in-out" | 애니메이션 이징 함수 |
| `contain` | boolean | true | 요소가 컨테이너를 벗어나지 않도록 제한 |
| `overflow` | string | "visible" | 컨테이너의 overflow 설정 |
| `touch` | boolean | true | 터치 이벤트 활성화 |
| `touchAction` | string | "none" | 터치 액션 스타일 |
| `transformOrigin` | string | "center center" | 변환 기준점 |
| `onZoomStart` | function | null | 줌 시작시 콜백 |
| `onZoomChange` | function | null | 줌 변경시 콜백 |
| `onZoomEnd` | function | null | 줌 종료시 콜백 |
| `onPanStart` | function | null | 이동 시작시 콜백 |
| `onPanChange` | function | null | 이동 변경시 콜백 |
| `onPanEnd` | function | null | 이동 종료시 콜백 |

## 특징

- **자동 모드 전환**: 확대 상태에 따라 드래그/pan 모드를 자동으로 전환
- **사용자 경험 최적화**: 확대하지 않았을 때는 이미지를 드래그하여 다른 앱으로 이동 가능
- **확대 시 편의성**: 확대했을 때는 마우스로 이미지를 자유롭게 이동 가능
- **이동속도 개선**: 확대 상태에서 더 자연스러운 이동 속도 제공

## 변경 이력

### panzoom.min.js
- 확대 시 이동속도 개선 (속도 계산 시 scale로 나누는 로직 제거)

### PanzoomManager.js
- 확대 상태에 따른 드래그/pan 모드 자동 전환 기능 추가
- `handleStartEvent` 오버라이드로 드래그 허용 로직 구현
- scale에 따른 커서 및 pan 설정 동적 변경
- 초기 상태에서 드래그 가능하도록 설정

## 의존성

- [Panzoom](https://github.com/timmywil/panzoom) - 원본 Panzoom 라이브러리

## 라이선스

이 프로젝트는 MIT License를 따릅니다.

### 원본 라이선스 (panzoom.min.js)

```
MIT License

Copyright (c) 2016-2019 Timmy Willison and other contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

**원본 라이브러리**: [Panzoom by Timmy Willison](https://github.com/timmywil/panzoom)

### PanzoomManager.js

PanzoomManager.js는 새로 작성된 코드로, 동일하게 MIT License를 따릅니다.
