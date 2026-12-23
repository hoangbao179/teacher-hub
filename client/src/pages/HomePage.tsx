import { StudyCarousel } from "../components/StudyCarousel";
import { ThemeProvider } from "@mui/material/styles";
import { homepageTheme, homepageTokens as studio } from "../theme";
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
  KeyboardArrowDown,
  HomeWorkOutlined,
  LocationOnOutlined,
  MenuBook,
  OpenInNewOutlined,
  PlayArrow,
  SchoolOutlined,
  WorkspacePremiumOutlined,
} from "@mui/icons-material";
import {
  Box,
  Button,
  Card,
  CardContent,
  Container,
  IconButton,
  Stack,
  Typography,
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

function LearningVideo({ video, playing, toggle }: { video: (typeof content.videos)[number]; playing: boolean; toggle: () => void }) {
  const id = youtubeId(video.url);
  const [thumbnailFailed, setThumbnailFailed] = useState(false);

  return (
    <Card component="article" variant="outlined" sx={{ overflow: "hidden", height: "100%", borderRadius: 0, border: 0, display: "flex", flexDirection: "column" }}>
      <Box data-testid="learning-video-media" sx={{ position: "relative", aspectRatio: "16 / 9", borderRadius: { xs: "10px", md: "12px" }, flexShrink: 0, overflow: "hidden", bgcolor: "grey.100" }}>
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
        ) : id ? (
          <>
            {thumbnailFailed && <Typography sx={{ p: 2, color: "text.secondary" }}>Xem trên YouTube</Typography>}
            {!thumbnailFailed && <Box
              component="img"
              src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
              alt=""
              width="1280"
              height="720"
              loading="lazy"
              onError={() => setThumbnailFailed(true)}
              sx={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: 0.9 }}
            />}
            <IconButton
              aria-label={`Phát video: ${video.title}`}
              onClick={toggle}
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
      <CardContent sx={{ flex: 1, px: 0 }}>
        <Typography component="h3" variant="h6">{video.title}</Typography>
        <Typography color="text.secondary" sx={{ mt: 0.5 }}>{video.description}</Typography>
        <Stack direction="row" sx={{ alignItems: "center", justifyContent: "space-between" }}>
          {(playing || !id) && <Button href={video.url} target="_blank" rel="noopener noreferrer">Mở trên YouTube</Button>}
          {playing && <Button onClick={toggle}>Đóng video</Button>}
        </Stack>
      </CardContent>
    </Card>
  );
}

const sectionSx = { py: { xs: 5, md: 8 }, scrollMarginTop: 84 } as const;
const threeColumnSx = { display: "grid", gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "repeat(3, minmax(0, 1fr))" }, gap: { xs: 3.5, md: 4 }, mt: 4 } as const;
const disclosureSx = {
  borderTop: "1px solid", borderColor: studio.border, mt: 2,
  interpolateSize: "allow-keywords",
  "&::details-content": {
    blockSize: 0,
    overflow: "hidden",
    transition: "block-size 240ms ease, content-visibility 240ms allow-discrete",
  },
  "&[open]::details-content": { blockSize: "auto" },
  "& summary": { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1.5, minHeight: 48, cursor: "pointer", listStyle: "none", fontWeight: 700, fontSize: 14 },
  "& summary svg": { transition: "transform 240ms ease" },
  "& summary::-webkit-details-marker": { display: "none" },
  "& summary:focus-visible": { outline: `3px solid ${studio.primary}`, outlineOffset: 3 },
  "&[open] summary svg": { transform: "rotate(180deg)" },
  "@media (prefers-reduced-motion: reduce)": {
    "&::details-content, & summary svg": { transition: "none" },
  },
} as const;
const actionButtonSx = {
  minHeight: 48,
  minWidth: 0,
  px: { xs: 1.25, sm: 2 },
  whiteSpace: "nowrap",
  fontSize: { xs: 13, sm: 14 },
  borderRadius: 2,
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
  "&:focus-visible": { outline: `3px solid ${studio.primary}`, outlineOffset: 2 },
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
    <Card data-testid="homepage-map-panel" variant="outlined" sx={{ minHeight: { xs: 280, md: "100%" }, overflow: "hidden", borderRadius: 3, borderColor: studio.border, background: studio.paper }}>
      <Box
        component="iframe"
        title="Bản đồ Lớp tiếng Anh cô Vy"
        src={`https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(apiKey)}&q=${location.latitude}%2C${location.longitude}`}
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        // React delegates iframe load, but not error; listen on the DOM node itself.
        ref={(iframe: HTMLIFrameElement | null) => {
          if (!iframe) return;
          iframe.addEventListener("error", onError);
          return () => iframe.removeEventListener("error", onError);
        }}
        sx={{ display: "block", width: "100%", height: "100%", minHeight: { xs: 320, md: 440 }, border: 0 }}
      />
    </Card>
  );
}

