import {
  DirectionsBoat,
  Bed,
  LocalFireDepartment,
  SportsSoccer,
  BatteryFull,
  Pool,
  Coffee,
  Chat,
  School,
  WaterDrop,
  Boy,
  Sailing,
  Create,
  WbSunny,
  Key,
  DirectionsRun,
  Toys,
  LocalShipping,
  Straighten,
  ArrowForward,
  LocalDrink,
  FolderZip,
  Visibility,
  Map,
  GridOn,
  MusicNote,
  Lightbulb,
  Circle,
  InvertColors,
  CheckCircle,
} from "@mui/icons-material";
import { sounds } from "../content/catalog";
const pictures = [
  "🐑",
  DirectionsBoat,
  Bed,
  "🐱",
  LocalFireDepartment,
  SportsSoccer,
  BatteryFull,
  Pool,
  Coffee,
  Chat,
  "🐦",
  School,
  WaterDrop,
  "🪁",
  Boy,
  "🐄",
  Sailing,
  Create,
  "🦇",
  "10",
  WbSunny,
  Key,
  DirectionsRun,
  Toys,
  LocalShipping,
  Straighten,
  ArrowForward,
  LocalDrink,
  FolderZip,
  "👟",
  Visibility,
  "👒",
  "🤔",
  "🍓",
  Map,
  GridOn,
  MusicNote,
  Lightbulb,
  Circle,
  InvertColors,
  CheckCircle,
];
export function Picture({ word }: { word: string }) {
  const Icon = pictures[sounds.findIndex((s) => s.word === word)];
  return (
    <span className={"picture pic-" + word} aria-hidden="true">
      {typeof Icon === "string" ? (
        Icon
      ) : Icon ? (
        <Icon fontSize="inherit" />
      ) : null}
    </span>
  );
}
