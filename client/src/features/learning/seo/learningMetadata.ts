import { lessonPaths } from "../../ipa/content/routes.ts";
import { learningLevels, levelBySlug, publishedUnits, unitBySlugs } from "../content/vocabularyCatalog.ts";

const SITE_URL = "https://tienganhcovy.com";

export const stableLearningPathnames = [
  "/hoc", "/hoc/ipa", "/hoc/ipa/chart", ...lessonPaths.keys(),
  ...learningLevels.filter((level) => level.available).map((level) => `/hoc/${level.slug}`),
  ...publishedUnits.map((unit) => `/hoc/${unit.levelSlug}/${unit.slug}`),
];

export interface LearningRouteMetadata {
  title: string;
  description: string;
  robots: string;
  canonical?: string;
  valid: boolean;
}

export function learningRouteMetadata(pathname: string): LearningRouteMetadata {
  const segments = pathname.split("/").filter(Boolean);
  if (segments[0] === "hoc" && segments[1] === "ipa") {
    const symbol = lessonPaths.get(pathname);
    const indexed = !!symbol || pathname === "/hoc/ipa" || pathname === "/hoc/ipa/chart";
    const valid = indexed || /^\/hoc\/ipa\/(practice|progress|listen|review|games)$/.test(pathname);
    return {
      title: (symbol ? `Âm /${symbol}/ trong ${segments[3]}` : pathname.endsWith("/chart") ? "Bảng IPA Anh–Mỹ" : "Luyện phát âm Anh–Mỹ") + " | Lớp học cô Vy",
      description: symbol ? `Luyện âm /${symbol}/ với từ ${segments[3]}, xem khẩu hình và nghe ví dụ giọng Anh–Mỹ.` : "Học khẩu hình, nghe từ mẫu và luyện nói tiếng Anh miễn phí trên thiết bị của em.",
      valid, robots: indexed ? "index,follow" : "noindex,follow",
      canonical: indexed ? SITE_URL + pathname : undefined,
    };
  }
  const level = segments.length >= 2 ? levelBySlug(segments[1]) : undefined;
  const unit = segments.length >= 3 ? unitBySlugs(segments[1], segments[2]) : undefined;
  const action = segments[3];
  const validAction = segments.length === 4 && ["flashcards", "listen", "quiz", "result", "review"].includes(action);
  const valid = pathname === "/hoc"
    || (segments.length === 2 && Boolean(level?.available))
    || (segments.length === 3 && Boolean(unit))
    || (validAction && Boolean(unit));
  if (!valid) return { title: "Không tìm thấy bài học | Lớp tiếng Anh cô Vy", description: "Bài học hoặc cấp độ này không tồn tại.", robots: "noindex,follow", valid: false };
  const description = unit
    ? `Học từ vựng chủ đề ${unit.title} bằng flashcard và luyện tập miễn phí cùng cô Vy.`
    : level ? `Chọn chủ đề từ vựng ${level.name} và học miễn phí cùng cô Vy.` : "Chọn cấp độ từ mầm non đến lớp 9 và học từ vựng tiếng Anh miễn phí cùng cô Vy.";
  const actionTitle: Record<string, string> = { flashcards: "Flashcard", listen: "Luyện nghe", quiz: "Luyện tập", result: "Kết quả", review: "Ôn từ" };
  const title = unit ? `${actionTitle[action] ? `${actionTitle[action]} · ` : ""}${unit.title} | Góc học tiếng Anh cùng cô Vy` : level ? `${level.name} | Góc học tiếng Anh cùng cô Vy` : "Góc học tiếng Anh miễn phí cùng cô Vy";
  const noindex = Boolean(action);
  return { title, description, robots: noindex ? "noindex,follow" : "index,follow,max-image-preview:large", canonical: `${SITE_URL}${pathname}`, valid: true };
}
