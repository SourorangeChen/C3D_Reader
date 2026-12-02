<p align="center">
  <img src="docs/media/logo.png" alt="C3D Reader logo" width="160">
</p>

<h1 align="center">C3D Reader</h1>

<p align="center"><strong>看見動作，讀懂資料。</strong></p>

<p align="center"><a href="README.md">简体中文</a> · 繁體中文 · <a href="README.en.md">English</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.es.md">Español</a> · <a href="README.fr.md">Français</a> · <a href="README.de.md">Deutsch</a> · <a href="README.pt-BR.md">Português</a> · <a href="README.ru.md">Русский</a></p>

<p align="center">
  <a href="https://github.com/SourorangeChen/C3D_Reader/stargazers"><img alt="stars" src="https://img.shields.io/github/stars/SourorangeChen/C3D_Reader?style=flat&label=stars&color=007ec6"></a>
  <a href="https://github.com/SourorangeChen/C3D_Reader/releases/latest"><img alt="version" src="https://img.shields.io/github/v/release/SourorangeChen/C3D_Reader?style=flat&label=version&color=007ec6"></a>
  <a href="LICENSE"><img alt="license" src="https://img.shields.io/github/license/SourorangeChen/C3D_Reader?style=flat&label=license&color=007ec6"></a>
  <img alt="platform" src="https://img.shields.io/badge/platform-macOS%20%7C%20browser-e05d44?style=flat">
</p>

![C3D Reader 簡介：本機 C3D 動作資料工作台，支援三維標記點、同步訊號與事件，以及全取樣率 CSV 匯出](docs/media/overview.zh-CN.png)

