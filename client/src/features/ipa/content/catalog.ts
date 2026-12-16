// Broad en-US transcription. Spaces separate model phone boundaries, / separates syllables.
export const groups = [
  "Nguyên âm đơn",
  "Nguyên âm có r",
  "Nguyên âm đôi",
  "Âm tắc",
  "Âm xát",
  "Âm tắc xát",
  "Âm mũi",
  "Âm tiếp cận",
];
const rows = [
  [
    "i|sheep|ʃ i p|con cừu|ship|A sheep eats grass.|Nâng cao phần trước lưỡi, môi hơi cười.|Đừng thả lỏng thành âm trong ship.",
    "ɪ|ship|ʃ ɪ p|tàu thủy|sheep|The ship is big.|Hạ lưỡi một chút so với /i/, môi thả lỏng.|Đừng chỉ rút ngắn /i/ mà giữ nguyên lưỡi.",
    "ɛ|bed|b ɛ d|giường|bad|This is my bed.|Mở hàm vừa, phần trước lưỡi ở giữa.|Đừng mở rộng như bad.",
    "æ|cat|k æ t|con mèo|cut|The cat is sleeping.|Hạ hàm rộng, lưỡi thấp và đưa ra trước.|Tránh đọc giống e hoặc a tiếng Việt.",
    "ɑ|hot|h ɑ t|nóng|hut|The soup is hot.|Mở hàm rộng, hạ phía sau lưỡi, môi mở tự nhiên.|Đừng tròn môi quá mức.",
    "ɔ|ball|b ɔ l|quả bóng|bowl|Roll the ball.|Nâng nhẹ phía sau lưỡi, môi tròn vừa.|Nhiều vùng Mỹ đọc gần /ɑ/ cũng được.",
    "ʊ|full|f ʊ l|đầy|fool|My bag is full.|Nâng nhẹ phía sau lưỡi, môi tròn lỏng.|Đừng chu nhiều như /u/.",
    "u|pool|p u l|hồ bơi|pull|We swim in the pool.|Nâng thân lưỡi cao, chu tròn môi.|Giữ âm ổn định, tránh chuyển sang /ʊ/.",
    "ʌ|cup|k ʌ p|cái cốc|cap|This is a cup.|Mở hàm vừa, lưỡi ở giữa và thả lỏng môi.|Đừng kéo lưỡi quá xa về sau.",
    "ə|about|ə / b aʊ t|về| |Tell me about it.|Thả lỏng hàm và lưỡi ở giữa, nói nhẹ âm đầu.|Không nhấn mạnh âm đầu của about.",
  ],
  [
    "ɝ|bird|b ɝ d|con chim|board|A bird can fly.|Gom thân lưỡi về sau, hai cạnh tựa răng hàm, môi hơi tròn.|Giữ màu r, không rung đầu lưỡi.",
    "ɚ|teacher|t i / tʃ ɚ|giáo viên| |My teacher is kind.|Gom lưỡi nhẹ, môi hơi tròn ở âm cuối không nhấn.|Không bỏ màu r ở cuối.",
  ],
  [
    "eɪ|rain|ɹ eɪ n|mưa|ran|I like the rain.|Từ giữa phía trước, nâng lưỡi về /ɪ/, môi hơi cười.|Đừng dừng ở ê.",
    "aɪ|kite|k aɪ t|diều|kit|My kite is red.|Mở rộng hàm rồi nâng lưỡi ra trước, môi dẹt.|Lướt liền, không tách hai tiếng.",
    "ɔɪ|boy|b ɔɪ|cậu bé|buy|The boy can run.|Bắt đầu môi tròn rồi nâng lưỡi ra trước, mở môi.|Tránh giữ môi tròn suốt âm.",
    "aʊ|cow|k aʊ|con bò|coo|The cow eats grass.|Hạ lưỡi, mở hàm rồi thu môi tròn về /ʊ/.|Đừng bỏ phần lướt cuối.",
    "oʊ|boat|b oʊ t|thuyền|boot|The boat is blue.|Nâng phía sau lưỡi và khép dần môi tròn.|Tránh đọc một âm ô đứng yên.",
  ],
  [
    "p|pen|p ɛ n|bút mực|Ben|I have a pen.|Khép môi rồi bật hơi, lưỡi nghỉ.|Đừng rung cổ như /b/.",
    "b|bat|b æ t|con dơi|pat|A bat can fly.|Khép môi rồi mở với tiếng rung, lưỡi nghỉ.|Đừng bật hơi mạnh như /p/.",
    "t|ten|t ɛ n|số mười|den|Count to ten.|Đầu lưỡi chạm gờ ngay sau răng trên rồi bật hơi, môi mở.|Tránh đặt lưỡi giữa răng.",
    "d|day|d eɪ|ngày|they|Have a nice day.|Đầu lưỡi chạm gờ ngay sau răng trên rồi nhả, môi mở.|Đừng kéo thành âm xát.",
    "k|key|k i|chìa khóa|tea|Here is the key.|Nâng lưng lưỡi chạm phần mềm của vòm miệng rồi bật hơi, môi mở.|Đừng dùng đầu lưỡi.",
    "ɡ|go|ɡ oʊ|đi|show|Go home now.|Nâng lưng lưỡi chặn hơi ở phần mềm của vòm miệng rồi nhả, môi mở.|Không để hơi xát liên tục như g tiếng Việt.",
  ],
  [
    "f|fan|f æ n|quạt|van|Turn on the fan.|Răng trên chạm môi dưới, lưỡi nghỉ, thổi đều.|Không khép cả hai môi.",
    "v|van|v æ n|xe tải nhỏ|fan|The van is white.|Răng trên chạm nhẹ môi dưới, lưỡi nghỉ, đẩy hơi có rung.|Đừng quên rung cổ.",
    "θ|thin|θ ɪ n|mỏng|tin|The book is thin.|Đặt đầu lưỡi hé giữa răng, môi mở, thổi qua khe.|Đừng bật thành /t/ hay rít như /s/.",
    "ð|then|ð ɛ n|sau đó|den|Then we play.|Đầu lưỡi hé giữa răng, môi mở, đẩy hơi có rung.|Không chặn kín thành /d/.",
    "s|sip|s ɪ p|nhấp một ngụm|ship|Take a sip.|Đưa lưỡi gần gờ sau răng trên, môi dẹt, rít hơi qua giữa.|Đừng chu môi thành /ʃ/.",
    "z|zip|z ɪ p|kéo khóa|sip|Zip your bag.|Đưa lưỡi gần gờ sau răng trên, môi dẹt, rít hơi có rung.|Đừng mất rung thành /s/.",
    "ʃ|shoe|ʃ u|giày|Sue|Find my shoe.|Kéo lưỡi hơi lùi sau gờ lợi, chu môi và thổi đều.|Không bật đầu âm như /tʃ/.",
    "ʒ|vision|v ɪ / ʒ ə n|thị lực| |My vision is clear.|Nâng lưỡi hơi lùi sau gờ lợi, chu môi, thổi hơi có rung.|Không chặn hơi như /dʒ/.",
    "h|hat|h æ t|mũ|cat|Put on your hat.|Mở môi và họng, lưỡi chuẩn bị âm sau, hà hơi.|Đừng xát mạnh ở cuống lưỡi.",
  ],
  [
    "tʃ|chin|tʃ ɪ n|cằm|shin|Touch your chin.|Chặn bằng đầu lưỡi hơi lùi sau gờ lợi rồi nhả thành /ʃ/, môi chu.|Đừng bỏ phần chặn đầu.",
    "dʒ|jam|dʒ æ m|mứt|yam|I like jam.|Chặn lưỡi hơi lùi sau gờ lợi rồi nhả thành /ʒ/, môi chu.|Đừng chỉ đọc /z/.",
  ],
  [
    "m|map|m æ p|bản đồ|nap|Look at the map.|Khép môi, lưỡi nghỉ, ngân qua mũi.|Không bật môi thành /b/.",
    "n|net|n ɛ t|lưới|met|Here is a net.|Đặt đầu lưỡi lên gờ sau răng trên, môi mở, ngân qua mũi.|Đừng khép môi thành /m/.",
    "ŋ|sing|s ɪ ŋ|hát|sin|We sing together.|Nâng lưng lưỡi chạm phần mềm của vòm miệng, môi mở, ngân qua mũi.|Không thêm /ɡ/ cuối sing.",
  ],
  [
    "l|light|l aɪ t|ánh sáng|right|Turn on the light.|Đầu lưỡi chạm gờ sau răng trên, môi mở, hơi đi hai bên.|Không để hơi thoát qua mũi.",
    "ɹ|red|ɹ ɛ d|đỏ|led|My bike is red.|Gom lưỡi, không chạm vòm, hơi đi giữa, môi hơi chu.|Không rung đầu lưỡi.",
    "w|wet|w ɛ t|ướt|vet|My socks are wet.|Nâng lưng lưỡi, chu môi rồi mở nhanh, hơi đi giữa.|Đừng chạm răng vào môi như /v/.",
    "j|yes|j ɛ s|vâng|guess|Say yes.|Nâng mặt lưỡi gần vòm miệng phía trước, môi dẹt, lướt hơi ra.|Đừng bật thành /dʒ/.",
  ],
];
export const sounds = rows.flatMap((group, index) =>
  group.map((row) => {
    const [ipa, word, phones, meaning, pair, sentence, tip, mistake] =
      row.split("|");
    const voiced = !"p t k f θ s ʃ h tʃ".split(" ").includes(ipa);
    return {
      ipa,
      word,
      phones,
      meaning,
      pair: pair.trim(),
      sentence,
      tip,
      mistake,
      index,
      voiced,
      transcription: phones
        .replaceAll(" ", "")
        .replace("/", word === "about" ? "ˈ" : ".")
        .replace(/^(?=.*\.)/, "ˈ"),
    };
  }),
);
export type Sound = (typeof sounds)[number];
export const byWord = (word?: string) => sounds.find((s) => s.word === word);
export const byPhone = (ipa: string) => sounds.find((s) => s.ipa === ipa);
