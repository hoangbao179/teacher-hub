import { ThemeProvider } from "@mui/material/styles";
import { publicLearningTheme, publicUiTokens as studio } from "../theme";
import {
  AutoStories,
  ArrowForward,
  ChatBubbleOutlined,
  CheckCircleOutlined,
  CastForEducationOutlined,
  DirectionsOutlined,
  Facebook,
  FormatQuote,
  GroupOutlined,
  HomeWorkOutlined,
  LocationOnOutlined,
  MenuBook,
  OpenInNewOutlined,
  PlayArrow,
  SchoolOutlined,
  TrackChangesOutlined,
  WorkspacePremiumOutlined,
} from "@mui/icons-material";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  IconButton,
  Stack,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PublicHeader } from "../components/PublicHeader";
import { publicHomeContent as content } from "../content/publicHome";

function youtubeId(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "youtu.be") return parsed.pathname.slice(1).split("/")[0] || null;
    if (parsed.hostname.endsWith("youtube.com")) return parsed.searchParams.get("v");
    return null;
  } catch {
    return null;
  }
}

function LearningVideo({ video }: { video: (typeof content.videos)[number] }) {
  const id = youtubeId(video.url);
  const [playing, setPlaying] = useState(false);
  const [thumbnailFailed, setThumbnailFailed] = useState(false);

  return (
    <Card component="article" variant="outlined" sx={{ overflow: "hidden", height: "100%", borderRadius: 3, display: "flex", flexDirection: "column" }}>
      <Box data-testid="learning-video-media" sx={{ position: "relative", aspectRatio: "16 / 9", flexShrink: 0, overflow: "hidden", bgcolor: "grey.100" }}>
        {id && playing ? (
          <Box
            component="iframe"
            title={video.title}
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
            allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
            sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", border: 0 }}
          />
        ) : id && !thumbnailFailed ? (
          <>
            <Box
              component="img"
              src={`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`}
              alt=""
              width="1280"
              height="720"
              loading="lazy"
              onError={() => setThumbnailFailed(true)}
              sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.9 }}
            />
            <IconButton
              aria-label={`Phát video: ${video.title}`}
              onClick={() => setPlaying(true)}
              sx={{ position: "absolute", inset: 0, m: "auto", width: 58, height: 58, bgcolor: "white", color: "primary.main", "&:hover": { bgcolor: "grey.100" } }}
            >
              <PlayArrow fontSize="large" />
            </IconButton>
          </>
        ) : (
          <Box role="status" sx={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", p: 2 }}>
            <Typography color="text.secondary">Video hiện chưa khả dụng.</Typography>
          </Box>
        )}
      </Box>
      <CardContent sx={{ flex: 1 }}>
        <Typography component="h3" variant="h6">{video.title}</Typography>
        <Typography color="text.secondary" sx={{ mt: 0.5 }}>{video.description}</Typography>
      </CardContent>
    </Card>
  );
}

const sectionSx = { py: { xs: 4, sm: 5, md: 7 }, scrollMarginTop: 72 } as const;
const compactSectionSx = { ...sectionSx, py: { xs: 4, sm: 5, md: 4 } } as const;
const programTone = {
  mint: { icon: studio.primary },
  blue: { icon: studio.plum },
  coral: { icon: "#95543D" },
} as const;
const testimonialTone = [
  { background: studio.paper, border: "#eee0a8", accent: "#a36a00" },
  { background: studio.paper, border: "#c8e1f5", accent: "#347aaa" },
  { background: studio.paper, border: "#d9cef7", accent: "#7655c8" },
] as const;
const actionButtonSx = {
  minHeight: 48,
  minWidth: 0,
  px: { xs: 1.25, sm: 2 },
  whiteSpace: "nowrap",
  fontSize: { xs: 13, sm: 14 },
  borderRadius: 2.5,
  "& .MuiButton-startIcon, & .MuiButton-endIcon": { flexShrink: 0 },
} as const;