一款受 [Mokka](https://biomechanical-toolkit.github.io/mokka/) 啟發、在本機執行的 C3D 動作資料讀取工具，適用於 Vicon 動作擷取、步態分析與生物力學資料檢查。介面支援簡體中文與英文，提供 macOS 桌面應用程式與本機瀏覽器兩種執行方式，資料直接從本機磁碟讀取。

[下載 macOS 安裝檔](https://github.com/SourorangeChen/C3D_Reader/releases/latest) · [安裝與執行](#執行) · [開發與測試](#開發與測試)

## 示範

實際介面錄製，全部使用程式產生的合成步行範例：三維播放 → 視角與軌跡 → 合成力與肌電訊號 → 步態事件定位 → CSV 匯出 → 主題與語言設定 → 調整面板。

範例由 `backend/demo.py` 產生：一個依成年人身體比例與正常步態時序建模的全身骨架，39 個 Plug-in Gait 風格的標記點，先站立、起步，走過約 5.5 公尺的地面，再減速停下，因此位置曲線是一路前進的階梯狀，而不是重複的週期波。著地的腳固定在地面上，不會滑動。骨盆隨支撐腳起伏、側移與旋轉，足跟著地、全足放平、提踵蹬離，擺盪期屈膝約 60°，雙臂反向擺動。左右並不對稱，每一步的步長、抬腳高度、擺臂幅度與節奏都略有不同，行走路線也不是筆直等速的；站立時雙腳各承擔約一半體重，行走時每一步的受力與肌電都不同。共 800 個影格，標記點為 100 Hz，四個類比通道為 1000 Hz。動作、力、肌電、質心與事件皆為示範資料，並非取自任何人的擷取，也沒有臨床意義。三維連線是依標記點標籤推斷的觀察輔助。

![C3D Reader 操作示範：三維播放、切換通道、檢視事件與 CSV 匯出](docs/media/demo.gif)

[觀看清晰版 MP4](https://github.com/SourorangeChen/C3D_Reader/raw/refs/heads/main/docs/media/demo.mp4)。示範錄製自瀏覽器版，桌面版使用相同的資料工作台。目前的展示素材僅包含合成範例，不含真實受試者的動作、波形、原始影片或擷取檔案。

## 功能

- 3D 標記點播放、旋轉、平移、縮放、正面 / 側面 / 俯視方向、Z / Y 朝上切換。
- 標記點選取、顯示與隱藏、標籤、最近 1.5 秒的選取點軌跡。
- 依常用 Plug-in Gait 標籤推斷連線；可隱藏 Vicon 模型座標點。
- XYZ 曲線、關節角度 / 力 / 力矩 / 功率等模型輸出、EMG / IMU 等類比訊號。
- 同步時間軸、原始影格編號、0.1×–2× 播放、循環播放、事件跳格、觀察區間。
- 手動標記左 / 右 heel strike 與 toe off（按鍵 1–4）：儲存在 C3D 旁的 `<試驗名>.events.json`，不改動原始檔案，可匯出事件 CSV。
- 「自动截取」：去除開頭與結尾標記點不齊全的影格，只播放中間部分。
- 本機影片及依影格編號命名的圖片序列可與 Vicon 並排同步播放，macOS 桌面版可在匯入後自動辨識動作並對齊，另支援手動定點、COM 對齊 JSON、時間戳記基準及既有影片訊號的相關搜尋。
- C3D 參數檢查器，顯示參數群組、維度與原始值；顯示測力板幾何輪廓。
- CSV 預設一次匯出目前檔案的全部點位（含模型輸出及既有的 COM），也可單獨匯出 COM / 地面投影、目前通道或全部類比通道；可選擇完整擷取或觀察區間。
- 整個目錄批次匯出 CSV：全部點位 / 模型及類比通道，保留全取樣率，支援進度顯示、取消及失敗清單。
- 設定視窗：深色 / 淺色 / 跟隨系統主題，中英文切換，自動儲存。
- 懸停提示：游標在按鈕和選項上稍作停留，即顯示名稱、作用與快速鍵，停用的控制項會說明原因；以鍵盤聚焦時同樣會顯示。
- 更大的預設 3D 區域；左右面板以及 3D / 曲線之間可拖曳調整大小，版面配置會自動記住。
- 支援 Vicon 超過 255 個通道的分段標籤、單位、縮放及偏移參數。
- 記憶體映射與 500 影格傳輸區塊，適合數百 MB 的擷取檔案。
- 內建可重現的合成步行範例，不需要實驗資料即可執行。

## 執行

### macOS 桌面應用程式（建議）

在 [Releases](https://github.com/SourorangeChen/C3D_Reader/releases) 下載 `C3D-Reader-0.4.6-macOS-arm64.dmg`，按兩下開啟，將 **C3D Reader.app** 拖到旁邊的 **Applications（應用程式）** 資料夾，然後從「應用程式」按兩下啟動。安裝後即可退出磁碟映像檔。另提供 ZIP 壓縮版本。目前的建置適用於 **Apple Silicon（M1 / M2 / M3 / M4 等）與 macOS 14+**，尚未提供 Intel Mac 安裝檔。

桌面版已內含 Python、讀取引擎、Chromium 與前端資源，使用時不需安裝 Python / Node.js，也不需連網或先啟動網頁服務。

- 將一個 `.c3d` 檔案直接拖進應用程式視窗即可開啟；檔案不會被上傳或複製。
- 點按「打开 C3D」或按 **⌘O**，使用 macOS 原生檔案視窗選擇檔案。
- 支援 Finder 的「打開檔案的應用程式」、拖到 Dock 圖示，以及在應用程式尚未啟動時開啟 C3D 檔案。安裝後若系統尚未選用它，可透過「打開檔案的應用程式 → 其他⋯」選擇 C3D Reader。
- 點按「打开文件夹」或按 **⌘⇧O** 批次瀏覽目錄。
- 點按左下角「设置」，或按 **⌘,**，選擇主題與介面語言。
- 拖曳檔案面板右側、檢查器左側以及 3D / 曲線之間的分隔線來調整大小；按兩下分隔線可還原該項預設值。也可聚焦分隔線，以方向鍵調整，按 Enter 還原預設；在設定中可還原整個版面配置。
- 在檔案列表下方點按「批量导出 CSV」→「开始导出」，完成後下載 ZIP。會顯示點位 / 類比通道的逐區塊影格進度、ZIP 壓縮進度與耗時；大型檔案也會持續更新。關閉視窗或重新整理介面後再次開啟，可重新連回原本的工作。
- 結束程式或關閉最後一個視窗時，本機讀取服務會自動結束。

目前的建置使用 **ad-hoc 簽署，尚未通過 Apple Developer ID 簽署與公證**。在本機建置的版本可直接執行；從網際網路下載到另一台 Mac 後，可能會被 Gatekeeper 阻擋。僅在信任本專案的情況下，透過 macOS「隱私權與安全性」中的「強制打開」完成系統確認。請勿關閉系統安全檢查。

![C3D Reader macOS 桌面應用程式合成步行範例介面](docs/desktop.jpg)

### 從原始碼執行瀏覽器版

需要 **Python 3.9+**，首次建置還需要 **Node.js 22.12+ 或 24+**。初次安裝相依套件需要連網，建置完成後字型、介面與資料處理均在本機執行，不需 CDN。

```sh
git clone https://github.com/SourorangeChen/C3D_Reader.git
cd C3D_Reader
python3 run.py
```

請先依下方「開發與測試」的步驟建立 `c3d-reader` Conda 環境。啟動器會使用該環境、視需要安裝 Python 相依套件、建置前端並開啟 [http://127.0.0.1:8000](http://127.0.0.1:8000)。在介面中點按「打开文件夹」，貼上包含 `.c3d` 檔案的資料夾路徑。在 macOS 上可於 Finder 選取資料夾，按 **⌥⌘C** 拷貝路徑。

原始碼版在 macOS 上也可按兩下 `Start C3D Reader.command`；Windows 可執行 `start.bat`（須已安裝 Python 與 Node.js）。

也可以指定資料夾：

```sh
python3 run.py --data "/path/to/Vicon"
python3 run.py --port 8001 --no-browser
python3 run.py --rebuild
```

在執行程式的終端機按 **Ctrl+C** 停止服務。預設只監聽 `127.0.0.1`。外接硬碟須保持連接。

## 操作

| 操作               | 方法                                                                               |
| ------------------ | ---------------------------------------------------------------------------------- |
| 旋轉 / 平移 / 縮放 | 左鍵拖曳 / 右鍵拖曳 / 滾輪                                                         |
| 選擇通道           | 左側標記點、模型、類比訊號分頁；也可點按 3D 標記點                                 |
| 播放 / 暫停        | Space                                                                              |
| 前後逐格           | ← / →；搭配 Shift 跳 10 格                                                         |
| 跳到觀察區間兩端   | Home / End                                                                         |
| 定位取樣           | 點按曲線、事件標記或輸入原始影格編號                                               |
| 標記步態事件       | 1 / 2 標記左 / 右 heel strike，3 / 4 標記左 / 右 toe off；再按一次取消，⌘Z 復原    |
| 匯出目前檔案       | 點按「导出 CSV」，預設全部點位、完整擷取；可切換 COM、目前通道、類比通道與觀察區間 |

### 影片與圖片序列同步（0.4.0 起）

1. 開啟 C3D，點按主工作區右上方的「视频同步」，匯入一段影片，或同一次錄製的多張編號圖片；也可直接拖入。影片支援瀏覽器可解碼的 MP4 / MOV / WebM 等格式，圖片支援 JPG / PNG / WebP / BMP。
2. 圖片檔名應以影格編號結尾，例如 `frame_000123.jpg`。填寫這次錄製的 FPS，並選擇影格編號從 0 還是 1 開始；變動影格率的素材可匯入 `frame,video_pts_s` CSV，表中的 frame 一律為原始影片從零起算的影格編號。缺少的圖片會保留為空格，不會重新編號。
3. **macOS 桌面版（0.4.1 起）匯入後會自動辨識素材中的人體動作，與目前的 Vicon 觀察區間比對，並套用可靠的時間偏移**（「自动对齐」）；圖片需先填寫 FPS 或 PTS。影片的進度顯示在「单 trial 确定 lag」中，圖片則顯示在「自动动作对齐」中；不可靠或重複的動作會提示檢查，無法確定時不會預設從零對齊。可調整觀察區間或人物位置後重新辨識，也可切換到「手动对齐」：先在時間軸上定位 C3D 影格，再於素材中找到相同動作，點按「应用手动对齐」。對齊後可用「调整对齐」修改。之後即可使用原有時間軸播放、慢速播放、循環與逐格檢視。
4. 展開「更多对齐方式」並點按「导入结果 / 时间偏移」，可在「时间对齐」中填寫基準與偏移、計算含時區的拍攝時間基準、匯入 COM 對齊結果，或從既有的影片訊號 CSV 估計偏移。COM 採用 `overall_lag_s` 與所選試次的 `timestamp_only_start_s`；未提供共用偏移時，僅對 `accepted` 試次取修正值的中位數。
5. 「保存当前对齐」會下載 JSON，記錄 C3D、素材資訊、時間對應與訊號搜尋依據。0.4.5 起，macOS 每次匯入影片時只用目前的 trial 及觀察區間確定一次 lag，其他 trial 直接共用，不需逐一辨識或比對。切換 trial 時會保留影片與同一個 lag；需要重新計算時，可在另一個 trial 上點按「以当前 trial 重新确定 lag」。參考 trial 無法可靠對齊時，會提示更換 trial，其他 trial 暫不共用。分開擷取的 trial 影格編號各自從頭計數，因此會讀取每個 C3D 旁 `.xcp` 中的擷取開始時間，依時間差換算各 trial 的偏移；一段影片中有多次相似動作、參考 trial 的比對結果不唯一時，會再用最多兩個其他 trial 在各候選位置上驗證，全部明確指向同一候選才會採用。沒有 `.xcp` 的 trial 視為來自同一次連續擷取；只有部分 trial 缺少 `.xcp` 時，缺少的那些不共用。重新啟動應用程式後，仍需重新選擇素材；圖片需沿用原本的 FPS / PTS 設定，再匯入儲存的 JSON。

時間約定為 `影片 PTS = 時間戳記基準 + 統一偏移 + C3D 相對時間`，正偏移會選擇較晚的畫面。影片以實際呈現時間驅動 Vicon，不假設固定 FPS。自動比對採用本機 Apple Vision 姿態偵測，並沿用 COM 的關節投影比對思路，用於輔助同步播放，不能取代 COM/PCT 的正式驗證。需具備肩、髖、膝、踝對應通道，觀察區間為 2–60 秒；遮擋、重複動作與多人入鏡可能導致無法可靠對齊，結果需以目視複核。不校正時脈漂移。瀏覽器版仍可使用手動定點、COM JSON 與 CSV 搜尋。素材僅在本機讀取。演算法與資料格式詳見 [同步說明](docs/media-sync.md)。0.4.5 是第一個公開發布、包含影片同步的版本：0.4.0 起支援手動、COM JSON 與 CSV 方法，0.4.1 起 macOS 支援自動動作對齊，0.4.5 起改為由單一參考 trial 確定 lag、其他 trial 共用。0.3.4 及更早的版本不包含影片同步。

### 目前檔案的全部點位與 COM 匯出

點按主工作區的「导出 CSV」，預設匯出**全部點位、完整擷取**，不需逐一選擇關鍵點。每個影格一列，所有點位依欄展開，包含 X / Y / Z / residual、原始標籤、單位、影格編號與相對時間；通道搜尋、隱藏狀態與曲線抽樣都不影響匯出。

「导出内容」還可選擇「仅 COM 及地面投影」「当前选中通道」或「全部模拟通道」；「导出区间」可改為目前的觀察區間。

COM 從來源 C3D 原樣讀取，可辨識 `CentreOfMass`、`CenterOfMass`、`COM` 及對應的 `Floor` 名稱，支援受試者前綴、大小寫、空格與底線。三維質心與地面投影分別保留；投影的意義可參考 [Vicon Plug-in Gait 參考指南](https://help.vicon.com/download/attachments/406490967/Plug-in%20Gait%20Reference%20Guide.pdf)。軟體不會重新計算質心，也不會把標記點的平均位置當作質心。未辨識到 COM 時會明確提示；自訂名稱的通道仍包含在「全部点位」中。

### 批次 CSV 檔案結構

匯出目前目錄中的所有 `.c3d` / `.C3D` 檔案，不受檔案搜尋、目前通道或觀察區間影響，不遞迴處理子目錄。ZIP 內每個成功的擷取都有獨立的編號目錄：

- `points.csv`：全部標記點與模型輸出的 X / Y / Z / residual，附原始影格編號及相對時間。
- `analog.csv`：全部類比通道，保留每個類比取樣點；沒有類比通道的擷取不會產生此檔案。
- ZIP 根目錄的 `manifest.json`：檔名、影格範圍、通道單位、取樣率與失敗項目。損毀或無法讀取的檔案不會阻止其他檔案匯出。

同一時間只執行一個批次。暫存的 CSV 與 ZIP 位於本機暫存目錄；完成的 ZIP 在 30 分鐘內未下載、啟動新批次或結束程式時會被清除。產生 ZIP 時需要足夠的暫存磁碟空間。匯出的檔名與通道名稱沿用來源資料，匯出時不會自動將資料匿名化。

## 資料約定與範圍

- **第一個影格的相對時間為 0 秒**，影格編號保留來源檔案的編號。事件依 C3D 的擷取時間轉換為原始影格編號。起訖影格在介面與 CSV 中均包含兩端。
- 點座標維持檔案宣告的單位。僅在 3D 繪製時將 `mm` / `cm` / `m` 換算為場景的公制。模型輸出使用各自的 `ANGLE_UNITS`、`FORCE_UNITS` 等參數。
- 類比訊號以 `(raw − OFFSET) × SCALE × GEN_SCALE` 轉換；浮點數檔案同樣套用此轉換。
- 缺失的標記點不繪製、不連接曲線；CSV 中座標留空、residual 為 −1。
- 曲線為保留極值的顯示抽樣，橫軸使用每個點的實際時間，CSV 保留所有取樣點。曲線懸停資訊取最近的顯示取樣點，分別標示游標時間與各曲線的實際取樣時間；缺失的取樣保留為空值。
- 連線僅是常見標籤之間的觀察輔助，不代表擬合的骨骼模型。測力板目前只顯示輪廓；原始力、力矩可檢視類比曲線，**尚未實作 COP / GRF 解算**。
- 支援 Intel / IEEE little endian 與 MIPS big endian 的浮點數、整數儲存格式；DEC / VAX 檔案會顯示明確的錯誤。目前本機實驗資料的驗證涵蓋 Intel 浮點數；整數格式由合成資料回歸測試涵蓋，MIPS 尚無真實檔案的回歸驗證。
- 目前不包含 C3D 編輯寫回、VSK / VST 模型匯入、多次擷取合併、通用訊號處理或臨床判讀。目標是一個可擴充的讀取與檢查工具，尚非 Mokka 的完整替代品。

## 隱私

沒有資料上傳、遙測或遠端分析。瀏覽器版的目錄設定儲存在 `~/.config/c3d-reader/settings.json`，介面偏好儲存在瀏覽器的本機儲存空間；桌面版的目錄設定、`preferences.json` 介面偏好與啟動記錄檔儲存在 `~/Library/Application Support/c3d-reader/`，最近開啟的項目由 macOS 管理。可用 `C3D_READER_CONFIG_DIR` 變更設定目錄。實驗檔案不會複製到儲存庫中。`.gitignore` 預設排除 C3D、Vicon 校正 / 模型檔案、CSV 匯出、設定、建置套件及本機測試輸出。

公開的驗證統計與應用程式內建範例皆使用 `backend/demo.py` 產生的合成資料。README 的截圖、GIF 與 MP4 全部使用合成範例，真實擷取、影片與校正檔案不會散布。產生腳本預設只開啟內建的合成範例；若確實需要展示真實擷取，須明確指定檔案，腳本會透過一份已改名並清除受試者姓名的副本開啟，並在每次截圖前檢查頁面中沒有原始檔名、受試者姓名或來源資料夾名稱。桌面版建置在簽署前會移除相依套件的安裝記錄與本機來源中繼資料，並檢查檔案、壓縮內容與凍結 Python 模組中的建置機路徑、常見憑證格式及不應散布的檔案。此檢查無法取代人工的隱私審查。舊 Git 提交中的歷史展示素材與驗證統計，不會因為更新目前的檔案而自動消失。

請只在你自己信任的裝置上使用本機服務。程式沒有多使用者驗證機制，不適合部署在公開網際網路上。

## 開發與測試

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

開發時在兩個終端機分別啟動：

```sh
python -m uvicorn backend.app:app --host 127.0.0.1 --port 8000
npm run dev
```

開啟 Vite 顯示的本機網址。Vite 會將 `/api` 代理到 Python 服務。瀏覽器測試使用隔離的設定與連接埠 8011，不會讀取個人的資料夾設定。

專案結構：`backend/acquisition.py` 負責 C3D 資料與縮放，`backend/app.py` 提供本機 API；`frontend/src/Viewer.tsx` 負責 Three.js 場景，`SignalPlot.tsx` 負責訊號曲線，`App.tsx` 協調選取、播放與區間。詳見 [架構與驗證](docs/architecture.md) 及 [參考資料與歸屬](docs/references.md)。

### 建置桌面應用程式

在 Apple Silicon Mac 上執行，需要 Python、Node.js 與 Xcode Command Line Tools：

```sh
conda create -n c3d-reader python=3.9 pip
conda activate c3d-reader
python -m pip install -r requirements-desktop.txt -r requirements-dev.txt
npm ci
npm run desktop:build
npm run test:desktop
C3D_TEST_APP="$PWD/release/mac-arm64/C3D Reader.app/Contents/MacOS/C3D Reader" npm run test:desktop
```

輸出目錄為 `release/mac-arm64/C3D Reader.app`，DMG、ZIP 與 SHA-256 校驗值也位於 `release/`。前端透過 Electron 的隔離 preload 取得原生檔案路徑，Python 引擎由 PyInstaller 封裝；桌面專用的開啟介面使用每次啟動時產生的私密權杖，服務綁定隨機的本機連接埠。[桌面版實作與驗證](docs/desktop.md) 記錄了建置範圍與測試結果。

桌面測試中有 2 個自動對齊驗收測試預設會略過，因為它們需要儲存庫以外的真實錄製。若要執行，請設定本機路徑：`C3D_SYNC_C3D`（C3D 檔案）以及 `C3D_SYNC_VIDEO`（影片）或 `C3D_SYNC_IMAGES`（編號圖片資料夾）。

## 授權條款

[MIT](LICENSE)。本專案為獨立實作，與 Mokka 或 Biomechanical ToolKit 專案沒有隸屬關係。
