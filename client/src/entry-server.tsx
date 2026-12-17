import Alphabet from "./features/alphabet/Alphabet";
import LearningHome from "./features/learning/LearningHome";
import { CssBaseline, ThemeProvider } from "@mui/material";
import { renderToString } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { HomePage } from "./pages/HomePage";
import { NotFoundPage } from "./pages/NotFoundPage";
import IpaLab from "./features/ipa/pages/IpaLab";
import { learningRouteMetadata, stableLearningPathnames } from "./features/learning/seo/learningMetadata";
import { BookLibraryPage } from "./features/books/pages/BookLibraryPage";
import { BookPreviewPage } from "./features/books/pages/BookPreviewPage";
import { bookRouteMetadata, stableBookPathnames } from "./features/books/seo/bookMetadata";
export { generateProductionSitemapXml, productionSitemapPathnames } from "./features/learning/seo/learningSitemap";
import { theme } from "./theme";

export function renderHomePage() {
  return renderToString(
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <MemoryRouter initialEntries={["/"]}>
        <HomePage />
      </MemoryRouter>
    </ThemeProvider>,
  );
}

export function renderNotFoundPage() {
  return renderToString(
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <MemoryRouter initialEntries={["/404.html"]}>
        <NotFoundPage />
      </MemoryRouter>
    </ThemeProvider>,
  );
}

export const stableLearningRoutes = [
  ...stableLearningPathnames,
].map((pathname) => ({ pathname, metadata: learningRouteMetadata(pathname) }));

export const stableBookRoutes = [...stableBookPathnames].map((pathname) => ({ pathname, metadata: bookRouteMetadata(pathname) }));

export function renderLearningRoute(pathname: string) {
  return renderToString(
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <MemoryRouter initialEntries={[pathname]}>
        <Routes>
          <Route path="/hoc/ipa/*" element={<IpaLab />} />
          <Route path="/hoc" element={<LearningHome />} />
          <Route path="/hoc/alphabet/*" element={<Alphabet />} />
          <Route path="/hoc/*" element={<IpaLab />} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>,
  );
}


export function renderBookRoute(pathname: string) {
  return renderToString(
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <MemoryRouter initialEntries={[pathname]}>
        <Routes>
          <Route path="/sach" element={<BookLibraryPage />} />
          <Route path="/sach/:seriesSlug/:bookSlug" element={<BookPreviewPage />} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>,
  );
}