const heroFeatureCardSx = {
  minWidth: 0,
  minHeight: 72,
  display: "grid",
  gridTemplateColumns: "36px minmax(0,1fr) 24px",
  alignItems: "center",
  gap: 1.5,
  color: studio.textPrimary,
  textDecoration: "none",
  borderTop: "1px solid",
  borderColor: studio.border,
  transition: "padding " + studio.motion,
  "&:hover": { pl: 1, color: studio.primary },
  "&:focus-visible": { outline: "3px solid #14b8a6", outlineOffset: 2 },
  "@media (prefers-reduced-motion: reduce)": { transition: "none", "&:hover": { transform: "none" } },
} as const;

const trustIcons = {
  experience: SchoolOutlined,
  vstep: WorkspacePremiumOutlined,
  tesol: CastForEducationOutlined,
  "learning-format": GroupOutlined,
} as const;

function LocationMapPanel({ apiKey, onError }: { apiKey: string; onError: () => void }) {
  const location = content.locations.primary;

  return (
    <Card data-testid="homepage-map-panel" variant="outlined" sx={{ minHeight: { xs: 280, md: "100%" }, overflow: "hidden", borderRadius: 3, borderColor: "#d7dced", background: studio.paper }}>
      <Box
        component="iframe"
        title="Bản đồ Lớp tiếng Anh cô Vy"
        src={`https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(apiKey)}&q=${location.latitude}%2C${location.longitude}`}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        onError={onError}
        sx={{ display: "block", width: "100%", height: "100%", minHeight: { xs: 320, md: 440 }, border: 0 }}
      />
    </Card>
  );
}

