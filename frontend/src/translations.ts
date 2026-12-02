import { mediaEnglish } from "./mediaTranslations";
// UI copy only. Acquisition labels, events and parameter values remain verbatim.
export const english: Record<string, string> = {
  ...mediaEnglish,
  标记事件: "Mark events",
  "左脚 heel strike": "left heel strike",
  "右脚 heel strike": "right heel strike",
  "左脚 toe off": "left toe off",
  "右脚 toe off": "right toe off",
  "标记{0}": "Mark {0}",
  "当前帧已标记；再按一次取消": "Marked on this frame; press again to remove",
  "标记在当前帧，保存到 C3D 旁的事件文件":
    "Marks the current frame and saves to the event file beside the C3D",
  撤销上一次标记或删除: "Undo the last mark or removal",
  撤销: "Undo",
  "导出事件 CSV": "Export events as CSV",
  "文件事件和手动标记各占一行：侧别、类型、帧号、时间":
    "One row per file event and manual mark: side, type, frame and time",
  手动: "Manual",
  "删除手动标记：{0} {1}，帧 {2}": "Remove manual mark: {0} {1}, frame {2}",
  删除这个手动标记: "Remove this manual mark",
  "按 1–4 在当前帧标记左 / 右 heel strike 和左 / 右 toe off，再按一次取消。标记保存在 C3D 旁的 {0}，原文件不改动。":
    "Press 1–4 to mark left / right heel strike and left / right toe off on the current frame; press again to remove. Marks are saved in {0} beside the C3D; the recording is not modified.",
  "文件记录和手动标记的事件，点击可跳到对应帧":
    "Events from the file and manual marks; click one to seek to its frame",
  "文件记录和手动标记的事件，点击可跳到对应帧；再次点击收起":
    "Events from the file and manual marks; click one to seek. Click again to hide",
  标记步态事件: "Marking gait events",
  "逐帧找到时刻后按 1 / 2 标记左 / 右 heel strike，3 / 4 标记左 / 右 toe off；同一帧再按一次取消，⌘Z 撤销。标记保存在 C3D 旁的 .events.json，可在事件面板导出 CSV。":
    "Step to the instant, then press 1 / 2 for left / right heel strike and 3 / 4 for left / right toe off. Press again on the same frame to remove; ⌘Z undoes. Marks are saved in .events.json beside the C3D and export as CSV from the Events panel.",
  "导出任务已失效，请重新开始。":
    "The export task is no longer available. Start a new export.",
  "暂时无法连接导出服务，正在重试…":
    "Cannot reach the export service. Retrying…",
  "已连接到现有导出任务。": "Reconnected to the existing export task.",
  "本机临时磁盘空间不足，请释放空间后重新导出。":
    "The local temporary disk is full. Free some space and export again.",
  "正在转换全部点位（含已有 COM）":
    "Converting all points (including source COM)",
  正在转换全部模拟通道: "Converting all analog channels",
  "正在压缩 ZIP": "Compressing ZIP",
  正在读取文件: "Reading file",
  "已用时 {0} 秒": "Elapsed: {0} s",
  当前阶段进度: "Current stage progress",
  "{0} / {1} 帧": "{0} / {1} frames",
  "模拟 CSV 每个采样点一行，保留全部采样、原始帧号、标签和单位。":
    "Analog CSVs contain one row per sample, preserving all samples, original frame numbers, labels and units.",
  "选择导出内容；全部点位包含文件中的所有关键点、模型输出和已有质心数据，不受通道搜索或可见性影响。":
    "Choose what to export. All points includes every marker, model output and source-provided COM channel, regardless of search or visibility.",
  导出内容: "Export contents",
  "全部点位（含模型输出及已有 COM）":
    "All points (including model outputs and source COM)",
  "仅 COM 及地面投影": "COM and floor projections only",
  当前选中通道: "Selected channel",
  全部模拟通道: "All analog channels",
  导出区间: "Export range",
  完整采集: "Full recording",
  当前观察区间: "Current frame range",
  文件中的质心数据: "Center of mass in this file",
  三维质心: "3D center of mass",
  质心地面投影: "COM floor projection",
  "文件只包含地面投影，未找到三维 COM 通道。":
    "Only a floor projection was found; no 3D COM channel is present.",
  "未识别到文件自带的 COM 通道；仍可导出全部点位。不会用标记点平均位置生成质心。":
    "No source COM channel was recognized. All points can still be exported; a marker average will not be substituted for COM.",
  通道数: "Channels",
  "每帧一行，全部点位按列展开，保留原标签、物理单位、原始帧号和完整采样率。COM 与地面投影分别保留，不会重新计算。":
    "Point CSVs contain one row per frame and columns for all selected points. Original labels, units, frame numbers and full sampling rates are preserved. COM and floor projections are kept separately without recalculation.",
  "无法读取帧数据，请检查硬盘连接。":
    "Cannot read frame data. Check the drive connection.",
  "暂时无法读取帧数据，请重试。":
    "Frame data is temporarily unavailable. Please retry.",
  重试读取: "Retry reading",
  重新打开文件: "Reopen file",
  "游标 {0} s": "Cursor {0} s",
  最近显示采样: "Nearest displayed samples",
  "采样 {0} s": "Sample {0} s",
  "无法获取这个文件的本地路径。": "Cannot get the local path of this file.",
  "请选择有效的 .c3d 文件。": "Choose a valid .c3d file.",
  "请拖入一个 .c3d 文件。": "Drop a .c3d file.",
  "无法读取文件。": "Cannot read the file.",
  任务目录: "Task folder",
  "此任务包含任务目录中的全部 C3D 文件，不含子目录。":
    "This job includes all C3D files in the task folder, excluding subfolders.",
  导出当前目录: "Export current folder",
  "正在读取 C3D…": "Reading C3D…",
  "请一次拖入一个 .c3d 文件。": "Drop one .c3d file at a time.",
  "直接拖入文件请使用 macOS 桌面版；浏览器版可通过“打开文件夹”读取。":
    "Use the macOS app to drop files, or choose Open folder in the browser.",
  "正在打开拖入的 C3D…": "Opening dropped C3D…",
  "正在扫描文件夹…": "Scanning folder…",
  "松开以打开 C3D 文件": "Drop to open C3D",
  "拖放打开功能适用于 macOS 桌面版": "File drop is available in the macOS app",
  "直接读取本机文件，支持大型采集":
    "Read local files directly, including large recordings",
  动作数据工作台: "Motion capture viewer",
  本地运行: "Local processing",
  "macOS 桌面版": "macOS app",
  "打开 C3D": "Open C3D",
  打开文件夹: "Open folder",
  使用帮助: "Help",
  文件与通道: "Files and channels",
  采集信息: "Acquisition info",
  事件列表: "Event list",
  "C3D 参数": "C3D parameters",
  工作区面板: "Workspace panels",
  采集文件: "Recordings",
  刷新文件夹: "Refresh folder",
  选择数据文件夹: "Choose data folder",
  未选择文件夹: "No folder selected",
  搜索文件: "Search files",
  搜索采集文件: "Search recordings",
  "打开包含 .c3d 文件的本地文件夹。":
    "Open a local folder containing .c3d files.",
  "数据硬盘未连接，请重新挂载或选择文件夹。":
    "Data drive is unavailable. Reconnect it or choose a folder.",
  合成步行示例: "Synthetic walking demo",
  采集通道: "Channels",
  标记点: "Markers",
  通道类型: "Channel type",
  搜索通道: "Search channels",
  "搜索标记点或模型输出…": "Search markers or model outputs…",
  "搜索力、EMG、IMU…": "Search force, EMG, IMU…",
  清除搜索: "Clear search",
  "显示 Vicon 模型坐标点": "Show Vicon model coordinate points",
  隐藏: "Hide",
  显示: "Show",
  "没有匹配的通道。": "No matching channels.",
  "只读访问 · 原始文件保持完整": "Read only · Source files preserved",
  采集: "Recording",
  合成示例: "Synthetic demo",
  "导出 CSV": "Export CSV",
  帧: "frames",
  "Hz 标记点": "Hz points",
  "Hz 模拟信号": "Hz analog",
  "s 时长": "s duration",
  "{0} · 分块读取": "{0} · Chunked reading",
  合成数据: "Synthetic data",
  关闭错误提示: "Dismiss error",
  透视视图: "Perspective",
  正面视图: "Front",
  侧面视图: "Side",
  俯视视图: "Top",
  视角: "Camera view",
  连线: "Segments",
  轨迹: "Trails",
  标签: "Labels",
  "选择一个 C3D 文件开始查看": "Choose a C3D file to begin",
  "正在加载 3D 视图…": "Loading 3D view…",
  左侧标记点: "Left markers",
  "右侧 / 其他": "Right / Other",
  "{0} 块力台轮廓 · ": "{0} force plate outlines · ",
  连线为标签推断: "Segments inferred from labels",
  三维视图: "3D view",
  信号曲线: "Signal",
  无单位: "Unitless",
  点击曲线定位帧: "Click the signal to seek",
  "保留极值的显示抽样 · CSV 保留全部采样点":
    "Extrema preserved · Full samples in CSV",
  跳至区间开头: "Go to range start",
  上一帧: "Previous frame",
  播放: "Play",
  暂停: "Pause",
  下一帧: "Next frame",
  跳至区间末尾: "Go to range end",
  播放速度: "Playback speed",
  自动截取: "Auto trim",
  "去掉开头和结尾标记点不齐的帧，只播放中间部分；中间的帧全部保留":
    "Trim the frames at the start and end where markers are missing; every frame in between still plays",
  媒体同步时由媒体决定播放区间: "Synchronized media sets the playback range",
  "暂时无法读取标记点完整性，播放完整区间":
    "Marker coverage is unavailable; playing the whole range",
  "正在查找标记点齐全的开头和结尾…": "Finding where markers start and stop…",
  观察区间内没有标记点基本齐全的帧:
    "No frame in the observation range has most markers present",
  "自动截取：帧 {0}–{1}": "Auto trim: frames {0}–{1}",
  当前帧: "Current frame",
  "{0} {1}，帧 {2}": "{0} {1}, frame {2}",
  "{0} {1} · 帧 {2}": "{0} {1} · frame {2}",
  时间轴: "Timeline",
  "相对时间 · 事件标记可点击": "Relative time · Click an event to seek",
  播放时间轴: "Playback timeline",
  信息: "Info",
  事件: "Events",
  参数: "Parameters",
  检查器: "Inspector",
  选中通道: "Selected channel",
  类型: "Type",
  模拟信号: "Analog",
  单位: "Unit",
  采样率: "Sample rate",
  当前帧缺失: "Missing in this frame",
  当前帧有效: "Valid in this frame",
  "· 帧": "· frame",
  观察区间: "Frame range",
  起始帧: "Start frame",
  区间起始帧: "Range start frame",
  结束帧: "End frame",
  区间结束帧: "Range end frame",
  设为终点: "Set as end",
  采集摘要: "Acquisition summary",
  "标记点 / 模型": "Points / Model",
  模拟通道: "Analog channels",
  力台: "Force plates",
  坐标单位: "Coordinate unit",
  存储格式: "Storage format",
  "时间以首帧为 0 秒。帧号保留原始 C3D 编号。模型输出按文件声明的物理单位显示。":
    "Time starts at 0 at the first frame. Original C3D frame numbers and declared physical units are preserved.",
  采集事件: "Acquisition events",
  通用: "General",
  "这个文件没有记录事件。": "No events in this recording.",
  "原始 C3D 参数": "Original C3D parameters",
  "正在读取参数…": "Reading parameters…",
  数据在此设备上处理: "Data stays on this device",
  采集检查器: "Acquisition inspector",
  等待打开文件: "Waiting for a file",
  采集已就绪: "Recording ready",
  "本地 C3D 工作台": "Local C3D workspace",
  "合成演示数据，不含受试者信息": "Synthetic demo · No participant data",
  "Space 播放 / 暂停": "Space Play / Pause",
  "← → 逐帧": "← → Step frames",
  "C3D Reader 使用帮助": "C3D Reader help",
  打开本地数据文件夹: "Open local data folder",
  "填写包含 C3D 文件的文件夹路径。支持外置硬盘，数据在本机直接读取。":
    "Enter the path to a folder containing C3D files. External drives are supported; files are read locally.",
  文件夹路径: "Folder path",
  "可在 Finder 中选中文件夹，按 ⌥⌘C 复制路径后粘贴。":
    "Select a folder in Finder and press ⌥⌘C to copy its path.",
  取消: "Cancel",
  导出: "Export ",
  "，保留观察区间内的全部采样点、原始帧号、相对时间和物理单位。":
    ", preserving every sample, original frame numbers, relative time and units in the selected range.",
  "帧区间（含两端）": "Frame range (inclusive)",
  采样点数: "Samples",
  内容: "Contents",
  "缺失坐标留空，residual 为 −1。导出不会修改原文件。":
    "Missing coordinates are blank with residual −1. Source files are preserved.",
  "下载 CSV": "Download CSV",
  "用于运动捕捉数据的本地读取与检查。选择文件后，3D 场景、信号曲线与事件时间轴同步显示。":
    "Read and inspect motion capture locally. The 3D scene, signals and event timeline stay synchronized.",
  三维观察: "3D navigation",
  "左键拖动旋转，右键平移，滚轮缩放；点击标记点查看 XYZ 曲线。":
    "Drag to orbit, right-drag to pan and scroll to zoom. Click a marker to view its XYZ signals.",
  信号与事件: "Signals and events",
  "左侧切换标记点、模型输出或模拟信号。点击曲线或事件定位帧。":
    "Choose markers, model outputs or analog channels on the left. Click a signal or event to seek.",
  播放快捷键: "Keyboard controls",
  "Space 播放 / 暂停；← → 逐帧；Shift + ← → 跳 10 帧；Home / End 跳到区间两端。":
    "Space: play / pause; ← →: step; Shift + ← →: skip 10 frames; Home / End: range boundaries.",
  观察与导出: "Range and export",
  "导出 CSV 默认包含全部点位和完整采集；也可选择 COM、当前通道或观察区间。CSV 保留完整采样率。":
    "Export CSV defaults to all points and the full recording. Choose COM, a selected channel or the current range if needed; full sampling rates are preserved.",
  数据约定: "Data conventions",
  "默认 Z 轴向上，可切换 Y 轴。连线根据常用 Plug-in Gait 标签推断；力台只展示轮廓，力与力矩可在模拟通道查看。":
    "Z is up by default; Y-up is available. Segments are inferred from common Plug-in Gait labels. Force plates show outlines; forces and moments appear as analog channels.",
  "支持 Intel / MIPS 的浮点及整数 C3D，以及视频和编号图片序列同步。当前版本不包含 C3D 编辑写回和力台 COP / GRF 解算。":
    "Supports Intel / MIPS float and integer C3D, with video and numbered image synchronization. C3D editing and force plate COP / GRF calculations are not included.",
  关节角度: "Joint angle",
  力: "Force",
  力矩: "Moment",
  功率: "Power",
  标量: "Scalar",
  "3D 视图需要 WebGL。请在浏览器中启用硬件加速；曲线和导出仍可使用。":
    "3D requires WebGL. Enable hardware acceleration; signals and export remain available.",
  "C3D 三维标记点；拖动旋转，滚轮缩放，右键平移，点击选择标记点":
    "C3D markers: drag to orbit, scroll to zoom, right-drag to pan, click to select",
  "3D 场景": "3D scene",
  轴向上: "axis up",
  "拖动旋转 · 滚轮缩放 · 右键平移":
    "Drag to orbit · Scroll to zoom · Right-drag to pan",
  点击标记点查看信号: "Click a marker to view its signal",
  重置视角: "Reset camera",
  聚焦选中标记点: "Focus selected marker",
  "正在读取帧…": "Reading frame…",
  "正在读取信号…": "Reading signal…",
  当前区间没有有效信号: "No valid samples in this range",
  "同步信号曲线，横轴为相对时间（秒）":
    "Synchronized signals; horizontal axis is relative time in seconds",
  设置: "Settings",
  外观: "Appearance",
  主题: "Theme",
  深色: "Dark",
  浅色: "Light",
  跟随系统: "System",
  语言: "Language",
  界面语言: "Interface language",
  工作区布局: "Workspace layout",
  恢复默认布局: "Reset layout",
  "拖动面板之间的分隔条调整大小；双击分隔条恢复默认。":
    "Drag the dividers to resize panels; double-click a divider to reset it.",
  "设置自动保存在本机，即时生效。":
    "Changes apply immediately and are saved on this device.",
  完成: "Done",
  调整文件面板宽度: "Resize file panel",
  调整三维与曲线区域: "Resize 3D and signal panels",
  "批量导出 CSV": "Batch export CSV",
  导出整个文件夹: "Export entire folder",
  "当前目录的全部 C3D 文件，包括未显示在搜索结果中的文件；不含子目录。":
    "Every C3D file in the current folder, including files hidden by search. Subfolders are excluded.",
  "每个文件分别生成 points.csv 和 analog.csv（有模拟通道时），保留所有通道、完整采样率及整个采集区间。":
    "Each recording gets points.csv and, when present, analog.csv with all channels, full sample rates and the entire recording.",
  "ZIP 内含 manifest.json，记录单位、采样率和失败文件。源文件保持完整，处理仅在本机进行。":
    "The ZIP includes manifest.json with units, sample rates and failed files. Processing is local and preserves source files.",
  文件数: "Files",
  开始导出: "Start export",
  "正在导出…": "Exporting…",
  取消导出: "Cancel export",
  "正在取消…": "Cancelling…",
  "导出已取消，可以重新开始。": "Export cancelled. You can start again.",
  "导出失败，请检查磁盘空间和文件权限后重试。":
    "Export failed. Check free disk space and file permissions, then retry.",
  "导出已过期，请重新开始。": "Export expired. Start again.",
  "下载 ZIP": "Download ZIP",
  重新导出: "Export again",
  "{0} / {1} 个文件": "{0} / {1} files",
  "成功 {0}，失败 {1}": "Succeeded: {0}; failed: {1}",
  "失败文件（详情见 manifest.json）": "Failed files (see manifest.json)",
  已准备好下载: "Ready to download",
  "没有可导出的 C3D 文件，请先打开数据文件夹。":
    "Open a folder containing C3D files first.",
  // Tooltips and control names.
  "1× 为采集时的真实速度": "1× is the recorded real-time speed",
  "Vicon 帧不动，只挪动对应的视频画面，每次一个 Vicon 帧":
    "Keeps the Vicon frame and shifts the matching video picture by one Vicon frame per step",
  "一次选中全部图片；文件名里的数字作为帧号":
    "Select every image at once; the number in each file name is its frame number",
  三个面板的宽度和高度都回到初始值:
    "Returns all three panels to their original sizes",
  "丢弃 PTS 表，按固定 FPS 计算每张图片的时间":
    "Discard the PTS table and time each image from a fixed FPS",
  "主题、界面语言与面板布局": "Theme, interface language and panel layout",
  "人物倒下或躺平时，换成另一根轴":
    "Switch axes if the figure appears lying down",
  "以首帧为 0 秒": "The first frame is 0 s",
  先在列表或三维视图里选一个标记点:
    "Select a marker in the list or the 3D view first",
  "先打开一个 C3D 文件": "Open a C3D file first",
  先打开一个数据文件夹: "Open a data folder first",
  "关节角度、力、力矩、功率等模型计算结果":
    "Model results such as joint angles, forces, moments and powers",
  "内置的合成步行数据，没有文件时可用来熟悉界面":
    "Built-in synthetic walking data for exploring the interface without a file",
  "选择观察方向；“重置视角”会回到所选方向":
    "Choose a viewing direction; Reset camera returns to it",
  "力台、EMG、IMU 等模拟通道":
    "Analog channels such as force plates, EMG and IMU",
  "只读取用到的帧，大文件也不会整体载入内存":
    "Only the frames in use are read, so large files are never loaded whole",
  "右侧的信息、事件与参数面板":
    "The info, events and parameters panel on the right",
  "同时列出模型生成的节段原点和坐标轴点，例如 PELO、LFEA":
    "Also list model-generated segment origin and axis points, such as PELO and LFEA",
  向上轴: "Up axis",
  回到微调之前的时间偏移: "Return to the offset from before the nudges",
  回到所选视角的默认位置: "Return to the default position of the chosen view",
  在三维视图中显示: "Show in the 3D view",
  在三维视图中隐藏: "Hide in the 3D view",
  在三维视图里显示标记点名称: "Show marker names in the 3D view",
  "导入视频或图片序列，与三维动作逐帧对照":
    "Import a video or image sequence and compare it with the 3D motion frame by frame",
  已导入的素材和对齐会保留: "Imported media and its alignment are kept",
  当前区间没有可播放的帧: "No playable frames in this range",
  "当前时间 / 总时长": "Current time / duration",
  循环播放: "Loop",
  恢复完整区间: "Reset to full range",
  "打开单个 .c3d 文件；也可以把文件拖进窗口":
    "Open a single .c3d file, or drop one onto the window",
  "把当前基线和时间偏移存成 JSON，以后可直接导入":
    "Save the current baseline and offset as JSON to import later",
  把当前帧设为观察区间的终点:
    "Use the current frame as the end of the frame range",
  把当前帧设为观察区间的起点:
    "Use the current frame as the start of the frame range",
  "把当前文件夹里的全部 C3D 导出为 CSV，打包成一个 ZIP":
    "Export every C3D in this folder to CSV, packed into one ZIP",
  "把当前采集的点位或模拟信号导出为 CSV":
    "Export this recording's points or analog signals to CSV",
  "把素材当前画面与 C3D 当前帧绑定为同一时刻":
    "Tie the current media picture and the current C3D frame to the same instant",
  把视图中心移到选中的标记点: "Center the view on the selected marker",
  "拖动调整，双击恢复默认": "Drag to resize; double-click to reset",
  "按住 Shift 一次前进 10 帧": "Hold Shift to move forward 10 frames",
  "按住 Shift 一次后退 10 帧": "Hold Shift to move back 10 frames",
  按标记点名称推断的肢体连线: "Body segments inferred from marker names",
  "播到区间末尾后从头再播；点击关闭":
    "Playback restarts at the end of the range; click to turn off",
  "播到区间末尾后停止；点击开启循环":
    "Playback stops at the end of the range; click to loop",
  "播放、曲线和按区间导出都只用这段帧":
    "Playback, signals and range exports use only these frames",
  "操作方式、快捷键与数据约定": "Controls, shortcuts and data conventions",
  "支持 MP4、MOV、M4V、WebM、OGV；文件只在本机读取":
    "MP4, MOV, M4V, WebM or OGV; the file is read on this device only",
  "收起视频面板；已导入的素材和对齐会保留":
    "Hide the media panel; imported media and its alignment are kept",
  "数据只在本机读取和处理，不会上传":
    "Files are read and processed on this device and never uploaded",
  "文件已变化，请先重新打开": "The file changed on disk; reopen it first",
  文件里的原始参数组: "Original parameter groups from the file",
  "文件里的原始参数组；再次点击收起":
    "Original parameter groups from the file. Click again to hide",
  "显示 {0} 分量曲线": "Show the {0} component",
  "隐藏 {0} 分量曲线": "Hide the {0} component",
  显示或隐藏左侧的文件与通道面板:
    "Show or hide the files and channels panel on the left",
  显示检查器: "Show inspector",
  隐藏检查器: "Hide inspector",
  更换数据文件夹: "Change data folder",
  模型: "Model",
  点击跳到这一帧: "Click to seek to this frame",
  "用 CSV 给出每张图片的真实时间，代替固定 FPS":
    "Give each image its true time from a CSV instead of a fixed FPS",
  知道了: "Got it",
  "自己找到 C3D 与素材里的同一动作，再应用对齐":
    "Find the same movement in the C3D and the media yourself, then apply",
  观察区间恢复为第一帧到最后一帧:
    "Reset the frame range to the first and last frame",
  "解除当前对齐，重新手动选择对应画面":
    "Clear this alignment and pick the matching picture again by hand",
  设为起点: "Set as start",
  "识别视频里的人体动作，自动算出与 C3D 的时间偏移":
    "Detect the body motion in the video and compute its offset from the C3D automatically",
  调整检查器宽度: "Resize inspector",
  贴在身体上的反光标记点: "Reflective markers placed on the body",
  "输入原始 C3D 帧号后跳转": "Type an original C3D frame number to seek",
  进行中的导出会在后台继续: "A running export continues in the background",
  "选中标记点最近 1.5 秒走过的轨迹":
    "Path of the selected marker over the last 1.5 s",
  "选中通道、观察区间与采集摘要":
    "Selected channel, frame range and acquisition summary",
  "选中通道、观察区间与采集摘要；再次点击收起":
    "Selected channel, frame range and acquisition summary. Click again to hide",
  "选择一个文件夹，列出其中全部 .c3d 采集":
    "Choose a folder and list every .c3d recording in it",
  "重新扫描当前文件夹里的 .c3d 文件": "Rescan this folder for .c3d files",
  重新识别这个试次在素材里的动作:
    "Detect this trial's motion in the media again",
  "隐藏曲线面板，把空间留给三维视图和视频":
    "Hide the signal panel to give the 3D view and video more room",
  "This folder does not exist or is not mounted.":
    "This folder does not exist or is not mounted.",
};
