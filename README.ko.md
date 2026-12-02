<p align="center">
  <img src="docs/media/logo.png" alt="C3D Reader 로고" width="160">
</p>

<h1 align="center">C3D Reader</h1>

<p align="center"><strong>움직임을 탐색하고, 데이터를 살펴보세요.</strong></p>

<p align="center"><a href="README.md">简体中文</a> · <a href="README.zh-TW.md">繁體中文</a> · <a href="README.en.md">English</a> · <a href="README.ja.md">日本語</a> · 한국어 · <a href="README.es.md">Español</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.ru.md">Русский</a></p>

<p align="center">
  <a href="https://github.com/SourorangeChen/C3D_Reader/stargazers"><img alt="stars" src="https://img.shields.io/github/stars/SourorangeChen/C3D_Reader?style=flat&label=stars&color=007ec6"></a>
  <a href="https://github.com/SourorangeChen/C3D_Reader/releases/latest"><img alt="version" src="https://img.shields.io/github/v/release/SourorangeChen/C3D_Reader?style=flat&label=version&color=007ec6"></a>
  <a href="LICENSE"><img alt="license" src="https://img.shields.io/github/license/SourorangeChen/C3D_Reader?style=flat&label=license&color=007ec6"></a>
  <img alt="platform" src="https://img.shields.io/badge/platform-macOS%20%7C%20browser-e05d44?style=flat">
</p>

![C3D Reader 개요: 3D 마커, 동기화된 신호와 이벤트, 원본 해상도 CSV 내보내기를 갖춘 로컬 C3D 모션 작업 공간](docs/media/overview.en.png)