export function HomePage() {
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [mapFailed, setMapFailed] = useState(false);
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up("md"));
  const mapsEmbedApiKey = import.meta.env.VITE_GOOGLE_MAPS_EMBED_API_KEY?.trim();
  const showMap = Boolean(mapsEmbedApiKey) && !mapFailed;

  useEffect(() => {
    if (window.location.hash === "#contact") document.getElementById("contact")?.scrollIntoView();
  }, []);

  useEffect(() => {
    if (isDesktop || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const interval = window.setInterval(() => {
      setActiveTestimonial((current) => (current + 1) % content.testimonials.length);
    }, 3000);
    return () => window.clearInterval(interval);
  }, [isDesktop]);

  return (
    <ThemeProvider theme={publicLearningTheme}>
    <Box
      sx={{
        bgcolor: "#fff",
        color: studio.textPrimary,
        overflowX: "clip",
        "& h1, & h2, & h3, & h4, & h5, & h6": { textWrap: "balance" },
        "& h2": { fontFamily: studio.displayFont, fontSize: "clamp(28px, 3vw, 40px)", lineHeight: 1.16, letterSpacing: "-.025em" },
        "& p, & blockquote": { textWrap: "pretty" },
      }}
    >
      <PublicHeader active="home" showHomepageLinks />

      <Box component="main">
        <Box sx={{ background: studio.paper }}>
          <Container maxWidth="lg">
            <Box component="section" id="hero" aria-labelledby="hero-heading" sx={{ ...sectionSx, pt: { xs: 4, md: 6 } }}>
              <Box sx={{ display: "grid", gridTemplateAreas: { xs: '"copy" "photo" "links"', md: '"copy photo" "links photo"' }, gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 1.05fr) minmax(360px, .95fr)" }, columnGap: { md: 5 }, rowGap: { xs: 0, md: 0 }, alignItems: "center" }}>
                <Box sx={{ gridArea: "copy", alignSelf: "end" }}>
                  <Typography variant="overline" color="primary" sx={{ fontWeight: 800 }}>{content.hero.eyebrow}</Typography>
                  <Typography id="hero-heading" component="h1" variant="h3" sx={{ mt: 1, fontFamily: studio.displayFont, color: studio.textPrimary, fontWeight: 700, fontSize: "clamp(40px, 5.3vw, 72px)", lineHeight: 1.04, letterSpacing: "-.035em" }}>{content.hero.heading}</Typography>
                  <Typography color="text.secondary" sx={{ mt: 2, maxWidth: 650, fontSize: { md: "1.08rem" } }}>{content.hero.description}</Typography>
                </Box>
                <Box data-testid="homepage-hero-features" sx={{ gridArea: "links", alignSelf: "start", display: "grid", mt: 2.5 }}>
                    <Box component={Link} to={content.learning.path} data-testid="homepage-hero-learning" sx={heroFeatureCardSx}>
                      <Box aria-hidden="true" sx={{ width: 36, height: 36, display: "grid", placeItems: "center", borderRadius: 2, bgcolor: "#dcefff", color: "#236b91" }}><SchoolOutlined fontSize="small" /></Box>
                      <Box sx={{ minWidth: 0 }}><Typography sx={{ fontWeight: 800, fontSize: { xs: 16, sm: 18 } }}>{content.learning.shortLabel}</Typography><Typography color="text.secondary" sx={{ mt: 0.2, fontSize: { xs: 13, sm: 14 }, lineHeight: 1.35 }}>{content.learning.shortDescription}</Typography></Box>
                      <ArrowForward aria-hidden="true" sx={{ fontSize: studio.iconSize, color: studio.primary }} />
                    </Box>
                    <Box component={Link} to={content.bookLibrary.path} data-testid="homepage-hero-books" sx={heroFeatureCardSx}>
                      <Box aria-hidden="true" sx={{ width: 36, height: 36, display: "grid", placeItems: "center", borderRadius: 2, bgcolor: "#ddf7f1", color: "#0f766e" }}><MenuBook fontSize="small" /></Box>
                      <Box sx={{ minWidth: 0 }}><Typography sx={{ fontWeight: 800, fontSize: { xs: 16, sm: 18 } }}>{content.bookLibrary.shortLabel}</Typography><Typography color="text.secondary" sx={{ mt: 0.2, fontSize: { xs: 13, sm: 14 }, lineHeight: 1.35 }}>{content.bookLibrary.shortDescription}</Typography></Box>
                      <ArrowForward aria-hidden="true" sx={{ fontSize: studio.iconSize, color: studio.primary }} />
                    </Box>
                </Box>
                <Box component="picture" data-testid="homepage-hero-photo" sx={{ gridArea: "photo", mt: { xs: 3, md: 0 } }}>
                  {content.media.teacherPhotoSources.map((source) => <source key={source.type} srcSet={source.srcSet} type={source.type} />)}
                  <Box
                    component="img"
                    src={content.media.teacherPhoto}
                    alt={content.media.teacherPhotoAlt}
                    width="1448"
                    height="1086"
                    fetchPriority="high"
                    sx={{ display: "block", width: "100%", height: { xs: 280, sm: 390, md: 410 }, objectFit: "cover", objectPosition: content.media.teacherPhotoFocalPosition, borderRadius: "48% 48% 12px 12px / 34% 34% 12px 12px" }}
                  />
                </Box>
              </Box>
            </Box>
          </Container>
        </Box>

        <Box component="section" id="trust" aria-label="Thông tin tin cậy" data-testid="homepage-trust-strip" sx={{ bgcolor: "#fff", py: { xs: 2.5, md: 3 } }}>
          <Container maxWidth="lg">
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", md: "repeat(4, minmax(0, 1fr))" }, gap: { xs: 1, sm: 1.5 } }}>
              {content.trustItems.map((item, index) => {
                const Icon = trustIcons[item.id];
                return (
                  <Box key={item.id} data-testid={`homepage-trust-item-${item.id}`} sx={{ minWidth: 0, p: { xs: 1.5, sm: 2 }, textAlign: "center", borderLeft: index % 2 ? "1px solid" : "none", borderColor: studio.border }}>
                    <Icon aria-hidden="true" color="primary" sx={{ fontSize: { xs: 27, sm: 30 } }} />
                    <Typography sx={{ mt: 0.75, fontWeight: 800, fontSize: { xs: 13, sm: 14.5 }, lineHeight: 1.35 }}>{item.label}</Typography>
                    <Typography color="text.secondary" sx={{ mt: 0.25, fontSize: { xs: 11.5, sm: 12.5 }, lineHeight: 1.35 }}>{item.detail}</Typography>
                  </Box>
                );
              })}
            </Box>
          </Container>
        </Box>

        <Container maxWidth="lg">
          <Box component="section" id="about" aria-labelledby="about-heading" sx={sectionSx}>
            <Typography variant="overline" color="primary">GIỚI THIỆU</Typography>
            <Typography id="about-heading" component="h2" variant="h4" sx={{ mt: 1 }}>{content.teacherProfile.heading}</Typography>
            <Typography color="text.secondary" sx={{ mt: 2, maxWidth: 850 }}>{content.teacherProfile.biography}</Typography>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(2, minmax(0, 1fr))" }, gap: 2, mt: 3.5 }}>
              {[
                { heading: "Kinh nghiệm giảng dạy", items: content.teacherProfile.experience },
                { heading: "Bằng cấp và chứng chỉ", items: content.teacherProfile.qualifications },
              ].map((group) => (
                <Card component="article" key={group.heading} variant="outlined" sx={{ border: 0, borderTop: "1px solid", borderColor: studio.border, borderRadius: 0, boxShadow: "none" }}>
                  <CardContent>
                    <Typography component="h3" variant="h6">{group.heading}</Typography>
                    <Stack component="ul" spacing={1.25} sx={{ listStyle: "none", pl: 0, mb: 0, mt: 2 }}>
                      {group.items.map((item) => <Stack component="li" direction="row" spacing={1} key={item} sx={{ alignItems: "flex-start" }}><CheckCircleOutlined aria-hidden="true" color="success" sx={{ mt: "2px", flexShrink: 0 }} /><Typography variant="body2">{item}</Typography></Stack>)}
                    </Stack>
                  </CardContent>
                </Card>
              ))}
            </Box>
          </Box>
        </Container>

        <Box sx={{ bgcolor: studio.paper }}>
          <Container maxWidth="lg">
            <Box component="section" id="programs" aria-labelledby="programs-heading" sx={sectionSx}>
              <Typography variant="overline" color="primary">CHƯƠNG TRÌNH HỌC</Typography>
              <Typography id="programs-heading" component="h2" variant="h4" sx={{ mt: 1 }}>Ba nhóm chương trình</Typography>
              <Box data-testid="program-list" sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" }, alignItems: "stretch", gap: 2, mt: 3.5 }}>
                {content.programs.map((program, index) => {
                  const tone = programTone[program.accent];
                  const Icon = [AutoStories, SchoolOutlined, TrackChangesOutlined][index];
                  return (
                    <Card component="article" key={program.title} variant="outlined" sx={{ height: "100%", bgcolor: "transparent", border: 0, borderTop: "2px solid", borderColor: tone.icon, borderRadius: 0, boxShadow: "none" }}>
                      <CardContent>
                        <Icon aria-hidden="true" sx={{ color: tone.icon, fontSize: 30 }} />
                        <Typography component="h3" variant="h6" sx={{ mt: 1 }}>{program.title}</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>{program.summary}</Typography>
                        <Stack component="ul" spacing={0.75} sx={{ listStyle: "none", pl: 0, mb: 0, mt: 2 }}>
                          {program.topics.map((topic) => <Stack component="li" direction="row" spacing={0.8} key={topic} sx={{ alignItems: "center" }}><CheckCircleOutlined aria-hidden="true" sx={{ color: tone.icon, fontSize: 18 }} /><Typography variant="body2">{topic}</Typography></Stack>)}
                        </Stack>
                      </CardContent>
                    </Card>
                  );
                })}
              </Box>
            </Box>
          </Container>
        </Box>

        <Container maxWidth="lg">
          <Box component="section" id="method" aria-labelledby="method-heading" sx={{ ...sectionSx, pb: { xs: 4, sm: 5, md: 4 } }}>
            <Typography variant="overline" color="primary">PHƯƠNG PHÁP GIẢNG DẠY</Typography>
            <Typography id="method-heading" component="h2" variant="h4" sx={{ mt: 1 }}>Rõ ràng, vừa sức, đúng mục tiêu</Typography>
            <Box component="ol" sx={{ listStyle: "none", pl: 0, mt: 3, mb: 0 }}>
              {content.methods.map((method, index) => (
                <Box component="li" key={method.title} sx={{
                  display: "grid", gridTemplateColumns: { xs: "40px 1fr", md: "64px 1fr 2fr" },
                  alignItems: "baseline", gap: 1, py: 2, borderTop: "1px solid", borderColor: "divider",
                }}>
                  <Typography aria-hidden="true" sx={{ color: studio.plum, fontFamily: studio.displayFont, fontSize: 24 }}>0{index + 1}</Typography>
                  <Typography component="h3" variant="h6">{method.title}</Typography>
                  <Typography color="text.secondary" sx={{ gridColumn: { xs: 2, md: 3 } }}>{method.detail}</Typography>
                </Box>
              ))}
            </Box>
          </Box>

          <Box component="section" id="locations" aria-labelledby="locations-heading" data-testid="homepage-location-section" sx={compactSectionSx}>
            <Typography variant="overline" color="primary">{content.locations.eyebrow}</Typography>
            <Typography id="locations-heading" component="h2" variant="h4" sx={{ mt: 1 }}>{content.locations.heading}</Typography>
            <Box data-testid="homepage-location-layout" sx={{ display: "grid", gridTemplateColumns: showMap ? { xs: "minmax(0, 1fr)", md: "repeat(2, minmax(0, 1fr))" } : "minmax(0, 1fr)", gap: { xs: 2, md: 2.5 }, alignItems: "stretch", width: "100%", maxWidth: showMap ? "none" : 960, mx: "auto", mt: 3 }}>
              <Card data-testid="homepage-location-card" component="article" variant="outlined" sx={{ borderRadius: 3, background: studio.paper, borderColor: "#ded5f0" }}>
                <CardContent sx={{ p: { xs: 2.5, sm: 3.5 }, "&:last-child": { pb: { xs: 2.5, sm: 3.5 } } }}>
                  <Chip label={content.locations.primary.badge} color="primary" size="small" sx={{ fontWeight: 700 }} />
                  <Stack component="address" direction="row" spacing={1.25} sx={{ mt: 2, alignItems: "flex-start", fontStyle: "normal" }}>
                    <LocationOnOutlined color="primary" aria-hidden="true" sx={{ flexShrink: 0 }} />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography component="h3" variant="h6">{content.locations.primary.name}</Typography>
                      <Typography color="text.secondary" sx={{ mt: 0.75 }}>{content.locations.primary.address}</Typography>
                    </Box>
                  </Stack>
                  <Stack direction="row" spacing={1.25} sx={{ mt: 2.5, p: 2, alignItems: "flex-start", borderRadius: 2.5, bgcolor: "rgba(255,255,255,.72)", border: "1px solid #e1dcf0" }}>
                    <HomeWorkOutlined color="primary" aria-hidden="true" sx={{ flexShrink: 0 }} />
                    <Box>
                      <Typography sx={{ fontWeight: 700 }}>{content.locations.homeTeaching.title}</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{content.locations.homeTeaching.description}</Typography>
                    </Box>
                  </Stack>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 2.25 }}>{content.locations.note}</Typography>
                  <Box data-testid="homepage-location-actions" sx={{ display: "flex", mt: 2.5 }}>
                    <Button data-testid={showMap ? "google-maps-directions-link" : "google-maps-place-link"} component="a" href={showMap ? content.locations.primary.directionsUrl : content.locations.primary.placeUrl} target="_blank" rel="noopener noreferrer" variant="contained" startIcon={showMap ? <DirectionsOutlined /> : <LocationOnOutlined />} endIcon={!showMap ? <OpenInNewOutlined /> : undefined} sx={{ ...actionButtonSx, width: { xs: "100%", md: "auto" }, minWidth: { md: 220 }, height: 48 }}>{showMap ? "Chỉ đường" : "Xem vị trí và chỉ đường"}</Button>
                  </Box>
                </CardContent>
              </Card>
              {showMap && mapsEmbedApiKey ? <LocationMapPanel apiKey={mapsEmbedApiKey} onError={() => setMapFailed(true)} /> : null}
            </Box>
          </Box>

          <Box component="section" id="videos" aria-labelledby="videos-heading" sx={compactSectionSx}>
            <Typography variant="overline" color="primary">VIDEO HỌC TẬP</Typography>
            <Typography id="videos-heading" component="h2" variant="h4" sx={{ mt: 1 }}>Xem thử cách tiếp cận bài học</Typography>
            <Typography color="text.secondary" sx={{ mt: 1 }}>Video tham khảo để luyện nghe và ghi nhớ từ vựng qua ngữ cảnh.</Typography>
            <Box data-testid="learning-video-list" sx={{ display: { xs: "flex", md: "grid" }, gridTemplateColumns: { md: "repeat(2, minmax(0, 1fr))" }, gap: { xs: 1.5, md: 2.5 }, mt: 3.5, overflowX: { xs: "auto", md: "visible" }, scrollSnapType: { xs: "x mandatory", md: "none" }, scrollbarWidth: "none", "&::-webkit-scrollbar": { display: "none" } }}>
              {content.videos.map((video) => <Box key={video.url} sx={{ flex: { xs: "0 0 85vw", md: "initial" }, maxWidth: { xs: 560, md: "none" }, scrollSnapAlign: "start" }}><LearningVideo video={video} /></Box>)}
            </Box>
          </Box>

          <Box component="section" id="feedback" aria-label="Phản hồi phụ huynh" sx={{ ...sectionSx, position: "relative", pt: { xs: 4, sm: 4, md: 2 }, pb: { xs: 4, sm: 4, md: 4 } }}>
            <Typography variant="overline" color="primary">PHỤ HUYNH CHIA SẺ</Typography>
            <Typography component="h2" variant="h4" sx={{ display: { xs: "none", md: "block" }, mt: 1 }}>Những thay đổi phụ huynh nhận thấy</Typography>
            <Box data-testid="testimonial-list" sx={{ width: "100%", maxWidth: 1152, mt: { xs: 2, md: 3 }, mx: "auto", overflow: "hidden", borderRadius: 3 }}>
              <Box
                data-testid="testimonial-track"
                sx={{
                  display: { xs: "flex", md: "grid" },
                  gridTemplateColumns: { md: "repeat(3, minmax(0, 1fr))" },
                  gap: { md: 2.5 },
                  alignItems: "stretch",
                  transform: { xs: `translateX(-${activeTestimonial * 100}%)`, md: "none" },
                  transition: { xs: "transform 420ms ease", md: "none" },
                  "@media (prefers-reduced-motion: reduce)": { transition: "none" },
                }}
              >
                {content.testimonials.map((item, index) => {
                  const tone = testimonialTone[index % testimonialTone.length];
                  return (
                    <Card component="figure" aria-hidden={isDesktop ? undefined : index !== activeTestimonial} key={item.id} variant="outlined" sx={{ m: 0, flex: { xs: "0 0 100%", md: "initial" }, minWidth: 0, height: { md: "100%" }, borderRadius: 3, background: tone.background, borderColor: tone.border, boxShadow: "0 8px 22px rgba(57,42,94,.06)" }}>
                      <CardContent sx={{ width: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", p: { xs: 2.5, md: 4 }, "&:last-child": { pb: { xs: 2.5, md: 4 } } }}>
                        <FormatQuote aria-hidden="true" sx={{ color: tone.accent, fontSize: 30, mb: 0.5 }} />
                        <Typography component="blockquote" sx={{ m: 0, fontSize: { xs: 16, md: "inherit" }, lineHeight: { xs: 1.55, md: "inherit" } }}>{item.quote}</Typography>
                        <Box component="figcaption" sx={{ mt: 2.5 }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{item.guardianLabel}</Typography>
                          <Typography variant="caption" color="text.secondary">{item.studentLevel}</Typography>
                        </Box>
                      </CardContent>
                    </Card>
                  );
                })}
              </Box>
            </Box>
            <Stack data-testid="testimonial-dots" direction="row" aria-hidden="true" sx={{ display: { xs: "flex", md: "none" }, width: "100%", maxWidth: 1152, mx: "auto", justifyContent: "center", gap: 0.75, mt: 1.5 }}>
              {content.testimonials.map((item, index) => (
                <Box key={item.id} sx={{ width: index === activeTestimonial ? 20 : 7, height: 7, borderRadius: 4, bgcolor: index === activeTestimonial ? "primary.main" : "action.disabled", transition: "width 200ms ease", "@media (prefers-reduced-motion: reduce)": { transition: "none" } }} />
              ))}
            </Stack>
          </Box>

          <Box component="section" id="contact" aria-labelledby="contact-heading" data-testid="contact-section" sx={{ ...compactSectionSx, pt: { xs: 2, sm: 3, md: 2 }, scrollMarginTop: 72 }}>
            <Box sx={{ width: "100%", maxWidth: 1152, boxSizing: "border-box", mx: "auto", px: { xs: 2, sm: 4 }, py: { xs: 3, sm: 4 }, textAlign: { sm: "center" }, borderTop: "1px solid", borderColor: studio.border, background: studio.paper }}>
              <MenuBook color="primary" sx={{ fontSize: 30 }} />
              <Typography id="contact-heading" component="h2" variant="h4" sx={{ mt: 0.75 }}>{content.contact.heading}</Typography>
              <Typography color="text.secondary" sx={{ mt: 1 }}>{content.contact.description}</Typography>
              <Stack direction="row" useFlexGap sx={{ justifyContent: { sm: "center" }, flexWrap: "wrap", gap: 0.75, mt: 2 }}>{content.contact.highlights.map((item) => <Chip key={item} size="small" label={item} />)}</Stack>
              <Box data-testid="contact-actions" sx={{ display: "flex", gap: 1, mt: 2.5, maxWidth: 440, mx: "auto" }}>
                <Button component="a" href={content.contact.zaloUrl} target="_blank" rel="noopener noreferrer" variant="contained" startIcon={<ChatBubbleOutlined />} sx={{ flex: 1, minWidth: 0, minHeight: 44, px: 1, fontSize: 14, whiteSpace: "nowrap", "& .MuiButton-startIcon": { flexShrink: 0 } }}>Nhắn Zalo</Button>
                <Button component="a" href={content.contact.facebookUrl} target="_blank" rel="noopener noreferrer" aria-label={content.contact.facebookAriaLabel} variant="outlined" startIcon={<Facebook />} sx={{ flex: 1, minWidth: 0, minHeight: 44, px: 1, fontSize: 14, whiteSpace: "nowrap", "& .MuiButton-startIcon": { flexShrink: 0 } }}>{content.contact.facebookLabel}</Button>
              </Box>
            </Box>
          </Box>
        </Container>
      </Box>

      <Box component="footer" sx={{ borderTop: 1, borderColor: "divider", pt: 1, pb: "calc(8px + env(safe-area-inset-bottom, 0px))", bgcolor: studio.paper }}>
        <Container maxWidth="lg">
          <Typography color="text.secondary" sx={{ textAlign: "center", fontSize: 12, lineHeight: 1.4 }}>{content.footer.copy}</Typography>
        </Container>
      </Box>
    </Box>
    </ThemeProvider>
  );
}
