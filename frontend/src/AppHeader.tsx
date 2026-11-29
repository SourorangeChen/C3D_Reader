import { memo } from "react";
import { CircleHelp, File, FolderOpen } from "lucide-react";
import { version } from "../../package.json";
import { desktop } from "./desktop";
import { IconButton, Mark } from "./IconButton";
import { usePreferences } from "./Preferences";
import { tip } from "./Tooltip";

// Brand, version and the open / help actions. Independent of playback.
export const AppHeader = memo(function AppHeader({
  openNativeFile,
  openFolder,
  onHelp,
}: {
  openNativeFile: () => void;
  openFolder: () => void;
  onHelp: () => void;
}) {
  const { t } = usePreferences();
  return (
    <header className="app-header">
      <div className="brand">
        <Mark />
        <span>
          C3D <strong>Reader</strong>
        </span>
        <span className="version">{version}</span>
      </div>
      <div className="workspace-name">
        Motion workspace <span className="header-slash">/</span>{" "}
        <span>{t("动作数据工作台")}</span>
      </div>
      <div className="header-actions">
        <span
          className="local-status"
          {...tip(t("数据只在本机读取和处理，不会上传"))}
        >
          <span />
          {desktop ? t("macOS 桌面版") : t("本地运行")}
        </span>
        {desktop && (
          <button
            className="button primary"
            onClick={openNativeFile}
            {...tip(t("打开单个 .c3d 文件；也可以把文件拖进窗口"))}
          >
            <File size={15} />
            {t("打开 C3D")}
          </button>
        )}
        <button
          className={`button${desktop ? "" : " primary"}`}
          onClick={openFolder}
          {...tip(t("选择一个文件夹，列出其中全部 .c3d 采集"))}
        >
          <FolderOpen size={15} />
          {t("打开文件夹")}
        </button>
        <IconButton
          label={t("使用帮助")}
          note={t("操作方式、快捷键与数据约定")}
          onClick={onHelp}
        >
          <CircleHelp size={17} />
        </IconButton>
      </div>
    </header>
  );
});