[Mokka](https://biomechanical-toolkit.github.io/mokka/)에서 영감을 받은 로컬 C3D 모션 캡처 뷰어로, Vicon 기록, 보행 측정 데이터, 생체역학 데이터를 살펴보기 위해 만들었습니다. 측정 파일을 열어 3D 마커와 동기화된 신호를 확인하고, 보행 이벤트 사이를 이동하며, 원본 해상도의 CSV 데이터를 내보낼 수 있습니다. macOS 데스크톱 앱과 로컬 브라우저 버전을 제공합니다. 인터페이스는 간체 중국어와 영어를 지원합니다.

[macOS용 다운로드](https://github.com/SourorangeChen/C3D_Reader/releases/latest) · [시작하기](#시작하기) · [개발](#개발-및-테스트)

## 데모

생성된 합성 보행 예제만 사용해 실제 인터페이스에서 녹화했습니다: 3D 재생 → 뷰와 마커 궤적 → 합성 힘·EMG 신호 → 보행 이벤트 탐색 → CSV 내보내기 → 테마 / 언어 설정 → 패널 크기 조절.

예제는 `backend/demo.py`가 생성합니다. 성인 신체 비율과 일반적인 보행 타이밍을 본뜬 전신 모델에 Plug-in Gait 방식 마커 39개를 붙였으며, 선 자세에서 걷기 시작해 약 5.5 m의 바닥을 가로지른 뒤 속도를 줄여 멈춥니다. 따라서 위치 그래프는 주기적인 파형을 반복하지 않고 계단식으로 증가합니다. 디딘 발은 착지한 자리에서 미끄러지지 않고 그대로 머뭅니다. 골반은 각 입각기 다리 위에서 올라가고, 좌우로 흔들리며, 회전합니다. 발은 발뒤꿈치 닿기(heel strike)에서 발바닥 닿기, 발뒤꿈치 들기, 밀기(push-off)로 이어지고, 무릎은 유각기에 약 60° 굽혀지며, 팔은 다리와 반대로 흔들립니다. 좌우는 대칭이 아니며, 걸음 길이, 발 들림 높이(foot clearance), 팔 흔들기, 분당 걸음 수(cadence)가 활보마다 조금씩 다르고, 진행 경로도 완전히 곧거나 고르지 않습니다. 서 있는 동안 각 발은 체중의 약 절반을 지지하며, 하중과 EMG는 걸음마다 다릅니다. 100 Hz로 800 프레임이며, 1000 Hz 아날로그 채널 4개가 있습니다. 움직임, 힘, EMG, COM, 이벤트는 모두 설명을 위해 생성한 데이터로, 실제 사람을 측정한 것이 아니며 임상적 의미가 없습니다. 3D 연결선은 마커 라벨에서 추론한 표시 보조 요소입니다.

![3D 재생, 채널 선택, 이벤트 탐색, CSV 내보내기를 보여 주는 C3D Reader 데모](docs/media/demo.gif)

[더 선명한 MP4 버전 보기](https://github.com/SourorangeChen/C3D_Reader/raw/refs/heads/main/docs/media/demo.mp4). 데모는 브라우저 버전으로 녹화했으며, 데스크톱 앱도 같은 데이터 작업 화면을 사용합니다. 현재 미디어에는 합성 예제만 들어 있으며, 참가자의 움직임, 측정 파형, 원본 영상, 측정 파일은 포함되어 있지 않습니다.

## 기능

- 3D 마커 재생, 궤도 회전, 이동, 확대/축소, 정면 / 측면 / 상단 뷰, Z-up / Y-up 전환.
- 마커 선택, 표시 여부, 라벨, 그리고 선택한 마커의 직전 1.5초를 보여 주는 궤적.
- 일반적인 Plug-in Gait 라벨에서 추론한 연결선. Vicon 모델 좌표점은 선택적으로 숨길 수 있습니다.
- XYZ 그래프, 관절 각도 / 힘 / 모멘트 / 파워 등의 모델 출력, EMG / IMU 채널을 포함한 아날로그 신호.
- 동기화된 타임라인, 원본 프레임 번호, 0.1×–2× 재생, 반복 재생, 이벤트 탐색, 관찰 구간.
- 좌 / 우 발뒤꿈치 닿기(heel strike)와 발가락 떼기(toe off)를 수동으로 표시(키 1–4). 기록은 수정하지 않고 C3D 옆의 `<trial>.events.json`에 저장하며, 이벤트를 CSV로 내보낼 수 있습니다.
- Vicon과 함께 보는 로컬 동영상과 번호가 매겨진 이미지 시퀀스. macOS 자동 동작 매칭, 수동 앵커, COM 정렬 JSON, 타임스탬프 기준점, 기존 영상 신호에 대한 상관 탐색을 지원합니다.
- 그룹, 차원, 원시 값을 보여 주는 C3D 파라미터 인스펙터. 3D 뷰에 포스 플레이트 윤곽을 표시합니다.
- CSV 내보내기는 기본적으로 현재 파일의 모든 포인트를 포함하며, 모델 출력과 원본 COM도 들어갑니다. COM / 바닥 투영, 선택한 채널 또는 모든 아날로그 채널, 그리고 전체 기록 또는 현재 프레임 범위를 고를 수 있습니다.
- 폴더 단위 CSV 내보내기: 모든 포인트 / 모델 채널과 아날로그 채널을 원본 해상도로 내보내며, 진행률 표시, 취소, 실패 목록(manifest)을 제공합니다.
- 다크 / 라이트 / 시스템 테마와 중국어 / 영어 설정. 자동으로 저장됩니다.
- 툴팁: 버튼이나 옵션 위에 포인터를 올려 두면 이름, 기능, 단축키를 보여 주고, 비활성화된 컨트롤은 사용할 수 없는 이유를 알려 줍니다. 키보드 포커스로도 표시됩니다.
- **Auto trim**(자동 트림): 시작과 끝에서 마커가 빠진 프레임을 건너뛰고 그 사이 구간만 재생합니다.
- 더 넓어진 기본 3D 영역, 그리고 양쪽 사이드 패널과 3D / 신호 분할 영역의 드래그 가능한 구분선. 크기는 기억됩니다.
- 채널이 255개를 넘는 측정 데이터를 위한 Vicon 분할 라벨, 단위, 스케일, 오프셋 파라미터 지원.
- 수백 MB 규모의 측정 데이터를 위한 메모리 매핑 읽기와 500프레임 단위 전송 블록.
- 재현 가능한 합성 보행 데모. 실험 기록 없이도 앱을 사용해 볼 수 있습니다.

## 시작하기

### macOS 데스크톱 앱(권장)

[Releases](https://github.com/SourorangeChen/C3D_Reader/releases)에서 `C3D-Reader-0.4.6-macOS-arm64.dmg`를 내려받습니다. 디스크 이미지를 더블 클릭하고 **C3D Reader.app**을 **Applications**(응용 프로그램) 바로 가기로 드래그한 다음, 응용 프로그램 폴더에서 실행합니다. 설치 후에는 디스크 이미지를 추출합니다. ZIP 압축 파일도 제공합니다. 현재 빌드는 **Apple Silicon(M1 / M2 / M3 / M4 이후) 및 macOS 14 이상**이 필요합니다. Intel Mac용 빌드는 제공하지 않습니다.

데스크톱 앱에는 Python, 읽기 엔진, Chromium, 프런트엔드 에셋이 포함되어 있습니다. Python이나 Node.js를 설치하거나, 인터넷에 연결하거나, 웹 서비스를 직접 시작할 필요가 없습니다.

- `.c3d` 파일을 앱 창에 끌어다 놓으면 열립니다. 기록은 업로드하거나 복사하지 않고 원래 위치에서 읽습니다.
- **打开 C3D (Open C3D)** 버튼을 클릭하거나 **⌘O** 키를 누르면 macOS 기본 대화상자에서 파일을 선택할 수 있습니다.
- Finder의 **Open With**(다음으로 열기)로 열거나, Dock 아이콘에 끌어다 놓거나, 앱이 실행되기 전에 기록을 열 수도 있습니다. 앱이 목록에 아직 없으면 **Open With → Other…**(다음으로 열기 → 기타…)를 선택한 뒤 C3D Reader를 고릅니다.
- **打开文件夹 (Open folder)** 버튼을 클릭하거나 **⌘⇧O** 키를 누르면 기록이 있는 폴더를 탐색할 수 있습니다.
- 왼쪽 아래의 **Settings** 버튼을 클릭하거나 **⌘,** 키를 눌러 테마와 인터페이스 언어를 선택합니다.
- 파일 패널의 오른쪽 가장자리, 인스펙터의 왼쪽 가장자리, 또는 3D와 신호 사이의 구분선을 드래그합니다. 구분선을 더블 클릭하면 초기화됩니다. 구분선에 포커스를 둔 상태에서 화살표 키로 크기를 조절하거나 Enter 키로 초기화할 수 있으며, Settings에서 전체 레이아웃을 초기화할 수 있습니다.
- **Batch export CSV → Start export** 순서로 클릭한 다음 ZIP을 내려받습니다. 큰 파일을 처리하는 동안 포인트 / 아날로그 변환의 프레임 진행률, ZIP 진행률, 경과 시간이 갱신됩니다. 인터페이스를 닫거나 새로 고친 경우 대화상자를 다시 열면 작업에 다시 연결됩니다.
- 앱을 종료하거나 마지막 창을 닫으면 로컬 읽기 서비스가 자동으로 중지됩니다.

현재 빌드는 **ad-hoc 서명만 되어 있으며, Apple Developer ID 서명이나 공증(notarization)은 거치지 않았습니다**. 로컬에서 빌드한 사본은 바로 실행할 수 있지만, 다른 Mac에 내려받은 사본은 Gatekeeper가 차단할 수 있습니다. 프로젝트를 신뢰한다면 macOS **Privacy & Security**(개인정보 보호 및 보안)에서 **Open Anyway**(그래도 열기)로 실행을 허용합니다. 시스템 보안 검사를 끄지 마십시오.

![합성 보행 예제를 띄운 C3D Reader macOS 데스크톱 애플리케이션](docs/desktop.jpg)

### 소스에서 브라우저 버전 실행

최초 프런트엔드 빌드에는 **Python 3.9 이상**과 **Node.js 22.12 이상 또는 24 이상**이 필요합니다. 의존성을 설치할 때는 인터넷 연결이 필요합니다. 빌드가 끝나면 글꼴, 인터페이스, 데이터 처리가 모두 CDN 없이 로컬에서 실행됩니다.

```sh
git clone https://github.com/SourorangeChen/C3D_Reader.git
cd C3D_Reader
python3 run.py
```

먼저 아래 개발 항목의 설명대로 `c3d-reader` Conda 환경을 만듭니다. 실행 스크립트는 이 환경을 사용해 누락된 Python 의존성을 설치하고, 프런트엔드를 빌드한 뒤, [http://127.0.0.1:8000](http://127.0.0.1:8000)을 엽니다. **打开文件夹 (Open folder)** 버튼을 클릭하고 `.c3d` 파일이 들어 있는 폴더 경로를 붙여 넣습니다. macOS에서는 Finder에서 폴더를 선택하고 **⌥⌘C** 키를 누르면 경로가 복사됩니다.

macOS의 소스 체크아웃에서는 `Start C3D Reader.command`를 더블 클릭해도 됩니다. Windows에서는 Python과 Node.js를 설치한 뒤 `start.bat`을 실행합니다.

추가 실행 옵션:

```sh
python3 run.py --data "/path/to/Vicon"
python3 run.py --port 8001 --no-browser
python3 run.py --rebuild
```

서비스를 중지하려면 프로그램이 실행 중인 터미널에서 **Ctrl+C** 키를 누릅니다. 기본적으로 `127.0.0.1`에서만 수신합니다. 외장 드라이브의 기록을 읽는 동안에는 드라이브를 연결된 상태로 유지하십시오.

## 조작법

| 동작                         | 방법                                                                                                   |
| ---------------------------- | ------------------------------------------------------------------------------------------------------ |
| 궤도 회전 / 이동 / 확대·축소 | 왼쪽 드래그 / 오른쪽 드래그 / 스크롤 휠                                                                |
| 채널 선택                    | 왼쪽의 마커, 모델, 아날로그 탭을 사용하거나 3D 마커를 클릭                                             |
| 재생 / 일시 정지             | Space                                                                                                  |
| 프레임 이동                  | ← / →, Shift를 누르고 있으면 10프레임씩 이동                                                           |
| 구간 경계로 이동             | Home / End                                                                                             |
| 특정 샘플로 이동             | 그래프나 이벤트 마커를 클릭하거나 원본 프레임 번호를 입력                                              |
| 보행 이벤트 표시             | 1 / 2는 좌 / 우 발뒤꿈치 닿기, 3 / 4는 좌 / 우 발가락 떼기. 다시 누르면 제거, ⌘Z로 실행 취소           |
| 현재 파일 내보내기           | **Export CSV** 클릭. 기본값으로 모든 포인트와 전체 기록이 선택되며, 필요하면 현재 프레임 범위를 선택 |

### 동영상 및 이미지 시퀀스 동기화(0.4.0 이상)

1. C3D 파일을 열고 **Video sync** 버튼을 클릭한 다음, 한 기록에 해당하는 동영상 하나 또는 번호가 매겨진 이미지를 가져옵니다. 드래그 앤 드롭도 지원합니다. MP4 / MOV / WebM은 브라우저 코덱 지원 여부에 따라 달라지며, JPG / PNG / WebP / BMP 이미지를 지원합니다.
2. 이미지 파일 이름은 `frame_000123.jpg`처럼 원본 프레임 번호로 끝나야 합니다. 기록의 FPS를 입력하고, 파일 이름이 0부터 시작하는지 1부터 시작하는지 선택합니다. 가변 프레임 레이트인 경우 `frame,video_pts_s` CSV를 가져옵니다. 이 CSV의 frame 열은 항상 0부터 시작하는 원본 프레임 번호를 사용합니다. 누락된 이미지는 빈 구간으로 남습니다.
3. **0.4.1부터 macOS 앱은 가져오기 후 움직임을 자동으로 인식해 현재 Vicon 관찰 구간과 매칭하고, 신뢰할 수 있는 오프셋을 적용합니다**(**Automatic alignment**). 이미지는 먼저 FPS 또는 PTS가 필요합니다. 진행 상황은 동영상의 경우 **Determine lag from one trial** 아래에, 이미지의 경우 **Automatic motion alignment** 아래에 표시됩니다. 매칭이 약하거나 모호하면 적용하지 않으며, 앱은 오프셋 0을 정렬된 상태로 간주하지 않습니다. 관찰 구간이나 피험자 위치를 조정한 뒤 다시 시도하거나 **Manual alignment**로 전환합니다. 타임라인에서 C3D 프레임으로 이동하고, 미디어에서 같은 순간을 찾은 다음 **Apply manual alignment** 버튼을 클릭합니다. 나중에 변경하려면 **Adjust alignment** 버튼을 사용합니다. 겹치는 구간은 기존 타임라인으로 재생, 감속, 반복 재생, 프레임 단위 이동을 할 수 있습니다.
4. **More alignment options** 항목을 펼치고 **Import result / time offset** 버튼을 클릭하면 **Time alignment** 대화상자가 열립니다. 수동 오프셋, 시간대 정보가 있는 기록 타임스탬프, COM 정렬 결과, 계산된 영상 신호 CSV를 이용한 지연(lag) 추정을 지원합니다. COM은 `overall_lag_s`에 선택한 트라이얼의 `timestamp_only_start_s`를 더해 사용합니다. 공유 지연 값이 없으면 `accepted` 트라이얼만 보정값의 중앙값에 반영됩니다.
5. **Save current alignment** 버튼은 측정/미디어 정보, 타이밍, 신호 탐색 근거를 담은 JSON을 내려받습니다. 0.4.5부터 macOS에서 동영상을 가져올 때마다 선택한 기준 트라이얼과 관찰 구간만으로 지연을 결정합니다. 다른 트라이얼은 개별 인식이나 매칭 없이 그 지연을 그대로 공유합니다. 트라이얼을 바꿔도 기록과 지연은 유지됩니다. 다른 트라이얼을 선택하고 **Recalculate lag using this trial** 버튼을 사용하면 공유 지연을 교체합니다. 기준 트라이얼을 신뢰할 수 없으면 모든 트라이얼이 정렬되지 않은 상태로 남습니다. 따로 캡처한 트라이얼은 각각 프레임 번호가 새로 시작되므로, 각 C3D 옆의 `.xcp`에서 캡처 시작 시각을 읽어 그 차이만큼 각 트라이얼의 오프셋을 이동합니다. 동영상에 비슷한 동작이 여러 번 나와 기준 매칭이 하나로 정해지지 않으면, 최대 두 개의 다른 트라이얼을 각 후보가 예측한 위치에서 매칭하고, 이들이 모두 분명하게 일치할 때만 후보를 채택합니다. `.xcp`가 없는 트라이얼은 하나의 연속 캡처에서 잘라 낸 것으로 간주합니다. 일부 트라이얼에만 `.xcp`가 없으면 해당 트라이얼은 공유 대상에서 제외됩니다. 앱을 다시 시작한 후에는 저장한 JSON을 가져오기 전에 원래 미디어와 이미지 FPS / PTS 설정을 먼저 선택합니다.

규칙은 `video PTS = timestamp baseline + shared offset + relative C3D time`이며, 오프셋이 양수이면 더 뒤의 동영상 프레임을 선택합니다. 고정 FPS를 가정하지 않고 동영상 표시 시간(presentation time)이 Vicon 재생을 이끕니다. 자동 매칭은 로컬 Apple Vision 관측과 COM에서 착안한 관절 투영 피팅을 사용하며, 뷰어의 보조 동기화를 위한 것이지 공식 COM/PCT 검증이 아닙니다. 어깨/엉덩이/무릎/발목 채널과 2–60초 길이의 관찰 구간이 필요합니다. 가림, 반복 동작, 여러 사람의 등장으로 신뢰할 수 있는 매칭이 불가능할 수 있으므로 육안 확인은 여전히 필요합니다. 클럭 드리프트 보정은 없습니다. 브라우저 모드에서는 수동, COM JSON, CSV 정렬을 사용할 수 있습니다. 미디어는 로컬에만 머뭅니다. 자세한 내용은 [동기화 세부 사항](docs/media-sync.md)을 참고하십시오. 0.4.5는 동영상 동기화가 포함된 첫 공개 릴리스입니다. 수동, COM JSON, CSV 방식은 0.4.0에서, macOS 자동 동작 매칭은 0.4.1에서 추가되었고, 0.4.5부터는 기준 트라이얼 하나가 결정한 지연을 다른 트라이얼이 공유합니다. 0.3.4 이하 버전에는 동영상 동기화가 없습니다.

### 한 파일의 모든 포인트와 COM 내보내기

메인 작업 화면에서 **Export CSV** 버튼을 클릭합니다. 기본값이 **all points and the full recording**(모든 포인트와 전체 기록)이므로 마커를 하나씩 내보낼 필요가 없습니다. 각 포인트 CSV는 프레임마다 한 행이며, X / Y / Z / 잔차(residual) 열과 원본 라벨, 단위, 프레임 번호, 상대 시간을 포함합니다. 채널 검색, 숨긴 마커, 그래프 다운샘플링은 내보내기 범위에 영향을 주지 않습니다.

**Export contents**에서는 **COM and floor projections only**, **Selected channel**, **All analog channels** 옵션도 선택할 수 있습니다. **Export range**는 현재 프레임 범위로 바꿀 수 있습니다.

COM은 원본 C3D에서 `CentreOfMass`, `CenterOfMass`, `COM` 또는 이에 대응하는 `Floor` 변형 이름의 채널을 그대로 읽으며, 피험자 접두사, 대소문자 차이, 공백, 밑줄을 허용합니다. 3D COM과 바닥 투영은 별개로 유지됩니다. 투영 규칙은 [Vicon Plug-in Gait 참조 가이드](https://help.vicon.com/download/attachments/406490967/Plug-in%20Gait%20Reference%20Guide.pdf)를 참고하십시오. 리더는 COM을 다시 계산하거나 마커 평균으로 대체하지 않습니다. COM이 없으면 명시적으로 알려 줍니다. COM으로 인식되지 않는 사용자 지정 이름의 채널도 **All points**에 그대로 포함됩니다.

### 일괄 CSV 구조

내보내기에는 파일 검색, 선택한 채널, 프레임 범위와 관계없이 현재 폴더의 모든 `.c3d` / `.C3D` 파일이 포함됩니다. 하위 폴더는 탐색하지 않습니다. 성공한 기록마다 ZIP 안에 번호가 붙은 별도 폴더가 만들어집니다.

- `points.csv`: 모든 마커와 모델 출력의 X / Y / Z / 잔차. 원본 프레임 번호와 상대 시간을 포함합니다.
- `analog.csv`: 모든 아날로그 채널의 전체 샘플. 아날로그 채널이 없는 기록에서는 생략됩니다.
- 루트의 `manifest.json`: 원본 파일 이름, 프레임 범위, 채널 단위, 샘플링 레이트, 실패한 파일. 잘못되었거나 읽을 수 없는 기록이 있어도 다른 파일 처리는 계속됩니다.

일괄 작업은 한 번에 하나만 실행됩니다. 임시 CSV와 ZIP은 로컬 임시 디렉터리에 저장됩니다. 완료된 ZIP은 30분 동안 내려받지 않거나, 다른 일괄 작업을 시작하거나, 앱을 종료하면 삭제됩니다. 패키징에는 임시 디스크 여유 공간이 필요합니다. 내보낸 파일 이름과 채널 라벨은 원본 데이터를 그대로 유지하며, 내보내기 과정에서 기록이 익명화되지 않습니다.

## 데이터 규칙과 범위

- **시간은 첫 프레임을 기준으로 0초부터 시작합니다.** 프레임 번호는 원본 번호 체계를 유지합니다. 이벤트는 C3D 측정 시간에서 원본 프레임 번호로 변환됩니다. 구간 경계는 인터페이스와 CSV 내보내기 모두에서 양 끝을 포함합니다.
- 포인트 좌표는 파일에 선언된 단위를 유지합니다. 3D 렌더러만 `mm` / `cm` / `m`를 장면 단위인 미터로 변환합니다. 모델 출력은 각각의 `ANGLE_UNITS`, `FORCE_UNITS` 등 관련 파라미터를 따릅니다.
- 아날로그 값은 `(raw − OFFSET) × SCALE × GEN_SCALE`로 계산합니다. 이 변환은 부동소수점 파일에도 적용됩니다.
- 누락된 마커는 3D 뷰에서 생략되고 그래프 선이 끊깁니다. CSV 좌표는 빈칸이며 잔차는 −1입니다.
- 그래프는 극값을 보존하는 표시용 다운샘플링을 사용하고, 표시되는 각 샘플의 실제 타임스탬프를 씁니다. CSV 내보내기는 모든 샘플을 유지합니다. 그래프 호버 정보는 가장 가까운 표시 샘플을 사용하며, 커서 시간과 각 곡선의 실제 샘플 시간을 따로 보여 줍니다. 누락된 샘플은 누락된 상태로 남습니다.
- 마커 연결선은 일반적인 라벨에 기반한 시각적 보조 요소이며, 피팅된 골격 모델이 아닙니다. 포스 플레이트는 현재 윤곽만 표시하며, 원시 힘과 모멘트 채널은 아날로그 그래프에서 확인할 수 있습니다. **COP / GRF 계산은 구현되어 있지 않습니다.**
- Intel / IEEE 리틀 엔디언과 MIPS 빅 엔디언 형식의 부동소수점 및 정수 저장 방식을 지원합니다. DEC / VAX 파일은 지원하지 않는 형식이라는 오류를 명시적으로 표시합니다. 로컬 실험 검증은 Intel 부동소수점 파일을 대상으로 했고, 정수 파일은 합성 회귀 테스트로 검증했습니다. MIPS는 아직 실제 기록으로 검증하지 않았습니다.
- C3D 편집이나 쓰기, VSK / VST 모델 가져오기, 측정 데이터 병합, 일반 신호 처리, 임상 해석은 포함되지 않습니다. 확장 가능한 읽기·검사 도구가 목표이며, 아직 Mokka를 완전히 대체하지는 못합니다.

## 개인정보 보호

기록 업로드, 원격 측정(telemetry), 원격 분석은 없습니다. 브라우저 버전은 폴더 설정을 `~/.config/c3d-reader/settings.json`에, 인터페이스 환경설정을 브라우저 로컬 스토리지에 저장합니다. 데스크톱 앱의 폴더 설정, 인터페이스 환경설정(`preferences.json`), 시작 로그는 `~/Library/Application Support/c3d-reader/`에 저장되며, 최근 파일 기록은 macOS가 관리합니다. 설정 디렉터리를 바꾸려면 `C3D_READER_CONFIG_DIR`을 설정합니다. 실험 기록은 저장소에 복사되지 않습니다. 기본 `.gitignore`는 C3D 기록, Vicon 캘리브레이션 / 모델 파일, CSV 내보내기 결과, 설정, 빌드 산출물, 로컬 테스트 출력을 제외합니다.

공개된 검증 통계와 내장 예제는 `backend/demo.py`가 생성한 합성 데이터를 사용합니다. 현재 README의 모든 스크린숏, GIF, MP4는 합성 예제를 사용하며, 원본 기록, 영상, 캘리브레이션 파일은 배포하지 않습니다. 녹화 도구는 기본적으로 내장 합성 예제만 엽니다. 실제 기록을 보여 주려면 명시적으로 지정해야 하며, 이 경우 녹화 도구는 피험자 이름을 제거해 이름을 바꾼 사본으로 파일을 열고, 매 캡처 전에 화면에 원본 파일 이름, 피험자 이름, 원본 폴더 이름이 보이지 않는지 확인합니다. 데스크톱 빌드는 서명 전에 의존성 설치 기록과 로컬 출처 메타데이터를 제거한 뒤, 파일, 압축된 내용, 고정(frozen) Python 모듈에 빌드한 사람의 소스/홈 경로, 일반적인 자격 증명 형식, 배포할 수 없는 파일이 있는지 검사합니다. 이 검사 단계가 수동 개인정보 검토를 대신하지는 않습니다. 현재 파일을 교체해도 이전 Git 커밋에 있는 미디어나 검증 통계는 지워지지 않습니다.

로컬 서비스는 직접 관리하는 신뢰할 수 있는 기기에서만 사용하십시오. 다중 사용자 인증이 없으며 공용 인터넷 배포를 위한 것이 아닙니다.

## 개발 및 테스트

```sh
conda create -n c3d-reader python=3.9 pip
conda activate c3d-reader
pip install -r requirements-dev.txt
npm ci
python -m pytest -q
npm run build
npx playwright install chromium
npm test
```

개발 시에는 백엔드와 프런트엔드를 각각 다른 터미널에서 실행합니다:

```sh
python -m uvicorn backend.app:app --host 127.0.0.1 --port 8000
npm run dev
```

Vite가 출력한 로컬 주소를 엽니다. Vite는 `/api`를 Python 서비스로 프록시합니다. 브라우저 테스트는 격리된 설정과 8011 포트를 사용하며, 개인 폴더 설정을 읽지 않습니다.

프로젝트 구조: `backend/acquisition.py`는 C3D 데이터와 스케일링을 처리하고, `backend/app.py`는 로컬 API를 제공합니다. `frontend/src/Viewer.tsx`는 Three.js 장면을 구현하고, `SignalPlot.tsx`는 신호를 그리며, `App.tsx`는 선택, 재생, 구간을 조율합니다. [아키텍처와 검증](docs/architecture.md) 및 [참고 문헌과 출처](docs/references.md)를 참고하십시오.

### 데스크톱 앱 빌드

Python, Node.js, Xcode Command Line Tools가 설치된 Apple Silicon Mac에서 빌드합니다:

```sh
conda create -n c3d-reader python=3.9 pip
conda activate c3d-reader
python -m pip install -r requirements-desktop.txt -r requirements-dev.txt
npm ci
npm run desktop:build
npm run test:desktop
C3D_TEST_APP="$PWD/release/mac-arm64/C3D Reader.app/Contents/MacOS/C3D Reader" npm run test:desktop
```

앱은 `release/mac-arm64/C3D Reader.app`에 생성됩니다. DMG, ZIP, SHA-256 체크섬도 `release/`에 있습니다. 프런트엔드는 Electron의 격리된 preload를 통해 네이티브 파일 경로를 얻고, PyInstaller가 Python 엔진을 패키징합니다. 데스크톱 전용 파일 열기 엔드포인트는 실행할 때마다 생성되는 비공개 토큰을 사용하며, 서비스는 임의의 루프백 포트에 바인딩됩니다. 빌드 범위와 테스트 결과는 [데스크톱 구현 및 검증](docs/desktop.md)을 참고하십시오.

데스크톱 테스트 모음의 자동 정렬 인수 테스트 두 개는 저장소 밖에 보관된 실제 기록이 필요하므로 기본적으로 건너뜁니다. 실행하려면 로컬 경로를 설정합니다: `C3D_SYNC_C3D`(C3D 파일)와 함께 `C3D_SYNC_VIDEO`(동영상) 또는 `C3D_SYNC_IMAGES`(번호가 매겨진 이미지 폴더).

## 라이선스

[MIT](LICENSE). 독립적으로 구현한 프로젝트이며, Mokka 또는 Biomechanical ToolKit 프로젝트와 관련이 없습니다.