export function HomePage() {
  const [mapFailed, setMapFailed] = useState(false);
  const mapsEmbedApiKey = import.meta.env.VITE_GOOGLE_MAPS_EMBED_API_KEY?.trim();
  const showMap = Boolean(mapsEmbedApiKey) && !mapFailed;

  useEffect(() => {
    if (window.location.hash === "#contact") document.getElementById("contact")?.scrollIntoView();
  }, []);



  return (
    <ThemeProvider theme={homepageTheme}>
    <Box
      sx={{
        bgcolor: "#fff",
        color: studio.textPrimary,
        fontFamily: studio.displayFont,
        "& .MuiContainer-root": { px: { xs: 2, sm: 3 } },
        "& h1, & h2, & h3, & h4, & h5, & h6": { textWrap: "balance" },
        "& h2": { fontFamily: studio.displayFont, fontSize: { xs: 29, md: 36 }, lineHeight: 1.22, letterSpacing: "-.025em" },
        "& p, & blockquote": { textWrap: "pretty" },
      }}
    >
      <PublicHeader active="home" showHomepageLinks />

      <Box component="main">
        <Box sx={{ background: studio.blush }}>
          <Container maxWidth="lg">
            <Box component="section" id="hero" aria-labelledby="hero-heading" sx={{ ...sectionSx, pt: { xs: 4, md: 6 }, pb: { xs: 3, md: 4 } }}>
              <Box sx={{ display: "grid", gridTemplateAreas: { xs: '"copy" "photo" "links"', md: '"copy photo" "links photo"' }, gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "minmax(0, 1.05fr) minmax(0, 1fr)" }, columnGap: { md: 6 }, rowGap: { xs: 0, md: 3 }, alignItems: "center" }}>
                <Box sx={{ gridArea: "copy", alignSelf: "end" }}>
                  <Typography variant="overline" color="primary" sx={{ fontWeight: 800 }}>{content.hero.eyebrow}</Typography>
                  <Typography id="hero-heading" component="h1" variant="h3" sx={{ mt: 1, fontFamily: studio.displayFont, color: studio.textPrimary, fontWeight: 700, fontSize: { xs: 38, md: "clamp(48px, 4vw, 56px)" }, lineHeight: 1.13, letterSpacing: "-.035em" }}>{content.hero.heading}</Typography>
                  <Typography color="text.secondary" sx={{ mt: 2, maxWidth: 650, fontSize: { md: "1.08rem" } }}>{content.hero.description}</Typography>
                  <Button component="a" href="#contact" variant="contained" sx={{ mt: 3, width: { xs: "100%", md: "auto" }, minHeight: 46 }}>{content.contact.heading}</Button>
                </Box>
                <Box data-testid="homepage-hero-features" sx={{ gridArea: "links", alignSelf: "start", display: "grid", gridTemplateColumns: { xs: "minmax(0, 1fr)", lg: "repeat(2, minmax(0, 1fr))" }, columnGap: 2, mt: { xs: 3, md: 0 } }}>
                    <Box component={Link} to={content.learning.path} data-testid="homepage-hero-learning" sx={heroFeatureCardSx}>
                      <Box aria-hidden="true" sx={{ width: 36, height: 36, display: "grid", placeItems: "center", color: studio.primary }}><AutoStories /></Box>
                      <Box sx={{ minWidth: 0 }}><Typography sx={{ fontWeight: 800, fontSize: { xs: 16, sm: 18 } }}>{content.learning.shortLabel}</Typography><Typography color="text.secondary" sx={{ mt: 0.2, fontSize: { xs: 13, sm: 14 }, lineHeight: 1.35 }}>{content.learning.shortDescription}</Typography></Box>
                      <ArrowForward aria-hidden="true" sx={{ fontSize: studio.iconSize, color: studio.primary }} />
                    </Box>
                    <Box component={Link} to={content.bookLibrary.path} data-testid="homepage-hero-books" sx={heroFeatureCardSx}>
                      <Box aria-hidden="true" sx={{ width: 36, height: 36, display: "grid", placeItems: "center", color: studio.primary }}><MenuBook fontSize="small" /></Box>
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
                    sx={{ display: "block", width: "100%", height: "auto", aspectRatio: "4 / 3", objectFit: "cover", objectPosition: content.media.teacherPhotoFocalPosition, borderRadius: { xs: "10px", md: "12px" } }}
                  />
                </Box>
              </Box>
            </Box>
          </Container>
        </Box>

        <Box component="section" id="trust" aria-label="Thông tin tin cậy" data-testid="homepage-trust-strip" sx={{ bgcolor: studio.blush, pb: { xs: 3, md: 3.5 } }}>
          <Container maxWidth="lg">
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "repeat(2, minmax(0, 1fr))", md: "repeat(4, minmax(0, 1fr))" }, rowGap: 3, borderTop: "1px solid", borderColor: studio.border, pt: 3 }}>
              {content.trustItems.map((item, index) => {
                const Icon = trustIcons[item.id];
                return (
                  <Box key={item.id} data-testid={`homepage-trust-item-${item.id}`} sx={{ minWidth: 0, p: { xs: 1.5, sm: 2 }, textAlign: "center", borderLeft: { xs: index % 2 ? `1px solid ${studio.border}` : "none", md: index ? `1px solid ${studio.border}` : "none" }, borderColor: studio.border }}>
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
          <Box component="section" id="about" aria-labelledby="about-heading" sx={{ ...sectionSx, overflowAnchor: "none" }}>
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "minmax(0, 1fr)", md: "repeat(2, minmax(0, 1fr))" }, gap: { xs: 3.5, md: 8 } }}>
              <Box>
                <Typography id="about-heading" component="h2" variant="h4">Cô {content.teacherName}</Typography>
                <Typography color="text.secondary" sx={{ mt: 2 }}>{content.teacherProfile.biography}</Typography>
              </Box>
              <Box>
                <Typography component="h3" variant="h6">{content.teacherProfile.highlightsHeading}</Typography>
                <Stack component="ul" spacing={1.25} sx={{ pl: 2.5, mt: 2, "& li::marker": { color: studio.primary } }}>
                  {[content.teacherProfile.experience[2], content.teacherProfile.qualifications[1]].map(item => <Typography component="li" variant="body2" key={item}>{item}</Typography>)}
                </Stack>
                {[
                  { heading: content.teacherProfile.experienceHeading, items: content.teacherProfile.experience },
                  { heading: content.teacherProfile.qualificationsHeading, items: content.teacherProfile.qualifications },
                ].map(group => (
                  <Box component="details" key={group.heading} sx={disclosureSx}>
                    <Box component="summary">{group.heading}<KeyboardArrowDown aria-hidden="true" /></Box>
                    <Stack component="ul" spacing={1} sx={{ pl: 2.5, pb: 1.5, mt: 0.5, color: "text.secondary" }}>
                      {group.items.map(item => <Typography component="li" variant="body2" key={item}>{item}</Typography>)}
                    </Stack>
                  </Box>
                ))}
              </Box>
            </Box>
          </Box>
        </Container>

        <Box sx={{ bgcolor: studio.blush }}>
          <Container maxWidth="lg">
            <Box component="section" id="programs" aria-labelledby="programs-heading" sx={sectionSx}>
              <Typography variant="overline" color="primary">CHƯƠNG TRÌNH HỌC</Typography>
              <Typography id="programs-heading" component="h2" variant="h4" sx={{ mt: 1 }}>{content.programsHeading}</Typography>
              <Box data-testid="program-list" sx={threeColumnSx}>
                {content.programs.map((program, index) => {
                  return (
                    <Card component="article" key={program.title} variant="outlined" sx={{ height: "100%", bgcolor: "transparent", border: 0, borderTop: "2px solid", borderColor: studio.primary, borderRadius: 0, boxShadow: "none" }}>
                      <CardContent sx={{ px: 0 }}>
                        <Typography aria-hidden="true" sx={{ color: studio.primary, fontSize: 13, fontWeight: 700 }}>0{index + 1}</Typography>
                        <Typography component="h3" variant="h6" sx={{ mt: 1 }}>{program.title}</Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>{program.summary}</Typography>
                        <Stack component="ul" spacing={0.75} sx={{ listStyle: "none", pl: 0, mb: 0, mt: 2 }}>
                          {program.topics.map((topic) => <Stack component="li" direction="row" spacing={0.8} key={topic} sx={{ alignItems: "center" }}><CheckCircleOutlined aria-hidden="true" sx={{ color: studio.primary, fontSize: 18 }} /><Typography variant="body2">{topic}</Typography></Stack>)}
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
          <Box component="section" id="method" aria-labelledby="method-heading" sx={sectionSx}>
            <Typography variant="overline" color="primary">PHƯƠNG PHÁP GIẢNG DẠY</Typography>
            <Typography id="method-heading" component="h2" variant="h4" sx={{ mt: 1 }}>Rõ ràng, vừa sức, đúng mục tiêu</Typography>
            <Box component="ol" sx={{ ...threeColumnSx, listStyle: "none", pl: 0, mb: 0 }}>
              {content.methods.map((method, index) => (
                <Box component="li" key={method.title} sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
                  <Box aria-hidden="true" sx={{ flexShrink: 0, display: "grid", placeItems: "center", width: 36, height: 36, borderRadius: "50%", bgcolor: studio.blush, color: studio.primary, fontSize: 13, fontWeight: 700 }}>0{index + 1}</Box>
                  <Box><Typography component="h3" variant="h6" sx={{ fontSize: 18 }}>{method.title}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>{method.detail}</Typography></Box>
                </Box>
              ))}
            </Box>
          </Box>

          <Box component="section" id="locations" aria-labelledby="locations-heading" data-testid="homepage-location-section" sx={{ ...sectionSx, borderTop: "1px solid", borderColor: studio.border }}>
            <Typography variant="overline" color="primary">{content.locations.eyebrow}</Typography>
            <Typography id="locations-heading" component="h2" variant="h4" sx={{ mt: 1 }}>{content.locations.heading}</Typography>
            <Box data-testid="homepage-location-layout" sx={{ display: "grid", gridTemplateColumns: showMap ? { xs: "minmax(0, 1fr)", md: "repeat(2, minmax(0, 1fr))" } : "minmax(0, 1fr)", gap: { xs: 2, md: 2.5 }, alignItems: "stretch", width: "100%", mt: 3 }}>
              <Card data-testid="homepage-location-card" component="article" variant="outlined" sx={{ border: 0, borderRadius: 0, background: studio.paper }}>
                <CardContent sx={{ p: 0, "&:last-child": { pb: 0 } }}>
                  <Typography variant="body2" color="text.secondary">{content.locations.primary.badge}</Typography>
                  <Stack component="address" direction="row" spacing={1.25} sx={{ mt: 2, alignItems: "flex-start", fontStyle: "normal" }}>
                    <LocationOnOutlined color="primary" aria-hidden="true" sx={{ flexShrink: 0 }} />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography component="h3" variant="h6">{content.locations.primary.name}</Typography>
                      <Typography color="text.secondary" sx={{ mt: 0.75 }}>{content.locations.primary.address}</Typography>
                    </Box>
                  </Stack>
                  <Stack direction="row" spacing={1.25} sx={{ mt: 2.5, alignItems: "flex-start" }}>
                    <HomeWorkOutlined color="primary" aria-hidden="true" sx={{ flexShrink: 0 }} />
                    <Box>
                      <Typography sx={{ fontWeight: 700 }}>{content.locations.homeTeaching.title}</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{content.locations.homeTeaching.description}</Typography>
                    </Box>
                  </Stack>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 2.25 }}>{content.locations.note}</Typography>
                  <Box data-testid="homepage-location-actions" sx={{ display: "flex", mt: 2.5 }}>
                    <Button data-testid={showMap ? "google-maps-directions-link" : "google-maps-place-link"} component="a" href={showMap ? content.locations.primary.directionsUrl : content.locations.primary.placeUrl} target="_blank" rel="noopener noreferrer" variant="outlined" startIcon={showMap ? <DirectionsOutlined /> : <LocationOnOutlined />} endIcon={!showMap ? <OpenInNewOutlined /> : undefined} sx={{ ...actionButtonSx, width: { xs: "100%", md: "auto" }, minWidth: { md: 220 }, height: 48 }}>{showMap ? "Chỉ đường" : "Xem vị trí và chỉ đường"}</Button>
                  </Box>
                </CardContent>
              </Card>
              {showMap && mapsEmbedApiKey ? <LocationMapPanel apiKey={mapsEmbedApiKey} onError={() => setMapFailed(true)} /> : null}
            </Box>
          </Box>

          <Box component="section" id="videos" aria-labelledby="videos-heading" sx={{ ...sectionSx, borderTop: "1px solid", borderColor: studio.border }}>
            <Typography variant="overline" color="primary">VIDEO HỌC TẬP</Typography>
            <Typography id="videos-heading" component="h2" variant="h4" sx={{ mt: 1 }}>{content.videosHeading}</Typography>
            <Typography color="text.secondary" sx={{ mt: 1 }}>{content.videosDescription}</Typography>
            <StudyCarousel kind="learning-video" count={content.videos.length}
              render={(index, playing, toggle) => <LearningVideo video={content.videos[index]} playing={playing} toggle={toggle} />} />
          </Box>

        </Container>
        <Box component="section" id="feedback" aria-label="Phản hồi phụ huynh" sx={{ ...sectionSx, bgcolor: studio.blush }}>
          <Container maxWidth="lg">
            <Typography variant="overline" color="primary">PHỤ HUYNH CHIA SẺ</Typography>
            <Typography component="h2" variant="h4" sx={{ mt: 1 }}>{content.feedbackHeading}</Typography>
            <StudyCarousel kind="testimonial" count={content.testimonials.length}
              render={(index) => {
                  const item = content.testimonials[index];
                  return (
                    <Card component="figure" key={item.id} variant="outlined" sx={{ m: 0, minWidth: 0, height: { md: "100%" }, borderRadius: { xs: "10px", md: "12px" }, background: studio.paper, borderColor: studio.border, boxShadow: "none" }}>
                      <CardContent sx={{ width: "100%", boxSizing: "border-box", display: "flex", flexDirection: "column", p: { xs: 2.5, md: 4 }, "&:last-child": { pb: { xs: 2.5, md: 4 } } }}>
                        <FormatQuote aria-hidden="true" sx={{ color: studio.primary, fontSize: 30, mb: 0.5 }} />
                        <Typography component="blockquote" sx={{ m: 0, fontSize: { xs: 16, md: "inherit" }, lineHeight: { xs: 1.55, md: "inherit" } }}>{item.quote}</Typography>
                        <Box component="figcaption" sx={{ mt: 2.5 }}>
                          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>{item.guardianLabel}</Typography>
                          <Typography variant="caption" color="text.secondary">{item.studentLevel}</Typography>
                        </Box>
                      </CardContent>
                    </Card>
                  );
              }} />
          </Container>
        </Box>

        <Box component="section" id="contact" aria-labelledby="contact-heading" data-testid="contact-section" sx={{ ...sectionSx, bgcolor: studio.paper }}>
          <Container maxWidth="lg">
            <Box sx={{ width: "100%", boxSizing: "border-box", mx: "auto", textAlign: "center" }}>
              <Typography variant="overline" color="primary">LIÊN HỆ</Typography>
              <Typography id="contact-heading" component="h2" variant="h4" sx={{ mt: 0.75 }}>{content.contact.heading}</Typography>
              <Typography color="text.secondary" sx={{ mt: 1, maxWidth: 760, mx: "auto" }}>{content.contact.description}</Typography>
              <Stack direction="row" useFlexGap sx={{ justifyContent: "center", flexWrap: "wrap", gap: 1.5, mt: 2 }}>{content.contact.highlights.map((item) => <Typography key={item} variant="body2" color="text.secondary">{item}</Typography>)}</Stack>
              <Box data-testid="contact-actions" sx={{ display: "flex", gap: 1, mt: 2.5, maxWidth: 440, mx: "auto" }}>
                <Button component="a" href={content.contact.zaloUrl} target="_blank" rel="noopener noreferrer" variant="contained" startIcon={<ChatBubbleOutlined />} sx={{ flex: 1, minWidth: 0, minHeight: 44, px: 1, fontSize: 14, whiteSpace: "nowrap", "& .MuiButton-startIcon": { flexShrink: 0 } }}>Nhắn Zalo</Button>
                <Button component="a" href={content.contact.facebookUrl} target="_blank" rel="noopener noreferrer" aria-label={content.contact.facebookAriaLabel} variant="outlined" startIcon={<Facebook />} sx={{ flex: 1, minWidth: 0, minHeight: 44, px: 1, fontSize: 14, whiteSpace: "nowrap", "& .MuiButton-startIcon": { flexShrink: 0 } }}>{content.contact.facebookLabel}</Button>
              </Box>
            </Box>
          </Container>
        </Box>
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
