# abcd

압친(apchin) 카카오톡 테마 v2.0 배포용 저장소입니다. (제작: 코스트)

## 3.0 (새 디자인)

- iOS: [apchin-theme-v3.ktheme](https://github.com/DevToolXD/abcd/raw/refs/heads/claude/two-file-download-egi11f/downloads/apchin-theme-v3.ktheme)
- Android: [apchin-theme-v3.apk](https://github.com/DevToolXD/abcd/raw/refs/heads/claude/two-file-download-egi11f/downloads/apchin-theme-v3.apk) (패키지 `com.kakao.talk.theme.apchin3`, 2.0과 별개로 설치됨)
- 소스: `theme-src/` (`build.js`로 이미지 렌더링, `pack.py`로 ktheme/APK 묶기, `page.js`로 `index.html` 생성)

## 2.0 다운로드

| 플랫폼 | 파일 | 크기 | 링크 |
| --- | --- | --- | --- |
| Android | `apchin-theme-v2.apk` | 4.0 MB | [다운로드](https://github.com/DevToolXD/abcd/raw/refs/heads/claude/two-file-download-egi11f/downloads/apchin-theme-v2.apk) |
| iOS | `apchin-theme-v2.ktheme` | 460 KB | [다운로드](https://github.com/DevToolXD/abcd/raw/refs/heads/claude/two-file-download-egi11f/downloads/apchin-theme-v2.ktheme) |

파일은 `downloads/` 폴더에 있습니다. `index.html`은 두 파일을 받을 수 있는 간단한 다운로드 페이지로,
GitHub Pages를 켜면 그대로 링크로 쓸 수 있습니다.

## 적용 방법

- **Android**: APK 설치 → 카카오톡 → 설정 → 테마 → 압친 선택
  - 이전 버전이 이미 설치돼 있으면 **먼저 삭제**한 뒤 설치하세요 (서명이 달라 덮어쓰기 불가).
  - 설치 시 "출처를 알 수 없는 앱" 허용이 필요합니다.
- **iOS**: `.ktheme` 파일 저장 → 파일 앱에서 탭 → 공유 → 카카오톡으로 열기

## APK 수정 내역

처음 받은 APK는 Android에서 설치가 되지 않는 상태였습니다. 원인과 조치는 다음과 같습니다.

- **원인**: `resources.arsc`가 4바이트 경계에 정렬되지 않은 채 패키징됨 (데이터 오프셋 12226, 12226 % 4 = 2).
  `targetSdkVersion`이 35라 Android 11(API 30) 이상은 `resources.arsc`가 무압축 + 4바이트 정렬일 때만
  설치를 허용합니다. 조건 위반 시 `INSTALL_PARSE_FAILED_RESOURCES_ARSC_COMPRESSED`로 실패합니다.
  전체 무압축 항목 83개 중 62개가 정렬되지 않은, zipalign이 적용된 적 없는 빌드였습니다.
- **조치**: 모든 무압축 항목을 4바이트로 재정렬(`zipalign -p 4`와 동일한 처리)한 뒤 재서명했습니다.
  재정렬로 기존 v2 서명 블록이 무효화되므로 새 키로 다시 서명해야 했습니다.
- **결과**: 파일 내용은 그대로입니다. 115개 항목 모두 원본과 바이트 단위로 동일하며
  (`AndroidManifest.xml`, `classes*.dex`, `resources.arsc`, 리소스 전부), 정렬과 서명만 바뀌었습니다.

서명 정보:

- 서명 방식: APK Signature Scheme v2 (`minSdkVersion` 28이므로 v1 JAR 서명 불필요)
- 인증서: 자체 서명(self-signed) RSA 2048, SHA256withRSA
- SHA-256 지문: `12:70:1F:66:82:1E:BB:0B:FE:C9:3A:42:20:D6:2F:60:D2:2F:CB:D3:DF:C6:CF:5C:C9:C3:A1:88:3D:D0:96:F3`
- `apksig` `ApkVerifier` 검증 결과: `verified=true, v2=true` (API 28 기준)

패키지 정보: `com.kakao.talk.theme.apchin`, versionCode 144, minSdk 28, targetSdk 35

## 파일 체크섬 (SHA-256)

```
b271b839905a733aefcf077dbb6919c0b9ddd275cec95b3ad568b3f7cce8336d  apchin-theme-v2.apk
0cdeafe808fe166d7a23e80db72ea471f384b42fab5dbf70ab771cc95769c1c4  apchin-theme-v2.ktheme
```
