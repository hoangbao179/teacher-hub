import { publicUiTokens as studio } from "../theme";
import { useState } from "react";
import { KeyboardArrowDown } from "@mui/icons-material";
import { AppBar, Menu, MenuItem, Box, Button, Container, Stack, Toolbar, Typography } from "@mui/material";
import { Link, useLocation } from "react-router-dom";
import { publicHomeContent } from "../content/publicHome";

type PublicSection = "home" | "learning" | "books";

interface PublicHeaderProps {
  active: PublicSection;
  showHomepageLinks?: boolean;
}

const navButtonSx = {
  minHeight: "44px !important",
  minWidth: 0,
  px: { xs: 1.25, sm: 1.5 },
  borderRadius: 2,
  whiteSpace: "nowrap",
  textTransform: "none",
  lineHeight: 1.4,
  letterSpacing: 0,
  fontSize: { xs: 13.5, sm: 14 },
  fontWeight: 700,
} as const;

const textLinkSx = {
  ...navButtonSx,
  color: "text.primary",
  bgcolor: "transparent",
  "&:link, &:visited, &:hover, &:active": {
    color: "text.primary",
    bgcolor: "transparent",
  },
} as const;

export function PublicHeader({ active, showHomepageLinks = false }: PublicHeaderProps) {
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const { pathname } = useLocation();
  const close = () => setAnchor(null);
  const items = [
    ["/hoc/alphabet", "Bảng chữ cái A–Z"],
    ["/hoc/ipa", "Luyện phát âm IPA"],
    ["/sach", "Tủ sách tiếng Anh"],
  ];
  const current = items.find(([url]) => pathname === url || pathname.startsWith(url + "/"))?.[0];
  return (
    <AppBar component="header" position="sticky" color="inherit" elevation={0} sx={{ borderBottom: 1, borderColor: "divider", bgcolor: active === "home" ? "#FFFFFF" : "rgba(255,254,250,.97)", backdropFilter: "blur(10px)" }}>
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ minHeight: { xs: "56px !important", sm: active === "home" ? "68px !important" : "60px !important" }, gap: { xs: 0.5, sm: 0.75 } }}>
          <Box component={Link} to="/" aria-label="Trang chủ" data-testid="header-logo-link" sx={{ minWidth: 44, minHeight: 44, display: "grid", placeItems: "center", flexShrink: 0, borderRadius: 2, bgcolor: "transparent", "&:link, &:visited, &:hover, &:active": { bgcolor: "transparent" } }}>
            <Box data-testid="header-logo" component="img" src={publicHomeContent.media.headerMark} alt="" width="32" height="32" sx={{ width: { xs: 28, sm: 32 }, height: { xs: 28, sm: 32 } }} />
          </Box>
          <Typography data-testid="header-brand" component={Link} to="/" sx={{ display: { xs: "none", sm: "flex" }, flex: 1, minWidth: 0, minHeight: 44, alignItems: "center", color: "text.primary", bgcolor: "transparent", textDecoration: "none", fontFamily: active === "home" ? "inherit" : studio.displayFont, fontSize: 20, fontWeight: 700, whiteSpace: "nowrap", "&:link, &:visited, &:hover, &:active": { color: "text.primary", bgcolor: "transparent", textDecoration: "none" } }}>
            {publicHomeContent.headerBrandName}
          </Typography>
          <Box sx={{ display: { xs: "block", sm: "none" }, flex: 1 }} />
          <Stack component="nav" aria-label="Điều hướng công khai" direction="row" spacing={{ xs: 0.75, sm: 1 }} sx={{ alignItems: "center", flexShrink: 0 }}>
            {showHomepageLinks ? <Button disableRipple component="a" href="#contact" data-testid="header-contact" sx={textLinkSx}>Liên hệ</Button> :
              <Button component={Link} to="/#contact" data-testid="header-contact" sx={textLinkSx}>Liên hệ</Button>}
            <Button data-testid="header-learning" aria-haspopup="menu" aria-expanded={!!anchor}
              aria-controls={anchor ? "study-menu" : undefined} endIcon={<KeyboardArrowDown />}
              onClick={e => setAnchor(e.currentTarget)}
              sx={{ ...navButtonSx, bgcolor: active === "home" ? "#ad597f" : "#087a72", color: "white",
                "&:hover": { bgcolor: active === "home" ? "#94476a" : "#0b625c", textDecoration: "none" },
                "&:focus-visible": { outline: "3px solid #ad597f", outlineOffset: 3 } }}>Học tập</Button>
            <Menu id="study-menu" anchorEl={anchor} open={!!anchor} onClose={close}
              anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
              transformOrigin={{ vertical: "top", horizontal: "right" }}>
              {items.map(([url, title]) => (
                <MenuItem key={url} component={Link} to={url} selected={current === url}
                  aria-current={pathname === url ? "page" : current === url ? "location" : undefined}
                  onClick={close} sx={{ minHeight: 44, fontWeight: 600 }}>{title}</MenuItem>
              ))}
            </Menu>
          </Stack>
        </Toolbar>
      </Container>
    </AppBar>
  );
}
