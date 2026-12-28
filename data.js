/* =========================================================================
   SoulSync — data.js
   All user-facing copy in Korean + English lives here so the two languages
   can never drift apart. Loaded as a classic script (no build step), and also
   exported for Node-based checks.
   ========================================================================= */
(function (root) {
  "use strict";

  /* ---------------------------------------------------------------- UI copy */
  var UI = {
    "brand.tagline": { ko: "신앙과 마음, 삶의 리듬", en: "Faith, heart, and the rhythm of life", zh: "信仰与心灵，生活的节奏", vi: "Đức tin, tâm hồn và nhịp sống", ja: "信仰と心、暮らしのリズム" },
    "brand.tagline.mind": { ko: "마음과 호흡, 하루의 리듬", en: "Mind, breath, and the rhythm of the day", zh: "心灵与呼吸，一天的节奏", vi: "Tâm trí, hơi thở và nhịp của ngày", ja: "心と呼吸、一日のリズム" },

    /* The two ways into the app. `mind` is the default: a wide, non-religious
       mind-care mode anyone — a first-time visitor, a hackathon judge, a
       Pioneer who is not Catholic — can open without explaining themselves.
       `catholic` opens the prayer life the app was first built around. */
    "mode.label": { ko: "모드 선택", en: "Choose a mode", zh: "选择模式", vi: "Chọn chế độ", ja: "モードを選ぶ" },
    "mode.mind": { ko: "모두를 위한 마음 돌봄", en: "Mind Care", zh: "为所有人而设的心灵照护", vi: "Chăm sóc tâm trí cho mọi người", ja: "すべての人のための心のケア" },
    "mode.catholic": { ko: "천주교 신자 · 묵상·묵주기도", en: "Catholic · Rosary", zh: "天主教徒 · 默想·玫瑰经", vi: "Công giáo · Suy niệm & Chuỗi Mân Côi", ja: "カトリック・黙想とロザリオ" },
    "mode.switchedMind": { ko: "마음 돌봄 모드로 열었어요", en: "In Mind Care now", zh: "已切换到心灵照护模式", vi: "Đã chuyển sang chế độ chăm sóc tâm trí", ja: "心のケアモードで開きました" },
    "mode.switchedCatholic": { ko: "천주교 · 묵상·묵주기도 모드로 열었어요", en: "In Catholic · Rosary now", zh: "已切换到天主教 · 默想·玫瑰经模式", vi: "Đã chuyển sang chế độ Công giáo · Suy niệm & Chuỗi Mân Côi", ja: "カトリック・黙想とロザリオのモードで開きました" },

    /* The first visit's welcome dialog: the same two ways in, as two cards
       over the softly dimmed home, with a ten-second guide under them. The
       copy has to be readable by someone who has never heard of the app, so
       every line names what the screen in question actually does. */
    "welcome.eyebrow": { ko: "SOULSYNC 시작하기", en: "WELCOME TO SOULSYNC", zh: "开始 SOULSYNC", vi: "BẮT ĐẦU SOULSYNC", ja: "SOULSYNCをはじめる" },
    "welcome.title": { ko: "어떤 마음으로 시작할까요?", en: "How would you like to begin?", zh: "想以怎样的心情开始？", vi: "Bạn muốn bắt đầu với tâm trạng nào?", ja: "どんな気持ちで始めますか？" },
    "welcome.sub": { ko: "편한 쪽을 고르면 그 마음에 맞춰 열어 드려요. 언제든 바꿀 수 있어요.",
      en: "Choose the one that feels right today — you can change it any time.", zh: "选择让你舒服的一边，我们会按那份心情为你打开。随时都可以更换。", vi: "Chọn bên bạn thấy thoải mái, chúng tôi sẽ mở theo tâm trạng đó. Bạn có thể đổi bất cứ lúc nào.", ja: "心地よいほうを選べば、その気持ちに合わせて開きます。いつでも変えられます。" },
    "welcome.tap": { ko: "카드를 누르면 바로 시작해요", en: "Tap a card to start", zh: "点一下卡片就开始了", vi: "Chạm vào thẻ là bắt đầu ngay", ja: "カードを押すとすぐ始まります" },
    "welcome.mindTitle": { ko: "모두를 위한 마음 돌봄", en: "Mind Care · for everyone", zh: "为所有人而设的心灵照护", vi: "Chăm sóc tâm trí cho mọi người", ja: "すべての人のための心のケア" },
    "welcome.mindDesc": { ko: "마음 돌봄 · 1분 호흡",
      en: "Mind Care · 1-min breathing", zh: "心灵照护 · 1分钟呼吸", vi: "Chăm sóc tâm trí · 1 phút thở", ja: "心のケア・1分の呼吸" },
    "welcome.catholicTitle": { ko: "천주교 신자 · 묵상·묵주기도", en: "Catholic · Reflection & Rosary", zh: "天主教徒 · 默想与玫瑰经", vi: "Công giáo · Suy niệm & Chuỗi Mân Côi", ja: "カトリック・黙想とロザリオ" },
    "welcome.catholicDesc": { ko: "묵주기도 · 오늘의 말씀",
      en: "Rosary · today's scripture", zh: "玫瑰经 · 今日圣言", vi: "Chuỗi Mân Côi · Lời Chúa", ja: "ロザリオ・今日のみことば" },
    "welcome.guideTitle": { ko: "이렇게 써요", en: "How it works", zh: "这样使用", vi: "Cách dùng", ja: "使い方" },
    "welcome.step1Title": { ko: "지금 내 마음 고르기", en: "Choose how you feel", zh: "选择此刻的心情", vi: "Chọn cảm xúc hiện tại", ja: "今の気持ちを選ぶ" },
    "welcome.step1Body": { ko: "감정 칩을 누르면 맞춤 한마디와 추천 루틴이 와요.",
      en: "Tap a mood, and a line and a small routine will follow.", zh: "点一下情绪标签，就会送上为你的一句话和推荐的小习惯。", vi: "Chạm vào thẻ cảm xúc, một lời dành riêng và một thói quen nhỏ sẽ đến.", ja: "気分のチップを押すと、あなたに合わせた一言と小さな習慣が届きます。" },
    "welcome.step2Title": { ko: "1분 호흡 · 명상 / 묵주기도 듣기", en: "A minute of breathing, or the rosary", zh: "1分钟呼吸·冥想 / 聆听玫瑰经", vi: "1 phút thở · thiền / nghe Chuỗi Mân Côi", ja: "1分の呼吸・瞑想／ロザリオを聴く" },
    "welcome.step2Body": { ko: "소리는 원할 때만 켜요.",
      en: "Sound is off until you turn it on.", zh: "声音想听时再打开。", vi: "Chỉ bật âm thanh khi bạn muốn.", ja: "音は必要なときだけオンにします。" },
    "welcome.step3Title": { ko: "AI 코치 & 하루 루틴·Pi", en: "The AI coach and your daily routine", zh: "AI 教练 & 每日习惯·Pi", vi: "AI Coach & thói quen mỗi ngày·Pi", ja: "AIコーチ＆毎日の習慣・Pi" },
    "welcome.step3Body": { ko: "작은 루틴 하나로 스트릭이 이어져요. 기록은 선택이에요.",
      en: "One small routine keeps your streak going. Writing a note is optional.", zh: "一个小小的习惯就能延续连续记录。记录是可选的。", vi: "Chỉ một thói quen nhỏ cũng giữ được chuỗi ngày. Ghi chép là tùy chọn.", ja: "小さな習慣ひとつで連続記録がつながります。記録は任意です。" },
    "welcome.switchHint": { ko: "고른 모드는 홈 위쪽 바에서 언제든 바꿀 수 있어요.",
      en: "You can change modes any time from the bar at the top of Home.", zh: "所选模式可以随时在首页上方的栏里更换。", vi: "Bạn có thể đổi chế độ bất cứ lúc nào ở thanh phía trên Trang chủ.", ja: "選んだモードはホーム上部のバーからいつでも変えられます。" },
    /* Where the app-wide note lives now: on the home plate's photograph, not in
       the header, so the welcome sheet tells a first-time reader where to look
       for the music. */
    "welcome.bgmHint": { ko: "배경음악은 꺼진 채 시작해요. 홈 배너 ♫ 버튼으로 켤 수 있어요.",
      en: "Background music starts off. Tap ♫ on the home banner whenever you want it.", zh: "背景音乐默认关闭。想听时点首页横幅上的 ♫ 就能开启。", vi: "Nhạc nền mặc định tắt. Chạm ♫ trên banner Trang chủ khi nào bạn muốn bật.", ja: "BGMはオフの状態で始まります。聴きたいときはホームバナーの ♫ ボタンでオンにできます。" },
    "welcome.close": { ko: "안내 닫기", en: "Close the guide", zh: "关闭说明", vi: "Đóng hướng dẫn", ja: "ガイドを閉じる" },
    /* The header's guide pill is a word now: the label and the longer name a
       screen reader hears. Both carry the visible word, so "안내" / "Guide"
       can be spoken to the app by name. */
    "guide.label": { ko: "안내", en: "Guide", zh: "指南", vi: "Hướng dẫn", ja: "ガイド" },
    "guide.open": { ko: "사용 안내", en: "Open the guide", zh: "使用指南", vi: "Mở hướng dẫn", ja: "使い方ガイド" },

    /* Six ways in since 2026-12-10 (루틴 and Pi parted), so every bottom label
       has to stand on one line in a sixth of a 360px phone: ~52px of column
       for a 10px label. The words that name a room are kept — 묵주 · 명상 ·
       코치 — and only the length is trimmed: 묵주기도 → 묵주, 마음 명상 → 명상,
       BGM 듣기 → BGM. Each is short enough that none of the five languages
       wraps, clips or needs an ellipsis. */
    "nav.home": { ko: "홈", en: "Home", zh: "首页", vi: "Trang chủ", ja: "ホーム" },
    "nav.rosary": { ko: "묵주", en: "Rosary", zh: "玫瑰经", vi: "Mân Côi", ja: "ロザリオ" },
    "nav.meditation": { ko: "명상", en: "Mind", zh: "冥想", vi: "Thiền", ja: "瞑想" },
    "nav.coach": { ko: "AI 코치", en: "AI Coach", zh: "AI 教练", vi: "AI Coach", ja: "AIコーチ" },
    "nav.routine": { ko: "루틴", en: "Routine", zh: "习惯", vi: "Thói quen", ja: "習慣" },
    // Pi's own room: the coin, the offering and the wallet. The name is the
    // same two letters in every language, which is why it fits a sixth of the
    // bar without a translation.
    "nav.pi": { ko: "Pi", en: "Pi", zh: "Pi", vi: "Pi", ja: "Pi" },
    // The sixth tab, last: the one song 므나 님 let SoulSync play in full.
    "nav.music": { ko: "BGM", en: "BGM", zh: "音乐", vi: "Nhạc", ja: "音楽" },
    "nav.label": { ko: "주요 화면", en: "Main screens", zh: "主要画面", vi: "Màn hình chính", ja: "主な画面" },

    /* --- mind mode: home ------------------------------------------------- */
    "home.verseLabelMind": { ko: "오늘의 한 줄", en: "A line for today", zh: "今日一句", vi: "Một câu cho hôm nay", ja: "今日のひとこと" },
    "home.verseTagMind": { ko: "마음챙김", en: "Mindful", zh: "正念", vi: "Chánh niệm", ja: "マインドフル" },
    "home.mindLineCheckOff": { ko: "오늘의 한 줄 체크", en: "Mark today's line as read", zh: "标记今日一句为已读", vi: "Đánh dấu đã đọc câu hôm nay", ja: "今日のひとことを読んだ" },
    "home.mindLineCheckOn": { ko: "오늘의 한 줄 체크 해제", en: "Unmark today's line", zh: "取消今日一句的标记", vi: "Bỏ đánh dấu câu hôm nay", ja: "今日のひとことの印を外す" },
    "home.minuteCtaMind": { ko: "1분 호흡 명상", en: "1-minute breathing", zh: "1分钟呼吸冥想", vi: "1 phút thở thiền", ja: "1分の呼吸瞑想" },
    "home.prayerCtaMind": { ko: "호흡 명상 시작하기", en: "Begin a breathing pause", zh: "开始呼吸冥想", vi: "Bắt đầu thở thiền", ja: "呼吸瞑想を始める" },
    "home.rosaryCtaMind": { ko: "마음 명상으로 이어가기", en: "Continue with meditation", zh: "进入心灵冥想", vi: "Tiếp tục với thiền tâm trí", ja: "心の瞑想へ進む" },
    "home.todo.breath": { ko: "1분 호흡 1회", en: "One minute of breathing", zh: "1分钟呼吸 1次", vi: "Thở 1 phút 1 lần", ja: "1分の呼吸 1回" },
    "home.todo.meditation": { ko: "마음 명상 10분", en: "Ten minutes of meditation", zh: "心灵冥想 10分钟", vi: "Thiền tâm trí 10 phút", ja: "心の瞑想10分" },
    "home.todo.mindLine": { ko: "오늘의 한 줄", en: "One mindful line", zh: "今日一句", vi: "Một câu hôm nay", ja: "今日のひとこと" },
    "home.todo.journal": { ko: "감사·감정 기록 1회", en: "One gratitude note", zh: "感恩·情绪记录 1次", vi: "Ghi lòng biết ơn & cảm xúc 1 lần", ja: "感謝・感情の記録 1回" },
    "home.todoOptional": { ko: "선택", en: "Optional", zh: "可选", vi: "Tùy chọn", ja: "任意" },

    /* --- mind mode: the one-minute breathing sheet ----------------------- */
    "minute.titleMind": { ko: "1분 호흡 명상", en: "One-minute breathing", zh: "1分钟呼吸冥想", vi: "Thở thiền 1 phút", ja: "1分の呼吸瞑想" },
    "minute.doneTitleMind": { ko: "1분을 마쳤어요", en: "One minute, complete", zh: "一分钟完成了", vi: "Đã xong một phút", ja: "1分ができました" },
    "minute.doneBodyMind": {
      ko: "짧아도 괜찮아요. 고른 숨 한 번이 오늘의 중심이 됩니다.",
      en: "Short is fine. One breath, taken on purpose, becomes the center of the day.", zh: "短一点也没关系。有意识地一次呼吸，会成为今天的心。", vi: "Ngắn cũng không sao. Một hơi thở có chủ đích trở thành tâm điểm của ngày.", ja: "短くても大丈夫。意識してとった一度の呼吸が、今日の中心になります。"
    },

    /* --- mind mode: the meditation screen -------------------------------- */
    "med.title": { ko: "마음 명상", en: "Meditation", zh: "心灵冥想", vi: "Thiền tâm trí", ja: "心の瞑想" },
    "med.sub": { ko: "호흡에 머물고, 마음으로 돌아오는 시간", en: "Rest in your breath, return to your heart", zh: "停留在呼吸里，回到心里的一段时间", vi: "Thời gian ở lại với hơi thở và trở về với lòng mình", ja: "呼吸にとどまり、心に戻る時間" },
    "med.topicLabel": { ko: "무엇에 머물까요", en: "What would you like to rest on?", zh: "想在什么上停留？", vi: "Bạn muốn dừng lại ở đâu?", ja: "何にとどまりますか" },
    "med.topic.breath": { ko: "호흡", en: "Breath", zh: "呼吸", vi: "Hơi thở", ja: "呼吸" },
    "med.topic.mindful": { ko: "마음챙김", en: "Mindfulness", zh: "正念", vi: "Chánh niệm", ja: "マインドフルネス" },
    "med.topic.body": { ko: "바디스캔", en: "Body scan", zh: "身体扫描", vi: "Quét cơ thể", ja: "ボディスキャン" },
    "med.topic.gratitude": { ko: "감사 묵상", en: "Gratitude", zh: "感恩默想", vi: "Suy niệm biết ơn", ja: "感謝の瞑想" },
    "med.guide.breath": { ko: "숨이 들어오고 나가는 것을 알아차려요", en: "Notice the breath coming in and going out", zh: "觉察气息的进来与出去", vi: "Nhận biết hơi thở vào ra", ja: "息が入り、出ていくのを気づきます" },
    "med.guide.mindful": { ko: "떠오르는 생각을 밀어내지 말고 바라봐요", en: "Watch thoughts arrive without pushing them away", zh: "不要推开冒出的念头，只是看着它", vi: "Đừng đẩy đi, chỉ nhìn những ý nghĩ đang đến", ja: "浮かぶ考えを押しのけずに見つめます" },
    "med.guide.body": { ko: "머리부터 발끝까지 천천히 살펴봐요", en: "Travel slowly from head to toe", zh: "从头到脚慢慢查看", vi: "Từ đầu đến chân, chậm rãi quan sát", ja: "頭からつま先までゆっくり見ていきます" },
    "med.guide.gratitude": { ko: "지금 감사한 것 하나를 마음에 담아요", en: "Hold one thing you are grateful for", zh: "把此刻感恩的一件事放进心里", vi: "Giữ một điều bạn biết ơn trong lòng", ja: "今ありがたいことを一つ心に置きます" },
    "med.durationLabel": { ko: "시간", en: "Length", zh: "时长", vi: "Thời lượng", ja: "時間" },
    "med.min3": { ko: "3분", en: "3 min", zh: "3分钟", vi: "3 phút", ja: "3分" },
    "med.min5": { ko: "5분", en: "5 min", zh: "5分钟", vi: "5 phút", ja: "5分" },
    "med.min10": { ko: "10분", en: "10 min", zh: "10分钟", vi: "10 phút", ja: "10分" },
    "med.start": { ko: "시작하기", en: "Begin", zh: "开始", vi: "Bắt đầu", ja: "はじめる" },
    "med.pause": { ko: "일시정지", en: "Pause", zh: "暂停", vi: "Tạm dừng", ja: "一時停止" },
    "med.resume": { ko: "이어서", en: "Resume", zh: "继续", vi: "Tiếp tục", ja: "続ける" },
    "med.reset": { ko: "처음부터", en: "Start over", zh: "从头开始", vi: "Từ đầu", ja: "最初から" },
    "med.ready": { ko: "준비되면 시작해 보세요", en: "Begin whenever you are ready", zh: "准备好了就开始吧", vi: "Khi sẵn sàng, hãy bắt đầu", ja: "準備ができたら始めてみましょう" },
    "med.hint": { ko: "눈을 감고 어깨의 힘을 빼 보세요", en: "Close your eyes and let your shoulders drop", zh: "闭上眼，放松肩膀", vi: "Nhắm mắt và thả lỏng vai", ja: "目を閉じて肩の力を抜いてみましょう" },
    "med.cycle": { ko: "4초 들이쉬고 · 2초 멈추고 · 6초 내쉬어요", en: "In for 4 · hold for 2 · out for 6", zh: "吸气4秒 · 停2秒 · 呼气6秒", vi: "Hít vào 4 giây · giữ 2 giây · thở ra 6 giây", ja: "4秒吸って・2秒止めて・6秒吐きます" },
    "med.inhale": { ko: "들이쉬세요", en: "Breathe in", zh: "吸气", vi: "Hít vào", ja: "息を吸って" },
    "med.hold": { ko: "잠시 멈추세요", en: "Hold", zh: "稍停一下", vi: "Giữ một chút", ja: "少し止めて" },
    "med.exhale": { ko: "내쉬세요", en: "Breathe out", zh: "呼气", vi: "Thở ra", ja: "息を吐いて" },
    "med.barIn": { ko: "들이쉬기", en: "In", zh: "吸气", vi: "Hít vào", ja: "吸う" },
    "med.barHold": { ko: "멈추기", en: "Hold", zh: "停", vi: "Giữ", ja: "止める" },
    "med.barOut": { ko: "내쉬기", en: "Out", zh: "呼气", vi: "Thở ra", ja: "吐く" },
    "med.breathCount": { ko: "{n}번째 호흡", en: "Breath {n}", zh: "第{n}次呼吸", vi: "Hơi thở thứ {n}", ja: "{n}回目の呼吸" },
    "med.remaining": { ko: "{time} 남음", en: "{time} left", zh: "还剩{time}", vi: "Còn {time}", ja: "残り{time}" },
    "med.doneTitle": { ko: "명상을 마쳤어요", en: "Meditation complete", zh: "冥想完成了", vi: "Đã hoàn thành thiền", ja: "瞑想ができました" },
    "med.doneBody": { ko: "지금의 호흡과 마음을 그대로 안고 가요. 오늘의 명상이 기록됐어요.", en: "Carry this breath and this heart with you. Today's meditation is noted.", zh: "就这样带着此刻的呼吸和心。今天的冥想已记录。", vi: "Mang theo hơi thở và tấm lòng này. Buổi thiền hôm nay đã được ghi lại.", ja: "今の呼吸と心をそのまま抱いていきましょう。今日の瞑想が記録されました。" },
    "med.doneNote": { ko: "3분도 10분도 같은 마음이에요. 앉았다는 것만으로 충분해요.", en: "Three minutes or ten — the same heart. Sitting down was enough.", zh: "三分钟、十分钟都是一样的心。坐下来了，就已经足够。", vi: "Ba phút hay mười phút cũng là một tấm lòng. Chỉ cần ngồi xuống là đủ.", ja: "3分も10分も同じ心。座っただけで十分です。" },
    "med.again": { ko: "한 번 더", en: "Go again", zh: "再一次", vi: "Thêm lần nữa", ja: "もう一度" },
    "med.routine": { ko: "루틴 보기", en: "See my routine", zh: "查看习惯", vi: "Xem thói quen", ja: "習慣を見る" },
    "med.soundLabel": { ko: "잔잔한 배경음", en: "Soft background sound", zh: "轻柔的背景音", vi: "Âm nền nhẹ nhàng", ja: "静かなBGM" },
    "med.soundOn": { ko: "소리 켜짐", en: "Sound on", zh: "声音已开", vi: "Đã bật âm thanh", ja: "音オン" },
    "med.soundOff": { ko: "소리 꺼짐", en: "Sound off", zh: "声音已关", vi: "Đã tắt âm thanh", ja: "音オフ" },
    "med.soundToastOn": { ko: "잔잔한 배경음 켜짐", en: "Soft background sound on", zh: "轻柔的背景音已开启", vi: "Đã bật âm nền nhẹ nhàng", ja: "静かなBGMをオンにしました" },
    "med.soundToastOff": { ko: "배경음 꺼짐", en: "Background sound off", zh: "背景音已关闭", vi: "Đã tắt âm nền", ja: "BGMをオフにしました" },

    "greet.morning": { ko: "좋은 아침이에요", en: "Good morning", zh: "早上好", vi: "Chào buổi sáng", ja: "おはようございます" },
    "greet.afternoon": { ko: "오후도 잘 보내고 계신가요?", en: "How is your afternoon going?", zh: "下午也过得好吗？", vi: "Buổi chiều của bạn thế nào?", ja: "午後もよく過ごしていますか？" },
    "greet.evening": { ko: "오늘 하루도 수고 많으셨어요", en: "You did a lot today", zh: "今天也辛苦了", vi: "Hôm nay bạn đã vất vả nhiều", ja: "今日もおつかれさまでした" },
    "greet.night": { ko: "늦은 시간, 마음을 가라앉히는 시간이에요", en: "Late night — a good time to let your heart settle", zh: "夜深了，是让心安静下来的时间。", vi: "Đã khuya — là lúc để lòng lắng lại.", ja: "夜も遅い時間、心を静める時間です" },
    "home.question": { ko: "지금 마음은 어떤가요?", en: "How is your heart right now?", zh: "此刻的心情怎么样？", vi: "Lòng bạn lúc này thế nào?", ja: "今の心はどんな感じですか？" },
    "home.messageTitle": { ko: "오늘의 한마디", en: "A word for today", zh: "今日的一句话", vi: "Một lời cho hôm nay", ja: "今日のひとこと" },
    "home.verseLabel": { ko: "오늘의 말씀", en: "Today's Scripture", zh: "今日圣言", vi: "Lời Chúa hôm nay", ja: "今日のみことば" },
    "home.verseCheckDone": { ko: "완료", en: "Done", zh: "完成", vi: "Xong", ja: "完了" },
    "home.verseCheckOff": { ko: "말씀 1개 체크", en: "Mark today's verse as read", zh: "勾选今日圣言", vi: "Đánh dấu đã đọc lời Chúa hôm nay", ja: "みことばを1つチェック" },
    "home.verseCheckOn": { ko: "말씀 1개 체크 해제", en: "Unmark today's verse", zh: "取消圣言的勾选", vi: "Bỏ đánh dấu lời Chúa hôm nay", ja: "みことばのチェックを外す" },
    "home.prayerCta": { ko: "기도 시작하기", en: "Start praying", zh: "开始祈祷", vi: "Bắt đầu cầu nguyện", ja: "祈りを始める" },
    "home.minuteCta": { ko: "1분 기도", en: "1-minute prayer", zh: "1分钟祈祷", vi: "Cầu nguyện 1 phút", ja: "1分の祈り" },
    "home.rosaryCta": { ko: "묵주기도로 이어가기", en: "Continue with the Rosary", zh: "接着念玫瑰经", vi: "Tiếp tục với Chuỗi Mân Côi", ja: "ロザリオへ進む" },
    "home.rosaryCtaShort": { ko: "묵주기도", en: "Rosary", zh: "玫瑰经", vi: "Chuỗi Mân Côi", ja: "ロザリオ" },
    "home.todoTitle": { ko: "오늘의 작은 루틴", en: "Today's small routine", zh: "今天的小习惯", vi: "Thói quen nhỏ hôm nay", ja: "今日の小さな習慣" },
    "home.todo.prayer": { ko: "짧은 기도 1회", en: "One short prayer", zh: "简短祈祷 1次", vi: "Một lời cầu nguyện ngắn", ja: "短い祈り 1回" },
    "home.todo.rosary": { ko: "묵주기도 1단", en: "One Rosary decade", zh: "玫瑰经 1端", vi: "Một chục Chuỗi Mân Côi", ja: "ロザリオ 1連" },
    "home.todo.word": { ko: "말씀 1개", en: "One verse", zh: "圣言 1段", vi: "Một đoạn Lời Chúa", ja: "みことば 1つ" },
    "home.todoHint": { ko: "하나만 해도 충분해요", en: "One is already enough", zh: "只做一件也足够", vi: "Chỉ một việc là đủ", ja: "一つだけでも十分です" },
    "home.todoAllDone": { ko: "오늘의 루틴을 모두 채웠어요", en: "Today's routine is complete", zh: "今天的习惯都完成了", vi: "Đã hoàn thành hết thói quen hôm nay", ja: "今日の習慣をすべて満たしました" },
    "home.todoProgress": { ko: "{done}/{total}", en: "{done}/{total}", zh: "{done}/{total}", vi: "{done}/{total}", ja: "{done}/{total}" },
    "home.moodPrompt": { ko: "지금 마음에 가까운 것을 눌러 주세요", en: "Tap what feels closest", zh: "请按一下接近此刻心情的选项", vi: "Hãy chạm vào điều gần với lòng bạn nhất", ja: "今の心に近いものを押してください" },
    "home.pickMoodFirst": { ko: "먼저 마음을 골라 주세요. 그 마음에 맞춰 드릴게요.", en: "Choose how you feel first — I'll follow from there.", zh: "请先选择心情，我会按那份心情来陪伴你。", vi: "Hãy chọn tâm trạng trước — tôi sẽ theo đó mà đồng hành.", ja: "まず気持ちを選んでください。その気持ちに合わせてお届けします。" },
    "home.weekVerse": { ko: "이번 주 묵상", en: "This week's reflection", zh: "本周默想", vi: "Suy niệm tuần này", ja: "今週の黙想" },

    "mood.tired": { ko: "지침", en: "Tired", zh: "疲惫", vi: "Mệt mỏi", ja: "疲れ" },
    "mood.anxious": { ko: "불안", en: "Anxious", zh: "不安", vi: "Lo lắng", ja: "不安" },
    "mood.calm": { ko: "평온", en: "Calm", zh: "平静", vi: "Bình yên", ja: "穏やか" },
    "mood.grateful": { ko: "감사", en: "Grateful", zh: "感恩", vi: "Biết ơn", ja: "感謝" },
    "mood.lonely": { ko: "외로움", en: "Lonely", zh: "孤单", vi: "Cô đơn", ja: "さびしい" },
    "mood.joyful": { ko: "기쁨", en: "Joyful", zh: "喜乐", vi: "Vui mừng", ja: "喜び" },

    "rosary.title": { ko: "묵주기도", en: "Rosary", zh: "玫瑰经", vi: "Chuỗi Mân Côi", ja: "ロザリオ" },
    "rosary.sub": { ko: "한 단은 10알, 모두 5단이에요", en: "Ten beads a decade, five decades a rosary", zh: "一端十颗，全串共五端", vi: "Mỗi chục mười hạt, cả chuỗi năm chục", ja: "1連は10粒、全部で5連です" },
    "rosary.recLabel": { ko: "오늘 마음에 맞춘 신비", en: "A mystery for your heart today", zh: "配合今天心情的奥迹", vi: "Mầu nhiệm hợp với lòng bạn hôm nay", ja: "今日の心に合わせた神秘" },
    "rosary.dayLabel": { ko: "오늘의 추천 신비", en: "Today's mystery", zh: "今天的推荐奥迹", vi: "Mầu nhiệm gợi ý hôm nay", ja: "今日のおすすめの神秘" },
    "rosary.beadCount": { ko: "10알", en: "10 beads", zh: "10颗", vi: "10 hạt", ja: "10粒" },
    "rosary.recReason.joyful": { ko: "기쁨과 감사의 날에 잘 어울려요.", en: "A good match for a day of joy and thanks.", zh: "很适合喜乐与感恩的日子。", vi: "Rất hợp với ngày vui mừng và biết ơn.", ja: "喜びと感謝の日にぴったりです。" },
    "rosary.recReason.luminous": { ko: "평온한 일상의 결을 따라가기 좋아요.", en: "Good for following the grain of an ordinary day.", zh: "很适合顺着平常日子的纹理走。", vi: "Hợp để theo nhịp một ngày bình thường.", ja: "穏やかな日常の流れをたどるのに良いです。" },
    "rosary.recReason.sorrowful": { ko: "지친 마음을 주님의 수난에 기대어요.", en: "Let a tired heart rest against the Passion.", zh: "让疲惫的心倚靠主的苦难。", vi: "Để lòng mỏi mệt tựa vào cuộc khổ nạn của Chúa.", ja: "疲れた心を主の受難に寄りかからせます。" },
    "rosary.recReason.glorious": { ko: "소망과 위로가 필요한 때에 좋아요.", en: "Good when you need hope and comfort.", zh: "在需要希望和安慰的时候很好。", vi: "Hợp khi bạn cần hy vọng và an ủi.", ja: "希望と慰めが必要なときに良いです。" },
    "rosary.decade": { ko: "{n}단", en: "Decade {n}", zh: "第{n}端", vi: "Chục {n}", ja: "{n}連" },
    "rosary.bead": { ko: "{n}/10알", en: "Bead {n}/10", zh: "第{n}/10颗", vi: "Hạt {n}/10", ja: "{n}/10粒" },
    "rosary.opening": { ko: "개시 기도", en: "Opening prayers", zh: "开始祷文", vi: "Kinh mở đầu", ja: "開きの祈り" },
    "rosary.beadBtn": { ko: "한 알 바치기", en: "Pray this bead", zh: "奉献这一颗", vi: "Dâng hạt này", ja: "一粒をささげる" },
    "rosary.beadBtnMed": { ko: "이 신비로 시작", en: "Begin this mystery", zh: "从这端奥迹开始", vi: "Bắt đầu với mầu nhiệm này", ja: "この神秘で始める" },
    "rosary.medTitle": { ko: "이 단의 신비", en: "The mystery of this decade", zh: "这一端的奥迹", vi: "Mầu nhiệm của chục này", ja: "この連の神秘" },
    "rosary.autoStart": { ko: "자동 진행", en: "Auto", zh: "自动进行", vi: "Tự động", ja: "自動進行" },
    "rosary.autoStop": { ko: "일시정지", en: "Pause", zh: "暂停", vi: "Tạm dừng", ja: "一時停止" },
    "rosary.voiceOn": { ko: "음성 켜짐", en: "Voice on", zh: "语音已开", vi: "Đã bật giọng nói", ja: "音声オン" },
    "rosary.voiceOff": { ko: "음성 안내", en: "Voice", zh: "语音引导", vi: "Giọng hướng dẫn", ja: "音声ガイド" },
    "rosary.voiceGender": { ko: "목소리", en: "Voice", zh: "声音", vi: "Giọng", ja: "声" },
    "rosary.voiceFemale": { ko: "여성", en: "Female", zh: "女声", vi: "Nữ", ja: "女性" },
    "rosary.voiceMale": { ko: "남성", en: "Male", zh: "男声", vi: "Nam", ja: "男性" },
    "rosary.voicePace": { ko: "속도", en: "Pace", zh: "速度", vi: "Tốc độ", ja: "速さ" },
    "rosary.paceSlow": { ko: "천천히", en: "Slow", zh: "缓慢", vi: "Chậm", ja: "ゆっくり" },
    "rosary.paceNormal": { ko: "보통", en: "Normal", zh: "普通", vi: "Bình thường", ja: "ふつう" },
    "rosary.paceFast": { ko: "빠르게", en: "Fast", zh: "快速", vi: "Nhanh", ja: "はやめ" },
    "rosary.bgmOn": { ko: "켜짐", en: "On", zh: "开", vi: "Bật", ja: "オン" },
    "rosary.bgmOff": { ko: "꺼짐", en: "Off", zh: "关", vi: "Tắt", ja: "オフ" },
    "rosary.bgmLabel": { ko: "성당 배경음", en: "Cathedral organ", zh: "圣堂背景音", vi: "Âm nền nhà thờ", ja: "聖堂のBGM" },
    "rosary.bgmToastOn": { ko: "성당 배경음 켜짐", en: "Cathedral organ on", zh: "圣堂背景音已开启", vi: "Đã bật âm nền nhà thờ", ja: "聖堂のBGMをオンにしました" },
    "rosary.bgmToastOff": { ko: "성당 배경음 꺼짐", en: "Cathedral organ off", zh: "圣堂背景音已关闭", vi: "Đã tắt âm nền nhà thờ", ja: "聖堂のBGMをオフにしました" },
    // The header's note: the app-wide felt piano, which gives way to any prayer
    // or meditation that starts. The label always names the next tap.
    "bgm.turnOff": { ko: "배경음악 끄기", en: "Turn background music off", zh: "关闭背景音乐", vi: "Tắt nhạc nền", ja: "BGMをオフにする" },
    "bgm.turnOn": { ko: "배경음악 켜기", en: "Turn background music on", zh: "开启背景音乐", vi: "Bật nhạc nền", ja: "BGMをオンにする" },
    // The home plate's button while the music is off (its default): the pill is
    // the way in, so it wears the words of the tap itself — short enough to sit
    // on one line in every language, beside the note its icon draws.
    "bgm.play": { ko: "음악 켜기", en: "Play Music", zh: "播放音乐", vi: "Phát nhạc", ja: "音楽を再生" },
    "bgm.toastOn": { ko: "배경음악 켜짐", en: "Background music on", zh: "背景音乐已开启", vi: "Đã bật nhạc nền", ja: "BGMをオンにしました" },
    "bgm.toastOff": { ko: "배경음악 꺼짐", en: "Background music off", zh: "背景音乐已关闭", vi: "Đã tắt nhạc nền", ja: "BGMをオフにしました" },
    // The home plate's note names the song it is playing — 므나 님's credit, in
    // the same one line as the ♫ so the photograph stays uncluttered. Her name
    // stays in Latin letters outside Korean, as on her channel 'Muna's Music'.
    "hero.bgmCredit": { ko: "{title} by 므나", en: "{title} by Muna", zh: "{title} by Muna", vi: "{title} by Muna", ja: "{title} by Muna" },
    // The BGM 듣기 screen: five songs 므나 님 allowed the app, one playlist. The
    // card names the track now playing; the list holds all five, numbered.
    "music.eyebrow": { ko: "배경음악 · 다섯 곡", en: "Background music · five songs", zh: "背景音乐 · 五首", vi: "Nhạc nền · năm bài", ja: "BGM・5曲" },
    "music.listLabel": { ko: "BGM 목록", en: "Playlist", zh: "播放列表", vi: "Danh sách nhạc", ja: "プレイリスト" },
    "music.title": { ko: "새로운 곳으로의 탈출", en: "Escape to Somewhere New", zh: "逃往新的地方", vi: "Trốn đến nơi mới", ja: "新しい場所への脱出" },
    "music.title2": { ko: "호숫가의 물결 처럼", en: "Like Ripples on the Lake", zh: "如湖面的涟漪", vi: "Như gợn sóng hồ", ja: "湖のさざなみのように" },
    "music.title3": { ko: "고요한 물", en: "Quiet Water", zh: "静谧的水", vi: "Nước lặng yên", ja: "静かな水" },
    // 므나 님이 붙인 영어 제목 그대로. 한국어 독자에게도 작품의 제목은 그대로
    // 두고, 다른 언어에서는 뜻을 옮겼습니다.
    "music.title4": { ko: "Dawn in the clearing", en: "Dawn in the clearing", zh: "林间空地的黎明", vi: "Bình minh nơi quảng trống", ja: "森の空き地の夜明け" },
    "music.title5": { ko: "겨울과 나", en: "Winter and I", zh: "冬天与我", vi: "Mùa đông và tôi", ja: "冬と私" },
    "music.by": { ko: "by 므나", en: "by Muna", zh: "by Muna", vi: "by Muna", ja: "by Muna" },
    "music.play": { ko: "BGM 재생", en: "Play the music", zh: "播放音乐", vi: "Phát nhạc", ja: "音楽を再生" },
    "music.pause": { ko: "BGM 일시정지", en: "Pause the music", zh: "暂停音乐", vi: "Tạm dừng nhạc", ja: "音楽を一時停止" },
    "music.seek": { ko: "곡 진행 위치", en: "Song position", zh: "歌曲进度位置", vi: "Vị trí bài hát", ja: "曲の再生位置" },
    "music.hint": { ko: "다섯 곡을 차례로 들어요. 한 곡이 끝나면 다음 곡이 이어지고, 기도하거나 명상할 때는 잠시 멈춰요.", en: "Five songs, one after the other — the next follows on its own. It pauses while you pray or meditate.", zh: "五首歌，依次播放——一首结束就接下一首。祈祷或冥想时会暂停。", vi: "Năm bài nối tiếp nhau — hết bài này sẽ sang bài kia. Nhạc tạm dừng khi bạn cầu nguyện hoặc thiền.", ja: "5曲を続けて。1曲が終わると次の曲へ。祈りや瞑想のあいだは止まります。" },
    /* The credit under the playlist (2026-12-14): every track here is 므나's own,
       and a fifth of what the app receives goes back into new music. The two
       modes say it in their own words — offerings in the Catholic mode, the
       hearts gathered in the mind-care mode. */
    "music.credit": {
      ko: "SoulSync의 모든 배경음악은 므나 님의 창작곡입니다. 매월 봉헌금의 5%는 새로운 힐링 음원 제작 지원비로 전달됩니다.",
      en: "Every background track in SoulSync is Muna's own composition. 5% of each month's offerings goes to new healing music.",
      zh: "SoulSync 的所有背景音乐都是姆纳的原创作品。每月奉献的 5% 将用于支持新的疗愈音乐制作。",
      vi: "Mọi bản nhạc nền trong SoulSync đều do Muna sáng tác. 5% lễ vật mỗi tháng được dành để hỗ trợ sản xuất nhạc chữa lành mới.",
      ja: "SoulSyncのBGMはすべてムナの書き下ろしです。毎月のささげものの5%は、新しいヒーリング音楽の制作費として届けられます。"
    },
    "music.creditMind": {
      ko: "SoulSync의 모든 배경음악은 므나 님의 창작곡입니다. 매월 모아진 마음의 5%는 새로운 힐링 음원 제작 지원비로 전달됩니다.",
      en: "Every background track in SoulSync is Muna's own composition. 5% of the hearts gathered each month goes to new healing music.",
      zh: "SoulSync 的所有背景音乐都是姆纳的原创作品。每月汇聚的心意的 5% 将用于支持新的疗愈音乐制作。",
      vi: "Mọi bản nhạc nền trong SoulSync đều do Muna sáng tác. 5% những tấm lòng gom lại mỗi tháng được dành để hỗ trợ sản xuất nhạc chữa lành mới.",
      ja: "SoulSyncのBGMはすべてムナの書き下ろしです。毎月集まった心の5%は、新しいヒーリング音楽の制作費として届けられます。"
    },
    "rosary.prevStep": { ko: "이전 기도", en: "Previous prayer", zh: "上一段祈祷", vi: "Lời nguyện trước", ja: "前の祈り" },
    "rosary.nextStep": { ko: "다음 기도", en: "Next prayer", zh: "下一段祈祷", vi: "Lời nguyện tiếp", ja: "次の祈り" },
    "rosary.seek": { ko: "기도 진행 위치", en: "Prayer position", zh: "祈祷进度位置", vi: "Vị trí trong lời nguyện", ja: "祈りの進行位置" },
    "rosary.focusOn": { ko: "집중 모드", en: "Focus mode", zh: "专注模式", vi: "Chế độ tập trung", ja: "集中モード" },
    "rosary.focusOff": { ko: "집중 모드 끄기", en: "Exit focus", zh: "关闭专注模式", vi: "Thoát chế độ tập trung", ja: "集中モードをオフ" },
    "rosary.reset": { ko: "처음부터", en: "Start over", zh: "从头开始", vi: "Từ đầu", ja: "最初から" },
    "rosary.progress": { ko: "{cur} / {total}", en: "{cur} / {total}", zh: "{cur} / {total}", vi: "{cur} / {total}", ja: "{cur} / {total}" },
    "rosary.note": { ko: "10알을 마치면 오늘의 묵주기도 1단이 자동으로 기록돼요.", en: "Finishing a decade records today's Rosary automatically.", zh: "念完十颗，今天的玫瑰经一端就会自动记录。", vi: "Xong mười hạt, một chục Chuỗi Mân Côi hôm nay sẽ được ghi lại tự động.", ja: "10粒を終えると、今日のロザリオ1連が自動で記録されます。" },
    "rosary.decadeDone": { ko: "{n}단을 마쳤어요. 수고하셨어요.", en: "Decade {n} complete. Stay here a moment.", zh: "完成了第{n}端。辛苦了。", vi: "Đã xong chục {n}. Bạn đã vất vả.", ja: "{n}連が終わりました。おつかれさまでした。" },
    "rosary.doneTitle": { ko: "5단을 모두 마쳤어요", en: "You have prayed all five decades", zh: "五端都念完了", vi: "Đã hoàn thành cả năm chục", ja: "5連をすべて終えました" },
    "rosary.doneBody": { ko: "지금 이 마음을 주님께 그대로 맡겨 두세요. 오늘의 기도는 이미 마음 곁에 남아 있어요.", en: "Leave this heart with the Lord as it is. Today's prayer stays with you.", zh: "就把此刻的心原样交托给主吧。今天的祈祷已经留在你心旁。", vi: "Hãy trao tấm lòng này cho Chúa như nó đang là. Lời nguyện hôm nay đã ở lại bên bạn.", ja: "今のこの心をそのまま主にお任せください。今日の祈りはもう心のそばに残っています。" },
    "rosary.doneAgain": { ko: "다시 기도하기", en: "Pray again", zh: "再祈祷一次", vi: "Cầu nguyện lại", ja: "もう一度祈る" },
    "rosary.doneRoutine": { ko: "루틴 보기", en: "See my routine", zh: "查看习惯", vi: "Xem thói quen", ja: "習慣を見る" },
    "rosary.recorded": { ko: "기도 기록이 저장되었어요", en: "Prayer saved to your routine", zh: "祈祷记录已保存", vi: "Đã lưu lời nguyện vào thói quen", ja: "祈りの記録を保存しました" },
    "rosary.voiceUnsupported": { ko: "카톡 등 인앱 브라우저에선 음성이 막혀요. 크롬·사파리로 열어 보세요.", en: "Voice is blocked in in-app browsers like KakaoTalk. Open in Chrome or Safari.", zh: "在 KakaoTalk 等应用内浏览器里语音会被阻止。请用 Chrome 或 Safari 打开。", vi: "Giọng nói bị chặn trong trình duyệt trong ứng dụng như KakaoTalk. Hãy mở bằng Chrome hoặc Safari.", ja: "KakaoTalk などのアプリ内ブラウザでは音声が止められます。Chrome か Safari で開いてみてください。" },
    "rosary.complete": { ko: "완료", en: "Done", zh: "完成", vi: "Xong", ja: "完了" },
    "rosary.closing": {
      ko: "주님, 오늘의 기도를 받아 주시고 이 마음을 평화로 채워 주소서. 아멘.",
      en: "Lord, receive today's prayer and fill this heart with your peace. Amen.", zh: "主啊，请接纳今天的祈祷，让平安充满这颗心。阿门。", vi: "Lạy Chúa, xin nhận lời nguyện hôm nay và đổ đầy bình an vào tấm lòng này. Amen.", ja: "主よ、今日の祈りをお受け取りください。この心を平和で満たしてください。アーメン。"
    },
    "rosary.tapHint": { ko: "버튼을 누르거나 알을 하나씩 바쳐 보세요", en: "Tap the button, one bead at a time", zh: "按一下按钮，或一颗一颗地奉献", vi: "Nhấn nút, hoặc dâng từng hạt một", ja: "ボタンを押すか、一粒ずつささげてみましょう" },

    "prayer.sign.title": { ko: "성호경", en: "Sign of the Cross", zh: "圣号经", vi: "Kinh Làm Dấu Thánh Giá", ja: "十字のしるし" },
    "prayer.creed.title": { ko: "사도신경", en: "Apostles' Creed", zh: "宗徒信经", vi: "Kinh Tin Kính", ja: "使徒信経" },
    "prayer.ourFather.title": { ko: "주님의 기도", en: "Our Father", zh: "天主经", vi: "Kinh Lạy Cha", ja: "主の祈り" },
    "prayer.hailMary.title": { ko: "성모송", en: "Hail Mary", zh: "圣母经", vi: "Kinh Kính Mừng", ja: "天使祝詞（アヴェ・マリア）" },
    "prayer.glory.title": { ko: "영광송", en: "Glory Be", zh: "圣三光荣颂", vi: "Kinh Sáng Danh", ja: "栄光颂" },
    "prayer.fatima.title": { ko: "구원의 기도", en: "Fatima Prayer", zh: "法蒂玛祷词", vi: "Kinh Fatima", ja: "ファティマの祈り" },

    "coach.title": { ko: "AI 코치", en: "AI Coach", zh: "AI 教练", vi: "AI Coach", ja: "AIコーチ" },
    "coach.sub": { ko: "지금 마음을 적어 주세요. 함께 기도로 이어 갈게요.", en: "Tell me where your heart is. We'll turn it into prayer.", zh: "请写下此刻的心情，我会陪你把祷告接下去。", vi: "Hãy viết ra lòng bạn lúc này. Tôi sẽ cùng bạn biến nó thành lời cầu nguyện.", ja: "今の心を書いてみてください。一緒に祈りへとつなげます。" },
    "coach.placeholder": { ko: "오늘 어떤 하루였나요?", en: "How was your day?", zh: "今天过得怎么样？", vi: "Hôm nay của bạn thế nào?", ja: "今日はどんな一日でしたか？" },
    "coach.send": { ko: "보내기", en: "Send", zh: "发送", vi: "Gửi", ja: "送信" },
    "coach.intro": { ko: "안녕하세요. 오늘 마음이 어떤지 편하게 적어 주세요. 판단하지 않고 들을게요.", en: "Hello. Tell me how your heart is today — I'll listen without judging.", zh: "你好。今天心里怎么样，请随意写下来。我会不带评判地听。", vi: "Xin chào. Hôm nay lòng bạn thế nào, cứ viết thoải mái. Tôi sẽ lắng nghe mà không phán xét.", ja: "こんにちは。今日の心はどうですか、気楽に書いてください。判断せずに聴きます。" },
    "coach.actionLabel": { ko: "오늘의 1분 행동", en: "One minute of action", zh: "今天的一分钟行动", vi: "Hành động một phút hôm nay", ja: "今日の1分アクション" },
    "coach.verseTitle": { ko: "함께 볼 말씀", en: "A verse to hold", zh: "一起看的圣言", vi: "Lời Chúa để cùng nhìn lại", ja: "一緒に読むみことば" },
    "coach.prayCta": { ko: "추천 기도 시작", en: "Pray with me", zh: "开始推荐的祈祷", vi: "Cầu nguyện cùng tôi", ja: "おすすめの祈りを始める" },
    "coach.typing": { ko: "마음을 읽고 있어요", en: "Listening to your heart", zh: "正在读你的心", vi: "Đang lắng nghe lòng bạn", ja: "心を読んでいます" },
    "coach.suggest": { ko: "이런 이야기도 괜찮아요", en: "Any of these is a fine start", zh: "这样的心事也可以", vi: "Bắt đầu từ những điều này cũng được", ja: "こんな話からでも大丈夫です" },
    "coach.you": { ko: "나", en: "You", zh: "我", vi: "Bạn", ja: "わたし" },
    "coach.mysteryNote": {
      ko: "{mystery} 신비로 이어 갈게요.",
      en: "We'll continue with the {mystery} Mysteries.", zh: "我会接着带到{mystery}奥迹。", vi: "Chúng ta sẽ tiếp tục với mầu nhiệm {mystery}.", ja: "{mystery}の神秘へとつなげます。"
    },
    "coach.empty": { ko: "아직 나눈 이야기가 없어요. 아래에서 시작해 보세요.", en: "Nothing shared yet — start below.", zh: "还没有聊过。请从下面开始吧。", vi: "Chưa có câu chuyện nào — hãy bắt đầu từ bên dưới.", ja: "まだ話したことがありません。下から始めてみましょう。" },
    "coach.chip1": { ko: "오늘 너무 지쳐요", en: "I'm so worn out today", zh: "今天太累了", vi: "Hôm nay mệt quá", ja: "今日はとても疲れています" },
    "coach.chip2": { ko: "마음이 불안해요", en: "My heart is anxious", zh: "心里很不安", vi: "Lòng tôi bất an", ja: "心が不安です" },
    "coach.chip3": { ko: "감사할 일이 있어요", en: "Something to be thankful for", zh: "有值得感恩的事", vi: "Có điều để biết ơn", ja: "感謝したいことがあります" },
    "coach.chip4": { ko: "외로워요", en: "I feel lonely", zh: "我很孤单", vi: "Tôi thấy cô đơn", ja: "さびしいです" },
    "coach.chip5": { ko: "자꾸 미안한 마음이 들어요", en: "I keep feeling guilty", zh: "总是觉得抱歉", vi: "Tôi cứ thấy áy náy", ja: "なんだか申し訳ない気持ちになります" },
    "coach.chip6": { ko: "어디로 가야 할지 모르겠어요", en: "I don't know where to go", zh: "不知道该往哪里走", vi: "Không biết nên đi đâu", ja: "どこへ向かえばよいか分かりません" },
    "coach.chip7": { ko: "가족을 위해 기도하고 싶어요", en: "Pray for my family", zh: "想为家人祈祷", vi: "Muốn cầu nguyện cho gia đình", ja: "家族のために祈りたいです" },
    "coach.chip1Mind": { ko: "오늘 너무 지쳐요", en: "I'm so worn out today", zh: "今天太累了", vi: "Hôm nay mệt quá", ja: "今日はとても疲れています" },
    "coach.chip2Mind": { ko: "마음이 불안해요", en: "My heart is anxious", zh: "心里很不安", vi: "Lòng tôi bất an", ja: "心が不安です" },
    "coach.chip3Mind": { ko: "감사할 일이 있어요", en: "Something to be thankful for", zh: "有值得感恩的事", vi: "Có điều để biết ơn", ja: "感謝したいことがあります" },
    "coach.chip4Mind": { ko: "외로워요", en: "I feel lonely", zh: "我很孤单", vi: "Tôi thấy cô đơn", ja: "さびしいです" },
    "coach.chip5Mind": { ko: "자꾸 미안한 마음이 들어요", en: "I keep feeling guilty", zh: "总是觉得抱歉", vi: "Tôi cứ thấy áy náy", ja: "なんだか申し訳ない気持ちになります" },
    "coach.chip6Mind": { ko: "어디로 가야 할지 모르겠어요", en: "I don't know where to go", zh: "不知道该往哪里走", vi: "Không biết nên đi đâu", ja: "どこへ向かえばよいか分かりません" },
    "coach.chip7Mind": { ko: "가족 생각이 자꾸 나요", en: "My family is on my mind", zh: "总是想起家人", vi: "Tôi cứ nghĩ về gia đình", ja: "家族のことが浮かんできます" },
    "coach.lineTitleMind": { ko: "마음챙김 한 줄", en: "A mindful line", zh: "正念一句话", vi: "Một câu chánh niệm", ja: "マインドフルのひとこと" },
    "coach.prayCtaMind": { ko: "마음 명상 시작", en: "Begin a meditation", zh: "开始心灵冥想", vi: "Bắt đầu thiền tâm trí", ja: "心の瞑想を始める" },
    "coach.topicNoteMind": { ko: "{topic}으로 이어 갈게요.", en: "We'll continue with {topic}.", zh: "我会接着带到{topic}。", vi: "Chúng ta sẽ tiếp tục với {topic}.", ja: "{topic}へとつなげます。" },
    "coach.emptyMind": { ko: "아직 나눈 이야기가 없어요. 아래에서 시작해 보세요.", en: "Nothing shared yet — start below.", zh: "还没有聊过。请从下面开始吧。", vi: "Chưa có câu chuyện nào — hãy bắt đầu từ bên dưới.", ja: "まだ話したことがありません。下から始めてみましょう。" },
    "coach.subMind": { ko: "지금 마음을 적어 주세요. 함께 호흡으로 이어 갈게요.", en: "Tell me where your heart is. We'll turn it into breathing.", zh: "请写下此刻的心情，我会陪你把呼吸接下去。", vi: "Hãy viết ra lòng bạn lúc này. Tôi sẽ cùng bạn chuyển thành hơi thở.", ja: "今の心を書いてみてください。一緒に呼吸へとつなげます。" },

    "routine.title": { ko: "루틴", en: "Routine", zh: "习惯", vi: "Thói quen", ja: "習慣" },
    "routine.sub": { ko: "작은 루틴이 쌓여 마음의 흐름이 돼요.", en: "Small routines add up to the flow of your heart.", zh: "小小的习惯累积成心灵的节奏。", vi: "Những thói quen nhỏ dần thành nhịp đi của tâm trí.", ja: "小さな習慣が積み重なって、心の流れになります。" },
    "routine.subMind": { ko: "호흡과 한 줄, 기록이 쌓여 마음의 흐름이 돼요.", en: "Breath, one line and notes add up to the flow of your mind.", zh: "呼吸、一句和记录累积成心灵的节奏。", vi: "Hơi thở, một câu và ghi chép dần thành nhịp đi của tâm trí.", ja: "呼吸とひとこと、記録が積み重なって心の流れになります。" },
    // The Pi room's heading: the tab's own name, so a reader who tapped "Pi"
    // lands on a screen that says the same word back.
    "pi.viewTitle": { ko: "Pi", en: "Pi", zh: "Pi", vi: "Pi", ja: "Pi" },
    "routine.streakLabel": { ko: "연속", en: "Streak", zh: "连续", vi: "Chuỗi", ja: "連続" },
    "routine.dayUnit": { ko: "일", en: "days", zh: "天", vi: "ngày", ja: "日" },
    "routine.dayUnitOne": { ko: "일", en: "day", zh: "天", vi: "ngày", ja: "日" },
    "routine.best": { ko: "최고 기록", en: "Best", zh: "最高记录", vi: "Kỷ lục", ja: "最高記録" },
    "routine.weekTitle": { ko: "최근 7일", en: "Last 7 days", zh: "最近7天", vi: "7 ngày qua", ja: "最近7日" },
    "routine.feedbackTitle": { ko: "흐름 피드백", en: "How your flow looks", zh: "节奏反馈", vi: "Nhịp đi của bạn", ja: "流れのフィードバック" },
    // 흐름 피드백's foot (2026-12-09): today's three ticks counted, and the way
    // to the list on the home plate that fills them. The arrow and the check
    // are drawn by the mark-up, so the copy ends with the words.
    "routine.todayLink": { ko: "오늘 {done}/{total} 완료 · 홈에서 채우기", en: "{done}/{total} done today · Fill in at home", zh: "今天已完成 {done}/{total} · 去首页补充", vi: "Hôm nay {done}/{total} · Bổ sung ở trang chủ", ja: "今日 {done}/{total} 完了 · ホームで埋める" },
    "routine.todayDone": { ko: "오늘 {done}/{total} 모두 완료", en: "All {done}/{total} done today", zh: "今天 {done}/{total} 全部完成", vi: "Hôm nay hoàn thành đủ {done}/{total}", ja: "今日 {done}/{total} すべて完了" },
    /* 흐름 피드백의 한 줄 — 일기를 쓰지 않고도 짧은 루틴을 바로 다시 시작하는 문 (2026-12-22) */
    "routine.resumeRestart": { ko: "1분 기도부터 다시 시작하기", en: "Restart with one minute of prayer", zh: "从1分钟祈祷重新开始", vi: "Bắt đầu lại với 1 phút cầu nguyện", ja: "1分の祈りから再開する" },
    "routine.resumeRestartMind": { ko: "1분 호흡부터 다시 시작하기", en: "Restart with one minute of breathing", zh: "从1分钟呼吸重新开始", vi: "Bắt đầu lại với 1 phút thở", ja: "1分の呼吸から再開する" },
    "routine.resumeStart": { ko: "1분 기도로 시작하기", en: "Start with one minute of prayer", zh: "从1分钟祈祷开始", vi: "Bắt đầu với 1 phút cầu nguyện", ja: "1分の祈りから始める" },
    "routine.resumeStartMind": { ko: "1분 호흡으로 시작하기", en: "Start with one minute of breathing", zh: "从1分钟呼吸开始", vi: "Bắt đầu với 1 phút thở", ja: "1分の呼吸から始める" },
    "routine.resumeContinue": { ko: "오늘 {done}/{total} 완료 · 이어서 1분 기도", en: "{done}/{total} done today · Continue with one minute of prayer", zh: "今天已完成 {done}/{total} · 继续1分钟祈祷", vi: "Hôm nay {done}/{total} · Tiếp tục cầu nguyện 1 phút", ja: "今日 {done}/{total} 完了 · 続けて1分の祈り" },
    "routine.resumeContinueMind": { ko: "오늘 {done}/{total} 완료 · 이어서 1분 호흡", en: "{done}/{total} done today · Continue with one minute of breathing", zh: "今天已完成 {done}/{total} · 继续1分钟呼吸", vi: "Hôm nay {done}/{total} · Tiếp tục thở 1 phút", ja: "今日 {done}/{total} 完了 · 続けて1分の呼吸" }, 
    "routine.fb.good": { ko: "아주 좋은 흐름이에요. 이 결을 오래 지켜 가요.", en: "This is a good flow. Keep it going.", zh: "非常好的节奏。就这样长久保持下去吧。", vi: "Một nhịp đi rất tốt. Hãy giữ mãi như vậy.", ja: "とても良い流れです。この調子を長く続けましょう。" },
    "routine.fb.steady": { ko: "꾸준히 오고 계세요. 오늘 한 가지만 더 채워 볼까요?", en: "You've been steady. One more small thing today?", zh: "你一直很稳定。今天再多完成一件好吗？", vi: "Bạn vẫn đều đặn. Hôm nay thêm một việc nhỏ nữa nhé?", ja: "ずっと続いていますね。今日はもう一つだけ満たしてみましょうか？" },
    "routine.fb.restart": { ko: "잠시 쉬어 갔네요. 오늘은 1분 기도부터 다시 시작해요.", en: "You rested for a while. Start again with one minute today.", zh: "你休息了一阵子。今天从1分钟祈祷重新开始吧。", vi: "Bạn đã nghỉ một lúc. Hôm nay hãy bắt đầu lại với 1 phút cầu nguyện.", ja: "少し休んでいましたね。今日は1分の祈りから再開しましょう。" },
    "routine.fb.start": { ko: "오늘 첫걸음을 아직 안 뗐어요. 1분이면 충분해요.", en: "Today's first step is still waiting. One minute is enough.", zh: "今天的第一步还没迈出。一分钟就够了。", vi: "Bước đầu của hôm nay vẫn đang chờ. Một phút là đủ.", ja: "今日の第一歩はまだです。1分で十分ですよ。" },
    "routine.fb.none": { ko: "아직 기록이 없어요. 오늘 마음을 고르고 1분 기도로 시작해 보세요.", en: "No record yet. Pick your heart and begin with one minute.", zh: "还没有记录。今天先选好心情，从1分钟祈祷开始吧。", vi: "Chưa có ghi chép nào. Hãy chọn tâm trạng và bắt đầu với 1 phút cầu nguyện.", ja: "まだ記録がありません。今日の心を選んで、1分の祈りから始めてみましょう。" },
    "routine.legend": { ko: "기도 · 묵주 · 말씀", en: "Prayer · Rosary · Word", zh: "祈祷 · 玫瑰经 · 圣言", vi: "Cầu nguyện · Chuỗi Mân Côi · Lời Chúa", ja: "祈り・ロザリオ・みことば" },
    "routine.legendMind": { ko: "호흡 · 한 줄 · 기록", en: "Breath · Line · Note", zh: "呼吸 · 一句 · 记录", vi: "Hơi thở · Một câu · Ghi chép", ja: "呼吸・ひとこと・記録" },
    "routine.missed": { ko: "쉼", en: "rest", zh: "休息", vi: "nghỉ", ja: "休み" },
    "routine.fb.restartMind": { ko: "잠시 쉬어 갔네요. 오늘은 1분 호흡부터 다시 시작해요.", en: "You rested for a while. Start again with one minute of breathing.", zh: "你休息了一阵子。今天从1分钟呼吸重新开始吧。", vi: "Bạn đã nghỉ một lúc. Hôm nay hãy bắt đầu lại với 1 phút thở.", ja: "少し休んでいましたね。今日は1分の呼吸から再開しましょう。" },
    "routine.fb.noneMind": { ko: "아직 기록이 없어요. 오늘 마음을 고르고 1분 호흡으로 시작해 보세요.", en: "No record yet. Pick your heart and begin with one minute of breathing.", zh: "还没有记录。今天先选好心情，从1分钟呼吸开始吧。", vi: "Chưa có ghi chép nào. Hãy chọn tâm trạng và bắt đầu với 1 phút thở.", ja: "まだ記録がありません。今日の心を選んで、1分の呼吸から始めてみましょう。" },

    /* --- the daily attendance bead ---------------------------------------
       One bead for every day the app is opened, never two: the rosary's own
       arithmetic (ten to a decade, five decades to a string) turned into a
       check-in. Catholic mode counts 묵주 알; mind mode, which carries no faith
       language, counts 빛방울 — drops of light. The tier names below are the
       brief's own labels, so the card, the badge row and the day's card always
       agree on what the tenth bead is called. */
    "attend.cardTitleCatholic": { ko: "매일 출석 · 묵주 한 알", en: "Daily check-in · a rosary bead", zh: "每日签到 · 一颗玫瑰经珠", vi: "Điểm danh mỗi ngày · một hạt Mân Côi", ja: "毎日の出席・ロザリオの一珠" },
    "attend.cardTitleMind": { ko: "매일 출석 · 마음 빛방울", en: "Daily check-in · a drop of light", zh: "每日签到 · 一滴心光", vi: "Điểm danh mỗi ngày · một giọt sáng", ja: "毎日の出席・心のしずく" },
    /* The morning of a streak is a single day, so English needs its own line:
       "1 days of showing up" is wrong in a way a Korean reader never sees. The
       other four languages do not inflect, so their lines stay as they are. */
    "attend.streakOne": { ko: "{n}일 연속 출석", en: "{n} day of showing up", zh: "连续出席 {n} 天", vi: "Điểm danh {n} ngày liền", ja: "{n}日連続で出席" },
    "attend.totalBeadsOne": { ko: "총 {n}알", en: "{n} bead in all", zh: "共 {n} 颗", vi: "Tổng {n} hạt", ja: "計 {n}珠" },
    "attend.totalDropsOne": { ko: "총 {n}방울", en: "{n} drop in all", zh: "共 {n} 滴", vi: "Tổng {n} giọt", ja: "計 {n}雫" },
    "attend.progressOne": { ko: "누적 {total}알 · {tier} 완성까지 {left}일", en: "{total} bead so far · {left} to go until {tier}", zh: "累计 {total} 颗 · 距{tier}完成还有 {left} 天", vi: "Đã có {total} hạt · còn {left} ngày đến {tier}", ja: "累計 {total}珠 · {tier}まであと{left}日" },
    "attend.progressMindOne": { ko: "누적 {total}방울 · 다음 이정표까지 {left}일", en: "{total} drop so far · {left} to the next marker", zh: "累计 {total} 滴 · 距下一个里程碑还有 {left} 天", vi: "Đã có {total} giọt · còn {left} ngày đến mốc tiếp theo", ja: "累計 {total}雫 · 次の節目まであと{left}日" },
    "attend.streakShort": { ko: "{n}일 연속", en: "{n}-day streak", zh: "连续 {n} 天", vi: "Chuỗi {n} ngày", ja: "{n}日連続" },
    "attend.streak": { ko: "{n}일 연속 출석", en: "{n} days of showing up", zh: "连续出席 {n} 天", vi: "Điểm danh {n} ngày liền", ja: "{n}日連続で出席" },
    "attend.totalBeads": { ko: "총 {n}알", en: "{n} beads in all", zh: "共 {n} 颗", vi: "Tổng {n} hạt", ja: "計 {n}珠" },
    "attend.totalDrops": { ko: "총 {n}방울", en: "{n} drops in all", zh: "共 {n} 滴", vi: "Tổng {n} giọt", ja: "計 {n}雫" },
    "attend.viewToday": { ko: "오늘 보기", en: "See today", zh: "看今天", vi: "Xem hôm nay", ja: "今日を見る" },
    "attend.close": { ko: "닫기", en: "Close", zh: "关闭", vi: "Đóng", ja: "閉じる" },
    "attend.titleCatholic": { ko: "오늘의 묵주 한 알", en: "Today's rosary bead", zh: "今天的一颗玫瑰经珠", vi: "Một hạt Mân Côi hôm nay", ja: "今日のロザリオの一珠" },
    "attend.titleMind": { ko: "오늘의 마음 빛방울", en: "Today's drop of light", zh: "今天的一滴心光", vi: "Một giọt sáng hôm nay", ja: "今日の心のしずく" },
    "attend.plusCatholic": { ko: "+1 알", en: "+1 bead", zh: "+1 颗", vi: "+1 hạt", ja: "+1 珠" },
    "attend.plusMind": { ko: "+1 방울", en: "+1 drop", zh: "+1 滴", vi: "+1 giọt", ja: "+1 雫" },
    "attend.progress": { ko: "누적 {total}알 · {tier} 완성까지 {left}일", en: "{total} beads so far · {left} to go until {tier}", zh: "累计 {total} 颗 · 距{tier}完成还有 {left} 天", vi: "Đã có {total} hạt · còn {left} ngày đến {tier}", ja: "累計 {total}珠 · {tier}まであと{left}日" },
    "attend.progressMind": { ko: "누적 {total}방울 · 다음 이정표까지 {left}일", en: "{total} drops so far · {left} to the next marker", zh: "累计 {total} 滴 · 距下一个里程碑还有 {left} 天", vi: "Đã có {total} giọt · còn {left} ngày đến mốc tiếp theo", ja: "累計 {total}雫 · 次の節目まであと{left}日" },
    "attend.progressDone": { ko: "누적 {total}알 · {tier} 완성", en: "{total} beads so far · {tier} complete", zh: "累计 {total} 颗 · {tier}完成", vi: "Đã có {total} hạt · trọn {tier}", ja: "累計 {total}珠 · {tier}完成" },
    "attend.progressDoneMind": { ko: "누적 {total}방울 · {tier} 채움", en: "{total} drops so far · {tier} filled", zh: "累计 {total} 滴 · {tier}已满", vi: "Đã có {total} giọt · đủ {tier}", ja: "累計 {total}雫 · {tier}達成" },
    "attend.celebrate": { ko: "{tier}을 완성했어요!", en: "You've finished {tier}!", zh: "完成了{tier}！", vi: "Bạn đã hoàn thành {tier}!", ja: "{tier}を完成しました！" },
    "attend.celebrateMind": { ko: "{tier}을 채웠어요!", en: "{tier} reached!", zh: "{tier}已满！", vi: "Đã đủ {tier}!", ja: "{tier}に届きました！" },
    "attend.celebrateFull": { ko: "쉰 알, 한 꿰미를 다 채웠어요", en: "Fifty beads — a whole rosary", zh: "五十颗，一整串玫瑰经都满了", vi: "Năm mươi hạt — trọn một chuỗi Mân Côi", ja: "五十珠、一連をすべて満たしました" },
    "attend.celebrateFullMind": { ko: "쉰 방울, 한 꾸러미를 다 모았어요", en: "Fifty drops, a whole handful of light", zh: "五十滴，聚成满满一捧光", vi: "Năm mươi giọt, đầy một vốc sáng", ja: "五十雫、ひとつかみの光が集まりました" },
    "attend.blessCatholic": { ko: "축복의 말씀", en: "A blessing", zh: "祝福的话", vi: "Lời chúc lành", ja: "祝福のことば" },
    "attend.blessMind": { ko: "오늘의 문장", en: "A line to keep", zh: "留给今天的一句话", vi: "Một câu để giữ lại", ja: "今日のための一文" },
    "attend.ms1": { ko: "1단", en: "Decade 1", zh: "第1端", vi: "Chục 1", ja: "1連" },
    "attend.ms2": { ko: "2단", en: "Decade 2", zh: "第2端", vi: "Chục 2", ja: "2連" },
    "attend.ms3": { ko: "3단", en: "Decade 3", zh: "第3端", vi: "Chục 3", ja: "3連" },
    "attend.ms4": { ko: "4단", en: "Decade 4", zh: "第4端", vi: "Chục 4", ja: "4連" },
    "attend.ms5": { ko: "5단 한 꿰미", en: "Decade 5", zh: "第5端", vi: "Chục 5", ja: "5連" },
    "attend.days": { ko: "{n}일", en: "{n} days", zh: "{n}天", vi: "{n} ngày", ja: "{n}日" },
    "attend.beadsAria": { ko: "이번 단 10알 가운데 {n}알", en: "{n} of the ten beads in this decade", zh: "这一端十颗中的 {n} 颗", vi: "{n} trong mười hạt của chục này", ja: "この連の十珠のうち{n}珠" },
    "attend.beadToday": { ko: "오늘 받은 알", en: "today's bead", zh: "今天的一颗", vi: "hạt của hôm nay", ja: "今日の珠" },

    "pi.title": { ko: "Pi 지갑 연결", en: "Pi wallet connection", zh: "Pi 钱包连接", vi: "Kết nối ví Pi", ja: "Piウォレット接続" },
    "pi.sub": { ko: "기도 기록은 내 계정에, 작은 감사는 투명하게.", en: "Your prayer record stays with your account; small thanks are given openly.", zh: "祈祷记录留在我的账户，小小的感恩透明地留下。", vi: "Lời nguyện ở lại trong tài khoản của bạn; lòng biết ơn nhỏ được ghi lại minh bạch.", ja: "祈りの記録は自分のアカウントに、小さな感謝は透明に。" },
    "pi.demo": { ko: "Pi 미연결", en: "Pi not connected", zh: "未连接 Pi", vi: "Chưa kết nối Pi", ja: "Pi未接続" },
    "pi.piBrowser": { ko: "Pi Browser 감지됨", en: "Pi Browser detected", zh: "已检测到 Pi Browser", vi: "Đã nhận ra Pi Browser", ja: "Pi Browser を検出しました" },
    "pi.connect": { ko: "Pi로 로그인", en: "Sign in with Pi", zh: "用 Pi 登录", vi: "Đăng nhập bằng Pi", ja: "Piでログイン" },
    "pi.connecting": { ko: "연결 중…", en: "Connecting…", zh: "连接中…", vi: "Đang kết nối…", ja: "接続中…" },
    "pi.demoConnection": { ko: "Pi 계정으로 연결했어요", en: "Connected with your Pi account", zh: "已用 Pi 账户连接", vi: "Đã kết nối bằng tài khoản Pi", ja: "Piアカウントで接続しました" },
    "pi.connectedAs": { ko: "Pi 계정", en: "Pi account", zh: "Pi 账户", vi: "Tài khoản Pi", ja: "Piアカウント" },
    "pi.demoUser": { ko: "Pi 파이오니어", en: "pi-pioneer", zh: "Pi 先锋", vi: "pioneer Pi", ja: "Piパイオニア" },
    "pi.logout": { ko: "연결 해제", en: "Disconnect", zh: "解除连接", vi: "Ngắt kết nối", ja: "接続を解除" },
    "pi.offerTitle": { ko: "감사 봉헌", en: "Gratitude offering", zh: "感恩奉献", vi: "Dâng lòng biết ơn", ja: "感謝のささげもの" },
    "pi.offerDesc": { ko: "마음에 남은 감사만큼 작은 Pi를 봉헌해 보세요. 봉헌 내역은 투명하게 남습니다.", en: "Offer a small amount of Pi for the thanks you carry. Every offering is recorded openly.", zh: "按留在心里的感恩，献上少量的 Pi 吧。奉献明细会透明地留下。", vi: "Hãy dâng một lượng Pi nhỏ cho lòng biết ơn còn đọng lại. Mọi lần dâng đều được ghi lại minh bạch.", ja: "心に残った感謝の分だけ、小さなPiをささげてみましょう。ささげた記録は透明に残ります。" },
    "pi.amount": { ko: "봉헌 금액", en: "Amount", zh: "奉献金额", vi: "Số lượng", ja: "ささげる金額" },
    "pi.memoLabel": { ko: "한 줄 메모 (선택)", en: "A short note (optional)", zh: "一行备注（可选）", vi: "Một dòng ghi chú (không bắt buộc)", ja: "ひとことメモ（任意）" },
    "pi.memoPlaceholder": { ko: "오늘 감사한 일", en: "What I'm thankful for", zh: "今天感恩的事", vi: "Điều tôi biết ơn hôm nay", ja: "今日感謝したこと" },
    "pi.offerBtn": { ko: "Pi로 봉헌하기", en: "Offer with Pi", zh: "用 Pi 奉献", vi: "Dâng bằng Pi", ja: "Piでささげる" },
    "pi.processing": { ko: "결제 확인 중…", en: "Confirming payment…", zh: "确认支付中…", vi: "Đang xác nhận thanh toán…", ja: "支払いを確認中…" },
    "pi.success": { ko: "감사 봉헌이 기록되었어요", en: "Your offering is recorded", zh: "感恩奉献已记录", vi: "Lần dâng của bạn đã được ghi lại", ja: "感謝のささげものが記録されました" },
    "pi.cancelled": { ko: "봉헌이 취소되었어요", en: "Offering cancelled", zh: "奉献已取消", vi: "Đã hủy lần dâng", ja: "ささげものを取りやめました" },
    "pi.failed": { ko: "결제를 완료하지 못했어요. 잠시 후 다시 시도해 주세요.", en: "Payment did not complete. Please try again shortly.", zh: "没能完成支付。请稍后再试。", vi: "Chưa hoàn tất thanh toán. Vui lòng thử lại sau một lát.", ja: "支払いを完了できませんでした。しばらくしてからもう一度お試しください。" },
    "pi.backendMissing": { ko: "결제 서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.", en: "The payment server could not be reached. Please try again in a moment.", zh: "没能连上支付服务器。请稍后再试。", vi: "Không kết nối được máy chủ thanh toán. Vui lòng thử lại sau một lát.", ja: "決済サーバーに接続できませんでした。しばらくしてからもう一度お試しください。" },
    // No wallet, no payment. The one line a plain browser (or a signed-out Pi
    // Browser) reads under the wallet card: connection happens as part of paying
    // (2026-12-07), so it says when, not "go and find a button first".
    "pi.walletPrompt": { ko: "Pi Browser에서 결제를 진행할 때 Pi 지갑이 연결됩니다.", en: "In Pi Browser, your Pi wallet connects when you go ahead with a payment.", zh: "在 Pi Browser 里进行支付时，会连接 Pi 钱包。", vi: "Trong Pi Browser, ví Pi được kết nối khi bạn tiến hành thanh toán.", ja: "Pi Browserでお支払いのときにPiウォレットがつながります。" },
    "pi.authFailed": { ko: "Pi 로그인을 시작하지 못했어요. 잠시 후 다시 시도해 주세요.", en: "Pi sign-in could not start. Please try again in a moment.", zh: "没能开始 Pi 登录。请稍后再试。", vi: "Không bắt đầu được đăng nhập Pi. Vui lòng thử lại sau một lát.", ja: "Piログインを開始できませんでした。しばらくしてからもう一度お試しください。" },
    "pi.needConnect": { ko: "먼저 Pi로 로그인해 주세요.", en: "Sign in with Pi first.", zh: "请先用 Pi 登录。", vi: "Vui lòng đăng nhập bằng Pi trước.", ja: "まずPiでログインしてください。" },
    /* Test-Pi 송금 테스트 (2026-12-10): the one place a reader receives Test-Pi
       instead of giving it. It is a real A2U transfer from the app wallet into
       their own wallet, so the small print says Testnet and the amount, and the
       button says what will arrive. Named 송금 테스트, not 리워드, from the start
       of 2026-12-10 evening: the card moves a coin to meet Pi's Outgoing check,
       and nothing about it is a reward paid back. */
    "pi.a2uTitle": { ko: "Test-Pi 송금 테스트", en: "Test-Pi Transfer Test", zh: "Test-Pi 转账测试", vi: "Thử nghiệm chuyển Test-Pi", ja: "Test-Pi 送金テスト" },
    "pi.a2uNote": { ko: "테스트넷 전용 · 0.01 Test-Pi를 내 Pi 지갑으로 받아요", en: "Testnet only · 0.01 Test-Pi straight to your own Pi wallet", zh: "仅限测试网 · 0.01 Test-Pi 直接进你的 Pi 钱包", vi: "Chỉ Testnet · 0.01 Test-Pi vào thẳng ví Pi của bạn", ja: "テストネット限定・0.01 Test-Pi を自分のPiウォレットへ" },
    "pi.a2uBtn": { ko: "0.01 받기", en: "Get 0.01", zh: "领取 0.01", vi: "Nhận 0.01", ja: "0.01 受け取る" },
    "pi.a2uPending": { ko: "보내는 중…", en: "Sending…", zh: "发送中…", vi: "Đang gửi…", ja: "送信中…" },
    "pi.a2uDoneBtn": { ko: "받았어요", en: "Received", zh: "已领取", vi: "Đã nhận", ja: "受け取りました" },
    "pi.a2uDone": { ko: "0.01 Test-Pi를 받았어요 · Pi 지갑을 확인해 보세요", en: "0.01 Test-Pi received · have a look in your Pi wallet", zh: "已收到 0.01 Test-Pi · 请查看你的 Pi 钱包", vi: "Đã nhận 0.01 Test-Pi · hãy xem ví Pi của bạn", ja: "0.01 Test-Pi を受け取りました・Piウォレットをご確認ください" },
    "pi.a2uAlready": { ko: "오늘 몫은 이미 받았어요 · 내일 또 만나요", en: "Today's cheer is already yours · see you tomorrow", zh: "今天的已领取 · 明天再见", vi: "Hôm nay bạn đã nhận rồi · hẹn ngày mai", ja: "今日の分は受け取り済み・また明日" },
    "pi.a2uSent": { ko: "보냈어요 · 잠시 뒤 Pi 지갑을 확인해 보세요", en: "Sent · check your Pi wallet in a moment", zh: "已送出 · 请稍后查看 Pi 钱包", vi: "Đã gửi · lát nữa hãy xem ví Pi", ja: "送りました・少しあとで Piウォレットをご確認ください" },
    "pi.a2uFailed": { ko: "지금은 받을 수 없어요 · 잠시 후 다시 해보세요", en: "Not right now · please try again in a moment", zh: "现在无法领取 · 请稍后再试", vi: "Hiện chưa nhận được · vui lòng thử lại sau", ja: "いまは受け取れません・しばらくしてからお試しください" },
    "pi.a2uAria": { ko: "테스트넷 0.01 Test-Pi 받기", en: "Get 0.01 Test-Pi on the Testnet", zh: "领取测试网 0.01 Test-Pi", vi: "Nhận 0.01 Test-Pi trên Testnet", ja: "テストネットで 0.01 Test-Pi を受け取る" },
    /* 내 결제 내역 · 환불 (2026-12-16): the Test-Pi a reader paid can come back.
       The card lists this browser's own offerings — item, amount, date — and
       each row carries 환불 신청, which asks for a reason first and then hands
       the payment to the server, whose wallet returns the full amount as one
       A2U transfer. Testnet only: app.js draws this card nowhere else, so no
       word here has to say "Testnet" except the fine print. */
    "pi.historyTitle": { ko: "내 결제 내역", en: "My payments", zh: "我的付款记录", vi: "Lịch sử thanh toán", ja: "お支払い履歴" },
    "pi.historyNote": { ko: "테스트넷 전용 · 앱 지갑이 받은 Test-Pi를 원금 그대로 돌려보내요", en: "Testnet only · the app wallet returns what you paid, in full", zh: "仅限测试网 · 应用钱包会把你支付的 Test-Pi 全额退回", vi: "Chỉ Testnet · ví của ứng dụng hoàn đủ số Test-Pi bạn đã trả", ja: "テストネット限定・アプリのウォレットがお支払いのTest-Piを全額お返しします" },
    "pi.historyEmpty": { ko: "아직 결제 내역이 없어요", en: "No payments yet", zh: "还没有付款记录", vi: "Chưa có thanh toán nào", ja: "まだお支払いの記録がありません" },
    "pi.historyScan": { ko: "지난 결제 내역을 확인하고 있어요…", en: "Looking up your earlier payments…", zh: "正在查找你之前的付款记录…", vi: "Đang xem lại các thanh toán trước đây…", ja: "これまでのお支払いを確認しています…" },
    "pi.historyLoad": { ko: "지난 결제 불러오기", en: "Load earlier payments", zh: "载入此前的付款", vi: "Tải các thanh toán trước đây", ja: "これまでのお支払いを読み込む" },
    "pi.refundBtn": { ko: "환불 신청", en: "Refund", zh: "申请退款", vi: "Xin hoàn tiền", ja: "返金を申し込む" },
    "pi.refundBtnAria": { ko: "{amount} π 결제 환불 신청", en: "Request a refund for {amount} π", zh: "申请退还 {amount} π", vi: "Xin hoàn {amount} π", ja: "{amount} π の返金を申し込む" },
    "pi.refundDone": { ko: "환불 완료", en: "Refunded", zh: "已退款", vi: "Đã hoàn tiền", ja: "返金済み" },
    "pi.refundPending": { ko: "환불 중…", en: "Refunding…", zh: "退款中…", vi: "Đang hoàn tiền…", ja: "返金中…" },
    "pi.refundTxid": { ko: "환불 거래 {txid}", en: "Refund transaction {txid}", zh: "退款交易 {txid}", vi: "Giao dịch hoàn {txid}", ja: "返金取引 {txid}" },
    "pi.refundReasonTitle": { ko: "환불 사유를 골라 주세요", en: "Choose a reason", zh: "请选择退款原因", vi: "Chọn lý do hoàn tiền", ja: "返金の理由をお選びください" },
    "pi.refundReasonWrong": { ko: "잘못 눌렀어요", en: "I tapped by mistake", zh: "不小心点了", vi: "Tôi bấm nhầm", ja: "まちがえて押しました" },
    "pi.refundReasonDouble": { ko: "두 번 결제됐어요", en: "I was charged twice", zh: "付了两次款", vi: "Bị trừ hai lần", ja: "二重に支払いました" },
    "pi.refundReasonTest": { ko: "테스트 확인용", en: "Just testing", zh: "测试用", vi: "Để kiểm tra", ja: "テスト用です" },
    "pi.refundReasonOther": { ko: "기타", en: "Something else", zh: "其他", vi: "Khác", ja: "その他" },
    "pi.refundSubmit": { ko: "신청하기", en: "Request", zh: "提交申请", vi: "Gửi yêu cầu", ja: "申し込む" },
    "pi.refundClose": { ko: "닫기", en: "Close", zh: "关闭", vi: "Đóng", ja: "閉じる" },
    "pi.refundOk": { ko: "환불을 보냈어요 · Pi 지갑을 확인해 보세요", en: "Refund sent · have a look in your Pi wallet", zh: "已退款 · 请查看你的 Pi 钱包", vi: "Đã hoàn tiền · hãy xem ví Pi của bạn", ja: "返金しました・Piウォレットをご確認ください" },
    "pi.refundFailed": { ko: "지금은 환불할 수 없어요 · 잠시 후 다시 해보세요", en: "A refund is not possible right now · please try again in a moment", zh: "现在无法退款 · 请稍后再试", vi: "Hiện chưa thể hoàn tiền · vui lòng thử lại sau", ja: "いまは返金できません・しばらくしてからお試しください" },
    "pi.recent": { ko: "최근 봉헌", en: "Recent offerings", zh: "最近的奉献", vi: "Các lần dâng gần đây", ja: "最近のささげもの" },
    "pi.noRecent": { ko: "아직 봉헌 기록이 없어요", en: "No offerings yet", zh: "还没有奉献记录", vi: "Chưa có lần dâng nào", ja: "まだささげものの記録がありません" },
    "pi.recentMind": { ko: "최근 응원", en: "Recent support", zh: "最近的应援", vi: "Ủng hộ gần đây", ja: "最近の応援" },
    "pi.noRecentMind": { ko: "아직 응원 기록이 없어요", en: "No support yet", zh: "还没有应援记录", vi: "Chưa có ủng hộ nào", ja: "まだ応援の記録がありません" },
    /* 2026-12-09: the record folded away behind one line. The button says what
       a tap will show, and the summary above the list adds the two numbers a
       reader actually wants from ten rows: how often, and how much. */
    "pi.recentToggle": { ko: "내 봉헌 내역 보기", en: "See my offerings", zh: "查看我的奉献记录", vi: "Xem các lần dâng của tôi", ja: "自分のささげものを見る" },
    "pi.recentHide": { ko: "내 봉헌 내역 접기", en: "Hide my offerings", zh: "收起我的奉献记录", vi: "Ẩn các lần dâng của tôi", ja: "自分のささげものを閉じる" },
    "pi.recentToggleMind": { ko: "내 응원 내역 보기", en: "See my support", zh: "查看我的应援记录", vi: "Xem các lần ủng hộ của tôi", ja: "自分の応援を見る" },
    "pi.recentHideMind": { ko: "내 응원 내역 접기", en: "Hide my support", zh: "收起我的应援记录", vi: "Ẩn các lần ủng hộ của tôi", ja: "自分の応援を閉じる" },
    "pi.recentSummary": { ko: "지금까지 {count}번 · {total} π", en: "{count} offerings so far · {total} π", zh: "至今 {count} 次 · {total} π", vi: "Đã {count} lần · {total} π", ja: "これまで{count}回・{total} π" },
    "pi.recentSummaryMind": { ko: "지금까지 {count}번 응원 · {total} π", en: "{count} times of support · {total} π", zh: "至今应援 {count} 次 · {total} π", vi: "Đã ủng hộ {count} lần · {total} π", ja: "これまで{count}回の応援・{total} π" },
    "pi.solidTitle": { ko: "글로벌 묵주기도 연대", en: "Global Rosary Solidarity", zh: "全球玫瑰经共融", vi: "Hiệp thông Chuỗi Mân Côi toàn cầu", ja: "グローバル・ロザリオの連帯" },
    "pi.solidDesc": { ko: "오늘 함께 기도한 파이오니어", en: "Pioneers praying with you today", zh: "今天一起祈祷的先锋", vi: "Các pioneer cùng cầu nguyện hôm nay", ja: "今日一緒に祈ったパイオニア" },
    "pi.solidNote": { ko: "이 숫자는 앱이 보여 주는 예시 값이에요.", en: "This number is the app's own sample value.", zh: "这个数字是应用显示的示例值。", vi: "Con số này là giá trị ví dụ của ứng dụng.", ja: "この数字はアプリが表示する例の値です。" },
    "pi.solidMine": { ko: "내가 함께한 횟수 {n}회", en: "Your part: {n} times", zh: "我参与的次数 {n} 次", vi: "Phần của bạn: {n} lần", ja: "あなたの参加 {n}回" },
    "pi.solidAdd": { ko: "오늘의 기도로 한 사람이 더 함께했어요", en: "Your prayer added one more today", zh: "今天的祈祷让又一个人一起参与了", vi: "Lời nguyện hôm nay đã thêm một người cùng tham gia", ja: "今日の祈りで、もう一人がともに祈りました" },
    "pi.reset": { ko: "내 기록 초기화", en: "Reset my data", zh: "重置我的记录", vi: "Xóa dữ liệu của tôi", ja: "自分の記録を初期化" },
    "pi.resetConfirm": { ko: "저장된 기도 기록과 Pi 기록을 모두 지울까요? 되돌릴 수 없어요.", en: "Delete all saved prayer and Pi records? This cannot be undone.", zh: "要删除已保存的祈祷记录和 Pi 记录吗？无法恢复。", vi: "Xóa toàn bộ lời nguyện và dữ liệu Pi đã lưu? Không thể hoàn tác.", ja: "保存された祈りとPiの記録をすべて消しますか？元に戻せません。" },
    "pi.resetConfirmMind": { ko: "저장된 마음 기록과 Pi 기록을 모두 지울까요? 되돌릴 수 없어요.", en: "Delete all saved mind and Pi records? This cannot be undone.", zh: "要删除已保存的心情记录和 Pi 记录吗？无法恢复。", vi: "Xóa toàn bộ ghi chép cảm xúc và dữ liệu Pi đã lưu? Không thể hoàn tác.", ja: "保存された心の記録とPiの記録をすべて消しますか？元に戻せません。" },
    "pi.note": { ko: "이 프로토타입은 브라우저 로컬 저장소에만 기록해요. 실제 Pi 결제는 Pi Browser와 서버 승인 API가 있어야 해요.", en: "This prototype stores data only in your browser. Real Pi payments need Pi Browser and server approval endpoints.", zh: "这个原型只记录在浏览器本地存储里。实际 Pi 支付需要 Pi Browser 和服务器确认 API。", vi: "Nguyên mẫu này chỉ lưu trong bộ nhớ trình duyệt. Thanh toán Pi thật cần Pi Browser và API phê duyệt trên máy chủ.", ja: "このプロトタイプはブラウザのローカル保存にだけ記録します。実際のPi決済にはPi Browserとサーバー承認APIが必要です。" },
    // Pi Browser with a wallet that can pay: same sentence, and the promise that
    // the pioneer can go ahead right now. The badge says "실결제" only after an
    // approval server has answered.
    "pi.walletReady": { ko: "결제를 진행할 때 Pi 지갑이 연결됩니다. 바로 응원할 수 있어요.", en: "Your Pi wallet connects when you go ahead with a payment — you can offer right away.", zh: "进行支付时会连接 Pi 钱包，现在就可以直接支持。", vi: "Ví Pi được kết nối khi bạn tiến hành thanh toán — bạn có thể ủng hộ ngay.", ja: "お支払いのときにPiウォレットがつながります。すぐに応援できます。" },
    "pi.modeLive": { ko: "Pi Browser · 실결제", en: "Pi Browser · live", zh: "Pi Browser · 实际支付", vi: "Pi Browser · thanh toán thật", ja: "Pi Browser・実際の決済" },
    "pi.modeNoServer": { ko: "Pi Browser · 결제 확인 중", en: "Pi Browser · checking payments", zh: "Pi Browser · 正在确认支付", vi: "Pi Browser · đang kiểm tra thanh toán", ja: "Pi Browser・決済を確認中" },
    "pi.subMind": { ko: "마음의 기록은 내 계정에, 작은 응원은 투명하게.", en: "Your mind record stays with your account; small support is given openly.", zh: "心的记录留在我的账户，小小的应援透明地留下。", vi: "Ghi chép tâm trí ở lại trong tài khoản của bạn; sự ủng hộ nhỏ được ghi lại minh bạch.", ja: "心の記録は自分のアカウントに、小さな応援は透明に。" },
    "pi.offerTitleMind": { ko: "마음 돌봄 응원", en: "Mind care support", zh: "心灵照护应援", vi: "Ủng hộ chăm sóc tâm trí", ja: "心のケアの応援" },
    "pi.offerDescMind": {
      ko: "오늘의 마음 돌봄을 함께 이어가고 싶다면 작은 Pi로 응원해 주세요. 응원 내역은 투명하게 남습니다.",
      en: "If this mind care has been good to you, you can send a little Pi to keep it going. Every contribution is recorded openly.", zh: "如果想一起延续今天的心灵照护，可以用少量的 Pi 应援。应援明细会透明地留下。", vi: "Nếu muốn cùng tiếp nối việc chăm sóc tâm trí hôm nay, bạn có thể ủng hộ bằng một ít Pi. Mọi ủng hộ đều được ghi lại minh bạch.", ja: "今日の心のケアを一緒に続けたい方は、小さなPiで応援してください。応援の記録は透明に残ります。"
    },
    "pi.memoPlaceholderMind": { ko: "오늘 마음에 남은 것", en: "What stayed with me today", zh: "今天留在心里的事", vi: "Điều còn đọng lại trong lòng hôm nay", ja: "今日心に残ったこと" },
    "pi.offerBtnMind": { ko: "Pi로 응원하기", en: "Support with Pi", zh: "用 Pi 应援", vi: "Ủng hộ bằng Pi", ja: "Piで応援する" },
    "pi.successMind": { ko: "응원이 기록되었어요", en: "Your support is recorded", zh: "应援已记录", vi: "Sự ủng hộ của bạn đã được ghi lại", ja: "応援が記録されました" },
    "pi.solidTitleMind": { ko: "글로벌 마음 돌봄", en: "Global Mind Care", zh: "全球心灵照护", vi: "Chăm sóc tâm trí toàn cầu", ja: "グローバル・マインドケア" },
    "pi.solidDescMind": { ko: "오늘 함께 마음을 돌본 파이오니어", en: "Pioneers caring for their minds today", zh: "今天一起照护心灵的先锋", vi: "Các pioneer cùng chăm sóc tâm trí hôm nay", ja: "今日一緒に心をケアしたパイオニア" },

    /* 함께 만드는 선순환 (2026-12-14): the Pi tab's 10% sharing card — 5% to
       the music that carries this app (므나) and 5% to whichever linked app was
       opened most this month. Two halves and six app buttons, nothing more: the
       card is read at a glance, between the offering above it and the wallet
       below. */
    "share.eyebrow": { ko: "함께 만드는 선순환", en: "A circle we make", zh: "一起缔造的善循环", vi: "Vòng tuần hoàn chung", ja: "ともにめぐらす好循環" },
    "share.total": { ko: "월 10% 나눔", en: "10% each month", zh: "每月分享 10%", vi: "Chia sẻ 10% mỗi tháng", ja: "毎月10%を分かち合い" },
    "share.musicTitle": { ko: "므나의 뮤직", en: "Muna's music", zh: "姆纳的音乐", vi: "Âm nhạc của Muna", ja: "ムナの音楽" },
    "share.musicSub": { ko: "힐링 음원 제작", en: "New healing tracks", zh: "疗愈音乐制作", vi: "Sản xuất nhạc chữa lành", ja: "ヒーリング音楽の制作" },
    "share.appsTitle": { ko: "연계 앱 나눔", en: "Linked-app gift", zh: "联动应用分享", vi: "Chia sẻ ứng dụng", ja: "連携アプリ" },
    "share.appsSub": { ko: "이달 최다 접속 앱", en: "Most opened this month", zh: "本月访问最多的应用", vi: "Mở nhiều nhất tháng", ja: "今月の最多アクセス" },
    "share.count": { ko: "이달 {n}회", en: "{n} this month", zh: "本月 {n} 次", vi: "{n} lần tháng này", ja: "今月{n}回" },
    "share.top": { ko: "1위", en: "TOP", zh: "第一", vi: "TOP", ja: "1位" },
    "share.openAria": { ko: "{name} 새 창에서 열기", en: "Open {name} in a new window", zh: "在新窗口打开 {name}", vi: "Mở {name} trong cửa sổ mới", ja: "{name} を新しいウィンドウで開く" },
    "share.musicGoAria": { ko: "므나의 뮤직 — BGM 탭 열기", en: "Muna's music — open the BGM tab", zh: "姆纳的音乐 — 打开 BGM 标签", vi: "Âm nhạc của Muna — mở thẻ BGM", ja: "ムナの音楽 — BGMタブを開く" },
    "share.note": {
      ko: "이 브라우저에서 누른 만큼 이달 순위가 정해지고, 월말 정산과 Pi 송금 내역은 그대로 공개해요.",
      en: "Taps in this browser set this month's order; the month-end gift and its Pi transfer are shown openly.",
      zh: "本浏览器中的点击决定本月排名，月末结算与 Pi 转账明细都会公开。",
      vi: "Số lần chạm trong trình duyệt này quyết định thứ hạng tháng; việc trao tặng cuối tháng và giao dịch Pi được công khai.",
      ja: "このブラウザのタップで今月の順位が決まり、月末の贈り先とPi送金の記録は公開します。"
    },

    /* The three heart challenges. The loop they describe is the point: joining
       is free, and every pioneer who finishes the daily routine through to the
       end is handed a completion bonus in the app's own Soul Point (SP) — never
       Pi. The bonus is the whole story, so it lives in the card's flag rather
       than in a paragraph. */
    "challenge.eyebrow": { ko: "마음 챌린지 · 소울포인트", en: "Heart challenge · Soul Point", zh: "心灵挑战 · 灵魂积分", vi: "Thử thách tâm hồn · Điểm Tâm Hồn", ja: "心のチャレンジ・ソウルポイント" },
    "challenge.pool": {
      ko: "챌린지는 무료로 참여해요. 매일 루틴을 인증해 완주하면 완주 보너스로 소울포인트(SP)가 쌓입니다.",
      en: "Joining is free. Check in a small routine every day and finish the run, and the completion bonus gathers as Soul Point (SP).", zh: "挑战可以免费参加。每天为习惯打卡，坚持到完成，完成奖金就会化为灵魂积分（SP）。", vi: "Tham gia miễn phí. Điểm danh thói quen mỗi ngày và hoàn thành trọn vẹn, phần thưởng hoàn thành sẽ thành Điểm Tâm Hồn (SP).", ja: "チャレンジは無料で参加できます。毎日習慣をチェックインして完走すると、完走ボーナスがソウルポイント（SP）として貯まります。"
    },
    "challenge.note": {
      ko: "완주 보너스는 Pi가 아니라 앱 안 소울포인트로만 쌓여요.",
      en: "The completion bonus gathers as Soul Point inside the app — never as Pi.", zh: "完成奖金只以应用内的灵魂积分累积，不涉及 Pi。", vi: "Phần thưởng hoàn thành chỉ tích lũy bằng Điểm Tâm Hồn trong ứng dụng, không phải Pi.", ja: "完走ボーナスはPiではなく、アプリ内のソウルポイントとしてだけ貯まります。"
    },
    "challenge.summary": { ko: "완주 {done}회 · 적립 {sp} SP", en: "{done} finished · {sp} SP earned", zh: "完成 {done}次 · 已得 {sp} SP", vi: "Hoàn thành {done} lần · Đã nhận {sp} SP", ja: "完走 {done}回・獲得 {sp} SP" },
    "challenge.summaryDone": { ko: "완주 {done}회", en: "{done} finished", zh: "完成 {done}次", vi: "Hoàn thành {done} lần", ja: "完走 {done}回" },
    "challenge.summaryNone": { ko: "아직 참여한 챌린지가 없어요", en: "No challenge joined yet", zh: "还没有参加的挑战", vi: "Chưa tham gia thử thách nào", ja: "まだ参加したチャレンジがありません" },
    "challenge.reward": { ko: "무료 참여 · 완주 +{sp} SP", en: "Free to join · +{sp} SP on finish", zh: "免费参加 · 完成 +{sp} SP", vi: "Tham gia miễn phí · Hoàn thành +{sp} SP", ja: "参加無料・完走で +{sp} SP" },
    "challenge.progress": { ko: "{done} / {days}일", en: "{done} / {days} days", zh: "{done} / {days}天", vi: "{done} / {days} ngày", ja: "{done} / {days}日" },
    "challenge.flag.active": { ko: "진행 중", en: "Active", zh: "进行中", vi: "Đang diễn ra", ja: "進行中" },
    "challenge.flag.ready": { ko: "완주", en: "Complete", zh: "完成", vi: "Hoàn thành", ja: "完走" },
    "challenge.flag.claimed": { ko: "청구 완료", en: "Claimed", zh: "已领取", vi: "Đã nhận", ja: "受け取り済み" },
    "challenge.join": { ko: "무료로 참여하기", en: "Join for free", zh: "免费参加", vi: "Tham gia miễn phí", ja: "無料で参加する" },
    "challenge.joined": { ko: "{name}에 참여했어요. 오늘부터 {days}일이에요.", en: "You've joined {name}. Your {days} days begin today.", zh: "已参加{name}。从今天起 {days} 天。", vi: "Bạn đã tham gia {name}. {days} ngày của bạn bắt đầu từ hôm nay.", ja: "{name}に参加しました。今日から{days}日間です。" },
    "challenge.checkIn": { ko: "오늘 루틴 인증하기", en: "Check in today's routine", zh: "为今天的习惯打卡", vi: "Điểm danh thói quen hôm nay", ja: "今日の習慣をチェックイン" },
    "challenge.checkInDone": { ko: "오늘 인증 완료 ✓", en: "Checked in today ✓", zh: "今天已打卡 ✓", vi: "Đã điểm danh hôm nay ✓", ja: "今日のチェックイン完了 ✓" },
    "challenge.checkInAgain": { ko: "오늘은 이미 인증했어요. 내일 또 만나요.", en: "You're checked in for today. See you tomorrow.", zh: "今天已经打卡了。明天再见。", vi: "Hôm nay bạn đã điểm danh rồi. Hẹn gặp lại ngày mai.", ja: "今日はもうチェックイン済みです。また明日。" },
    "challenge.checkInToast": { ko: "오늘 인증을 남겼어요 ({done}/{days})", en: "Checked in for today ({done}/{days})", zh: "今天的打卡已留下（{done}/{days}）", vi: "Đã ghi điểm danh hôm nay ({done}/{days})", ja: "今日のチェックインを残しました（{done}/{days}）" },
    "challenge.completeToast": { ko: "{name} 완주! 완주 보너스 SP를 받을 수 있어요.", en: "{name} is complete. Your SP completion bonus is ready.", zh: "{name} 完成！可以领取完成奖金 SP 了。", vi: "{name} đã hoàn thành! Bạn có thể nhận SP thưởng hoàn thành.", ja: "{name} 完走！完走ボーナスのSPを受け取れます。" },
    "challenge.claim": { ko: "완주 보너스 {n} SP 받기", en: "Get the {n} SP bonus", zh: "领取完成奖金 {n} SP", vi: "Nhận {n} SP thưởng hoàn thành", ja: "完走ボーナス {n} SPを受け取る" },
    "challenge.claimToast": { ko: "{n} SP를 받았어요 · 보유 {balance} SP", en: "{n} SP added · {balance} SP in all", zh: "获得 {n} SP · 现有 {balance} SP", vi: "Đã nhận {n} SP · Tổng {balance} SP", ja: "{n} SPを受け取りました・所持 {balance} SP" },
    "challenge.claimed": { ko: "완주 보너스 +{n} SP 적립 완료", en: "Completion bonus +{n} SP added", zh: "完成奖金 +{n} SP 已入账", vi: "Đã cộng thưởng hoàn thành +{n} SP", ja: "完走ボーナス +{n} SP 加算済み" },
    "challenge.again": { ko: "다시 참여하기", en: "Join again", zh: "再次参加", vi: "Tham gia lại", ja: "もう一度参加する" },

    /* 소울포인트 (SP) — the app's own activity point. Not Pi: a quiet tally of
       the prayer and routine already kept inside the app, so the reader can see
       the habit itself grow. Every rule below is the amount app.js actually
       credits, and the routine tab prints them in this same order. */
    "sp.title": { ko: "소울포인트 (SP)", en: "Soul Point (SP)", zh: "灵魂积分 (SP)", vi: "Điểm Tâm Hồn (SP)", ja: "ソウルポイント（SP）" },
    "sp.balanceAria": { ko: "보유 소울포인트 {n} SP", en: "{n} Soul Point in hand", zh: "现有灵魂积分 {n} SP", vi: "Đang có {n} Điểm Tâm Hồn", ja: "所持ソウルポイント {n} SP" },
    "sp.today": { ko: "오늘 +{n} SP", en: "+{n} SP today", zh: "今天 +{n} SP", vi: "Hôm nay +{n} SP", ja: "今日 +{n} SP" },
    "sp.todayNone": { ko: "오늘은 아직 적립 전이에요", en: "Nothing gathered yet today", zh: "今天还没有累积", vi: "Hôm nay chưa tích lũy", ja: "今日はまだ加算なし" },
    "sp.ruleAttend": { ko: "매일 출석", en: "Daily check-in", zh: "每日签到", vi: "Điểm danh mỗi ngày", ja: "毎日の出席" },
    "sp.ruleRoutine": { ko: "작은 루틴 1개", en: "One small routine", zh: "一个小习惯", vi: "Một thói quen nhỏ", ja: "小さな習慣を一つ" },
    "sp.rulePractice": { ko: "묵주기도·명상·호흡 완료", en: "A rosary, meditation or breathing", zh: "完成玫瑰经·冥想·呼吸", vi: "Xong một chuỗi, thiền hoặc thở", ja: "ロザリオ・瞑想・呼吸の完了" },
    "sp.ruleAmount": { ko: "+{n} SP", en: "+{n} SP", zh: "+{n} SP", vi: "+{n} SP", ja: "+{n} SP" },
    "sp.note": { ko: "Pi가 아니라 앱 안에서만 쌓이는 활동 포인트예요. 오늘의 루틴과 기도가 그대로 SP가 됩니다.", en: "Not Pi — an activity point kept only inside the app. Today's routine and prayer simply become SP.", zh: "这不是 Pi，而是只在应用内累积的活动积分。今天的习惯和祈祷会原样化为 SP。", vi: "Không phải Pi — điểm hoạt động chỉ tích lũy trong ứng dụng. Thói quen và lời nguyện hôm nay hóa thành SP.", ja: "Piではなく、アプリの中だけで貯まる活動ポイントです。今日の習慣と祈りがそのままSPになります。" },
    "sp.homeAria": { ko: "소울포인트 {n} SP · 루틴 탭에서 보기", en: "{n} Soul Point · open the Routine tab", zh: "灵魂积分 {n} SP · 在习惯页查看", vi: "{n} Điểm Tâm Hồn · xem ở tab Thói quen", ja: "ソウルポイント {n} SP・習慣タブで見る" },
    /* The ⓘ guide sheet's own paragraph on SP (2026-12-12). The three amounts
       stand beside their acts in the sheet, so this line carries only the two
       things a first-time reader must not misread: a finished free challenge
       adds a bonus, and none of it is Pi. */
    "sp.guideNote": { ko: "무료 챌린지를 완주하면 보너스 SP도 쌓여요. Pi가 아니라 앱 안에서만 쓰는 활동 포인트예요.", en: "Finishing a free challenge adds a bonus too. It is not Pi — an activity point used only inside the app.", zh: "免费挑战完赛后也会加上奖励。这不是 Pi，而是只在应用内使用的活动积分。", vi: "Hoàn thành thử thách miễn phí cũng được cộng thêm. Đây không phải Pi — điểm hoạt động chỉ dùng trong ứng dụng.", ja: "無料チャレンジを完走するとボーナスも加わります。Piではなく、アプリの中だけで使う活動ポイントです。" },

    /* 보석 핀 (gem pins) and the theme cards they open (2026-12-13). A finished
       free challenge raises the pin a tier — GP at a week, Ruby at two weeks,
       Diamond at a month — and each tier hands the reader one theme card of
       their choosing. The card is a digital collectible, never Pi, and its
       serial is what a Pi NFT would carry if the ecosystem opens that door. */
    "gem.eyebrow": { ko: "보석 핀 · 완주 인증", en: "GEM PIN · COMPLETION", zh: "宝石徽章 · 完赛认证", vi: "HUY HIỆU ĐÁ QUÝ · CHỨNG NHẬN HOÀN THÀNH", ja: "ジュエルピン・完走認定" },
    "gem.title": { ko: "내 보석 핀", en: "My gem pin", zh: "我的宝石徽章", vi: "Huy hiệu đá quý của tôi", ja: "わたしのジュエルピン" },
    "gem.sub": { ko: "챌린지를 완주할 때마다 핀 등급이 올라가요.", en: "Each challenge you finish raises your pin a tier.", zh: "每完成一次挑战，徽章等级就会提升。", vi: "Mỗi thử thách hoàn thành, huy hiệu của bạn lên một bậc.", ja: "チャレンジを完走するたびに、ピンの等級が上がります。" },
    "gem.current": { ko: "지금 등급", en: "Current tier", zh: "当前等级", vi: "Cấp hiện tại", ja: "現在の等級" },
    "gem.earnedOn": { ko: "{date} 획득", en: "Earned {date}", zh: "{date} 获得", vi: "Nhận ngày {date}", ja: "{date} 獲得" },
    "gem.none": { ko: "아직 보석 핀이 없어요", en: "No gem pin yet", zh: "还没有宝石徽章", vi: "Chưa có huy hiệu đá quý", ja: "まだジュエルピンはありません" },
    "gem.noneHint": { ko: "7일 챌린지를 완주하면 첫 핀이 열려요.", en: "Finish the 7-day challenge and your first pin opens.", zh: "完成 7 天挑战，第一枚徽章就会开启。", vi: "Hoàn thành thử thách 7 ngày, huy hiệu đầu tiên sẽ mở.", ja: "7日間チャレンジを完走すると、最初のピンが開きます。" },
    "gem.ladder": { ko: "보석 핀 등급", en: "Pin tiers", zh: "徽章等级", vi: "Các cấp huy hiệu", ja: "ピンの等級" },
    "gem.cond": { ko: "{days}일 챌린지 완주", en: "Finish the {days}-day challenge", zh: "完成 {days} 天挑战", vi: "Hoàn thành thử thách {days} ngày", ja: "{days}日間チャレンジを完走" },
    "gem.state.next": { ko: "다음 목표", en: "Next", zh: "下一目标", vi: "Mục tiêu kế", ja: "次の目標" },
    "gem.state.locked": { ko: "잠김", en: "Locked", zh: "未开启", vi: "Chưa mở", ja: "ロック中" },
    "gem.chipAria": { ko: "현재 보석 핀 {name} · 루틴 탭에서 보기", en: "Gem pin {name} · open the Routine tab", zh: "当前宝石徽章 {name} · 在习惯页查看", vi: "Huy hiệu {name} · xem ở tab Thói quen", ja: "現在のジュエルピン {name}・習慣タブで見る" },
    "gem.note": { ko: "완주할 때마다 테마 카드 한 장을 골라 소장할 수 있어요.", en: "Every finish lets you collect one theme card of your choice.", zh: "每次完赛，都可以挑选并收藏一张主题卡片。", vi: "Mỗi lần hoàn thành, bạn chọn và sở hữu một thẻ chủ đề.", ja: "完走のたびに、テーマカードを一枚選んで所蔵できます。" },
    "gem.giftReady": { ko: "카드 {n}장을 고를 수 있어요", en: "Cards waiting: {n}", zh: "可挑选 {n} 张卡片", vi: "Có {n} thẻ để chọn", ja: "カードを {n} 枚選べます" },
    "gem.giftBtn": { ko: "카드 고르기", en: "Choose a card", zh: "挑选卡片", vi: "Chọn thẻ", ja: "カードを選ぶ" },
    "card.eyebrow": { ko: "내 소장 카드", en: "MY COLLECTIBLE CARDS", zh: "我的收藏卡片", vi: "THẺ SƯU TẦM CỦA TÔI", ja: "わたしの所蔵カード" },
    "card.count": { ko: "{n}장 소장", en: "{n} collected", zh: "已收藏 {n} 张", vi: "Đã sở hữu {n} thẻ", ja: "{n}枚 所蔵" },
    "card.empty": { ko: "아직 소장한 카드가 없어요", en: "No card collected yet", zh: "还没有收藏的卡片", vi: "Chưa sở hữu thẻ nào", ja: "まだ所蔵カードはありません" },
    "card.emptyHint": { ko: "보석 핀을 완주하면 테마 카드 한 장을 골라 소장할 수 있어요.", en: "Finish a gem pin to choose one theme card and keep it.", zh: "完成宝石徽章后，可以挑选一张主题卡片收藏。", vi: "Hoàn thành huy hiệu đá quý để chọn và sở hữu một thẻ chủ đề.", ja: "ジュエルピンを完走すると、テーマカードを一枚選んで所蔵できます。" },
    "card.serial": { ko: "일련번호", en: "Serial", zh: "编号", vi: "Số sê-ri", ja: "シリアル" },
    "card.owner": { ko: "소유자", en: "Owner", zh: "持有者", vi: "Chủ sở hữu", ja: "所有者" },
    "card.issued": { ko: "발급일", en: "Issued", zh: "发行日", vi: "Ngày phát hành", ja: "発行日" },
    "card.tier": { ko: "등급", en: "Tier", zh: "等级", vi: "Cấp", ja: "等級" },
    "card.theme": { ko: "테마", en: "Theme", zh: "主题", vi: "Chủ đề", ja: "テーマ" },
    "card.version": { ko: "버전", en: "Version", zh: "版本", vi: "Phiên bản", ja: "バージョン" },
    "card.nftBadge": { ko: "디지털 소장품 · Pi NFT 연동 준비", en: "Digital collectible · ready for Pi NFT", zh: "数字收藏品 · 已为 Pi NFT 做好准备", vi: "Vật phẩm sưu tầm số · sẵn sàng cho Pi NFT", ja: "デジタル所蔵品・Pi NFT 連携準備" },
    "card.nftNote": { ko: "발행 정보(일련번호·테마·등급·발급일)는 Pi NFT 연동 때 그대로 올라가요.", en: "This record — serial, theme, tier and date — is what will go on-chain with Pi NFT.", zh: "发行信息（编号、主题、等级、发行日）将在 Pi NFT 联动时原样上链。", vi: "Thông tin phát hành (số sê-ri, chủ đề, cấp, ngày) sẽ được đưa lên chuỗi cùng Pi NFT.", ja: "発行情報（シリアル・テーマ・等級・発行日）はPi NFT連携の際にそのまま記録されます。" },
    "card.booster": { ko: "🚀 부스터 혜택 (Active)", en: "🚀 Holder booster (Active)", zh: "🚀 加成福利（生效中）", vi: "🚀 Ưu đãi booster (Đang hoạt động)", ja: "🚀 ブースター特典（有効）" },
    "card.boosterNote": { ko: "소장 카드가 있는 동안, 하루 한 번 적용돼요.", en: "While you hold the card, once a day.", zh: "持有卡片期间，每天生效一次。", vi: "Khi còn giữ thẻ, mỗi ngày một lần.", ja: "カードを所蔵しているあいだ、一日一回だけ適用されます。" },
    "card.metaTitle": { ko: "발행 내역", en: "Issue record", zh: "发行记录", vi: "Hồ sơ phát hành", ja: "発行記録" },
    "card.mindTag": { ko: "마음 카드", en: "Mind card", zh: "心灵卡", vi: "Thẻ tâm trí", ja: "心のカード" },
    "card.faithTag": { ko: "말씀 카드", en: "Scripture card", zh: "圣言卡", vi: "Thẻ Lời Chúa", ja: "みことばカード" },
    "card.viewAria": { ko: "{theme} 소장 카드 상세 보기", en: "Open the {theme} card", zh: "查看{theme}收藏卡详情", vi: "Xem chi tiết thẻ {theme}", ja: "{theme}カードの詳細を見る" },
    /* The flip (2026-12-14): one card, two faces — the painting the reader
       meets first and the word a tap turns up. The hint rides the face it
       leads away from, and the button under the card says the same thing in
       fewer letters. Catholic cards speak of 말씀, mind-care cards of 마음 글. */
    "card.tapVerse": { ko: "탭하여 말씀 보기", en: "Tap to read the verse", zh: "点按阅读圣言", vi: "Chạm để đọc Lời Chúa", ja: "タップしてみことばを見る" },
    "card.tapMind": { ko: "탭하여 마음 글 보기", en: "Tap to read the line", zh: "点按阅读心灵文字", vi: "Chạm để đọc lời tâm trí", ja: "タップして心の言葉を見る" },
    "card.tapArt": { ko: "탭하여 그림 보기", en: "Tap for the art", zh: "点按查看图画", vi: "Chạm để xem hình", ja: "タップして絵を見る" },
    "card.flipVerse": { ko: "말씀 보기", en: "Read the verse", zh: "阅读圣言", vi: "Đọc Lời Chúa", ja: "みことばを見る" },
    "card.flipMind": { ko: "마음 글 보기", en: "Read the line", zh: "阅读心灵文字", vi: "Đọc lời tâm trí", ja: "心の言葉を見る" },
    "card.flipArt": { ko: "그림 보기", en: "See the art", zh: "查看图画", vi: "Xem hình", ja: "絵を見る" },
    "card.flipCardAria": { ko: "카드 뒤집기: {face}", en: "Flip the card: {face}", zh: "翻转卡片：{face}", vi: "Lật thẻ: {face}", ja: "カードを裏返す：{face}" },
    "card.ownerGuest": { ko: "게스트", en: "Guest", zh: "访客", vi: "Khách", ja: "ゲスト" },
    "gift.eyebrow": { ko: "완주 기념 · 테마 카드", en: "COMPLETION GIFT · THEME CARD", zh: "完赛纪念 · 主题卡片", vi: "KỶ NIỆM HOÀN THÀNH · THẺ CHỦ ĐỀ", ja: "完走記念・テーマカード" },
    "gift.title": { ko: "어떤 카드를 소장할까요?", en: "Which card will you keep?", zh: "想收藏哪一张卡片？", vi: "Bạn muốn sở hữu thẻ nào?", ja: "どのカードを所蔵しますか？" },
    "gift.sub": { ko: "지금 내 마음에 필요한 한 장을 골라 보세요.", en: "Choose the one your heart needs today.", zh: "挑选一张此刻心里需要的卡片。", vi: "Hãy chọn một thẻ mà lòng bạn đang cần.", ja: "今の心に必要な一枚を選んでください。" },
    "gift.pick": { ko: "이 카드로 소장하기", en: "Keep this card", zh: "收藏这张卡", vi: "Sở hữu thẻ này", ja: "このカードを所蔵する" },
    "gift.minted": { ko: "{serial} 카드를 소장했어요", en: "{serial} is now yours", zh: "已收藏 {serial}", vi: "Bạn đã sở hữu {serial}", ja: "{serial} を所蔵しました" },
    "gift.tierPin": { ko: "{name} 완주 기념", en: "{name} completion", zh: "{name} 完赛纪念", vi: "Kỷ niệm hoàn thành {name}", ja: "{name} 完走記念" },
    "gift.pending": { ko: "발급 대기", en: "Awaiting issue", zh: "等待发行", vi: "Chờ phát hành", ja: "発行待ち" },
    "gift.chooseHint": { ko: "테마를 누르면 카드가 미리 보여요.", en: "Tap a theme to preview the card.", zh: "点按主题即可预览卡片。", vi: "Chạm vào chủ đề để xem trước thẻ.", ja: "テーマを押すとカードがプレビューされます。" },
    "gift.booster": { ko: "소장 부스터", en: "Holder booster", zh: "收藏加成", vi: "Booster sở hữu", ja: "所蔵ブースター" },
    "gift.more": { ko: "남은 선물 {n}장", en: "{n} more waiting", zh: "还有 {n} 张待选", vi: "Còn {n} thẻ đang chờ", ja: "あと {n} 枚あります" },
    /* Choosing or drawing (2026-12-14): the reader says whether the card is
       picked by mood or dealt to them, so the dialog has one switch on top of
       the preview and everything under it follows that choice. */
    "gift.modeAria": { ko: "카드를 고르는 방법", en: "How to choose the card", zh: "选择卡片的方式", vi: "Cách chọn thẻ", ja: "カードの選び方" },
    "gift.modeDirect": { ko: "직접 고르기", en: "Choose my mood", zh: "亲自挑选", vi: "Tự chọn", ja: "自分で選ぶ" },
    "gift.modeRandom": { ko: "랜덤 뽑기", en: "Draw a card", zh: "随机抽取", vi: "Rút ngẫu nhiên", ja: "ランダムに引く" },
    "gift.sealedLabel": { ko: "오늘 나에게 온 한 장", en: "The card meant for today", zh: "今天来到你面前的一张", vi: "Một tấm thẻ dành cho hôm nay", ja: "今日のあなたへの一枚" },
    "gift.sealedHint": { ko: "아래 버튼을 눌러 뽑아 보세요", en: "Press the button below to draw", zh: "按下下方按钮抽取", vi: "Nhấn nút bên dưới để rút", ja: "下のボタンを押して引いてみましょう" },
    "gift.draw": { ko: "랜덤으로 뽑기", en: "Draw a card", zh: "随机抽取一张", vi: "Rút một thẻ", ja: "ランダムに引く" },
    "gift.redraw": { ko: "다시 뽑기", en: "Draw again", zh: "再抽一次", vi: "Rút lại", ja: "もう一度引く" },
    "gift.drawn": { ko: "{theme} 카드를 뽑았어요", en: "You drew the {theme} card", zh: "抽到了{theme}卡片", vi: "Bạn đã rút được thẻ {theme}", ja: "{theme}のカードを引きました" },
    "gift.drawnHint": { ko: "카드를 눌러 글을 읽어 보세요.", en: "Tap the card to read its line.", zh: "点按卡片阅读其中的文字。", vi: "Chạm vào thẻ để đọc lời trên đó.", ja: "カードをタップして言葉を読んでみましょう。" },

    "minute.title": { ko: "1분 기도", en: "One-minute prayer", zh: "1分钟祈祷", vi: "Cầu nguyện 1 phút", ja: "1分の祈り" },
    "minute.start": { ko: "1분 시작하기", en: "Begin one minute", zh: "开始一分钟", vi: "Bắt đầu một phút", ja: "1分を始める" },
    "minute.step": { ko: "{n} / {total}", en: "{n} / {total}", zh: "{n} / {total}", vi: "{n} / {total}", ja: "{n} / {total}" },
    "minute.remaining": { ko: "{s}초", en: "{s}s", zh: "{s}秒", vi: "{s} giây", ja: "{s}秒" },
    "minute.doneTitle": { ko: "1분을 마쳤어요", en: "One minute, complete", zh: "一分钟完成了", vi: "Đã xong một phút", ja: "1分ができました" },
    "minute.doneBody": { ko: "짧아도 괜찮아요. 오늘의 기도가 하루의 중심이 됩니다.", en: "Short is fine. This prayer becomes the center of the day.", zh: "短一点也没关系。今天的祈祷会成为一天的中心。", vi: "Ngắn cũng không sao. Lời nguyện hôm nay trở thành tâm điểm của ngày.", ja: "短くても大丈夫。今日の祈りが一日の中心になります。" },
    "minute.close": { ko: "닫기", en: "Close", zh: "关闭", vi: "Đóng", ja: "閉じる" },
    "minute.finish": { ko: "마치기", en: "Finish", zh: "结束", vi: "Kết thúc", ja: "終える" },
    "minute.voice": { ko: "귀로 듣기", en: "Listen", zh: "用耳朵听", vi: "Nghe bằng tai", ja: "耳で聴く" },
    /* 2026-12-16: the sheet's own voice switch. It reads the same setting as the
       rosary's 음성 chip, so its two faces speak in the reader's language too. */
    "minute.voiceOn": { ko: "음성 켜짐", en: "Voice on", zh: "语音已开", vi: "Đã bật giọng nói", ja: "音声オン" },
    "minute.voiceOff": { ko: "음성 꺼짐", en: "Voice off", zh: "语音已关", vi: "Đã tắt giọng nói", ja: "音声オフ" },
    "minute.soundOn": { ko: "소리 켜짐", en: "Sound on", zh: "声音已开", vi: "Đã bật âm thanh", ja: "音オン" },
    "minute.soundOff": { ko: "소리 꺼짐", en: "Sound off", zh: "声音已关", vi: "Đã tắt âm thanh", ja: "音オフ" },

    "common.amen": { ko: "아멘", en: "Amen", zh: "阿门", vi: "Amen", ja: "アーメン" },
    "common.cancel": { ko: "취소", en: "Cancel", zh: "取消", vi: "Hủy", ja: "キャンセル" },
    "common.close": { ko: "닫기", en: "Close", zh: "关闭", vi: "Đóng", ja: "閉じる" },
    "common.today": { ko: "오늘", en: "Today", zh: "今天", vi: "Hôm nay", ja: "今日" },
    "common.pi": { ko: "Pi", en: "Pi", zh: "Pi", vi: "Pi", ja: "Pi" },
    "common.settings": { ko: "설정", en: "Settings", zh: "设置", vi: "Cài đặt", ja: "設定" },
    /* The header's language button opens a menu of five; the label names the
       act, not the other language, so it reads the same in every tongue. */
    "common.langSwitch": { ko: "언어 선택", en: "Choose language", zh: "选择语言", vi: "Chọn ngôn ngữ", ja: "言語を選ぶ" },
    "common.langMenu": { ko: "언어", en: "Language", zh: "语言", vi: "Ngôn ngữ", ja: "言語" },
    "common.docTitle": { ko: "소울싱크", en: "Faith, heart & rhythm", zh: "心灵照护与祈祷", vi: "Tâm trí và cầu nguyện", ja: "心のケアと祈り" },
    "common.footer": { ko: "SoulSync · Pi Next Hackathon MVP", en: "SoulSync · Pi Next Hackathon MVP", zh: "SoulSync · Pi Next Hackathon MVP", vi: "SoulSync · Pi Next Hackathon MVP", ja: "SoulSync · Pi Next Hackathon MVP" },
    "common.privacy": { ko: "개인정보처리방침", en: "Privacy Policy", zh: "隐私政策", vi: "Chính sách quyền riêng tư", ja: "プライバシーポリシー" },
    "common.terms": { ko: "이용약관", en: "Terms of Use", zh: "使用条款", vi: "Điều khoản sử dụng", ja: "利用規約" },

    /* The header's account pill and the sign-in card it opens. Signing in is
       optional everywhere, so the card says so once instead of asking twice. */
    "pi.headerLogin": { ko: "Pi 로그인", en: "Pi Sign In", zh: "Pi 登录", vi: "Đăng nhập Pi", ja: "Piログイン" },
    "pi.headerLoginAria": { ko: "Pi 계정으로 로그인", en: "Sign in with your Pi account", zh: "用 Pi 账户登录", vi: "Đăng nhập bằng tài khoản Pi", ja: "Piアカウントでログイン" },
    "pi.headerAccountAria": {
      ko: "Pi 계정 {user} · 루틴과 Pi 화면 열기",
      en: "Pi account {user} · open the Routine & Pi screen", zh: "Pi 账户 {user} · 打开习惯与 Pi 画面", vi: "Tài khoản Pi {user} · mở màn hình Thói quen & Pi", ja: "Piアカウント {user}・習慣とPiの画面を開く"
    },
    "pi.loginSub": { ko: "Pi 계정으로 시작하세요.", en: "Sign in with your Pi account.", zh: "用 Pi 账户开始吧。", vi: "Hãy bắt đầu bằng tài khoản Pi.", ja: "Piアカウントで始めましょう。" },
    "pi.loginBtn": { ko: "Pi로 로그인", en: "Sign in with Pi", zh: "用 Pi 登录", vi: "Đăng nhập bằng Pi", ja: "Piでログイン" },
    "pi.loginPending": { ko: "로그인 확인 중…", en: "Checking sign-in…", zh: "确认登录中…", vi: "Đang kiểm tra đăng nhập…", ja: "ログインを確認中…" },
    "pi.loginNote": { ko: "Pi 인증 후 계정을 확인합니다.", en: "Your account is confirmed after Pi authentication.", zh: "Pi 认证后会确认账户。", vi: "Tài khoản sẽ được xác nhận sau khi xác thực Pi.", ja: "Pi認証のあとにアカウントを確認します。" },
    "pi.loginHint": {
      ko: "Pi Browser 또는 Pi Sandbox에서 로그인할 수 있어요.",
      en: "You can sign in from Pi Browser or Pi Sandbox.", zh: "可以从 Pi Browser 或 Pi Sandbox 登录。", vi: "Bạn có thể đăng nhập từ Pi Browser hoặc Pi Sandbox.", ja: "Pi Browser または Pi Sandbox からログインできます。"
    },
    "pi.loginDemo": {
      ko: "Pi Browser에서 결제를 진행할 때 Pi 지갑이 연결됩니다.",
      en: "In Pi Browser, your Pi wallet connects when you go ahead with a payment.", zh: "在 Pi Browser 里进行支付时，会连接 Pi 钱包。", vi: "Trong Pi Browser, ví Pi được kết nối khi bạn tiến hành thanh toán.", ja: "Pi Browserでお支払いのときにPiウォレットがつながります。"
    },
    "pi.loginSkip": {
      ko: "로그인 없이도 앱의 모든 기능을 쓸 수 있어요.",
      en: "Every feature works without signing in.", zh: "不登录也能使用应用的所有功能。", vi: "Mọi tính năng đều dùng được mà không cần đăng nhập.", ja: "ログインしなくてもすべての機能を使えます。"
    }
  };

  /* ------------------------------------------------------------------ Moods */
  /* Each heart carries seven words per mode — one for each day of a week —
     and app.js turns to a different one as the date changes, so the card under
     the chips never repeats itself two days running. `message` and
     `mindMessage` keep the first word of each list for every reader that still
     asks for the single object (see the loop under MOODS). */
  var MOODS = [
    {
      key: "tired", emoji: "😮‍💨", mystery: "sorrowful",
      label: { ko: "지침", en: "Tired", zh: "疲惫", vi: "Mệt mỏi", ja: "疲れ" },
      messages: [
        {
          ko: "오늘은 마음이 조금 지쳐 있네요. 게을러서가 아니라, 오래 참아 왔기 때문이에요. 1분만 숨을 고르고 수고한 나를 위해 짧은 기도를 드려 보세요.",
          en: "Your heart is tired today. Not because you are lazy, but because you have carried a lot for a long time. Take one minute to breathe, and offer a short prayer for the part of you that kept going.", zh: "今天的心有点累了。不是因为懒，而是因为忍耐了很久。只要一分钟，调整一下呼吸，为辛苦的自己做一个短短的祈祷吧。", vi: "Lòng bạn hôm nay hơi mỏi. Không phải vì lười, mà vì đã chịu đựng lâu. Chỉ một phút thôi, hít thở lại và dâng một lời nguyện ngắn cho chính mình đã cố gắng.", ja: "今日は心が少し疲れていますね。怠けているからではなく、長く耐えてきたからです。1分だけ呼吸を整え、がんばった自分のために短い祈りをささげてみましょう。"
        },
        {
          ko: "지친 마음에는 설명이 필요 없어요. 오늘은 잘 해내지 못한 것보다 여기까지 온 것에 마음을 두어 보세요. 숨을 한 번 길게 내쉬고 '주님, 남은 하루도 맡깁니다'라고 말해 보세요.",
          en: "A tired heart does not need to explain itself. Today, rest your eyes on how far you have come rather than on what you did not finish. One long breath out: “Lord, I place the rest of this day in your hands.”", zh: "疲惫的心不需要解释。今天，请把心放在走到这里的自己身上，而不是没做好的事。长长地呼一口气，说一句「主啊，剩下的一天也交托给你」。", vi: "Lòng mệt không cần phải giải thích. Hôm nay, hãy để tâm vào việc bạn đã đi được đến đây, hơn là điều chưa làm xong. Thở ra thật dài: “Lạy Chúa, con trao phần còn lại của ngày hôm nay cho Chúa.”", ja: "疲れた心には説明はいりません。今日は、できなかったことより、ここまで来たことに心を置いてみましょう。長く息を吐いて「主よ、残りの一日もお任せします」と言ってみてください。"
        },
        {
          ko: "몸이 무겁다는 것은 마음이 쉬고 싶다는 신호일 수 있어요. 물 한 모금을 마시고, 어깨를 한 번 올렸다 내리며 '주님, 제가 여기 있습니다' 하고 가만히 있어 보세요.",
          en: "A heavy body can be a tired heart asking to rest. Take a sip of water, lift and drop your shoulders once, and stay still: “Lord, here I am.”", zh: "身体沉重，可能是心想要休息的信号。喝一口水，把肩膀抬起再放下，轻轻说「主啊，我在这里」，然后安静待着。", vi: "Thân nặng có thể là dấu hiệu lòng muốn nghỉ. Uống một ngụm nước, nâng rồi thả vai một lần, và ở yên: “Lạy Chúa, con đây.”", ja: "体が重いのは、心が休みたいという合図かもしれません。水を一口飲み、肩を一度上げて下ろし、「主よ、ここにいます」と静かにいてみましょう。"
        },
        {
          ko: "오늘 하루를 다 해내지 못해도 괜찮아요. 복음에서 예수님은 지친 이들에게 먼저 쉬라고 하셨어요. 잠깐 눈을 감고 그 초대에 머물러 보세요.",
          en: "Not finishing everything today is allowed. In the Gospel, Jesus first invites the tired to rest. Close your eyes for a moment and stay with that invitation.", zh: "今天没能全都做完也没关系。福音里，耶稣先邀请疲惫的人休息。闭上眼睛，在那份邀请里待一会儿吧。", vi: "Hôm nay chưa làm hết cũng không sao. Trong Tin Mừng, Chúa Giêsu mời những người mệt trước tiên hãy nghỉ. Nhắm mắt lại và ở lại với lời mời đó.", ja: "今日すべてをやり遂げられなくても大丈夫。福音でイエスは、疲れた人にまず休むよう招かれました。少し目を閉じて、その招きにとどまってみましょう。"
        },
        {
          ko: "지친 날의 기도는 짧아도 괜찮아요. '주님, 저를 돌봐 주세요' 한 문장이면 충분해요. 그 한마디를 세 번 천천히 마음속으로 되뇌어 보세요.",
          en: "A tired day's prayer may be short. “Lord, take care of me” is enough — say it slowly, three times.", zh: "疲惫的日子，祈祷短一点也没关系。「主啊，请看顾我」一句就够了。把这句话慢慢在心里念三遍。", vi: "Ngày mệt, lời nguyện ngắn cũng được. “Lạy Chúa, xin chăm sóc con” là đủ — hãy nhẩm chậm ba lần.", ja: "疲れた日の祈りは短くても大丈夫。「主よ、わたしを顧みてください」の一言で十分です。その一言を三度、ゆっくり心の中で唱えてみましょう。"
        },
        {
          ko: "오늘 수고한 나를 위해 작은 것 하나를 정해 보세요. 따뜻한 차 한 잔도 기도가 됩니다. 주님은 쉬는 시간도 사랑으로 받아 주세요.",
          en: "Choose one small thing for the tired self that worked today. A warm cup of tea can be a prayer; the Lord receives rest as love too.", zh: "为今天辛苦的自己，挑一件小小的事吧。一杯热茶也能成为祈祷。主也以爱接纳休息的时间。", vi: "Chọn một điều nhỏ cho chính mình đã vất vả hôm nay. Một tách trà ấm cũng là lời nguyện; Chúa cũng nhận thời gian nghỉ như một cách yêu thương.", ja: "今日がんばった自分のために、小さなことを一つ選んでみましょう。温かいお茶一杯も祈りになります。主は休む時間も愛として受け取ってくださいます。"
        },
        {
          ko: "지금의 지침은 오래 버텨 왔다는 증거예요. 마음에 남은 걱정 하나를 적어 두고 그 옆에 '맡깁니다'라고 써 보세요. 손에서 내려놓는 것만으로 조금 가벼워집니다.",
          en: "Being this tired is proof you have endured a long time. Write down one worry, and beside it write “I place this in your hands.” Setting it down lightens it.", zh: "此刻的疲惫，是你撑了很久的证据。把一个还在心里的担忧写下来，在旁边写上「交托给你」。放下，本身就会让心轻一点。", vi: "Mệt đến vậy là bằng chứng bạn đã chịu đựng rất lâu. Viết một nỗi lo còn trong lòng, bên cạnh ghi “con trao cho Chúa”. Đặt xuống thôi cũng làm lòng nhẹ đi.", ja: "今の疲れは、長く耐えてきた証です。心に残っている心配を一つ書き、その横に「お任せします」と書いてみましょう。手から下ろすだけで、少し軽くなります。"
        }
      ],
      mindMessages: [
        {
          ko: "오늘은 마음이 조금 지쳐 있네요. 게을러서가 아니라, 오래 애써 왔기 때문이에요. 1분만 숨을 고르고 수고한 나에게 다정한 말 한마디를 건네 보세요.",
          en: "Your heart is tired today. Not because you are lazy, but because you have carried a lot for a long time. Take one minute to breathe, and say something kind to the part of you that kept going.", zh: "今天的心有点累了。不是因为懒，而是因为努力了很久。只要一分钟，调整呼吸，对辛苦的自己说一句温柔的话吧。", vi: "Lòng bạn hôm nay hơi mỏi. Không phải vì lười, mà vì đã cố gắng lâu. Một phút thở lại, và nói một lời dịu dàng với chính mình đã bền bỉ.", ja: "今日は心が少し疲れていますね。怠けているからではなく、長く努力してきたからです。1分だけ呼吸を整え、がんばった自分にやさしい言葉をかけてみましょう。"
        },
        {
          ko: "지친 마음에는 이유를 캐묻지 않아도 괜찮아요. 오늘은 잘한 것보다 여기까지 온 것에 마음을 두어 보세요. 숨을 한 번 길게 내쉬어 볼까요.",
          en: "A tired heart does not have to explain itself. Today, rest your attention on how far you came rather than on what you finished. One long breath out.", zh: "疲惫的心，不必追问原因。今天，把心放在走到这里的自己身上，而不是做得好不好。长长地呼一口气吧。", vi: "Lòng mệt không phải truy hỏi lý do. Hôm nay hãy để tâm vào việc bạn đã đi đến đây, không phải bạn làm tốt hay không. Thở ra thật dài.", ja: "疲れた心は、理由を問いたださなくて大丈夫。今日は、うまくできたかより、ここまで来たことに心を置いてみましょう。長く息を吐いてみましょう。"
        },
        {
          ko: "몸이 무겁다면 마음도 쉬고 싶은 걸요. 물 한 모금 마시고 어깨를 한 번 올렸다 내리며, 지금 이 자리에 그냥 있어 보세요.",
          en: "If the body is heavy, the mind may be wanting rest too. Take a sip of water, roll your shoulders once, and simply be where you are.", zh: "如果身体沉重，心大概也想休息。喝一口水，把肩膀抬起再放下，就只是待在此刻这里。", vi: "Nếu thân nặng, có lẽ lòng cũng muốn nghỉ. Uống một ngụm nước, nâng rồi thả vai một lần, và cứ ở yên nơi bạn đang ở.", ja: "体が重いなら、心も休みたがっているのでしょう。水を一口飲み、肩を一度上げて下ろし、ただ今ここにいてみましょう。"
        },
        {
          ko: "오늘 다 못 해냈어도 괜찮아요. 끝내지 못한 일은 내일의 목록으로 넘겨 두고, 지금은 숨만 편하게 쉬어 보세요.",
          en: "It is all right that not everything got done. Hand the unfinished list to tomorrow, and let the breath be easy now.", zh: "今天没能全做完也没关系。没完成的事留到明天的清单，现在只要让呼吸舒服就好。", vi: "Chưa làm hết hôm nay cũng không sao. Việc còn dở hãy để cho danh sách ngày mai, còn bây giờ chỉ cần thở cho thoải mái.", ja: "今日すべてできなくても大丈夫。終わらなかったことは明日のリストに回して、今はただ楽に息をしてみましょう。"
        },
        {
          ko: "지친 날의 돌봄은 거창하지 않아도 돼요. 1분 숨 고르기, 따뜻한 차 한 잔, 그 정도면 충분해요.",
          en: "Caring for a tired day does not have to be big: one minute of breathing, one warm cup is enough.", zh: "照顾疲惫的一天，不必很大。一分钟呼吸、一杯热茶，这样就够了。", vi: "Chăm sóc một ngày mệt không cần lớn lao: một phút thở, một tách trà ấm là đủ.", ja: "疲れた日のケアは、大げさでなくていいのです。1分の呼吸、温かいお茶一杯、それで十分です。"
        },
        {
          ko: "눈을 감고 어깨의 힘을 빼 보세요. 힘을 빼는 연습도 마음을 단단하게 만드는 일이에요.",
          en: "Close your eyes and let your shoulders drop. Practising letting go is also how a mind grows steady.", zh: "闭上眼睛，松开肩膀的力。练习放松，也是让心变稳的事。", vi: "Nhắm mắt và thả lỏng vai. Tập buông cũng là cách làm lòng vững hơn.", ja: "目を閉じて肩の力を抜いてみましょう。力を抜く練習も、心を丈夫にする行いです。"
        },
        {
          ko: "오늘의 나에게 '수고했어'라고 말해 주세요. 그 한마디가 내일의 힘이 됩니다.",
          en: "Say to yourself, “you did a lot today.” That one sentence becomes tomorrow's strength.", zh: "对今天的自己说一句「辛苦了」。这一句会成为明天的力量。", vi: "Hãy nói với mình hôm nay: “Bạn đã vất vả rồi.” Một lời đó trở thành sức mạnh cho ngày mai.", ja: "今日の自分に「よくがんばったね」と言ってあげましょう。その一言が明日の力になります。"
        }
      ]
    },
    {
      key: "anxious", emoji: "😰", mystery: "sorrowful",
      label: { ko: "불안", en: "Anxious", zh: "不安", vi: "Lo lắng", ja: "不安" },
      messages: [
        {
          ko: "생각이 꼬리를 물고 돌아가고 있나요? 불안은 나를 지키려는 마음이 앞서는 신호예요. 손을 무릎에 두고 천천히 숨을 쉬며 '주님, 맡깁니다' 한마디면 충분해요.",
          en: "Are your thoughts looping? Anxiety is often your heart trying to protect you. Rest your hands on your knees, breathe slowly, and say one short prayer: “Lord, I place this in your hands.”", zh: "念头在绕圈吗？不安常常是心想要保护你的信号。把手放在膝上，慢慢呼吸，一句「主啊，交托给你」就够了。", vi: "Ý nghĩ cứ vòng quanh ư? Lo lắng thường là dấu hiệu lòng đang muốn bảo vệ bạn. Đặt tay lên đầu gối, thở chậm, và một lời ngắn: “Lạy Chúa, con trao cho Chúa.”", ja: "考えがぐるぐる回っていませんか。不安は、あなたを守ろうとする心が先走る合図です。手を膝に置き、ゆっくり息をして「主よ、お任せします」の一言で十分です。"
        },
        {
          ko: "불안이 클수록 몸부터 천천히. 발바닥이 바닥에 닿는 감각을 느끼며 숨을 네 번 쉬어 보세요. '주님, 지금 여기 계십니다'를 마음속으로 따라 말해 보세요.",
          en: "The louder the anxiety, the slower the body should go. Feel your feet on the floor, take four breaths, and say quietly: “Lord, you are here, now.”", zh: "越是不安，身体越要慢下来。感受脚底贴着地面，呼吸四次，在心里跟着念「主啊，你此刻就在这里」。", vi: "Lo lắng càng lớn, thân càng chậm lại. Cảm nhận bàn chân chạm sàn, thở bốn lần, và nhẩm: “Lạy Chúa, Chúa đang ở đây, ngay lúc này.”", ja: "不安が大きいほど、体からゆっくり。足の裏が床に触れる感覚を味わいながら四回呼吸し、「主よ、今ここにおられます」と心で唱えてみましょう。"
        },
        {
          ko: "걱정이 자꾸 돌아오는 것은 마음이 성실해서예요. 그 성실함을 기도로 바꿔 보세요. 걱정 하나를 골라 '이것만 오늘 맡깁니다'라고 말해 보세요.",
          en: "A worry that keeps returning means a faithful heart. Turn that faithfulness into prayer: choose one worry and say, “Just this one, I place in your hands today.”", zh: "担忧一再回来，是因为心很认真。把这份认真变成祈祷吧。选一个担忧，说「今天就交托这一件」。", vi: "Nỗi lo cứ trở lại là vì lòng bạn rất tận tâm. Hãy biến sự tận tâm đó thành lời nguyện: chọn một nỗi lo và nói “Hôm nay con chỉ trao mỗi điều này”.", ja: "心配が何度も戻ってくるのは、心が真面目だからです。その真面目さを祈りに変えてみましょう。心配を一つ選び、「今日はこれだけをお任せします」と言ってみてください。"
        },
        {
          ko: "앞일을 다 알지 못해도 괜찮아요. 하루의 양식만 청하라고 배웠어요. 오늘 필요한 것 하나만 떠올리며 짧게 기도해 보세요.",
          en: "Not knowing what comes next is allowed. We are taught to ask for today's bread only. Name one thing you need today, and pray briefly.", zh: "不知道明天也没关系。我们被教导只求今天的食粮。想起今天所需的一件事，简短祈祷吧。", vi: "Không biết ngày mai cũng được. Chúng ta được dạy chỉ xin lương thực hôm nay. Nhớ một điều mình cần hôm nay và nguyện một lời ngắn.", ja: "先のことは分からなくても大丈夫。私たちは今日の糧だけを願うよう教えられています。今日必要なものを一つ思い浮かべ、短く祈ってみましょう。"
        },
        {
          ko: "숨이 얕아졌다면 손바닥을 가슴에 얹어 보세요. 심장이 뛰는 것을 느끼며 '주님, 제 마음을 지켜 주세요'라고 말해 보세요.",
          en: "If the breath has gone shallow, rest a palm on your chest. Feel the heart beating, and say, “Lord, guard my heart.”", zh: "呼吸变浅了，就把手掌放在胸口。感受心跳，说「主啊，请守护我的心」。", vi: "Nếu hơi thở nông đi, hãy đặt bàn tay lên ngực. Cảm nhận nhịp tim và nói: “Lạy Chúa, xin giữ gìn lòng con.”", ja: "息が浅くなったら、手のひらを胸に当ててみましょう。心臓の鼓動を感じながら「主よ、わたしの心を守ってください」と言ってみてください。"
        },
        {
          ko: "불안은 아직 오지 않은 일을 미리 살아 보는 마음이에요. 지금 이 순간은 괜찮다는 것을, 숨 한 번으로 확인해 보세요.",
          en: "Anxiety is the heart living through what has not happened yet. Confirm with one breath that this moment is all right.", zh: "不安是心提前去经历还没发生的事。用一次呼吸确认：此刻的当下，是好的。", vi: "Lo lắng là lòng sống trước điều chưa xảy ra. Một hơi thở để xác nhận: giây phút này, mọi thứ vẫn ổn.", ja: "不安は、まだ起きていないことを先に生きてしまう心です。一度の呼吸で、今この瞬間は大丈夫だと確かめてみましょう。"
        },
        {
          ko: "혼자 다 감당하지 않아도 돼요. 떠오르는 걱정을 아주 작게 적어 보고, 그 위에 십자성호를 그어 보세요. 맡겨 두는 연습이에요.",
          en: "You do not have to carry it alone. Write the worry down in a few small words, then trace a small cross over it — a practice of handing it over.", zh: "不必一个人承担全部。把担忧写得很小很小，在上面画一个小十字。这是练习交托。", vi: "Bạn không cần mang tất cả một mình. Viết nỗi lo thật nhỏ, rồi vẽ một dấu thánh giá nhỏ trên đó — như tập trao đi.", ja: "一人で全部を抱えなくて大丈夫。浮かんだ心配を小さく書き、その上に小さな十字を描いてみましょう。お任せする練習です。"
        }
      ],
      mindMessages: [
        {
          ko: "생각이 꼬리를 물고 돌아가고 있나요? 불안은 나를 지키려는 마음이 앞서는 신호예요. 손을 무릎에 두고 천천히 숨을 쉬며, 지금 이 순간 나는 안전하다고 되뇌어 보세요.",
          en: "Are your thoughts looping? Anxiety is often your heart trying to protect you. Rest your hands on your knees, breathe slowly, and remind yourself: right now, in this moment, I am safe.", zh: "念头在绕圈吗？不安常常是心在提前保护你。把手放在膝上，慢慢呼吸，告诉自己：此刻我是安全的。", vi: "Ý nghĩ cứ vòng quanh ư? Lo lắng thường là lòng bảo vệ bạn trước. Đặt tay lên đầu gối, thở chậm, và tự nhủ: ngay lúc này, tôi an toàn.", ja: "考えがぐるぐる回っていませんか。不安は、あなたを守ろうとする心が先走る合図です。手を膝に置き、ゆっくり息をして、今この瞬間の私は安全だと唱えてみましょう。"
        },
        {
          ko: "불안이 클수록 몸부터 천천히. 발바닥이 바닥에 닿는 감각을 느끼며 숨을 네 번 쉬어 보세요. 지금 나는 여기 있어요.",
          en: "The louder the anxiety, the slower the body. Feel your feet on the floor and take four breaths. I am here, now.", zh: "越是不安，身体越要慢。感受脚底贴着地面，呼吸四次。此刻，我在这里。", vi: "Lo lắng càng lớn, thân càng chậm. Cảm nhận bàn chân trên sàn và thở bốn lần. Tôi đang ở đây, ngay lúc này.", ja: "不安が大きいほど、体からゆっくり。足の裏が床に触れる感覚を味わい、四回呼吸しましょう。今、私はここにいます。"
        },
        {
          ko: "걱정이 자꾸 돌아오는 것은 마음이 나를 지키려는 방식이에요. 미안해하지 말고, 걱정 하나를 종이에 적어 밖으로 꺼내 보세요.",
          en: "A worry that keeps returning is one way the mind tries to keep you safe. Do not apologize for it — write one worry on paper and set it outside your head.", zh: "担忧一再回来，是心保护你的方式。不用道歉，把一个担忧写在纸上，把它拿出脑外。", vi: "Nỗi lo cứ trở lại là cách lòng bạn giữ bạn an toàn. Đừng xin lỗi, hãy viết một nỗi lo ra giấy và mang nó ra khỏi đầu.", ja: "心配が何度も戻ってくるのは、心があなたを守るやり方です。申し訳なく思わずに、心配を一つ紙に書いて、頭の外に出してみましょう。"
        },
        {
          ko: "앞일을 다 알지 못해도 괜찮아요. 지금 필요한 것 하나만 떠올려 보세요. 오늘은 그 하나면 충분해요.",
          en: "Not knowing what comes next is all right. Name one thing you need right now. Today, that one is enough.", zh: "不知道明天也没关系。想起此刻需要的一件事就好。今天有这一个就够了。", vi: "Không biết ngày mai cũng được. Chỉ cần nhớ một điều bạn cần lúc này. Hôm nay, một điều đó là đủ.", ja: "先のことは分からなくても大丈夫。今必要なものを一つ思い浮かべてみましょう。今日はその一つで十分です。"
        },
        {
          ko: "숨이 얕아졌다면 손바닥을 가슴에 얹고, 4초 들이쉬고 6초 내쉬기를 세 번 해 보세요. 몸이 먼저 편해지면 마음도 따라와요.",
          en: "If the breath has gone shallow, rest a palm on your chest: in for four, out for six, three times. When the body settles first, the mind follows.", zh: "呼吸变浅了，就把手掌放在胸口，吸气4秒、呼气6秒，做三次。身体先舒服，心就会跟上。", vi: "Nếu hơi thở nông đi, đặt tay lên ngực: hít vào 4 giây, thở ra 6 giây, ba lần. Thân dễ chịu trước thì lòng sẽ theo sau.", ja: "息が浅くなったら、手のひらを胸に当て、4秒吸って6秒吐くのを三回。体が先に楽になれば、心もついてきます。"
        },
        {
          ko: "불안은 아직 오지 않은 일을 미리 살아 보는 마음이에요. 지금 이 순간 괜찮은 것 하나를 찾아보면 마음이 조금 내려앉아요.",
          en: "Anxiety is the heart living ahead of time. Find one thing that is all right right now, and the mind sits down a little.", zh: "不安是心跑到前面去了。找出一件此刻没问题的东西，心就会稍稍落下来。", vi: "Lo lắng là lòng chạy vượt về phía trước. Tìm một điều đang ổn ngay bây giờ, lòng sẽ hạ xuống một chút.", ja: "不安は、心が先へ先へと行ってしまうこと。今大丈夫なことを一つ見つけると、心が少し下りてきます。"
        },
        {
          ko: "생각을 멈추려 애쓰지 않아도 돼요. 구름이 지나가듯 지나가게 두고, 숨에만 잠깐 머물러 보세요.",
          en: "You do not have to stop the thoughts. Let them pass like clouds, and rest on the breath for a moment.", zh: "不必努力去停止念头。像云一样让它过去，只在呼吸上停留一会儿。", vi: "Bạn không cần cố dừng ý nghĩ. Hãy để chúng trôi như mây, và chỉ dừng lại với hơi thở một chút.", ja: "考えを止めようと努力しなくて大丈夫。雲が流れるように通り過ぎさせて、少しだけ呼吸にとどまってみましょう。"
        }
      ]
    },
    {
      key: "calm", emoji: "🌿", mystery: "luminous",
      label: { ko: "평온", en: "Calm", zh: "平静", vi: "Bình yên", ja: "穏やか" },
      messages: [
        {
          ko: "평온한 날이네요. 이런 날은 작은 감사 하나를 발견하기 좋아요. 오늘 나에게 선한 것을 하나 찾아 두면 마음의 중심이 더 단단해집니다.",
          en: "A calm day. These are good days for noticing one small gift. Name one good thing from today, and your center will hold a little steadier.", zh: "平静的一天。这样的日子适合发现一件小小的感恩。找出今天对自己好的一件事，心的中心会更稳。", vi: "Một ngày bình yên. Ngày như vậy hợp để nhận ra một món quà nhỏ. Ghi lại một điều tốt lành hôm nay, tâm bạn sẽ vững hơn.", ja: "穏やかな日ですね。こんな日は、小さな感謝を見つけるのに向いています。今日自分にしてあげた良いことを一つ見つけると、心の中心が少し丈夫になります。"
        },
        {
          ko: "평온한 날은 서두르지 않아도 되는 날이에요. 잠깐 앉아 숨을 세 번 쉬고, 이 고요함을 주신 분께 조용히 감사를 드려 보세요.",
          en: "A calm day is a day that needs no hurry. Sit for a moment, take three breaths, and quietly thank the One who gave this quiet.", zh: "平静的日子，是不必着急的日子。坐一会儿，呼吸三次，向赐下这份安静的那位，静静感恩。", vi: "Ngày bình yên là ngày không cần vội. Ngồi một chút, thở ba lần, và lặng lẽ tạ ơn Đấng đã ban sự tĩnh lặng này.", ja: "穏やかな日は、急がなくていい日です。少し座って三回呼吸し、この静けさを与えてくださった方に静かに感謝してみましょう。"
        },
        {
          ko: "고요할 때 마음은 작은 것들을 알아차려요. 오늘 스쳐 간 좋은 것 하나를 떠올리며 '주님, 감사합니다'라고 말해 보세요.",
          en: "In quiet, the heart notices small things. Remember one good thing that passed today, and say, “Lord, thank you.”", zh: "安静的时候，心会注意到小事。想起今天擦肩而过的一件美好，说一句「主啊，谢谢你」。", vi: "Khi yên tĩnh, lòng nhận ra những điều nhỏ. Nhớ một điều đẹp đã lướt qua hôm nay và nói: “Lạy Chúa, con tạ ơn Chúa.”", ja: "静けさの中では、心が小さなことに気づきます。今日すれ違った良いことを一つ思い出し、「主よ、ありがとうございます」と言ってみましょう。"
        },
        {
          ko: "평온은 오래 머물지 않아도 괜찮아요. 지금 이 숨 한 번이 온전하면 충분해요. 그 숨에 마음을 실어 보내 보세요.",
          en: "Calm does not have to stay long. One whole breath is enough. Let your heart ride on it.", zh: "平静不必停留很久。此刻这一次呼吸完整，就够了。把心放在这一次呼吸上。", vi: "Bình yên không cần ở lại lâu. Một hơi thở trọn vẹn là đủ. Hãy để lòng mình đi theo hơi thở đó.", ja: "平和は長く続かなくても大丈夫。今のこの一度の呼吸が満ちていれば十分です。その呼吸に心をのせてみましょう。"
        },
        {
          ko: "마음이 잔잔한 날은 다음 날을 위한 작은 준비를 하기 좋아요. 내일의 나를 위해 한 가지만 정해 두고, 나머지는 맡겨 두세요.",
          en: "On a still day it is good to prepare a little for tomorrow. Choose one thing for tomorrow's self, and leave the rest in God's hands.", zh: "心静的日子，适合为明天做一点小小的准备。为明天的自己定下一件事，其余的交给主。", vi: "Ngày lòng lặng, hợp để chuẩn bị một chút cho ngày mai. Chọn một việc cho chính mình ngày mai, phần còn lại hãy phó thác.", ja: "心が静かな日は、明日のために少し準備するのに向いています。明日の自分のために一つだけ決めて、残りはお任せしましょう。"
        },
        {
          ko: "지금 내 마음이 무엇을 원하는지 조용히 물어보세요. '주님, 제가 무엇을 원하시나요.' 답은 서두르지 않는 마음에 들려옵니다.",
          en: "Ask quietly what your heart wants right now: “Lord, what do you want of me?” The answer comes to an unhurried heart.", zh: "静静问一问自己的心想要什么。「主啊，你想要我做什么？」答案会来到不急的心。", vi: "Hãy hỏi nhỏ lòng mình đang muốn gì: “Lạy Chúa, Chúa muốn con làm gì?” Câu trả lời đến với lòng không vội.", ja: "今の自分の心が何を望んでいるか、静かに尋ねてみましょう。「主よ、わたしに何を望んでおられますか」。答えは急がない心に聴こえてきます。"
        },
        {
          ko: "평온한 마음도 돌봄이 필요해요. 지금의 좋은 결을 알아차리고, 오늘 하루를 천천히 마무리해 보세요.",
          en: "A calm heart needs care too. Notice this good texture, and let the day close slowly.", zh: "平静的心也需要照顾。觉察此刻美好的质地，慢慢为今天收尾吧。", vi: "Lòng bình yên cũng cần được chăm sóc. Nhận ra nhịp tốt này và khép ngày hôm nay thật chậm.", ja: "穏やかな心にもケアが必要です。今の良い手触りに気づき、今日一日をゆっくり締めくくってみましょう。"
        }
      ],
      mindMessages: [
        {
          ko: "평온한 날이네요. 이런 날은 작은 감사 하나를 발견하기 좋아요. 오늘 나에게 좋았던 것을 하나 찾아 두면 마음의 중심이 더 단단해집니다.",
          en: "A calm day. These are good days for noticing one small gift. Name one good thing from today, and your center will hold a little steadier.", zh: "平静的一天。这样的日子适合发现一件小小的感恩。找出今天对自己好的一件事，心的中心会更稳。", vi: "Một ngày bình yên. Ngày như vậy hợp để nhận ra một món quà nhỏ. Ghi lại một điều tốt lành hôm nay, tâm bạn sẽ vững hơn.", ja: "穏やかな日ですね。こんな日は、小さな感謝を見つけるのに向いています。今日自分によかったことを一つ見つけると、心の中心が少し丈夫になります。"
        },
        {
          ko: "평온한 날은 서두르지 않아도 되는 날이에요. 잠깐 앉아 숨을 세 번 쉬고, 이 고요함을 그냥 느껴 보세요.",
          en: "A calm day needs no hurry. Sit a moment, take three breaths, and simply feel this quiet.", zh: "平静的日子，是不必着急的日子。坐一会儿，呼吸三次，就这样感受这份安静。", vi: "Ngày bình yên không cần vội. Ngồi một chút, thở ba lần, và cứ cảm nhận sự tĩnh lặng này.", ja: "穏やかな日は、急がなくていい日です。少し座って三回呼吸し、この静けさをそのまま感じてみましょう。"
        },
        {
          ko: "고요할 때 마음은 작은 것들을 알아차려요. 오늘 스쳐 간 좋은 것 하나를 마음에 담아 두세요.",
          en: "In quiet, the mind notices small things. Keep one good thing from today in your heart.", zh: "安静的时候，心会注意到小事。把今天擦肩而过的一件美好留在心里。", vi: "Khi yên tĩnh, lòng nhận ra những điều nhỏ. Giữ một điều đẹp đã lướt qua hôm nay trong lòng.", ja: "静けさの中では、心が小さなことに気づきます。今日すれ違った良いことを一つ、心に置いておきましょう。"
        },
        {
          ko: "평온은 오래 머물지 않아도 괜찮아요. 지금 이 숨 한 번이 온전하면 충분해요.",
          en: "Calm does not have to last long. One whole breath is enough.", zh: "平静不必停留很久。此刻这一次呼吸完整，就够了。", vi: "Bình yên không cần kéo dài. Một hơi thở trọn vẹn là đủ.", ja: "平和は長く続かなくても大丈夫。今のこの一度の呼吸が満ちていれば十分です。"
        },
        {
          ko: "마음이 잔잔한 날은 내일의 나를 위해 작은 준비를 하기 좋아요. 한 가지만 정해 두고 나머지는 내일로 넘겨요.",
          en: "On a still day a little preparation for tomorrow feels good. Choose one thing; let the rest wait till tomorrow.", zh: "心静的日子，适合为明天的自己做一点准备。定下一件事，其余交给明天。", vi: "Ngày lòng lặng, hợp để chuẩn bị một chút cho mình ngày mai. Chọn một việc, phần còn lại để mai.", ja: "心が静かな日は、明日の自分のために少し準備するのに向いています。一つだけ決めて、残りは明日に回しましょう。"
        },
        {
          ko: "지금 내 마음이 무엇을 원하는지 조용히 물어보세요. 답은 서두르지 않는 마음에 들려옵니다.",
          en: "Ask quietly what your mind wants right now. The answer comes to an unhurried mind.", zh: "静静问一问自己的心想要什么。答案会来到不急的心。", vi: "Hãy hỏi nhỏ lòng mình đang muốn gì. Câu trả lời đến với lòng không vội.", ja: "今の自分の心が何を望んでいるか、静かに尋ねてみましょう。答えは急がない心に聴こえてきます。"
        },
        {
          ko: "평온한 마음도 돌봄이 필요해요. 좋은 결을 알아차리고, 오늘 하루를 천천히 마무리해 보세요.",
          en: "A calm mind needs care too. Notice the good texture, and let the day close slowly.", zh: "平静的心也需要照顾。觉察美好的质地，慢慢为今天收尾吧。", vi: "Lòng bình yên cũng cần chăm sóc. Nhận ra nhịp tốt và khép ngày hôm nay thật chậm.", ja: "穏やかな心にもケアが必要です。良い手触りに気づき、今日一日をゆっくり締めくくってみましょう。"
        }
      ]
    },
    {
      key: "grateful", emoji: "🙏", mystery: "joyful",
      label: { ko: "감사", en: "Grateful", zh: "感恩", vi: "Biết ơn", ja: "感謝" },
      messages: [
        {
          ko: "감사가 마음에 있는 날이네요. 감사는 그냥 두면 사라지고, 말하면 자랍니다. 지금 떠오르는 그 한 가지를 소리 내어 말해 보세요.",
          en: "Gratitude is here today. It fades when it stays silent and grows when it is spoken. Say the one thing out loud.", zh: "感恩来到心里的日子。感恩放着会消失，说出来会长大。把此刻浮现的那一件事说出口吧。", vi: "Hôm nay lòng bạn có lòng biết ơn. Biết ơn im lặng thì phai, nói ra thì lớn lên. Hãy nói thành tiếng điều đang hiện lên.", ja: "感謝が心にある日ですね。感謝はそのままにすると消え、言葉にすると育ちます。今浮かんでいるその一つを声に出してみましょう。"
        },
        {
          ko: "감사는 하루를 다르게 보게 해요. 오늘 감사한 일 하나를 구체적으로 적고, 그 일에 함께한 사람을 위해 짧게 기도해 보세요.",
          en: "Gratitude changes how a day looks. Write one specific thing you are thankful for, and pray briefly for someone who was part of it.", zh: "感恩让一天看起来不一样。具体写下今天感恩的一件事，并为你身边参与那件事的人简短祈祷。", vi: "Biết ơn làm một ngày trông khác đi. Viết cụ thể một điều bạn biết ơn hôm nay, và cầu nguyện ngắn cho người đã cùng bạn trong việc đó.", ja: "感謝は一日の見え方を変えます。今日感謝したことを一つ具体的に書き、そのことに関わった人のために短く祈ってみましょう。"
        },
        {
          ko: "받은 것을 세어 보는 시간을 가져 보세요. 손가락으로 하나씩 짚으며 '주님, 이것도 감사합니다'라고 말해 보세요.",
          en: "Take a moment to count what you received. Touch one finger at a time and say, “Lord, thank you for this too.”", zh: "留一点时间数一数所收到的。用手指一件一件点着，说「主啊，这也谢谢你」。", vi: "Dành chút thời gian đếm những gì bạn đã nhận. Chạm từng ngón tay và nói: “Lạy Chúa, điều này con cũng tạ ơn Chúa.”", ja: "いただいたものを数える時間を持ってみましょう。指で一つずつ触れながら「主よ、これもありがとうございます」と言ってみてください。"
        },
        {
          ko: "감사는 크고 특별한 일에만 있는 것이 아니에요. 오늘 마신 물, 편히 누운 잠자리처럼 작은 것도 감사의 자리가 됩니다.",
          en: "Gratitude is not only for big, special things. Water you drank, a bed to lie in — small things become places of thanks.", zh: "感恩不只在又大又特别的事里。今天喝的水、能安稳躺下的床，小事也是感恩的位置。", vi: "Biết ơn không chỉ ở điều lớn lao đặc biệt. Ngụm nước hôm nay, chiếc giường êm — điều nhỏ cũng là chỗ của lòng biết ơn.", ja: "感謝は大きく特別なことだけにあるのではありません。今日飲んだ水、楽に横になれる寝床——小さなことも感謝の場になります。"
        },
        {
          ko: "감사가 마음에 넘칠 때는 나눠 보세요. 고마운 사람에게 짧은 안부를 남기면 그 감사가 두 사람 사이에 남아요.",
          en: "When thanks overflow, share it. A short hello to someone you are grateful for leaves that thanks between the two of you.", zh: "感恩满溢的时候，分给别人吧。给感谢的人留一句短短问候，那份感恩就会留在两个人之间。", vi: "Khi biết ơn tràn đầy, hãy chia sẻ. Một lời hỏi thăm ngắn gửi người bạn biết ơn sẽ để lòng biết ơn ở lại giữa hai người.", ja: "感謝があふれるときは、分けてみましょう。ありがたい人へ短い便りを送ると、その感謝は二人の間に残ります。"
        },
        {
          ko: "감사한 날에도 마음 한켠에 아쉬움이 있을 수 있어요. 둘 다 있어도 괜찮아요. 좋은 것에 먼저 마음을 두고, 나머지는 주님께 맡겨요.",
          en: "Even a grateful day can hold a little ache. Both may be there. Set your heart on the good first, and leave the rest with the Lord.", zh: "感恩的日子，心里也可能有一点遗憾。两样都有也没关系。先把心放在好的事上，其余交给主。", vi: "Ngày biết ơn cũng có thể có chút tiếc nuối. Có cả hai cũng không sao. Hãy đặt lòng vào điều tốt trước, phần còn lại trao cho Chúa.", ja: "感謝の日にも、心の片隅に少しの心残りがあるかもしれません。両方あっても大丈夫。まず良いことに心を置き、残りは主にお任せしましょう。"
        },
        {
          ko: "오늘의 감사를 잊지 않도록 한 줄로 남겨 보세요. 나중에 다시 읽을 때, 오늘의 마음이 다시 힘이 됩니다.",
          en: "Leave today's thanks in one line so it is not lost. Read it later, and today's heart becomes strength again.", zh: "为了不忘记今天的感恩，写下一行吧。以后重读时，今天的心会再次成为力量。", vi: "Đừng để mất lòng biết ơn hôm nay — hãy ghi lại một dòng. Đọc lại sau này, tấm lòng hôm nay sẽ thành sức mạnh.", ja: "今日の感謝を忘れないように、一行残してみましょう。あとで読み返すとき、今日の心がまた力になります。"
        }
      ],
      mindMessages: [
        {
          ko: "감사가 마음에 있는 날이네요. 감사는 그냥 두면 사라지고, 말하면 자랍니다. 지금 떠오르는 그 한 가지를 소리 내어 말해 보세요.",
          en: "Gratitude is here today. It fades when it stays silent and grows when it is spoken. Say the one thing out loud.", zh: "感恩来到心里的日子。感恩放着会消失，说出来会长大。把此刻浮现的那一件事说出口吧。", vi: "Hôm nay lòng bạn có lòng biết ơn. Biết ơn im lặng thì phai, nói ra thì lớn lên. Hãy nói thành tiếng điều đang hiện lên.", ja: "感謝が心にある日ですね。感謝はそのままにすると消え、言葉にすると育ちます。今浮かんでいるその一つを声に出してみましょう。"
        },
        {
          ko: "감사는 하루를 다르게 보게 해요. 오늘 감사한 일 하나를 구체적으로 적고, 그 일에 함께한 사람을 마음에 담아 보세요.",
          en: "Gratitude changes how a day looks. Write one specific thing you are thankful for, and hold the person who was part of it in your heart.", zh: "感恩让一天看起来不一样。具体写下今天感恩的一件事，并把参与那件事的人放在心里。", vi: "Biết ơn làm một ngày trông khác đi. Viết cụ thể một điều bạn biết ơn hôm nay, và giữ người đã cùng bạn trong lòng.", ja: "感謝は一日の見え方を変えます。今日感謝したことを一つ具体的に書き、そのことに関わった人を心に置いてみましょう。"
        },
        {
          ko: "받은 것을 세어 보는 시간을 가져 보세요. 손가락으로 하나씩 짚으며 '이것도 좋았어'라고 말해 보세요.",
          en: "Take a moment to count what you received. Touch one finger at a time and say, “this was good, too.”", zh: "留一点时间数一数所收到的。用手指一件一件点着，说「这也很好」。", vi: "Dành chút thời gian đếm những gì bạn đã nhận. Chạm từng ngón tay và nói: “Điều này cũng tốt.”", ja: "いただいたものを数える時間を持ってみましょう。指で一つずつ触れながら「これもよかった」と言ってみてください。"
        },
        {
          ko: "감사는 크고 특별한 일에만 있는 것이 아니에요. 오늘 마신 물, 편히 누운 잠자리처럼 작은 것도 감사의 자리가 됩니다.",
          en: "Gratitude is not only for big things. Water you drank, a bed to lie in — small things count.", zh: "感恩不只在又大又特别的事里。今天喝的水、能安稳躺下的床，小事也值得感恩。", vi: "Biết ơn không chỉ ở điều lớn. Ngụm nước hôm nay, chiếc giường êm — điều nhỏ cũng đáng.", ja: "感謝は大きなことだけにあるのではありません。今日飲んだ水、楽に横になれる寝床——小さなことも感謝に値します。"
        },
        {
          ko: "감사가 마음에 넘칠 때는 나눠 보세요. 고마운 사람에게 짧은 안부를 남기면 그 마음이 두 사람 사이에 남아요.",
          en: "When thanks overflow, share it. A short hello to someone you are grateful for leaves the feeling between you.", zh: "感恩满溢的时候，分给别人吧。给感谢的人留一句短短问候，那份心就会留在两人之间。", vi: "Khi biết ơn tràn đầy, hãy chia sẻ. Một lời hỏi thăm ngắn gửi người bạn biết ơn sẽ để tấm lòng ở lại giữa hai người.", ja: "感謝があふれるときは、分けてみましょう。ありがたい人へ短い便りを送ると、その心は二人の間に残ります。"
        },
        {
          ko: "감사한 날에도 마음 한켠에 아쉬움이 있을 수 있어요. 둘 다 있어도 괜찮아요. 좋은 것에 먼저 마음을 두어 보세요.",
          en: "Even a grateful day can hold a little ache. Both are allowed. Set your heart on the good first.", zh: "感恩的日子，心里也可能有一点遗憾。两样都有也没关系。先把心放在好的事上吧。", vi: "Ngày biết ơn cũng có thể có chút tiếc nuối. Có cả hai cũng không sao. Hãy đặt lòng vào điều tốt trước.", ja: "感謝の日にも、心の片隅に少しの心残りがあるかもしれません。両方あっても大丈夫。まず良いことに心を置いてみましょう。"
        },
        {
          ko: "오늘의 감사를 한 줄로 남겨 보세요. 나중에 다시 읽을 때, 오늘의 마음이 다시 힘이 됩니다.",
          en: "Leave today's thanks in one line. Read it later, and today's heart gives you strength again.", zh: "为了不忘记今天的感恩，写下一行吧。以后重读时，今天的心会再次给你力量。", vi: "Hãy ghi lại lòng biết ơn hôm nay trong một dòng. Đọc lại sau này, tấm lòng hôm nay sẽ lại tiếp sức cho bạn.", ja: "今日の感謝を一行残してみましょう。あとで読み返すとき、今日の心がまた力になります。"
        }
      ]
    },
    {
      key: "lonely", emoji: "🌙", mystery: "glorious",
      label: { ko: "외로움", en: "Lonely", zh: "孤单", vi: "Cô đơn", ja: "さびしさ" },
      messages: [
        {
          ko: "마음 한쪽이 허전한 순간이네요. 외로움은 사랑할 곳이 필요하다는 신호예요. 함께 계신다는 말씀 한 줄과 1분 기도로 곁을 만들어 보세요.",
          en: "A part of your heart feels empty right now. Loneliness is a sign that your heart has love to give. Take one line of Scripture and one minute of prayer, and let that be company.", zh: "心里有一角空空的瞬间。孤单是心里还有爱要送出去的信号。用一行圣言和1分钟祈祷，为自己造一个陪伴吧。", vi: "Có một góc lòng đang trống. Cô đơn là dấu hiệu lòng còn nhiều thương yêu để trao. Một câu Lời Chúa và một phút cầu nguyện sẽ làm nên sự đồng hành.", ja: "心の片隅が空っぽに感じる瞬間ですね。さびしさは、愛を注ぐ先が必要だという合図です。みことば一行と1分の祈りで、そばを作ってみましょう。"
        },
        {
          ko: "마음이 비어 보이는 것은 사랑이 들어갈 자리가 넓다는 뜻이에요. 손을 가슴에 얹고 '주님, 저와 함께 계세요'라고 말해 보세요.",
          en: "An empty-looking heart means there is room for love. Rest a hand on your chest and say, “Lord, be with me.”", zh: "心里显得空，是爱要进来的地方很宽的意思。把手放在胸口，说「主啊，请与我同在」。", vi: "Lòng trông trống nghĩa là chỗ cho tình yêu rất rộng. Đặt tay lên ngực và nói: “Lạy Chúa, xin ở cùng con.”", ja: "心が空に見えるのは、愛が入る場所が広いという意味です。手を胸に当て「主よ、わたしとともにいてください」と言ってみましょう。"
        },
        {
          ko: "혼자인 시간이 길게 느껴질 때는 작은 연결 하나를 만들어 보세요. 떠오르는 한 사람에게 짧은 안부를 보내고, 그 사람을 위해 기도해 보세요.",
          en: "When being alone feels long, make one small connection. Send a short hello to someone who came to mind, and pray for them.", zh: "一个人的时间显得很长时，做一个小小的连接吧。给浮现的一个人发一句短问候，并为他祈祷。", vi: "Khi thời gian một mình thấy dài, hãy tạo một kết nối nhỏ. Gửi một lời hỏi thăm ngắn cho người vừa hiện lên, và cầu nguyện cho họ.", ja: "一人の時間が長く感じるときは、小さなつながりを一つ作ってみましょう。浮かんだ人へ短い便りを送り、その人のために祈ってみましょう。"
        },
        {
          ko: "외로움은 약함이 아니라 사랑할 곳을 찾는 마음이에요. 그 마음을 억지로 밀어내지 말고, 말씀 한 줄을 곁에 두어 보세요.",
          en: "Loneliness is not weakness; it is a heart looking for a place to put its love. Do not push it away — keep one line of Scripture beside you.", zh: "孤单不是软弱，而是心在寻找可以爱的地方。不要硬把它推开，把一行圣言放在身边吧。", vi: "Cô đơn không phải yếu đuối, mà là lòng đang tìm chỗ để yêu. Đừng đẩy nó đi; hãy để một câu Lời Chúa bên cạnh.", ja: "さびしさは弱さではなく、愛する場所を探している心です。無理に押しのけず、みことば一行をそばに置いてみましょう。"
        },
        {
          ko: "함께 계신 분이 있다는 것을 기억해 보세요. 조용히 앉아 '주님, 이 자리에 계신 것을 믿습니다'라고 세 번 말해 보세요.",
          en: "Remember that you are not without company. Sit quietly and say three times: “Lord, I believe you are here.”", zh: "请记得，有一位与你同在。静静坐着，三次说「主啊，我相信你在这里」。", vi: "Hãy nhớ rằng có Đấng đang ở cùng bạn. Ngồi yên và nói ba lần: “Lạy Chúa, con tin Chúa đang ở đây.”", ja: "ともにいてくださる方がいることを思い出してみましょう。静かに座り「主よ、ここにおられると信じます」と三度言ってみてください。"
        },
        {
          ko: "곁이 그리운 마음은 그 자체로 소중해요. 지금 나를 돌봐 줄 사람을 떠올려 보세요. 그 사람을 위해 기도하는 것도 곁을 만드는 일이에요.",
          en: "A heart missing company is precious in itself. Think of someone who cares for you; praying for them is also a way of making company.", zh: "想念陪伴的心，本身就很珍贵。想想此刻能照顾你的人。为他祈祷也是造出陪伴的事。", vi: "Một tấm lòng thèm bên cạnh đã là điều quý. Nghĩ đến người có thể chăm sóc bạn lúc này; cầu nguyện cho họ cũng là tạo ra sự đồng hành.", ja: "そばが恋しい心は、それ自体が大切です。今の自分を気にかけてくれる人を思い浮かべてみましょう。その人のために祈ることも、そばを作る行いです。"
        },
        {
          ko: "외로울 때는 아주 작은 것으로 충분해요. 따뜻한 차 한 잔, 창밖의 빛 한 줄, 그 옆에 계신 주님. 오늘은 그것으로 곁을 채워 보세요.",
          en: "When lonely, very small things are enough: a warm cup, a stripe of light outside, the Lord beside you. Let those be your company today.", zh: "孤单的时候，很小的事就够。一杯热茶、窗外的一道光、身旁的主。今天就用这些填满陪伴吧。", vi: "Khi cô đơn, điều rất nhỏ là đủ: một tách trà ấm, một vệt sáng bên cửa sổ, Chúa ở bên bạn. Hãy để chúng làm nên sự đồng hành hôm nay.", ja: "さびしいときは、とても小さなことで十分です。温かいお茶一杯、窓の外の光の一筋、そばにおられる主。今日はそれでそばを満たしてみましょう。"
        }
      ],
      mindMessages: [
        {
          ko: "마음 한쪽이 허전한 순간이네요. 외로움은 사랑할 곳이 필요하다는 신호예요. 1분 호흡으로 곁을 만들어 보세요. 이 시간만큼은 저도 함께 있을게요.",
          en: "A part of your heart feels empty right now. Loneliness is a sign that your heart has love to give. Take one minute of breathing and let that be company — I will stay here with you.", zh: "心里有一角空空的瞬间。孤单是心里还有爱要送出去的信号。用1分钟呼吸为自己造一个陪伴吧。这段时间我也陪着你。", vi: "Có một góc lòng đang trống. Cô đơn là dấu hiệu lòng còn thương yêu để trao. Một phút thở sẽ làm nên sự đồng hành — trong lúc này tôi cũng ở đây với bạn.", ja: "心の片隅が空っぽに感じる瞬間ですね。さびしさは、愛を注ぐ先が必要だという合図です。1分の呼吸でそばを作ってみましょう。この時間だけは私も一緒にいます。"
        },
        {
          ko: "마음이 비어 보이는 것은 사랑이 들어갈 자리가 넓다는 뜻이에요. 손을 가슴에 얹고 숨을 천천히 쉬어 보세요.",
          en: "An empty-looking heart means there is room for love. Rest a hand on your chest and breathe slowly.", zh: "心里显得空，是爱要进来的地方很宽的意思。把手放在胸口，慢慢呼吸吧。", vi: "Lòng trông trống nghĩa là chỗ cho tình yêu rất rộng. Đặt tay lên ngực và thở chậm.", ja: "心が空に見えるのは、愛が入る場所が広いという意味です。手を胸に当て、ゆっくり呼吸してみましょう。"
        },
        {
          ko: "혼자인 시간이 길게 느껴질 때는 작은 연결 하나를 만들어 보세요. 떠오르는 한 사람에게 짧은 안부를 보내 보세요.",
          en: "When being alone feels long, make one small connection. Send a short hello to someone who came to mind.", zh: "一个人的时间显得很长时，做一个小小的连接吧。给浮现的一个人发一句短问候。", vi: "Khi thời gian một mình thấy dài, hãy tạo một kết nối nhỏ. Gửi một lời hỏi thăm ngắn cho người vừa hiện lên.", ja: "一人の時間が長く感じるときは、小さなつながりを一つ作ってみましょう。浮かんだ人へ短い便りを送ってみましょう。"
        },
        {
          ko: "외로움은 약함이 아니라 사랑할 곳을 찾는 마음이에요. 그 마음을 밀어내지 말고, 1분만 그대로 안아 주세요.",
          en: "Loneliness is not weakness; it is a heart looking for a place to put its love. Do not push it away — hold it for one minute.", zh: "孤单不是软弱，而是心在寻找可以爱的地方。不要推开它，只要一分钟，就这样抱着它吧。", vi: "Cô đơn không phải yếu đuối, mà là lòng đang tìm chỗ để yêu. Đừng đẩy nó đi — hãy ôm nó một phút.", ja: "さびしさは弱さではなく、愛する場所を探している心です。押しのけずに、1分だけそのまま抱いてみましょう。"
        },
        {
          ko: "이 시간만큼은 제가 함께 있을게요. 조금만 더 앉아, 숨을 세 번 천천히 쉬어 볼까요.",
          en: "For this little while, I am here with you. Sit a little longer, and take three slow breaths.", zh: "这段时间我陪着你。再多坐一会儿，慢慢呼吸三次吧。", vi: "Trong lúc này tôi ở đây với bạn. Ngồi thêm một chút và thở ba hơi chậm.", ja: "この時間だけは私も一緒にいます。もう少しだけ座って、三回ゆっくり呼吸してみましょう。"
        },
        {
          ko: "곁이 그리운 마음은 그 자체로 소중해요. 지금 나를 돌봐 줄 사람을 떠올려 보세요. 그 생각만으로도 마음이 조금 따뜻해져요.",
          en: "A heart missing company is precious in itself. Think of someone who cares for you; the thought alone warms the heart a little.", zh: "想念陪伴的心，本身就很珍贵。想想此刻能照顾你的人。只是这个念头，心也会暖一点。", vi: "Một tấm lòng thèm bên cạnh đã là điều quý. Nghĩ đến người có thể chăm sóc bạn; chỉ ý nghĩ đó cũng làm lòng ấm hơn.", ja: "そばが恋しい心は、それ自体が大切です。今の自分を気にかけてくれる人を思い浮かべてみましょう。その思いだけでも、心は少し温かくなります。"
        },
        {
          ko: "외로울 때는 아주 작은 것으로 충분해요. 따뜻한 차 한 잔, 창밖의 빛 한 줄. 오늘은 그것으로 곁을 채워 보세요.",
          en: "When lonely, very small things are enough: a warm cup, a stripe of light outside. Let those be your company today.", zh: "孤单的时候，很小的事就够。一杯热茶、窗外的一道光。今天就用这些填满陪伴吧。", vi: "Khi cô đơn, điều rất nhỏ là đủ: một tách trà ấm, một vệt sáng bên cửa sổ. Hãy để chúng làm nên sự đồng hành hôm nay.", ja: "さびしいときは、とても小さなことで十分です。温かいお茶一杯、窓の外の光の一筋。今日はそれでそばを満たしてみましょう。"
        }
      ]
    },
    {
      key: "joyful", emoji: "✨", mystery: "joyful",
      label: { ko: "기쁨", en: "Joyful", zh: "喜乐", vi: "Vui mừng", ja: "喜び" },
      messages: [
        {
          ko: "기쁨이 있는 하루네요. 기쁠 때의 마음은 오래 기억해 둘 만해요. 그 기쁨을 한 사람과 나누면 더 오래 갑니다.",
          en: "There is joy in this day, and joy is worth remembering. Share it with one person and it will last longer.", zh: "是有喜乐的一天。喜乐时的心值得长久记住。把这份喜乐和一个人分享，它会走得更远。", vi: "Hôm nay có niềm vui, và niềm vui đáng được nhớ lâu. Chia sẻ nó với một người, nó sẽ ở lại lâu hơn.", ja: "喜びのある一日ですね。喜びのときの心は、長く覚えておく価値があります。その喜びを一人と分かち合えば、もっと長く続きます。"
        },
        {
          ko: "기쁨은 나눌수록 커져요. 오늘 기뻤던 일을 한 사람에게 말해 보세요. 그 이야기가 그 사람의 하루도 밝혀 줍니다.",
          en: "Joy grows when it is shared. Tell one person what made you glad today — that story may brighten their day too.", zh: "喜乐越分享越大。把今天开心的事告诉一个人吧。那个故事也会点亮他的一天。", vi: "Niềm vui càng chia sẻ càng lớn. Hãy kể cho một người điều làm bạn vui hôm nay — câu chuyện đó cũng có thể làm sáng ngày của họ.", ja: "喜びは分け合うほど大きくなります。今日うれしかったことを一人に話してみましょう。その話はその人の一日も明るくしてくれます。"
        },
        {
          ko: "기쁜 날에는 감사의 기도가 자연스러워요. '주님, 이 기쁨을 주셔서 감사합니다'라고 말하고, 잠깐 그 기쁨에 머물러 보세요.",
          en: "On a joyful day, thanks comes naturally. Say, “Lord, thank you for this joy,” and stay with it a moment.", zh: "喜乐的日子，感恩的祈祷很自然。「主啊，谢谢你赐下这份喜乐」，然后在这份喜乐里待一会儿。", vi: "Ngày vui, lời tạ ơn tự nhiên mà đến: “Lạy Chúa, con tạ ơn Chúa vì niềm vui này,” và ở lại với nó một chút.", ja: "喜びの日には、感謝の祈りが自然にわいてきます。「主よ、この喜びをありがとうございます」と言い、少しその喜びにとどまってみましょう。"
        },
        {
          ko: "기쁨이 클수록 하루가 빨리 지나가요. 잠깐 멈춰 숨을 한 번 쉬고, 지금 이 순간을 기억해 두세요.",
          en: "The bigger the joy, the faster the day goes. Stop for one breath and remember this moment.", zh: "喜乐越大，一天过得越快。停一下，呼吸一次，记住此刻。", vi: "Niềm vui càng lớn, ngày càng trôi nhanh. Dừng lại một hơi thở và nhớ lấy giây phút này.", ja: "喜びが大きいほど、一日は早く過ぎます。少し止まって一度呼吸し、今この瞬間を覚えておきましょう。"
        },
        {
          ko: "좋은 일이 있었다면 그 안에 함께한 사람이 있어요. 그 사람에게 고맙다고 말해 보세요. 감사는 기쁨을 오래 남깁니다.",
          en: "If something good happened, someone was part of it. Thank them — gratitude makes joy last.", zh: "有好事的时候，里面一定有一起的人。对他说一声谢谢吧。感恩让喜乐留得更久。", vi: "Nếu có điều tốt lành, hẳn có ai đó cùng góp phần. Hãy cảm ơn họ — lòng biết ơn giữ niềm vui lâu hơn.", ja: "良いことがあったなら、そこには一緒にいた人がいます。その人にありがとうと伝えてみましょう。感謝は喜びを長く残します。"
        },
        {
          ko: "기쁨을 오래 간직하려면 마음에 자리를 만들어 주세요. 오늘 기뻤던 장면 하나를 마음속에 그려 보고, 그 장면을 주님께 보여 드려요.",
          en: "To keep joy, give it a place in your heart. Picture one glad scene from today, and show it to the Lord.", zh: "想让喜乐久留，就在心里为它留一个位置。把今天开心的一个画面在心里画一遍，再把这个画面给主看。", vi: "Muốn giữ niềm vui lâu, hãy dành cho nó một chỗ trong lòng. Hình dung một khung cảnh vui hôm nay và dâng khung cảnh đó lên Chúa.", ja: "喜びを長く抱いていたいなら、心にその場所を作ってあげましょう。今日うれしかった場面を一つ心に描き、その場面を主にお見せしましょう。"
        },
        {
          ko: "기쁜 날 다음에 평범한 날이 와도 괜찮아요. 오늘의 기쁨은 마음에 남아 힘이 됩니다.",
          en: "A joyful day can be followed by an ordinary one. That is all right. Today's joy stays in the heart as strength.", zh: "喜乐的日子之后来了平常的日子也没关系。今天的喜乐留在心里，会变成力量。", vi: "Sau một ngày vui có thể là một ngày bình thường — không sao. Niềm vui hôm nay ở lại trong lòng và thành sức mạnh.", ja: "喜びの日のあとに普通の日が来ても大丈夫。今日の喜びは心に残り、力になります。"
        }
      ],
      mindMessages: [
        {
          ko: "기쁨이 있는 하루네요. 기쁠 때의 마음은 오래 기억해 둘 만해요. 그 기쁨을 한 사람과 나누면 더 오래 갑니다.",
          en: "There is joy in this day, and joy is worth remembering. Share it with one person and it will last longer.", zh: "是有喜乐的一天。喜乐时的心值得长久记住。把这份喜乐和一个人分享，它会走得更远。", vi: "Hôm nay có niềm vui, và niềm vui đáng được nhớ lâu. Chia sẻ nó với một người, nó sẽ ở lại lâu hơn.", ja: "喜びのある一日ですね。喜びのときの心は、長く覚えておく価値があります。その喜びを一人と分かち合えば、もっと長く続きます。"
        },
        {
          ko: "기쁨은 나눌수록 커져요. 오늘 기뻤던 일을 한 사람에게 이야기해 보세요. 같은 기쁨을 두 번 느끼는 방법이에요.",
          en: "Joy grows when it is shared. Tell someone what made you glad today — it is a way of feeling the same joy twice.", zh: "喜乐越分享越大。把今天开心的事讲给一个人听吧。这是把同一份喜乐感受两次的方法。", vi: "Niềm vui càng chia sẻ càng lớn. Kể cho một người nghe điều làm bạn vui hôm nay — đó là cách cảm nhận cùng một niềm vui hai lần.", ja: "喜びは分け合うほど大きくなります。今日うれしかったことを一人に話してみましょう。同じ喜びを二度感じる方法です。"
        },
        {
          ko: "기쁜 날에는 감사를 말하기 좋아요. '오늘 이래서 좋았어'라고 소리 내어 말하고, 잠깐 그 기쁨에 머물러 보세요.",
          en: "A joyful day is a good day to say thanks out loud: “this is what was good today.” Stay with it a moment.", zh: "喜乐的日子，很适合把感恩说出口。「今天因为这样很好」，说出来，然后在喜乐里待一会儿。", vi: "Ngày vui là ngày tốt để nói lời cảm ơn thành tiếng: “hôm nay tốt lành vì điều này.” Hãy ở lại với nó một chút.", ja: "喜びの日は、感謝を言葉にするのに良い日です。「今日はこうだったからうれしかった」と声に出して、少しその喜びにとどまってみましょう。"
        },
        {
          ko: "기쁨이 큰 날은 하루가 금방 지나가요. 잠깐 멈춰 숨을 한 번 쉬고, 지금의 좋은 느낌을 마음에 담아 두세요.",
          en: "On a big-joy day the hours fly. Stop, take one breath, and keep the good feeling where you can find it.", zh: "喜乐大的日子，一天过得很快。停一下呼吸一次，把此刻的好感觉放进心里。", vi: "Ngày niềm vui lớn, giờ trôi nhanh. Dừng lại, thở một hơi, và giữ cảm giác tốt này trong lòng.", ja: "喜びが大きい日は、一日があっという間に過ぎます。少し止まって一度呼吸し、今の良い感じを心に置いておきましょう。"
        },
        {
          ko: "좋은 일 뒤에는 늘 누군가의 손이 있어요. 그 사람에게 고맙다고 전해 보세요. 감사는 기쁨을 오래 남깁니다.",
          en: "Behind a good day there is usually someone's hand. Tell them you are grateful; thanks makes joy last.", zh: "好事的背后总有某个人的手。向他说一声谢谢吧。感恩让喜乐留得更久。", vi: "Sau một ngày tốt thường có bàn tay của ai đó. Hãy cảm ơn họ; lòng biết ơn giữ niềm vui lâu hơn.", ja: "良いことの後ろには、いつも誰かの手があります。その人にありがとうと伝えてみましょう。感謝は喜びを長く残します。"
        },
        {
          ko: "기쁨을 오래 간직하려면 마음에 자리를 만들어 주세요. 오늘 기뻤던 장면 하나를 눈을 감고 다시 그려 보세요.",
          en: "To keep joy, give it a place in your heart. Close your eyes and picture one glad scene from today.", zh: "想让喜乐久留，就在心里为它留一个位置。闭上眼睛，把今天开心的一个画面再画一遍。", vi: "Muốn giữ niềm vui lâu, hãy dành cho nó một chỗ trong lòng. Nhắm mắt và hình dung lại một khung cảnh vui hôm nay.", ja: "喜びを長く抱いていたいなら、心にその場所を作ってあげましょう。目を閉じて、今日うれしかった場面を一つ描き直してみましょう。"
        },
        {
          ko: "기쁜 날 다음에 평범한 날이 와도 괜찮아요. 오늘의 좋은 마음은 마음 한켠에 남아 힘이 됩니다.",
          en: "An ordinary day after a joyful one is fine. Today's joy stays and becomes strength.", zh: "喜乐的日子之后来了平常的日子也没关系。今天的好心情留在心里，会变成力量。", vi: "Sau ngày vui có một ngày bình thường cũng không sao. Tấm lòng tốt hôm nay ở lại và thành sức mạnh.", ja: "喜びの日のあとに普通の日が来ても大丈夫。今日の良い心は心の片隅に残り、力になります。"
        }
      ]
    }
  ];

  /* The single-object fields keep the first word of each list, so a reader that
     still asks for `mood.message` / `mood.mindMessage` gets a whole sentence
     rather than an array. */
  MOODS.forEach(function (m) {
    if (m.messages && m.messages.length) m.message = m.messages[0];
    if (m.mindMessages && m.mindMessages.length) m.mindMessage = m.mindMessages[0];
  });

  /* The words a heart has in one mode, as one list. A mood whose list is
     missing still answers with its single message. */
  function moodMessagesFor(moodKey, modeName) {
    var mood = null;
    for (var i = 0; i < MOODS.length; i++) if (MOODS[i].key === moodKey) mood = MOODS[i];
    if (!mood) return [];
    var list = modeName === "mind" ? mood.mindMessages : mood.messages;
    if (list && list.length) return list;
    var single = modeName === "mind" ? (mood.mindMessage || mood.message) : mood.message;
    return single ? [single] : [];
  }

  /* --------------------------------------------------------------- Prayers */
  var PRAYERS = {
    sign: {
      title: { ko: "성호경", en: "Sign of the Cross", zh: "圣号经", vi: "Kinh Làm Dấu Thánh Giá", ja: "十字のしるし" },
      text: {
        ko: "성부와 성자와 성령의 이름으로. 아멘.",
        en: "In the name of the Father, and of the Son, and of the Holy Spirit. Amen.", zh: "因父、及子、及圣神之名。阿们。", vi: "Nhân danh Cha, và Con, và Thánh Thần. Amen.", ja: "父と子と聖霊のみ名によって。アーメン。"
      },
      seconds: 6
    },
    creed: {
      title: { ko: "사도신경", en: "Apostles' Creed", zh: "宗徒信经", vi: "Kinh Tin Kính", ja: "使徒信経" },
      text: {
        ko: "전능하신 천주 성부\n천지의 창조주를 저는 믿나이다.\n그 외아들 우리 주 예수 그리스도님\n성령으로 인하여 동정 마리아께 잉태되어 나시고\n본시오 빌라도 통치 아래서 고난을 받으시고\n십자가에 못 박혀 돌아가시고 묻히셨으며\n저승에 가시어 사흗날에 죽은 이들 가운데서 부활하시고\n하늘에 올라 전능하신 천주 성부 오른편에 앉으시며\n그리로부터 산 이와 죽은 이를 심판하러 오시리라 믿나이다.\n성령을 믿으며\n거룩하고 보편된 교회와 모든 성인의 통공을 믿으며\n죄의 용서와 육신의 부활을 믿으며\n영원한 삶을 믿나이다.\n아멘.",
        en: "I believe in God, the Father almighty, Creator of heaven and earth, and in Jesus Christ, his only Son, our Lord, who was conceived by the Holy Spirit, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died and was buried; he descended into hell; on the third day he rose again from the dead; he ascended into heaven, and is seated at the right hand of God the Father almighty; from there he will come to judge the living and the dead. I believe in the Holy Spirit, the holy catholic Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and life everlasting. Amen.", zh: "我信全能的天主父，天地万物的创造者。\\n我信父的唯一子、我们的主耶稣基督。\\n祂因圣神降孕，由童贞玛利亚诞生。\\n祂在比拉多执政时蒙难，被钉在十字架上，死而安葬。\\n祂下降阴府，第三日自死者中复活。\\n祂升了天，坐在全能天主父的右边。\\n祂要从天降来，审判生者死者。\\n我信圣神。\\n我信圣而公教会，诸圣的相通。\\n罪过的赦免。\\n肉身的复活。\\n永恒的生命。\\n阿们。", vi: "Tôi tin kính Đức Chúa Trời là Cha phép tắc vô cùng dựng nên trời đất.\\nTôi tin kính Đức Chúa Giêsu Kitô là Con Một Đức Chúa Cha cùng là Chúa chúng tôi;\\nbởi phép Đức Chúa Thánh Thần mà Người xuống thai, sinh bởi Bà Maria đồng trinh,\\nchịu nạn đời quan Phongxiô Philatô, chịu đóng đinh trên cây thánh giá, chết và táng xác,\\nxuống ngục tổ tông, ngày thứ ba bởi trong kẻ chết mà sống lại,\\nlên trời ngự bên hữu Đức Chúa Cha phép tắc vô cùng,\\nngày sau bởi trời lại xuống phán xét kẻ sống và kẻ chết.\\nTôi tin kính Đức Chúa Thánh Thần,\\ntôi tin có Hội Thánh hằng có ở khắp thế này, các thánh thông công,\\ntôi tin phép tha tội, tôi tin phép xác sống lại và sự sống đời sau.\\nAmen.", ja: "私は全能の父である天主と、\\nそのひとり子、私たちの主イエス・キリストを信じます。\\n主は聖霊によってやどり、おとめマリアから生まれ、\\nポンティオ・ピラトのもとで苦しみを受け、\\n十字架につけられて死に、葬られ、\\n陰府に下り、三日目に死者のうちから復活し、\\n天に昇って、全能の父である天主の右の座に着き、\\n生きている者と死んだ者とを審判するために来られます。\\n私は聖霊を信じ、\\n聖なる公教会、聖人の通功、\\n罪の赦し、からだの復活、永遠のいのちを信じます。\\nアーメン。"
      },
      seconds: 35
    },
    ourFather: {
      title: { ko: "주님의 기도", en: "Our Father", zh: "天主经", vi: "Kinh Lạy Cha", ja: "主の祈り" },
      text: {
        ko: "하늘에 계신 우리 아버지,\n아버지의 이름이 거룩히 빛나시며\n아버지의 나라가 오시며\n아버지의 뜻이 하늘에서와 같이\n땅에서도 이루어지소서!\n\n오늘 저희에게 일용할 양식을 주시고\n저희에게 잘못한 이를 저희가 용서하오니\n저희 죄를 용서하시고\n저희를 유혹에 빠지지 않게 하시고\n악에서 구하소서.\n아멘.",
        en: "Our Father, who art in heaven, hallowed be thy name; thy kingdom come; thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.", zh: "我们的天父，愿祢的名受显扬，\\n愿祢的国来临，\\n愿祢的旨意奉行在人间，如同在天上。\\n\\n求祢今天赏给我们日用的食粮，\\n求祢宽恕我们的罪过，如同我们宽恕别人一样，\\n不要让我们陷于诱惑，\\n但救我们免于凶恶。\\n阿们。", vi: "Lạy Cha chúng con ở trên trời,\\nchúng con nguyện danh Cha cả sáng,\\nnước Cha trị đến,\\ný Cha thể hiện dưới đất cũng như trên trời.\\n\\nXin Cha cho chúng con hôm nay lương thực hằng ngày,\\nvà tha nợ chúng con,\\nnhư chúng con cũng tha kẻ có nợ chúng con.\\nXin chớ để chúng con sa chước cám dỗ,\\nnhưng cứu chúng con cho khỏi sự dữ.\\nAmen.", ja: "天にましますわれらの父よ、\\n願わくは、御名の崇められますように。\\n御国が来ますように。\\nみこころが天に行われるとおり、地にも行われますように。\\n\\n私たちに今日も日のかてをお与えください。\\n私たちに罪を犯す者を、私たちも許しますように、\\n私たちの罪をお許しください。\\n私たちを誘惑に陥らせず、\\n悪からお救いください。\\nアーメン。"
      },
      seconds: 22
    },
    hailMary: {
      title: { ko: "성모송", en: "Hail Mary", zh: "圣母经", vi: "Kinh Kính Mừng", ja: "天使祝詞（アヴェ・マリア）" },
      text: {
        ko: "은총이 가득하신 마리아님, 기뻐하소서!\n주님께서 함께 계시니 여인 중에 복되시며\n태중의 아들 예수님 또한 복되시나이다.\n\n천주의 성모 마리아님,\n이제와 저희 죽을 때에\n저희 죄인을 위하여 빌어주소서.\n아멘.",
        en: "Hail Mary, full of grace, the Lord is with thee. Blessed art thou among women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.", zh: "万福玛利亚，妳充满圣宠，主与妳同在。\\n妳在妇女中受赞颂，妳的亲子耶稣同受赞颂。\\n\\n天主圣母玛利亚，\\n求妳现在和我们临终时，\\n为我们罪人祈求天主。\\n阿们。", vi: "Kính mừng Maria đầy ơn phúc, Đức Chúa Trời ở cùng Bà,\\nBà có phúc lạ hơn mọi người nữ,\\nvà Giêsu con lòng Bà gồm phúc lạ.\\n\\nThánh Maria Đức Mẹ Chúa Trời,\\ncầu cho chúng con là kẻ có tội,\\nkhi nay và trong giờ lâm tử.\\nAmen.", ja: "めでたし、聖寵充ち満ちたマリア、主はあなたとともにおられます。\\nあなたは女のうちで祝福され、ご胎内の御子イエスも祝福されています。\\n\\n神の母聖マリア、\\n私たち罪人のために、\\n今も、死を迎える時も、お祈りください。\\nアーメン。"
      },
      seconds: 9
    },
    glory: {
      title: { ko: "영광송", en: "Glory Be", zh: "圣三光荣颂", vi: "Kinh Sáng Danh", ja: "栄光颂" },
      text: {
        ko: "영광이 성부와 성자와 성령께\n처음과 같이 이제와 항상 영원히. 아멘.",
        en: "Glory be to the Father, and to the Son, and to the Holy Spirit: as it was in the beginning, is now, and ever shall be, world without end. Amen.", zh: "愿光荣归于父、及子、及圣神，\\n起初如何，今日亦然，直到永远。阿们。", vi: "Sáng danh Đức Chúa Cha, và Đức Chúa Con, và Đức Chúa Thánh Thần.\\nNhư đã có trước vô cùng, và bây giờ, và hằng có, và đời đời chẳng cùng. Amen.", ja: "栄光は父と子と聖霊に、\\n初めのように今もいつも世々にいたるまで。アーメン。"
      },
      seconds: 10
    },
    fatima: {
      title: { ko: "구원의 기도", en: "Fatima Prayer", zh: "法蒂玛祷词", vi: "Kinh Fatima", ja: "ファティマの祈り" },
      text: {
        ko: "예수님, 저희 죄를 용서하시고 저희를 지옥 불에서 구하시고 모든 영혼을, 특히 가장 도움이 필요한 영혼을 천국으로 이끌어 주소서. 아멘.",
        en: "O my Jesus, forgive us our sins, save us from the fires of hell, lead all souls to heaven, especially those who have most need of thy mercy. Amen.", zh: "吾主耶稣，请宽恕我们的罪过，救我们免于地狱永火，求祢把众人的灵魂，特别是那些需要祢怜悯的灵魂，领到天国里去。阿们。", vi: "Lạy Chúa Giêsu, xin tha tội lỗi chúng con, xin cứu chúng con khỏi lửa hỏa ngục, xin đem các linh hồn lên thiên đàng, nhất là những linh hồn cần đến lòng thương xót Chúa hơn. Amen.", ja: "ああ、イエスよ。私たちの罪をゆるし、私たちを地獄の火からお救いください。すべての魂を、とくにあなたのあわれみを必要とする魂を、天国に導いてください。アーメン。"
      },
      seconds: 13
    }
  };

  /* ------------------------------------------------------------- Mysteries */
  var MYSTERIES = {
    joyful: {
      key: "joyful",
      label: { ko: "환희의 신비", en: "The Joyful Mysteries", zh: "欢喜奥迹", vi: "Năm Sự Vui", ja: "喜びの神秘" },
      short: { ko: "환희", en: "Joyful", zh: "欢喜", vi: "Vui", ja: "喜び" },
      // The days the Church prays this set; the rosary screen shows it beside
      // the recommended mystery, never inside the four short tabs.
      days: { ko: "월·토", en: "Mon · Sat", zh: "周一·周六", vi: "Thứ Hai · Thứ Bảy", ja: "月・土" },
      accent: "#E0A458",
      items: [
        {
          name: { ko: "마리아께서 예수님을 잉태하심을 묵상합시다.", en: "The Annunciation", zh: "预报救主降生", vi: "Truyền Tin", ja: "受胎告知" },
          meditation: {
            ko: "천사 가브리엘의 인사 앞에 '예' 하고 응답하신 마리아의 겸손을 묵상합니다.",
            en: "Contemplate Mary's humble yes to the angel Gabriel's greeting.", zh: "默想玛利亚在天使加俾额尔的问候前答「是」的谦逊。", vi: "Suy niệm sự khiêm nhường của Maria khi thưa “xin vâng” trước lời chào của thiên sứ Gabriel.", ja: "天使ガブリエルの挨拶に「はい」と答えたマリアの謙遜を黙想します。"
          }
        },
        {
          name: { ko: "마리아께서 엘리사벳을 찾아보심을 묵상합시다.", en: "The Visitation", zh: "圣母访亲", vi: "Thăm viếng", ja: "エリザベト訪問" },
          meditation: {
            ko: "도움이 필요한 이를 찾아간 마리아처럼, 오늘 내 곁의 한 사람을 떠올립니다.",
            en: "Like Mary going to Elizabeth, remember one person near you who needs help.", zh: "像玛利亚一样去探望需要帮助的人，想起今天身边的一位。", vi: "Như Maria đến với người cần giúp, hãy nhớ đến một người bên bạn hôm nay.", ja: "助けを必要とする人を訪ねたマリアのように、今日の自分のそばにいる一人を思い浮かべます。"
          }
        },
        {
          name: { ko: "마리아께서 예수님을 낳으심을 묵상합시다.", en: "The Nativity", zh: "耶稣诞生", vi: "Chúa Giáng Sinh", ja: "ご誕生" },
          meditation: {
            ko: "가장 낮은 곳에서 빛난 아기 예수, 그 작은 빛을 마음에 모십니다.",
            en: "The child who shone in the lowest place — gather that small light into your heart.", zh: "在最卑微的地方发光的婴孩耶稣，把那小小的光迎进心里。", vi: "Hài Nhi Giêsu tỏa sáng nơi thấp hèn nhất — hãy đón ánh sáng nhỏ đó vào lòng.", ja: "最も低いところで輝いた幼子イエス、その小さな光を心に迎えます。"
          }
        },
        {
          name: { ko: "마리아께서 예수님을 성전에 바치심을 묵상합시다.", en: "The Presentation", zh: "耶稣献于圣殿", vi: "Dâng Con vào Đền Thờ", ja: "神殿奉献" },
          meditation: {
            ko: "봉헌은 내가 가진 것을 기꺼이 내려놓는 일임을 기억합니다.",
            en: "I remember that to offer is to set down what I hold, willingly.", zh: "记住，奉献是甘愿把自己所有的放下。", vi: "Con nhớ rằng dâng hiến là sẵn lòng đặt xuống điều mình có.", ja: "ささげるとは、自分が持っているものを喜んで手放すことだと覚えます。"
          }
        },
        {
          name: { ko: "마리아께서 잃으셨던 예수님을 성전에서 찾으심을 묵상합시다.", en: "The Finding in the Temple", zh: "耶稣十二龄讲道", vi: "Tìm Thấy Chúa trong Đền Thờ", ja: "神殿で見出される" },
          meditation: {
            ko: "잃어버린 것 같던 마음이 다시 길을 찾을 때, 함께 기뻐합니다.",
            en: "Rejoice when a heart that seemed lost finds its way again.", zh: "像失而复得的心再次找到路时，一起欢喜。", vi: "Cùng vui khi một tấm lòng tưởng đã mất lại tìm được đường về.", ja: "なくしたと思っていた心が再び道を見つけるとき、一緒に喜びます。"
          }
        }
      ]
    },
    luminous: {
      key: "luminous",
      label: { ko: "빛의 신비", en: "The Luminous Mysteries", zh: "光明奥迹", vi: "Năm Sự Sáng", ja: "光の神秘" },
      short: { ko: "빛", en: "Luminous", zh: "光明", vi: "Sáng", ja: "光" },
      days: { ko: "목", en: "Thu", zh: "周四", vi: "Thứ Năm", ja: "木" },
      accent: "#8FA9D9",
      items: [
        {
          name: { ko: "예수님께서 세례 받으심을 묵상합시다.", en: "The Baptism of Jesus", zh: "耶稣受洗", vi: "Chúa Giêsu chịu phép rửa", ja: "イエスの洗礼" },
          meditation: {
            ko: "물 위에 머무는 성령처럼, 오늘 하루가 조용히 채워지길 바랍니다.",
            en: "Like the Spirit over the water, let today be quietly filled.", zh: "像停留在水上的圣神一样，愿今天的一天被静静充满。", vi: "Như Thánh Thần ngự trên mặt nước, mong hôm nay được lặng lẽ đong đầy.", ja: "水の上にとどまる聖霊のように、今日の一日が静かに満たされますように。"
          }
        },
        {
          name: { ko: "예수님께서 카나에서 첫 기적을 행하심을 묵상합시다.", en: "The Wedding at Cana", zh: "加纳婚宴", vi: "Tiệc cưới Cana", ja: "カナの婚礼" },
          meditation: {
            ko: "기쁨의 자리에서 첫 표징을 보이신 예수님, 작은 기쁨을 알아채게 하소서.",
            en: "You showed your first sign at a celebration — teach me to notice small joys.", zh: "在喜乐的场合显出第一个征兆的耶稣，请让我留意小小的喜乐。", vi: "Chúa đã làm dấu lạ đầu tiên trong niềm vui — xin dạy con nhận ra những niềm vui nhỏ.", ja: "喜びの席で最初のしるしを示されたイエス、小さな喜びに気づかせてください。"
          }
        },
        {
          name: { ko: "예수님께서 하느님 나라를 선포하심을 묵상합시다.", en: "The Proclamation of the Kingdom", zh: "宣讲天国", vi: "Rao giảng Nước Trời", ja: "神の国の宣教" },
          meditation: {
            ko: "가난한 마음이 복되다고 하셨으니, 오늘 내 마음의 가난을 받아들입니다.",
            en: "Blessed are the poor in spirit — let me accept the poverty of my own heart today.", zh: "你说神贫的人是有福的，今天我接纳自己心里的贫乏。", vi: "Phúc thay ai có tâm hồn nghèo khó — hôm nay con đón nhận sự nghèo khó nơi lòng mình.", ja: "心の貧しい人は幸いと言われたから、今日は自分の心の貧しさを受け入れます。"
          }
        },
        {
          name: { ko: "예수님께서 거룩하게 변모하심을 묵상합시다.", en: "The Transfiguration", zh: "耶稣显圣容", vi: "Chúa Hiển Dung", ja: "御姿の変容" },
          meditation: {
            ko: "빛나는 얼굴처럼, 내 안의 좋은 마음이 드러나게 하소서.",
            en: "Like that shining face, let the good in me become visible.", zh: "像那发光的面容一样，让我心里的美好显露出来。", vi: "Như gương mặt sáng ngời ấy, xin cho điều tốt trong con được hiện ra.", ja: "輝く顔のように、私の中の良い心が表れますように。"
          }
        },
        {
          name: { ko: "예수님께서 성체성사를 세우심을 묵상합시다.", en: "The Institution of the Eucharist", zh: "建立圣体圣事", vi: "Lập Bí tích Thánh Thể", ja: "聖体の制定" },
          meditation: {
            ko: "나를 내어주신 사랑 앞에 서면, 너무 많은 것이 가벼워집니다.",
            en: "Standing before a love that gave itself away, many burdens grow light.", zh: "站在为我舍己的爱面前，许多重担都变轻了。", vi: "Đứng trước tình yêu đã trao mình đi, nhiều gánh nặng bỗng nhẹ đi.", ja: "自分を与えてくださった愛の前に立つと、たくさんのものが軽くなります。"
          }
        }
      ]
    },
    sorrowful: {
      key: "sorrowful",
      label: { ko: "고통의 신비", en: "The Sorrowful Mysteries", zh: "痛苦奥迹", vi: "Năm Sự Thương", ja: "苦しみの神秘" },
      short: { ko: "고통", en: "Sorrowful", zh: "痛苦", vi: "Thương", ja: "苦しみ" },
      days: { ko: "화·금", en: "Tue · Fri", zh: "周二·周五", vi: "Thứ Ba · Thứ Sáu", ja: "火・金" },
      accent: "#B58BA6",
      items: [
        {
          name: { ko: "예수님께서 우리를 위하여 피땀 흘리심을 묵상합시다.", en: "The Agony in the Garden", zh: "耶稣在山园祈祷", vi: "Chúa hấp hối trong vườn", ja: "ゲツセマネの祈り" },
          meditation: {
            ko: "피 같은 땀을 흘리신 기도, 내가 감당 못 할 것 같을 때 떠올립니다.",
            en: "A prayer in blood and sweat — remember it when you feel you cannot bear this.", zh: "流着血汗的祈祷，在我觉得承担不了时想起它。", vi: "Lời nguyện đổ mồ hôi máu — con nhớ đến khi thấy mình không gánh nổi.", ja: "血の汗を流された祈り、耐えられないと思えるときに思い出します。"
          }
        },
        {
          name: { ko: "예수님께서 우리를 위하여 매 맞으심을 묵상합시다.", en: "The Scourging", zh: "受鞭打", vi: "Chúa chịu đánh đòn", ja: "鞭打ち" },
          meditation: {
            ko: "상처받은 몸과 마음도 주님 앞에서 존귀합니다.",
            en: "A wounded body and heart are still precious before the Lord.", zh: "受伤的身体和心，在主面前也是尊贵的。", vi: "Thân thể và tấm lòng bị thương vẫn quý trước mặt Chúa.", ja: "傷ついた体も心も、主の前では尊いものです。"
          }
        },
        {
          name: { ko: "예수님께서 우리를 위하여 가시관 쓰심을 묵상합시다.", en: "The Crowning with Thorns", zh: "受茨冠之苦", vi: "Chúa chịu đội mão gai", ja: "茨の冠" },
          meditation: {
            ko: "조롱과 온갖 무게를 지신 주님이 오늘 내 피로를 이해하십니다.",
            en: "He who carried mockery and weight understands today's fatigue.", zh: "承受嘲笑与一切重担的主，明白我今天的疲倦。", vi: "Đấng đã chịu chế giễu và bao gánh nặng hiểu nỗi mệt hôm nay của con.", ja: "嘲りとあらゆる重みを負われた主は、今日の私の疲れを理解してくださいます。"
          }
        },
        {
          name: { ko: "예수님께서 우리를 위하여 십자가 지심을 묵상합시다.", en: "The Carrying of the Cross", zh: "背十字架", vi: "Vác thập giá", ja: "十字架の道" },
          meditation: {
            ko: "넘어지고 또 일어나신 걸음, 오늘의 작은 한 걸음을 견디게 합니다.",
            en: "He fell and rose again — let that steady today's one small step.", zh: "跌倒了又起来的脚步，让我撑过今天的一小步。", vi: "Người ngã rồi lại đứng lên — xin cho con đi được bước nhỏ của hôm nay.", ja: "倒れてはまた立ち上がった歩みが、今日の小さな一歩を耐えさせます。"
          }
        },
        {
          name: { ko: "예수님께서 우리를 위하여 십자가에 못 박혀 돌아가심을 묵상합시다.", en: "The Crucifixion", zh: "被钉十字架", vi: "Chịu đóng đinh", ja: "十字架刑" },
          meditation: {
            ko: "용서하시고 마지막까지 사랑하신 그 마음에 내 슬픔을 맡깁니다.",
            en: "I entrust my sorrow to the heart that forgave and loved to the end.", zh: "把悲伤交托给那宽恕、爱到底的心。", vi: "Con trao nỗi buồn cho tấm lòng đã tha thứ và yêu đến cùng.", ja: "ゆるし、最後まで愛されたその心に、私の悲しみをお任せします。"
          }
        }
      ]
    },
    glorious: {
      key: "glorious",
      label: { ko: "영광의 신비", en: "The Glorious Mysteries", zh: "荣福奥迹", vi: "Năm Sự Mừng", ja: "栄えの神秘" },
      short: { ko: "영광", en: "Glorious", zh: "荣福", vi: "Mừng", ja: "栄え" },
      days: { ko: "수·일", en: "Wed · Sun", zh: "周三·主日", vi: "Thứ Tư · Chúa Nhật", ja: "水・日" },
      accent: "#C9AE6A",
      items: [
        {
          name: { ko: "예수님께서 부활하심을 묵상합시다.", en: "The Resurrection", zh: "复活", vi: "Phục sinh", ja: "復活" },
          meditation: {
            ko: "죽음보다 강한 빛, 지금 막막한 일에도 그 빛이 있습니다.",
            en: "A light stronger than death — it is in today's dead ends too.", zh: "比死亡更强的光，此刻的僵局里也有那光。", vi: "Ánh sáng mạnh hơn sự chết — có cả trong những bế tắc hôm nay.", ja: "死より強い光、今の行き詰まりにもその光があります。"
          }
        },
        {
          name: { ko: "예수님께서 승천하심을 묵상합시다.", en: "The Ascension", zh: "升天", vi: "Lên trời", ja: "昇天" },
          meditation: {
            ko: "보이지 않아도 함께 계신다는 약속을 붙잡습니다.",
            en: "I hold the promise that he is with us even unseen.", zh: "我抓住那个应许：即使看不见，他也同在。", vi: "Con nắm giữ lời hứa rằng Người ở cùng chúng con dù không nhìn thấy.", ja: "見えなくてもともにいてくださるという約束を、しっかり握ります。"
          }
        },
        {
          name: { ko: "예수님께서 성령을 보내심을 묵상합시다.", en: "The Descent of the Holy Spirit", zh: "圣神降临", vi: "Chúa Thánh Thần hiện xuống", ja: "聖霊降臨" },
          meditation: {
            ko: "다른 언어로도 같은 마음이 되게 하신 성령, 서로를 이해하게 하소서.",
            en: "Spirit who made one heart out of many languages, help us understand one another.", zh: "让不同语言成为同一颗心的圣神，请让我们彼此理解。", vi: "Lạy Chúa Thánh Thần, Đấng đã làm nên một tấm lòng từ nhiều ngôn ngữ, xin giúp chúng con hiểu nhau.", ja: "多くの言葉を一つの心にされた聖霊、互いに理解し合えますように。"
          }
        },
        {
          name: { ko: "예수님께서 마리아를 하늘에 불러올리심을 묵상합시다.", en: "The Assumption", zh: "圣母蒙召升天", vi: "Đức Mẹ lên trời", ja: "聖母の被昇天" },
          meditation: {
            ko: "끝이 이별이 아니라 돌아감임을 기억합니다.",
            en: "Remember that the end is not a goodbye but a homecoming.", zh: "我记住：结局不是离别，而是回家。", vi: "Con nhớ rằng kết thúc không phải là chia ly mà là trở về nhà.", ja: "終わりは別れではなく、帰ることだと覚えます。"
          }
        },
        {
          name: { ko: "예수님께서 마리아께 천상 모후의 관을 씌우심을 묵상합시다.", en: "The Coronation", zh: "圣母加冕", vi: "Đức Mẹ được tôn vinh", ja: "聖母の戴冠" },
          meditation: {
            ko: "감사로 남은 하루가 마음의 왕관이 되게 하소서.",
            en: "Let a day kept in gratitude become a crown for the heart.", zh: "愿以感恩留存的一天，成为心的冠冕。", vi: "Xin cho một ngày được giữ trong lòng biết ơn trở thành vương miện của tâm hồn.", ja: "感謝で残った一日が、心の王冠となりますように。"
          }
        }
      ]
    }
  };

  /* -------------------------------------------------- the day's own mystery
     The Church gives each weekday its set: Sunday and Wednesday the Glorious,
     Monday and Saturday the Joyful, Tuesday and Friday the Sorrowful, Thursday
     the Luminous. `getDay()` counts from Sunday = 0, so the list starts there. */
  var MYSTERY_BY_WEEKDAY = [
    "glorious", // 0 Sun
    "joyful",   // 1 Mon
    "sorrowful",// 2 Tue
    "glorious", // 3 Wed
    "luminous", // 4 Thu
    "sorrowful",// 5 Fri
    "joyful"    // 6 Sat
  ];

  function mysteryForDay(date) {
    var d = date instanceof Date ? date : new Date();
    return MYSTERY_BY_WEEKDAY[d.getDay()] || "joyful";
  }

  /* ---------------------------------------------------------------- Verses */
  var VERSES = {
    rest: {
      ref: { ko: "마태오 11,28", en: "Matthew 11:28", zh: "玛窦福音 11:28", vi: "Tin Mừng theo Thánh Mátthêu 11,28", ja: "マタイによる福音書 11:28" },
      text: {
        ko: "“수고하고 무거운 짐 진 자들아 다 내게로 오너라. 내가 너희를 쉬게 하리라.”",
        en: "“Come to me, all you who are weary and burdened, and I will give you rest.”", zh: "「凡劳苦和负重担的，你们都到我跟前来，我要使你们安息。」", vi: "“Tất cả những ai đang vất vả mang gánh nặng nề, hãy đến cùng tôi, tôi sẽ cho nghỉ ngơi bồi dưỡng.”", ja: "「疲れた者、重荷を負う者は、だれでもわたしのもとに来なさい。休ませてあげよう。」"
      }
    },
    peace: {
      ref: { ko: "필리피 4,6-7", en: "Philippians 4:6-7", zh: "斐理伯书 4:6-7", vi: "Thư gửi tín hữu Philípphê 4,6-7", ja: "フィリピの信徒への手紙 4:6-7" },
      text: {
        ko: "“아무것도 염려하지 말고 다만 모든 일에 기도와 간구로 하느님께 아뢰어라. 그러면 모든 이해를 뛰어넘는 하느님의 평화가 너희 마음과 생각을 지켜 줄 것이다.”",
        en: "“Do not be anxious about anything, but in every situation, by prayer and petition, present your requests to God. And the peace of God, which transcends all understanding, will guard your hearts and your minds.”", zh: "「你们什么也不要挂虑，只在一切事上，以恳求和祈祷，怀着感谢之心，向天主呈上你们的请求；这样，天主那超乎各种意想的平安，必要固守你们的心思念虑。」", vi: "“Anh em đừng lo lắng gì cả. Nhưng trong mọi hoàn cảnh, anh em cứ đem lời cầu khẩn, lời khẩn nài cùng với lời tạ ơn mà trình bày mọi nhu cầu của mình cho Thiên Chúa. Và bình an của Thiên Chúa, bình an vượt lên trên mọi hiểu biết, sẽ giữ gìn lòng trí anh em.”", ja: "「どんなことでも、思い煩うのはやめなさい。何事につけ、感謝を込めて祈りと願いをささげ、求めているものを神に打ち明けなさい。そうすれば、あらゆる人知を超える神の平和が、あなたがたの心と考えとをキリスト・イエスによって守るでしょう。」"
      }
    },
    courage: {
      ref: { ko: "이사야 41,10", en: "Isaiah 41:10", zh: "依撒意亚 41:10", vi: "Sách Isaia 41,10", ja: "イザヤ書 41:10" },
      text: {
        ko: "“두려워하지 마라, 내가 너와 함께 있다. 놀라지 마라, 내가 너의 하느님이다.”",
        en: "“Do not fear, for I am with you; do not be dismayed, for I am your God.”", zh: "「你不要害怕，因为我与你在一起；你不要惊惶，因为我是你的天主。」", vi: "“Đừng sợ, vì Ta ở với ngươi; đừng kinh hãi, vì Ta là Thiên Chúa của ngươi.”", ja: "「恐れるな、わたしはあなたと共にいる。驚くな、わたしはあなたの神である。」"
      }
    },
    trust: {
      ref: { ko: "시편 23,1", en: "Psalm 23:1", zh: "圣咏 23:1", vi: "Thánh Vịnh 23,1", ja: "詩編 23:1" },
      text: {
        ko: "“주님은 나의 목자, 나는 아쉬울 것 없어라.”",
        en: "“The Lord is my shepherd; I shall not want.”", zh: "「上主是我的牧者，我实在一无所缺。」", vi: "“Chúa là mục tử chăn dắt tôi, tôi chẳng thiếu thốn gì.”", ja: "「主はわたしの牧者、わたしには乏しいことがない。」"
      }
    },
    forgive: {
      ref: { ko: "1요한 1,9", en: "1 John 1:9", zh: "若望一书 1:9", vi: "Thư thứ nhất của Thánh Gioan 1,9", ja: "ヨハネの手紙一 1:9" },
      text: {
        ko: "“우리가 우리 죄를 고백하면, 그분은 성실하시고 의로우신 분이시므로 우리 죄를 용서하시고 모든 불의에서 깨끗하게 해 주십니다.”",
        en: "“If we confess our sins, he is faithful and just and will forgive us our sins and purify us from all unrighteousness.”", zh: "「如果我们明认自己的罪过，天主既是忠信正义的，必赦免我们的罪过，并洗净我们的一切不义。」", vi: "“Nếu chúng ta thú nhận tội lỗi, Người là Đấng trung tín và công chính, Người sẽ tha tội chúng ta và thanh tẩy chúng ta sạch mọi điều bất chính.”", ja: "「自分の罪を公に言い表すなら、神は真実で正しい方ですから、罪を赦し、あらゆる不義からわたしたちを清めてくださいます。」"
      }
    },
    lonely: {
      ref: { ko: "시편 34,19", en: "Psalm 34:18", zh: "圣咏 34:19", vi: "Thánh Vịnh 34,19", ja: "詩編 34:19" },
      text: {
        ko: "“주님은 마음이 꺾인 이들에게 가까이 계시고 마음이 상한 이들을 구하신다.”",
        en: "“The Lord is close to the brokenhearted and saves those who are crushed in spirit.”", zh: "「上主亲近心灵破碎的人，必救助精神痛苦的人。」", vi: "“Chúa gần gũi những tấm lòng tan vỡ, và cứu vớt những tâm hồn thất vọng.”", ja: "「主は打ち砕かれた心に近くいらっしゃい、砕かれた霊を救ってくださる。」"
      }
    },
    blessing: {
      ref: { ko: "민수기 6,24-26", en: "Numbers 6:24-26", zh: "户籍纪 6:24-26", vi: "Sách Dân Số 6,24-26", ja: "民数記 6:24-26" },
      text: {
        ko: "“주님께서 당신을 축복하시고 지켜 주시기를. 주님께서 당신에게 당신의 얼굴을 비추시고 당신에게 은총을 베푸시기를. 주님께서 당신에게 당신의 얼굴을 들어 보이시고 당신에게 평화를 주시기를.”",
        en: "“The Lord bless you and keep you; the Lord make his face shine on you and be gracious to you; the Lord turn his face toward you and give you peace.”", zh: "「愿上主祝福你，保护你；愿上主的慈颜光照你，仁慈待你；愿上主转面垂顾你，赐你平安。」", vi: "“Nguyện Đức Chúa chúc lành và gìn giữ bạn! Nguyện Đức Chúa tươi nét mặt nhìn bạn và dủ lòng thương bạn! Nguyện Đức Chúa ghé mắt nhìn bạn và ban bình an cho bạn!”", ja: "「主があなたを祝福し、あなたを守られるように。主が御顔を向けてあなたを照らし、あなたに恵みを与えられるように。主が御顔をあなたに向けて、あなたに平和をお与えになるように。」"
      }
    },
    thanks: {
      ref: { ko: "1코린토 10,31", en: "1 Corinthians 10:31", zh: "格林多前书 10:31", vi: "Thư thứ nhất gửi tín hữu Côrintô 10,31", ja: "コリントの信徒への手紙一 10:31" },
      text: {
        ko: "“무엇을 먹든지 마시든지 무엇을 하든지 다 하느님의 영광을 위하여 하십시오.”",
        en: "“Whatever you do, do it all for the glory of God.”", zh: "「你们无论做什么，一切都要为光荣天主而做。」", vi: "“Vậy, anh em ăn hay uống hay làm bất cứ việc gì, thì hãy làm tất cả để vinh danh Thiên Chúa.”", ja: "「だから、あなたがたは食べるにしろ飲むにしろ、何をするにしても、すべて神の栄光を現すためにしなさい。」"
      }
    },
    hope: {
      ref: { ko: "갈라티아 6,9", en: "Galatians 6:9", zh: "迦拉达书 6:9", vi: "Thư gửi tín hữu Galát 6,9", ja: "ガラテヤの信徒への手紙 6:9" },
      text: {
        ko: "“선한 일을 하다가 낙심하지 맙시다. 지칠 때가 되면 거두게 될 것입니다.”",
        en: "“Let us not become weary in doing good, for at the proper time we will reap a harvest.”", zh: "「我们行善不要厌倦，如果不松懈，到了适当的时节，必可收获。」", vi: "“Chúng ta đừng chán nản khi làm việc thiện, vì đến mùa, chúng ta sẽ gặt hái, nếu không ngừng nghỉ.”", ja: "「たゆまず善を行いましょう。飽きずに励んでいれば、時が来て、実を刈り取ることができます。」"
      }
    },
    stillness: {
      ref: { ko: "시편 46,11", en: "Psalm 46:10", zh: "圣咏 46:11", vi: "Thánh Vịnh 46,11", ja: "詩編 46:11" },
      text: {
        ko: "“멈추어라, 그리고 내가 하느님임을 알아라.”",
        en: "“Be still, and know that I am God.”", zh: "「你们要停手，要知道我是天主。」", vi: "“Hãy ở yên và hãy biết rằng Ta là Thiên Chúa.”", ja: "「立ち止まって、わたしが神であることを知れ。」"
      }
    },
    /* The three moods the card shelf added on the reader's word (2026-12-14):
       joy, love and the patience that waits. Same rule as every verse here —
       the Catholic wording, with its own reference in each language. */
    joy: {
      ref: { ko: "필리피 4,4", en: "Philippians 4:4", zh: "斐理伯书 4:4", vi: "Thư gửi tín hữu Philípphê 4,4", ja: "フィリピの信徒への手紙 4:4" },
      text: {
        ko: "“주님 안에서 늘 기뻐하십시오. 거듭 말합니다. 기뻐하십시오.”",
        en: "“Rejoice in the Lord always; again I will say, rejoice.”",
        zh: "「你们在主内应当常常喜乐，我再说：你们应当喜乐！」",
        vi: "“Anh em hãy vui mừng trong Chúa luôn mãi. Tôi nhắc lại: anh em hãy vui mừng!”",
        ja: "「主において常に喜びなさい。重ねて言います。喜びなさい。」"
      }
    },
    love: {
      ref: { ko: "1요한 4,16", en: "1 John 4:16", zh: "若望一书 4:16", vi: "Thư thứ nhất của Thánh Gioan 4,16", ja: "ヨハネの手紙一 4:16" },
      text: {
        ko: "“하느님은 사랑이십니다. 사랑 안에 머무르는 사람은 하느님 안에 머무르고 하느님께서도 그 사람 안에 머무르십니다.”",
        en: "“God is love. Whoever lives in love lives in God, and God in them.”",
        zh: "「天主是爱，那存留在爱内的，就存留在天主内，天主也存留在他内。」",
        vi: "“Thiên Chúa là tình yêu. Ai ở trong tình yêu thì ở trong Thiên Chúa, và Thiên Chúa ở trong người ấy.”",
        ja: "「神は愛です。愛にとどまる人は、神の内にとどまり、神もその人の内にとどまってくださいます。」"
      }
    },
    patience: {
      ref: { ko: "로마 12,12", en: "Romans 12:12", zh: "罗马书 12:12", vi: "Thư gửi tín hữu Rôma 12,12", ja: "ローマの信徒への手紙 12:12" },
      text: {
        ko: "“희망 속에 기뻐하고 환난 중에 인내하며 기도에 전념하십시오.”",
        en: "“Be joyful in hope, patient in affliction, faithful in prayer.”",
        zh: "「在希望中喜乐，在患难中忍耐，在祈祷上恒心。」",
        vi: "“Hãy vui mừng trong niềm hy vọng, kiên nhẫn trong gian nan, và chuyên cần trong việc cầu nguyện.”",
        ja: "「希望をもって喜び、苦難を耐え忍び、たゆまず祈りなさい。」"
      }
    }
  };

  /* ------------------------------------------------------------- Mind lines */
  /* The "오늘의 한 줄" of the mind-care mode. Scripture is what the Catholic mode
     carries, so these are original, unattributed lines: warm, plain, and true
     whether or not the reader believes anything. One turns up each day. */
  var MIND_LINES = [
    {
      text: {
        ko: "숨을 한 번 깊게 들이쉬는 것만으로도, 오늘의 나를 다시 만날 수 있어요.",
        en: "One deep breath is enough to meet yourself again today.", zh: "只要深深地吸一口气，就能再次遇见今天的自己。", vi: "Chỉ một hơi thở sâu là đủ để gặp lại chính mình hôm nay.", ja: "深く息を一度吸うだけで、今日の自分にまた会えます。"
      }
    },
    {
      text: {
        ko: "마음이 복잡한 날은, 잠깐 멈추는 것만으로도 충분해요.",
        en: "On a crowded day, simply stopping for a moment is enough.", zh: "心乱的日子，只要短暂停一下也足够。", vi: "Ngày lòng rối, chỉ cần dừng lại một chút là đủ.", ja: "心が混み合った日は、少し止まるだけで十分です。"
      }
    },
    {
      text: {
        ko: "지금 여기에 있다는 것. 그것이 오늘의 가장 작은 성취예요.",
        en: "Being here, now — that is today's smallest achievement.", zh: "此刻在这里。这就是今天最小的成就。", vi: "Đang ở đây, ngay lúc này — đó là thành tựu nhỏ nhất của hôm nay.", ja: "今ここにいること。それが今日のいちばん小さな達成です。"
      }
    },
    {
      text: {
        ko: "생각은 지나가는 구름 같아요. 붙잡지 않아도 괜찮아요.",
        en: "Thoughts are passing clouds. You do not have to hold them.", zh: "念头像路过的云。不用抓住它也没关系。", vi: "Ý nghĩ như đám mây đi qua. Bạn không cần phải giữ chúng.", ja: "考えは通り過ぎる雲のようなもの。つかまえなくても大丈夫です。"
      }
    },
    {
      text: {
        ko: "애쓰지 않아도 괜찮은 시간이 하루에 한 번은 필요해요.",
        en: "A day needs one stretch of time where trying is not required.", zh: "不需要努力的时间，一天里需要有一次。", vi: "Một ngày cần một khoảng thời gian mà không phải cố gắng.", ja: "頑張らなくていい時間が、一日に一度は必要です。"
      }
    },
    {
      text: {
        ko: "내 마음을 다그치지 않을 때, 마음은 조금씩 편안해져요.",
        en: "When I stop hurrying my heart, it settles a little.", zh: "不催自己的时候，心会一点点变得舒服。", vi: "Khi tôi không thúc giục lòng mình, nó dần dần dễ chịu hơn.", ja: "自分の心をせかさないとき、心は少しずつ楽になります。"
      }
    },
    {
      text: {
        ko: "오늘 느낀 것은 그냥 느낀 채로 두어도 괜찮아요.",
        en: "What you felt today can be left exactly as it is.", zh: "今天感受到的，就那样让它待着也没关系。", vi: "Điều bạn cảm thấy hôm nay cứ để nguyên như vậy cũng được.", ja: "今日感じたことは、そのままにしておいても大丈夫です。"
      }
    },
    {
      text: {
        ko: "작은 것 하나를 알아차리는 일이 마음을 돌보는 시작이에요.",
        en: "Noticing one small thing is where caring for the mind begins.", zh: "觉察一件小事，就是照顾心的开始。", vi: "Nhận ra một điều nhỏ là khởi đầu của việc chăm sóc tâm trí.", ja: "小さなことを一つ気づくことが、心をケアする始まりです。"
      }
    },
    {
      text: {
        ko: "숨이 들어오고 나가는 동안, 이 순간은 온전히 나의 것이에요.",
        en: "While the breath comes and goes, this moment is wholly yours.", zh: "在呼吸进来又出去的这段时间，这一刻完全属于我。", vi: "Trong lúc hơi thở vào ra, giây phút này hoàn toàn thuộc về bạn.", ja: "息が入って出ていくあいだ、この瞬間はまるごと私のものです。"
      }
    },
    {
      text: {
        ko: "잘하고 있는지보다, 지금 어떤지에 귀를 기울여 보세요.",
        en: "Listen to how you are, more than to how well you are doing.", zh: "与其听自己做得好不好，不如听听此刻自己怎么样。", vi: "Hãy lắng nghe bạn đang thế nào, hơn là bạn làm tốt đến đâu.", ja: "うまくできているかより、今どんな状態かに耳を傾けてみましょう。"
      }
    },
    {
      text: {
        ko: "마음에도 쉬어 가는 자리가 필요해요.",
        en: "The mind needs places to rest along the way.", zh: "心里也需要一个可以歇脚的地方。", vi: "Tâm trí cũng cần một chỗ để nghỉ chân.", ja: "心にも、休んでいける場所が必要です。"
      }
    },
    {
      text: {
        ko: "오늘 하루, 나에게 조금 더 다정해도 괜찮아요.",
        en: "Today, you may be a little kinder to yourself.", zh: "今天，对自己稍微温柔一点也没关系。", vi: "Hôm nay, bạn có thể dịu dàng với mình hơn một chút.", ja: "今日は、自分にもう少しやさしくても大丈夫です。"
      }
    }
  ];

  /* ------------------------------------------------------- Coach themes */
  /* Keyword rule for Korean: every keyword is a stem of at least two syllables
     that people actually type, never a bare syllable. Korean matches as a
     substring (조사 are glued on), so a short syllable fires inside unrelated
     words — "울" is in 소울싱크·서울·울타리, "웃" is in 웃어른, "딸" is in 딸기,
     "아이" is in 아이디어. Nouns are listed with their common 조사 or in a
     phrase ("지침이", "아이들", "우리 딸") so the feeling is still recognised
     without catching words that merely contain those letters. */
  var COACH_THEMES = {
    tired: {
      keywords: {
        ko: ["지쳐", "지쳤", "지치", "피곤", "힘들", "녹초", "무기력", "번아웃", "지침이", "졸려", "버거운", "버겁", "버거워", "기운이 없", "쉬고 싶", "쉬고싶"],
        en: ["tired", "exhausted", "drained", "burnout", "worn out", "no energy", "weary", "sleepy", "overwhelmed"]
      },
      empathy: {
        ko: "오늘 정말 많이 애쓰셨어요. 지금의 지침은 의지가 약해서가 아니라 오래 버텼기 때문이에요. 스스로를 몰아붙이지 않아도 괜찮습니다.",
        en: "You have carried a lot today. This tiredness is not weak will — it is what long endurance feels like. You do not have to push yourself right now.", zh: "今天真的努力了很多。此刻的疲惫不是因为意志薄弱，而是因为撑了很久。不必逼自己。", vi: "Hôm nay bạn đã cố gắng rất nhiều. Mệt đến vậy không phải vì ý chí yếu, mà vì đã chịu đựng lâu. Bạn không cần phải thúc ép mình.", ja: "今日は本当にたくさん頑張りましたね。今の疲れは意志が弱いからではなく、長く耐えてきたからです。自分を追い立てなくて大丈夫です。"
      },
      action: {
        ko: "의자에 깊게 앉아 어깨를 내리고, 숨을 네 번 천천히 쉬어 보세요. 그다음 “주님, 오늘은 여기까지 했습니다”라고 말해 보세요.",
        en: "Sit back in your chair, let your shoulders drop, and take four slow breaths. Then say: “Lord, this is what I could do today.”", zh: "深深坐进椅子里，让肩膀落下，慢慢呼吸四次。然后说一句「主啊，今天做到这里了」。", vi: "Ngồi sâu vào ghế, thả vai xuống, và thở chậm bốn lần. Rồi nói: “Lạy Chúa, hôm nay con làm được đến đây.”", ja: "椅子に深く座り、肩を下ろし、ゆっくり四回呼吸してみましょう。それから「主よ、今日はここまでしました」と言ってみてください。"
      },
      mind: {
        empathy: {
          ko: "오늘 정말 많이 애쓰셨어요. 지금의 지침은 의지가 약해서가 아니라 오래 버텼기 때문이에요. 스스로를 몰아붙이지 않아도 괜찮습니다.",
          en: "You have carried a lot today. This tiredness is not weak will — it is what long endurance feels like. You do not have to push yourself right now.", zh: "今天真的努力了很多。此刻的疲惫不是因为意志薄弱，而是因为撑了很久。不必逼自己。", vi: "Hôm nay bạn đã cố gắng rất nhiều. Mệt đến vậy không phải vì ý chí yếu, mà vì đã chịu đựng lâu. Bạn không cần phải thúc ép mình.", ja: "今日は本当にたくさん頑張りましたね。今の疲れは意志が弱いからではなく、長く耐えてきたからです。自分を追い立てなくて大丈夫です。"
        },
        action: {
          ko: "의자에 깊게 앉아 어깨를 내리고, 숨을 네 번 천천히 쉬어 보세요. 그다음 “오늘은 여기까지 했어요”라고 말해 보세요.",
          en: "Sit back in your chair, let your shoulders drop, and take four slow breaths. Then say: “This is what I could do today.”", zh: "深深坐进椅子里，让肩膀落下，慢慢呼吸四次。然后说一句「今天做到这里了」。", vi: "Ngồi sâu vào ghế, thả vai xuống, và thở chậm bốn lần. Rồi nói: “Hôm nay con làm được đến đây.”", ja: "椅子に深く座り、肩を下ろし、ゆっくり四回呼吸してみましょう。それから「今日はここまで」と言ってみてください。"
        },
        line: { ko: "쉬는 것도 오늘 해야 할 일의 하나예요.", en: "Resting is one of today's tasks too.", zh: "休息也是今天该做的事之一。", vi: "Nghỉ ngơi cũng là một việc cần làm hôm nay.", ja: "休むことも、今日やるべきことの一つです。" },
        topic: "breath"
      },
      verse: "rest",
      mystery: "sorrowful"
    },
    anxious: {
      keywords: {
        ko: ["불안", "걱정", "초조", "두려", "무서", "조마", "조바심", "긴장", "마음이 답답", "숨이 막"],
        en: ["anxious", "anxiety", "worried", "worry", "nervous", "afraid", "scared", "panic", "tense"]
      },
      empathy: {
        ko: "불안은 아직 오지 않은 일을 미리 견디느라 생기는 피로예요. 지금 이 순간, 당신은 안전합니다. 마음이 앞서가도 괜찮아요.",
        en: "Anxiety is the fatigue of living through things that have not happened yet. Right now, in this moment, you are safe.", zh: "不安是提前承受还没发生的事而产生的疲惫。此刻这一瞬间，你是安全的。心跑在前面也没关系。", vi: "Lo lắng là sự mệt mỏi vì chịu đựng trước điều chưa xảy ra. Ngay lúc này, bạn an toàn. Lòng chạy trước cũng không sao.", ja: "不安は、まだ起きていないことを先に耐えることで生まれる疲れです。今この瞬間、あなたは安全です。心が先走っても大丈夫。"
      },
      action: {
        ko: "손바닥을 무릎에 두고 4초 들이쉬고 6초 내쉬기를 다섯 번 해 보세요. 그다음 걱정 하나를 적고 옆에 “맡깁니다”라고 써 보세요.",
        en: "Rest your palms on your knees: breathe in for four, out for six, five times. Then write one worry down and beside it write “I place this in your hands.”", zh: "把手掌放在膝上，吸气4秒、呼气6秒，做五次。然后写下一个担忧，在旁边写「交托给你」。", vi: "Đặt lòng bàn tay lên đầu gối: hít vào 4 giây, thở ra 6 giây, năm lần. Rồi viết một nỗi lo và bên cạnh ghi “con trao cho Chúa”.", ja: "手のひらを膝に置き、4秒吸って6秒吐くのを五回。それから心配を一つ書き、その横に「お任せします」と書いてみましょう。"
      },
      mind: {
        empathy: {
          ko: "불안은 아직 오지 않은 일을 미리 견디느라 생기는 피로예요. 지금 이 순간, 당신은 안전합니다. 마음이 앞서가도 괜찮아요.",
          en: "Anxiety is the fatigue of living through things that have not happened yet. Right now, in this moment, you are safe.", zh: "不安是提前承受还没发生的事而产生的疲惫。此刻这一瞬间，你是安全的。心跑在前面也没关系。", vi: "Lo lắng là sự mệt mỏi vì chịu đựng trước điều chưa xảy ra. Ngay lúc này, bạn an toàn. Lòng chạy trước cũng không sao.", ja: "不安は、まだ起きていないことを先に耐えることで生まれる疲れです。今この瞬間、あなたは安全です。心が先走っても大丈夫。"
        },
        action: {
          ko: "손바닥을 무릎에 두고 4초 들이쉬고 6초 내쉬기를 다섯 번 해 보세요. 그다음 걱정 하나를 적고 옆에 “지금은 여기까지”라고 써 보세요.",
          en: "Rest your palms on your knees: breathe in for four, out for six, five times. Then write one worry down and beside it write “This is as far as it goes for now.”", zh: "把手掌放在膝上，吸气4秒、呼气6秒，做五次。然后写下一个担忧，在旁边写「此刻到这里」。", vi: "Đặt lòng bàn tay lên đầu gối: hít vào 4 giây, thở ra 6 giây, năm lần. Rồi viết một nỗi lo và bên cạnh ghi “tạm thời đến đây”.", ja: "手のひらを膝に置き、4秒吸って6秒吐くのを五回。それから心配を一つ書き、その横に「今はここまで」と書いてみましょう。"
        },
        line: { ko: "아직 오지 않은 일은, 아직 내 몫이 아니에요.", en: "What has not happened yet is not yours to carry.", zh: "还没发生的事，还不是我的负担。", vi: "Điều chưa xảy ra vẫn chưa phải phần của tôi.", ja: "まだ起きていないことは、まだ私の背負うものではありません。" },
        topic: "breath"
      },
      verse: "peace",
      mystery: "sorrowful"
    },
    guilt: {
      keywords: {
        ko: ["미안", "죄책", "후회", "용서", "잘못", "자책", "부끄", "실수"],
        en: ["guilty", "guilt", "sorry", "regret", "forgive", "my fault", "shame", "mistake"]
      },
      empathy: {
        ko: "미안한 마음이 오래 머물고 있네요. 주님의 자비는 당신이 완벽해지기를 기다리지 않아요. 이미 알고 계시고, 이미 사랑하고 계십니다.",
        en: "That sorry feeling has been staying with you a while. God's mercy is not waiting for you to be perfect — you are already known and already loved.", zh: "抱歉的心停留了很久。主的慈悲不会等你变得完美。他早已知道你，早已爱着你。", vi: "Cảm giác áy náy đã ở lại lâu rồi. Lòng thương xót của Chúa không chờ bạn hoàn hảo — Người đã biết bạn và đã yêu bạn.", ja: "申し訳ない気持ちが長くとどまっていますね。主のあわれみは、あなたが完璧になるのを待っていません。すでに知っておられ、すでに愛してくださっています。"
      },
      action: {
        ko: "잘못 하나를 떠올리고 “주님, 용서해 주세요. 다시 해 보겠습니다”라고 짧게 기도하세요. 그리고 자신에게도 똑같이 말해 주세요.",
        en: "Name one thing, and pray briefly: “Lord, forgive me. I will try again.” Then say the same words to yourself.", zh: "想起一件做错的事，简短祈祷：「主啊，请宽恕我。我会再试一次。」然后对自己说同样的话。", vi: "Nhớ một điều đã làm sai và nguyện ngắn: “Lạy Chúa, xin tha thứ cho con. Con sẽ thử lại.” Rồi nói với chính mình cùng lời đó.", ja: "一つ思い当たることを挙げ、「主よ、ゆるしてください。もう一度やってみます」と短く祈りましょう。そして自分にも同じ言葉をかけてあげてください。"
      },
      mind: {
        empathy: {
          ko: "미안한 마음이 오래 머물고 있네요. 스스로를 벌하는 마음보다, 다음에 어떻게 할지가 더 오래 남습니다.",
          en: "That sorry feeling has been staying with you a while. What you do next lasts longer than punishing yourself for what passed.", zh: "抱歉的心停留了很久。与其惩罚自己，不如想一想下次怎么做，那会留得更久。", vi: "Cảm giác áy náy đã ở lại lâu. Điều bạn làm tiếp theo sẽ ở lại lâu hơn là tự trừng phạt mình.", ja: "申し訳ない気持ちが長くとどまっていますね。自分を責めるより、次にどうするかのほうが長く残ります。"
        },
        action: {
          ko: "잘못 하나를 떠올리고 “이번엔 다르게 해 볼게요”라고 짧게 말해 보세요. 그리고 자신에게도 똑같이 말해 주세요.",
          en: "Name one thing, and say briefly: “I will try it differently next time.” Then say the same words to yourself.", zh: "想起一件做错的事，简短地说「这次我想换个方式试试」。然后对自己说同样的话。", vi: "Nhớ một điều đã làm sai và nói ngắn: “Lần này con sẽ thử cách khác.” Rồi nói với chính mình cùng lời đó.", ja: "一つ思い当たることを挙げ、「今度は違うやり方をしてみます」と短く言ってみましょう。そして自分にも同じ言葉をかけてあげてください。"
        },
        line: { ko: "나를 용서하는 연습도 마음 돌봄의 일부예요.", en: "Learning to forgive myself is part of caring for this mind.", zh: "练习原谅自己，也是照顾心的一部分。", vi: "Tập tha thứ cho mình cũng là một phần của việc chăm sóc tâm trí.", ja: "自分をゆるす練習も、心のケアの一部です。" },
        topic: "mindful"
      },
      verse: "forgive",
      mystery: "sorrowful"
    },
    lonely: {
      keywords: {
        ko: ["외로", "혼자", "쓸쓸", "고독", "아무도", "허전", "빈자리"],
        en: ["lonely", "alone", "isolated", "empty", "no one", "miss someone"]
      },
      empathy: {
        ko: "혼자인 시간은 마음이 유난히 크게 들리는 때예요. 외로움은 사랑할 곳이 있다는 뜻이기도 합니다.",
        en: "Time alone makes the heart sound louder. Loneliness also means there is love in you with somewhere to go.", zh: "一个人的时间，是心听得格外响的时候。孤单也意味着心里有爱可以送出去。", vi: "Thời gian một mình làm lòng nghe rõ hơn. Cô đơn cũng có nghĩa là trong bạn có tình yêu để trao đi.", ja: "一人の時間は、心がいつもより大きく響くときです。さびしさは、注ぐ先のある愛が自分の中にあるという意味でもあります。"
      },
      action: {
        ko: "지금 떠오르는 한 사람에게 짧은 안부를 보내 보세요. 그리고 그 사람을 위해 10초만 기도해 주세요.",
        en: "Send one short hello to the person who just came to mind. Then pray for them for ten seconds.", zh: "给此刻浮现的一个人发一句短问候吧。然后为他祈祷十秒。", vi: "Gửi một lời hỏi thăm ngắn cho người vừa hiện lên. Rồi cầu nguyện cho họ mười giây.", ja: "今浮かんだ人へ短い便りを送ってみましょう。そしてその人のために十秒だけ祈ってください。"
      },
      mind: {
        empathy: {
          ko: "혼자인 시간은 마음이 유난히 크게 들리는 때예요. 외로움은 사랑할 곳이 있다는 뜻이기도 합니다.",
          en: "Time alone makes the heart sound louder. Loneliness also means there is love in you with somewhere to go.", zh: "一个人的时间，是心听得格外响的时候。孤单也意味着心里有爱可以送出去。", vi: "Thời gian một mình làm lòng nghe rõ hơn. Cô đơn cũng có nghĩa là trong bạn có tình yêu để trao đi.", ja: "一人の時間は、心がいつもより大きく響くときです。さびしさは、注ぐ先のある愛が自分の中にあるという意味でもあります。"
        },
        action: {
          ko: "지금 떠오르는 한 사람에게 짧은 안부를 보내 보세요. 그리고 그 사람을 10초만 마음에 담아 보세요.",
          en: "Send one short hello to the person who just came to mind. Then hold them in your heart for ten seconds.", zh: "给此刻浮现的一个人发一句短问候吧。然后把那个人放在心里十秒。", vi: "Gửi một lời hỏi thăm ngắn cho người vừa hiện lên. Rồi giữ họ trong lòng mười giây.", ja: "今浮かんだ人へ短い便りを送ってみましょう。そしてその人を十秒だけ心に置いてみてください。"
        },
        line: { ko: "연결은 가까이 있지 않아도 만들어질 수 있어요.", en: "Connection can be made from a distance.", zh: "连接不必靠近也能建立。", vi: "Sự kết nối có thể được tạo nên dù không ở gần.", ja: "つながりは、近くにいなくても作れます。" },
        topic: "gratitude"
      },
      verse: "lonely",
      mystery: "glorious"
    },
    family: {
      keywords: {
        ko: ["가족", "가정을", "가정이", "가정의", "우리 가정", "부모", "어머니", "아버지", "엄마", "아빠", "아이들", "아이가", "아이를", "아이의", "아이에게", "아이와", "아이랑", "아이 키", "아들", "딸이", "딸을", "딸은", "딸도", "딸의", "딸에게", "딸아이", "딸래미", "딸과", "우리 딸", "자녀", "남편", "아내", "부부", "형제", "자매", "손주", "며느리", "사위", "중보", "우리 집", "집안", "사랑", "평화", "건강"],
        en: ["family", "families", "parents", "parent", "mother", "father", "mom", "mum", "dad", "son", "daughter", "children", "child", "kids", "spouse", "husband", "wife", "sibling", "brother", "sister", "grandchild", "intercede", "intercession", "household", "my home", "love", "loved", "loving", "peace", "peaceful", "health", "healthy"]
      },
      empathy: {
        ko: "가족이 마음에 가득하네요. 가까운 사이일수록 마음이 잘 닿지 않아 애가 타기도 하지요. 그 마음을 그대로 주님께 가져가면 혼자 꾹 안고 있지 않아도 됩니다.",
        en: "Your family is on your heart today. The closer people are, the more it can ache when words do not reach. Bring that love to the Lord as it is — you do not have to hold it alone.", zh: "家人占满了心。越是亲近，心意越不容易到达，也会让人着急。把这份心原样带到主面前，就不必一个人紧紧抱着了。", vi: "Gia đình đang đầy trong lòng bạn hôm nay. Càng gần gũi, càng dễ đau khi lời nói không chạm tới. Hãy mang tình yêu đó đến với Chúa như nó đang là — bạn không phải giữ một mình.", ja: "家族のことで心がいっぱいですね。近い間柄ほど、心が届かずに焦れることもあります。その心をそのまま主のもとへ持っていけば、一人で抱えこまなくて大丈夫です。"
      },
      action: {
        ko: "가족 중 한 사람의 이름을 소리 내어 부르고, 그 사람에게 지금 필요한 것 하나를 떠올려 보세요. 그다음 1분 동안 그 이름을 마음에 두고 기도해 보세요.",
        en: "Say the name of one family member out loud, then name one thing they need right now. Keep that name in your heart and pray for one minute.", zh: "出声叫一位家人的名字，想想他此刻需要的一件事。然后用一分钟把那个名字放在心里祈祷。", vi: "Gọi thành tiếng tên một người trong gia đình, rồi nghĩ một điều họ cần lúc này. Giữ tên đó trong lòng và cầu nguyện một phút.", ja: "家族の一人の名前を声に出して呼び、その人に今必要なことを一つ思い浮かべましょう。それから1分間、その名前を心に置いて祈ってみてください。"
      },
      mind: {
        empathy: {
          ko: "가족이 마음에 가득하네요. 가까운 사이일수록 마음이 잘 닿지 않아 애가 타기도 하지요. 그 마음을 혼자 꾹 안고 있지 않아도 됩니다.",
          en: "Your family is on your heart today. The closer people are, the more it can ache when words do not reach. You do not have to hold it alone.", zh: "家人占满了心。越是亲近，心意越不容易到达，也会让人着急。这份心不必一个人紧紧抱着。", vi: "Gia đình đang đầy trong lòng bạn hôm nay. Càng gần gũi, càng dễ đau khi lời nói không chạm tới. Bạn không phải giữ điều đó một mình.", ja: "家族のことで心がいっぱいですね。近い間柄ほど、心が届かずに焦れることもあります。その心を一人で抱えこまなくて大丈夫です。"
        },
        action: {
          ko: "가족 중 한 사람의 이름을 소리 내어 부르고, 그 사람에게 지금 필요한 것 하나를 떠올려 보세요. 그다음 1분 동안 그 이름을 마음에 두고 호흡해 보세요.",
          en: "Say the name of one family member out loud, then name one thing they need right now. Keep that name in your heart and breathe for one minute.", zh: "出声叫一位家人的名字，想想他此刻需要的一件事。然后用一分钟把那个名字放在心里呼吸。", vi: "Gọi thành tiếng tên một người trong gia đình, rồi nghĩ một điều họ cần lúc này. Giữ tên đó trong lòng và thở một phút.", ja: "家族の一人の名前を声に出して呼び、その人に今必要なことを一つ思い浮かべましょう。それから1分間、その名前を心に置いて呼吸してみてください。"
        },
        line: { ko: "말하지 못한 마음은 마음속에서 천천히 자라요.", en: "Feelings without words still grow quietly in the heart.", zh: "说不出口的心，会在心里慢慢长大。", vi: "Điều chưa nói ra vẫn lặng lẽ lớn lên trong lòng.", ja: "言葉にできない心は、心の中でゆっくり育ちます。" },
        topic: "gratitude"
      },
      verse: "blessing",
      mystery: "joyful"
    },
    grateful: {
      keywords: {
        ko: ["감사", "고마", "기뻐", "기쁨", "기뻤", "기쁘", "좋은 일", "행복", "웃음", "웃었", "웃어", "웃는", "웃고", "웃겨", "선물"],
        en: ["grateful", "thankful", "thanks", "good day", "happy", "joy", "blessed"]
      },
      empathy: {
        ko: "감사가 마음에 차 있는 날이네요. 이 마음은 그냥 지나가면 금방 흐려지지만, 남겨 두면 오래 힘이 됩니다.",
        en: "Your heart is full of thanks today. Left alone it fades quickly; written down, it keeps its strength.", zh: "是感恩充满心里的日子。这份心放着会很快变淡，留下来却会久久成为力量。", vi: "Hôm nay lòng đầy lòng biết ơn. Để nguyên thì phai nhanh; ghi lại thì giữ được sức mạnh lâu.", ja: "感謝が心に満ちている日ですね。そのままにするとすぐ薄れますが、残しておくと長く力になります。"
      },
      action: {
        ko: "감사한 일 하나를 구체적으로 적고, 그 일에 함께한 사람을 위해 1분 기도해 주세요.",
        en: "Write one specific thing you are thankful for, then pray for one minute for someone who was part of it.", zh: "具体写下一件感恩的事，并为参与那件事的人祈祷一分钟。", vi: "Viết cụ thể một điều bạn biết ơn, rồi cầu nguyện một phút cho người đã cùng góp phần.", ja: "感謝したことを一つ具体的に書き、そのことに関わった人のために1分祈ってください。"
      },
      mind: {
        empathy: {
          ko: "감사가 마음에 차 있는 날이네요. 이 마음은 그냥 지나가면 금방 흐려지지만, 남겨 두면 오래 힘이 됩니다.",
          en: "Your heart is full of thanks today. Left alone it fades quickly; written down, it keeps its strength.", zh: "是感恩充满心里的日子。这份心放着会很快变淡，留下来却会久久成为力量。", vi: "Hôm nay lòng đầy lòng biết ơn. Để nguyên thì phai nhanh; ghi lại thì giữ được sức mạnh lâu.", ja: "感謝が心に満ちている日ですね。そのままにするとすぐ薄れますが、残しておくと長く力になります。"
        },
        action: {
          ko: "감사한 일 하나를 구체적으로 적고, 그 일에 함께한 사람을 1분 동안 마음에 담아 보세요.",
          en: "Write one specific thing you are thankful for, then hold the person who was part of it in your heart for one minute.", zh: "具体写下一件感恩的事，并把参与那件事的人放在心里一分钟。", vi: "Viết cụ thể một điều bạn biết ơn, rồi giữ người đã cùng góp phần trong lòng một phút.", ja: "感謝したことを一つ具体的に書き、そのことに関わった人を1分間、心に置いてみてください。"
        },
        line: { ko: "감사는 적어 두면 다시 읽을 수 있는 마음이 돼요.", en: "Written down, gratitude becomes a page you can read again.", zh: "感恩写下来，就会成为可以再读的心。", vi: "Lòng biết ơn khi viết ra sẽ thành trang giấy để đọc lại.", ja: "感謝は書きとめておくと、読み返せる心になります。" },
        topic: "gratitude"
      },
      verse: "thanks",
      mystery: "joyful"
    },
    lost: {
      keywords: {
        ko: ["모르겠", "막막", "방향을", "방향이", "방향성", "선택을", "선택이", "선택해야", "선택할", "결정을", "결정해야", "결정하기", "결정할", "고민", "어떻게", "길을", "진로"],
        en: ["don't know", "lost", "stuck", "decide", "decision", "confused", "direction", "what to do"]
      },
      empathy: {
        ko: "어디로 가야 할지 모를 때는, 방향을 정하기 전에 마음을 먼저 쉬게 해야 해요. 답은 조용한 곳에서 들립니다.",
        en: "When you cannot see the way, rest the heart before choosing a direction. Answers are heard in quiet places.", zh: "不知该往哪里走的时候，在定方向之前先让心休息。答案会在安静的地方被听见。", vi: "Khi không thấy đường, hãy để lòng nghỉ trước khi chọn hướng. Câu trả lời được nghe trong nơi yên tĩnh.", ja: "どこへ行けばよいか分からないときは、方向を決める前に心を休ませましょう。答えは静かな場所で聴こえます。"
      },
      action: {
        ko: "오늘 결정할 것 하나를 잠시 미루고, 1분 동안 “주님, 길을 보여 주세요”만 반복해 보세요.",
        en: "Set one decision down for a moment, and for one minute repeat only: “Lord, show me the way.”", zh: "把今天要决定的一件事先放一放，一分钟只重复「主啊，请指路」。", vi: "Tạm gác một quyết định hôm nay, và trong một phút chỉ lặp lại: “Lạy Chúa, xin chỉ đường cho con.”", ja: "今日決めることを一つしばらく置いておき、1分間「主よ、道を示してください」だけを繰り返してみましょう。"
      },
      mind: {
        empathy: {
          ko: "어디로 가야 할지 모를 때는, 방향을 정하기 전에 마음을 먼저 쉬게 해야 해요. 답은 조용한 곳에서 들립니다.",
          en: "When you cannot see the way, rest the heart before choosing a direction. Answers are heard in quiet places.", zh: "不知该往哪里走的时候，在定方向之前先让心休息。答案会在安静的地方被听见。", vi: "Khi không thấy đường, hãy để lòng nghỉ trước khi chọn hướng. Câu trả lời được nghe trong nơi yên tĩnh.", ja: "どこへ行けばよいか分からないときは、方向を決める前に心を休ませましょう。答えは静かな場所で聴こえます。"
        },
        action: {
          ko: "오늘 결정할 것 하나를 잠시 미루고, 1분 동안 천천히 숨만 쉬어 보세요.",
          en: "Set one decision down for a moment, and for one minute do nothing but breathe slowly.", zh: "把今天要决定的一件事先放一放，一分钟只慢慢地呼吸。", vi: "Tạm gác một quyết định hôm nay, và trong một phút chỉ thở chậm.", ja: "今日決めることを一つしばらく置いておき、1分間ただゆっくり呼吸してみましょう。"
        },
        line: { ko: "길은 서두르지 않을 때 더 잘 보여요.", en: "The way shows itself better when you do not rush it.", zh: "不着急的时候，路看得更清楚。", vi: "Con đường hiện ra rõ hơn khi bạn không vội.", ja: "道は、急がないときにこそよく見えてきます。" },
        topic: "mindful"
      },
      verse: "trust",
      mystery: "luminous"
    },
    sad: {
      keywords: {
        ko: ["슬퍼", "슬프", "슬픔", "슬펐", "서러", "울고", "울었", "울어", "울면", "울음", "울먹", "울컥", "울적", "울보", "울 것", "울 거", "울 듯", "운다", "우울", "눈물", "마음이 아", "상처", "그리워", "그리운", "그립다", "그립습니다"],
        en: ["sad", "cry", "tears", "hurt", "grief", "depressed", "miss", "broken"]
      },
      empathy: {
        ko: "마음이 가라앉아 있네요. 슬픔은 약함이 아니라 사랑이 남긴 자리예요. 그 자리를 서둘러 지우지 않아도 됩니다.",
        en: "Your heart is low. Sadness is not weakness — it is the place love left behind. You do not have to erase it quickly.", zh: "心沉下去了。悲伤不是软弱，而是爱留下的位置。不必急着把它擦掉。", vi: "Lòng bạn đang trũng xuống. Buồn không phải yếu đuối — đó là chỗ tình yêu để lại. Bạn không cần xóa nó vội.", ja: "心が沈んでいますね。悲しみは弱さではなく、愛が残した場所です。その場所を急いで消さなくて大丈夫。"
      },
      action: {
        ko: "울컥하는 마음을 억지로 밀어내지 말고, 1분 동안 그대로 두고 기도해 보세요. “주님, 이 마음을 아십니다.”",
        en: "Do not push the feeling away. Hold it for one minute and pray: “Lord, you know this heart.”", zh: "不要硬把涌上来的心推开，一分钟就这样放着祈祷：「主啊，你知道这份心。」", vi: "Đừng đẩy cảm xúc dâng lên đi. Giữ nó một phút và nguyện: “Lạy Chúa, Chúa biết tấm lòng này.”", ja: "こみ上げる心を無理に押しのけず、1分そのままにして祈ってみましょう。「主よ、この心をご存じです。」"
      },
      mind: {
        empathy: {
          ko: "마음이 가라앉아 있네요. 슬픔은 약함이 아니라 사랑이 남긴 자리예요. 그 자리를 서둘러 지우지 않아도 됩니다.",
          en: "Your heart is low. Sadness is not weakness — it is the place love left behind. You do not have to erase it quickly.", zh: "心沉下去了。悲伤不是软弱，而是爱留下的位置。不必急着把它擦掉。", vi: "Lòng bạn đang trũng xuống. Buồn không phải yếu đuối — đó là chỗ tình yêu để lại. Bạn không cần xóa nó vội.", ja: "心地が沈んでいますね。悲しみは弱さではなく、愛が残した場所です。その場所を急いで消さなくて大丈夫。"
        },
        action: {
          ko: "울컥하는 마음을 억지로 밀어내지 말고, 1분 동안 그대로 두고 숨을 쉬어 보세요.",
          en: "Do not push the feeling away. Hold it for one minute and breathe.", zh: "不要硬把涌上来的心推开，一分钟就这样放着呼吸。", vi: "Đừng đẩy cảm xúc dâng lên đi. Giữ nó một phút và thở.", ja: "こみ上げる心を無理に押しのけず、1分そのままにして呼吸してみましょう。"
        },
        line: { ko: "슬픔에도 머물 시간이 필요해요.", en: "Sadness needs time to stay, too.", zh: "悲伤也需要停留的时间。", vi: "Buồn cũng cần thời gian để ở lại.", ja: "悲しみにも、とどまる時間が必要です。" },
        topic: "body"
      },
      verse: "hope",
      mystery: "glorious"
    },
    fallback: {
      keywords: { ko: [], en: [] },
      empathy: {
        ko: "이야기해 주셔서 고마워요. 지금 이 마음을 다 정리하지 않아도 괜찮아요. 함께 조용히 있어 볼게요.",
        en: "Thank you for telling me. You do not have to sort all of this out now — let's be quiet together for a moment.", zh: "谢谢你告诉我。现在不必把这份心都整理好。我们就一起安静待一会儿吧。", vi: "Cảm ơn bạn đã kể. Bạn không cần sắp xếp hết mọi thứ ngay bây giờ — chúng ta hãy cùng yên lặng một chút.", ja: "話してくださってありがとうございます。今この心を全部整理しなくて大丈夫。一緒に静かにすごしましょう。"
      },
      action: {
        ko: "1분 동안 숨을 세 번 천천히 쉬고, 지금 마음에 가장 남는 단어 하나를 골라 보세요. 그 단어를 기도에 담아 드리면 됩니다.",
        en: "Breathe slowly three times, then choose the one word that stays with you. Bring that word into prayer.", zh: "一分钟慢慢呼吸三次，然后挑一个此刻留在心里最久的词。把那个词放进祈祷里就好。", vi: "Thở chậm ba lần, rồi chọn một từ còn đọng lại nhất. Hãy đưa từ đó vào lời nguyện.", ja: "1分間ゆっくり三回呼吸し、今の心にいちばん残る言葉を一つ選んでみましょう。その言葉を祈りにのせればいいのです。"
      },
      mind: {
        empathy: {
          ko: "이야기해 주셔서 고마워요. 지금 이 마음을 다 정리하지 않아도 괜찮아요. 함께 조용히 있어 볼게요.",
          en: "Thank you for telling me. You do not have to sort all of this out now — let's be quiet together for a moment.", zh: "谢谢你告诉我。现在不必把这份心都整理好。我们就一起安静待一会儿吧。", vi: "Cảm ơn bạn đã kể. Bạn không cần sắp xếp hết mọi thứ ngay bây giờ — chúng ta hãy cùng yên lặng một chút.", ja: "話してくださってありがとうございます。今この心を全部整理しなくて大丈夫。一緒に静かにすごしましょう。"
        },
        action: {
          ko: "1분 동안 숨을 세 번 천천히 쉬고, 지금 마음에 가장 남는 단어 하나를 골라 보세요.",
          en: "Breathe slowly three times, then choose the one word that stays with you.", zh: "一分钟慢慢呼吸三次，然后挑一个此刻留在心里最久的词。", vi: "Thở chậm ba lần, rồi chọn một từ còn đọng lại nhất.", ja: "1分間ゆっくり三回呼吸し、今の心にいちばん残る言葉を一つ選んでみましょう。"
        },
        line: { ko: "설명되지 않는 마음도 그대로 두어도 괜찮아요.", en: "A feeling you cannot explain may simply be left as it is.", zh: "说不清的心，就那样放着也没关系。", vi: "Một cảm xúc không giải thích được cứ để nguyên cũng được.", ja: "説明できない心も、そのままにしておいて大丈夫です。" },
        topic: "breath"
      },
      verse: "stillness",
      mystery: "luminous"
    }
  };

  /* ------------------------------------------------------- 1-minute prayer */
  var MINUTE_PRAYER = {
    seconds: 60,
    steps: [
      {
        title: { ko: "숨을 고르기", en: "Breathe", zh: "调整呼吸", vi: "Hít thở", ja: "呼吸を整える" },
        text: {
          ko: "어깨의 힘을 풀고, 숨을 천천히 들이쉬고 내쉬어요. 지금 여기에 있는 것만으로 충분해요.",
          en: "Let your shoulders drop. Breathe in slowly, out slowly. Being here is already enough.", zh: "松开肩膀的力，慢慢吸气、慢慢呼气。只是在这里，就已经足够。", vi: "Thả lỏng vai, hít vào chậm, thở ra chậm. Ở đây thôi đã là đủ.", ja: "肩の力を抜き、ゆっくり吸って、ゆっくり吐きます。今ここにいるだけで十分です。"
        }
      },
      {
        title: { ko: "마음을 보여 드리기", en: "Show your heart", zh: "把心献给主", vi: "Dâng tâm lòng", ja: "心をお見せする" },
        text: {
          ko: "지금 마음에 있는 것을 있는 그대로 주님께 보여 드려요. 정리하지 않아도 괜찮아요.",
          en: "Show the Lord what is in your heart, exactly as it is. It does not need to be tidy.", zh: "把此刻心里的东西原样献给主。不必整理也没关系。", vi: "Dâng lên Chúa điều đang có trong lòng, đúng như nó là. Không cần sắp xếp gọn gàng.", ja: "今心にあるものを、そのまま主にお見せします。整理しなくて大丈夫です。"
        }
      },
      {
        title: { ko: "짧은 기도", en: "A short prayer", zh: "短暂的祈祷", vi: "Lời nguyện ngắn", ja: "短い祈り" },
        text: {
          ko: "“주님, 저를 도와주세요. 오늘 하루를 맡깁니다.” 마음속으로 세 번 천천히 반복해 보세요.",
          en: "“Lord, help me. I entrust this day to you.” Repeat it slowly, three times.", zh: "「主啊，请帮助我。今天一天都交托给你。」在心里慢慢重复三遍。", vi: "“Lạy Chúa, xin giúp con. Con trao ngày hôm nay cho Chúa.” Lặp lại chậm ba lần trong lòng.", ja: "「主よ、助けてください。今日一日をお任せします。」心の中でゆっくり三回繰り返してみましょう。"
        }
      },
      {
        title: { ko: "감사로 마무리", en: "Close with thanks", zh: "以感恩收尾", vi: "Kết thúc bằng lòng biết ơn", ja: "感謝で締める" },
        text: {
          ko: "오늘 감사한 것 하나를 떠올리며, 천천히 ‘아멘’으로 마무리해요.",
          en: "Hold one thing you are thankful for, and close slowly with “Amen.”", zh: "想起今天感恩的一件事，慢慢以「阿门」收尾。", vi: "Nhớ một điều bạn biết ơn hôm nay, và kết thúc thật chậm bằng “Amen.”", ja: "今日感謝したことを一つ思い浮かべ、ゆっくり「アーメン」で締めくくりましょう。"
        }
      }
    ],

    /* Four 15-second steps for each heart the home screen offers. The sheet
       picks the set that matches today's mood; the generic steps above stay as
       the fallback for a day with no mood chosen yet.  Tone: warm, Catholic,
       never "you must" — every prayer asks for help rather than demands it. */
    byMood: {
      tired: [
        {
          title: { ko: "숨 고르기", en: "Breathe", zh: "调整呼吸", vi: "Hít thở", ja: "呼吸を整える" },
          text: {
            ko: "어깨에 힘을 빼고 숨을 천천히 들이쉬고 내쉬어요. 오늘 여기까지 온 것만으로 충분히 애쓰셨어요.",
            en: "Let your shoulders drop and breathe in and out slowly. Getting here today was already a lot.", zh: "松开肩膀的力，慢慢吸气、慢慢呼气。今天能走到这里，已经足够努力了。", vi: "Thả lỏng vai, hít vào và thở ra chậm. Đến được đây hôm nay đã là rất nhiều.", ja: "肩の力を抜き、ゆっくり吸って吐きます。今日ここまで来ただけで、十分がんばりました。"
          }
        },
        {
          title: { ko: "지친 마음 그대로", en: "This tired heart", zh: "就这样带着疲惫的心", vi: "Tấm lòng mỏi mệt như nó đang là", ja: "疲れた心のまま" },
          text: {
            ko: "지금의 지침은 게을러서가 아니라 오래 견뎠기 때문이에요. 마음을 정리하지 않고 그대로 주님께 가져가요.",
            en: "This tiredness is not laziness — it is what long endurance feels like. Bring your heart to the Lord just as it is, without tidying it up.", zh: "此刻的疲惫不是因为懒，而是因为忍耐了很久。不必整理心，就这样带到主面前吧。", vi: "Mệt này không phải vì lười — mà vì đã chịu đựng lâu. Hãy mang tấm lòng đến với Chúa như nó đang là, không cần sắp xếp.", ja: "今の疲れは怠けているからではなく、長く耐えてきたからです。心を整えず、そのまま主のもとへ持っていきましょう。"
          }
        },
        {
          title: { ko: "짧은 기도", en: "A short prayer", zh: "短暂的祈祷", vi: "Lời nguyện ngắn", ja: "短い祈り" },
          text: {
            ko: "“주님, 오늘은 여기까지 했습니다. 남은 하루는 맡깁니다.” 마음속으로 두 번 천천히 반복해 보세요.",
            en: "“Lord, this is what I could do today. I place the rest in your hands.” Repeat it slowly, twice.", zh: "「主啊，今天做到这里了。剩下的一天交托给你。」在心里慢慢重复两遍。", vi: "“Lạy Chúa, hôm nay con làm được đến đây. Phần còn lại con trao cho Chúa.” Lặp lại chậm hai lần.", ja: "「主よ、今日はここまでしました。残りの一日をお任せします。」心の中でゆっくり二回繰り返してみましょう。"
          }
        },
        {
          title: { ko: "쉬게 하소서", en: "Rest", zh: "请让我安息", vi: "Xin cho con được nghỉ", ja: "休ませてください" },
          text: {
            ko: "“수고하고 무거운 짐 진 자들아 다 내게로 오너라”(마태오 11,28)를 떠올리며, 숨을 한 번 길게 내쉬고 ‘아멘’.",
            en: "Hold “Come to me, all you who are weary” (Matthew 11:28), breathe out once, long and slow, and close with “Amen.”", zh: "想起「凡劳苦和负重担的，你们都到我跟前来」（玛窦福音 11:28），长长呼一口气，说「阿门」。", vi: "Nhớ “hãy đến cùng tôi, tôi sẽ cho nghỉ ngơi bồi dưỡng” (Mátthêu 11,28), thở ra thật dài và kết thúc bằng “Amen”.", ja: "「疲れた者は、だれでもわたしのもとに来なさい」（マタイ 11:28）を思い浮かべ、長く息を吐いて「アーメン」。"
          }
        }
      ],
      anxious: [
        {
          title: { ko: "손 내려놓기", en: "Let your hands rest", zh: "把手放下", vi: "Buông tay xuống", ja: "手を下ろす" },
          text: {
            ko: "손바닥을 무릎에 얹고 4초 들이쉬고 6초 내쉬기를 세 번 해 보세요. 지금 이 순간, 나는 안전합니다.",
            en: "Rest your palms on your knees: breathe in for four, out for six, three times. Right now, in this moment, you are safe.", zh: "把手掌放在膝上，吸气4秒、呼气6秒，做三次。此刻，你是安全的。", vi: "Đặt lòng bàn tay lên đầu gối: hít vào 4 giây, thở ra 6 giây, ba lần. Ngay lúc này, bạn an toàn.", ja: "手のひらを膝に置き、4秒吸って6秒吐くのを三回。今この瞬間、あなたは安全です。"
          }
        },
        {
          title: { ko: "걱정 하나만", en: "Just one worry", zh: "只一个担忧", vi: "Chỉ một nỗi lo", ja: "心配を一つだけ" },
          text: {
            ko: "떠오르는 걱정 하나를 골라 마음속으로 이름을 붙여요. 아직 오지 않은 일을 미리 견디지 않아도 괜찮아요.",
            en: "Choose one worry and name it quietly. You do not have to live through what has not happened yet.", zh: "选一个浮现的担忧，在心里给它取个名字。不必提前承受还没发生的事。", vi: "Chọn một nỗi lo đang hiện lên và gọi tên nó trong lòng. Bạn không phải sống trước điều chưa xảy ra.", ja: "浮かんだ心配を一つ選び、心の中で名前をつけてみましょう。まだ起きていないことを先に耐えなくて大丈夫です。"
          }
        },
        {
          title: { ko: "짧은 기도", en: "A short prayer", zh: "短暂的祈祷", vi: "Lời nguyện ngắn", ja: "短い祈り" },
          text: {
            ko: "“주님, 제가 붙잡고 있는 이 걱정을 맡깁니다. 제 마음을 평화로 지켜 주세요.” 세 번 천천히.",
            en: "“Lord, I place this worry in your hands. Guard my heart with your peace.” Slowly, three times.", zh: "「主啊，我把正抓着的这个担忧交托给你。请以平安守护我的心。」慢慢念三遍。", vi: "“Lạy Chúa, con trao cho Chúa nỗi lo con đang giữ. Xin giữ lòng con trong bình an.” Chậm, ba lần.", ja: "「主よ、握りしめているこの心配をお任せします。私の心を平安で守ってください。」ゆっくり三回。"
          }
        },
        {
          title: { ko: "평화로 마무리", en: "Close in peace", zh: "以平安收尾", vi: "Kết thúc trong bình an", ja: "平和で締める" },
          text: {
            ko: "“아무것도 염려하지 말고…”(필리피 4,6-7)를 떠올리며 숨을 길게 내쉬고 ‘아멘’.",
            en: "Hold “Do not be anxious about anything” (Philippians 4:6-7), breathe out long, and close with “Amen.”", zh: "想起「你们什么也不要挂虑……」（斐理伯书 4:6-7），长长呼一口气，说「阿门」。", vi: "Nhớ “Anh em đừng lo lắng gì cả…” (Philípphê 4,6-7), thở ra thật dài và kết thúc bằng “Amen”.", ja: "「どんなことでも、思い煩うのはやめなさい…」（フィリピ 4:6-7）を思い浮かべ、長く息を吐いて「アーメン」。"
          }
        }
      ],
      calm: [
        {
          title: { ko: "지금 느끼기", en: "Notice now", zh: "感受此刻", vi: "Cảm nhận ngay lúc này", ja: "今を感じる" },
          text: {
            ko: "조용한 지금을 그대로 느껴 보세요. 서두르지 않아도 되는 시간이에요.",
            en: "Notice the quiet that is here. This is a time that does not need to be rushed.", zh: "就这样感受此刻的安静。这是不必着急的时间。", vi: "Hãy cảm nhận sự yên tĩnh ngay đây. Đây là thời gian không cần vội.", ja: "静かな今をそのまま感じてみましょう。急がなくていい時間です。"
          }
        },
        {
          title: { ko: "작은 선함 찾기", en: "One small good thing", zh: "找一件小小的好", vi: "Một điều tốt nhỏ", ja: "小さな善を見つける" },
          text: {
            ko: "오늘 나에게 좋았던 작은 것 하나를 떠올려요. 평온한 날은 발견하기에 좋은 날이에요.",
            en: "Name one small good thing from today. A calm day is a good day for noticing.", zh: "想起今天对自己好的一件小事。平静的日子，是适合发现的日子。", vi: "Nhớ một điều nhỏ tốt với bạn hôm nay. Ngày bình yên là ngày hợp để nhận ra.", ja: "今日自分によかった小さなことを一つ思い浮かべましょう。穏やかな日は、見つけるのに良い日です。"
          }
        },
        {
          title: { ko: "짧은 기도", en: "A short prayer", zh: "短暂的祈祷", vi: "Lời nguyện ngắn", ja: "短い祈り" },
          text: {
            ko: "“주님, 이 고요함을 주셔서 감사합니다. 이 마음을 오래 지켜 주세요.”",
            en: "“Lord, thank you for this quiet. Keep this heart steady.”", zh: "「主啊，谢谢你赐下这份安静。请长久守护这份心。」", vi: "“Lạy Chúa, con tạ ơn Chúa vì sự tĩnh lặng này. Xin giữ tấm lòng này bền vững.”", ja: "「主よ、この静けさをありがとうございます。この心を長く守ってください。」"
          }
        },
        {
          title: { ko: "나누며 마무리", en: "Close by sharing", zh: "分享着收尾", vi: "Kết thúc bằng chia sẻ", ja: "分かち合って締める" },
          text: {
            ko: "이 고요함이 필요한 한 사람을 떠올리며 축복하고, 천천히 ‘아멘’.",
            en: "Hold someone who needs this quiet too, bless them, and close slowly with “Amen.”", zh: "想起一位也需要这份安静的人，为他祝福，慢慢说「阿门」。", vi: "Nhớ một người cũng cần sự tĩnh lặng này, chúc lành cho họ và kết thúc thật chậm bằng “Amen”.", ja: "この静けさを必要としている一人を思い浮かべて祝福し、ゆっくり「アーメン」。"
          }
        }
      ],
      grateful: [
        {
          title: { ko: "숨으로 받기", en: "Receive with breath", zh: "用呼吸接受", vi: "Đón nhận bằng hơi thở", ja: "呼吸で受け取る" },
          text: {
            ko: "숨을 한 번 깊게 들이쉬고 내쉬며, 오늘 하루를 선물로 받아들여요.",
            en: "Breathe in deeply, breathe out, and receive today as a gift.", zh: "深深吸一口气再呼出，把今天一天当作礼物接受。", vi: "Hít vào sâu, thở ra, và đón nhận ngày hôm nay như một món quà.", ja: "深く息を吸って吐き、今日一日を贈りものとして受け取ります。"
          }
        },
        {
          title: { ko: "감사 하나 꺼내기", en: "Name one thanks", zh: "取出一件感恩", vi: "Nêu một điều biết ơn", ja: "感謝を一つ取り出す" },
          text: {
            ko: "지금 떠오르는 감사 하나를 소리 내어 말해 보세요. 감사는 말할수록 오래 남아요.",
            en: "Say one thing you are thankful for out loud. Gratitude lasts longer when it is spoken.", zh: "把此刻浮现的一件感恩说出口吧。感恩越说越留得久。", vi: "Nói thành tiếng một điều bạn biết ơn đang hiện lên. Lòng biết ơn nói ra thì ở lâu hơn.", ja: "今浮かんだ感謝を一つ、声に出して言ってみましょう。感謝は話すほど長く残ります。"
          }
        },
        {
          title: { ko: "짧은 기도", en: "A short prayer", zh: "短暂的祈祷", vi: "Lời nguyện ngắn", ja: "短い祈り" },
          text: {
            ko: "“주님, 이 기쁨을 주신 분이 당신임을 압니다. 감사합니다.” 두 번 천천히.",
            en: "“Lord, I know this joy came from you. Thank you.” Slowly, twice.", zh: "「主啊，我知道赐下这份喜乐的是你。谢谢你。」慢慢念两遍。", vi: "“Lạy Chúa, con biết chính Chúa đã ban niềm vui này. Con tạ ơn Chúa.” Chậm, hai lần.", ja: "「主よ、この喜びを与えてくださったのはあなただと分かります。ありがとうございます。」ゆっくり二回。"
          }
        },
        {
          title: { ko: "나눔으로 마무리", en: "Close by sharing", zh: "以分享收尾", vi: "Kết thúc bằng chia sẻ", ja: "分かち合って締める" },
          text: {
            ko: "그 감사에 함께한 사람 한 명을 떠올리며 축복하고 ‘아멘’.",
            en: "Remember one person who was part of it, bless them, and close with “Amen.”", zh: "想起一位参与那份感恩的人，为他祝福，说「阿门」。", vi: "Nhớ một người đã cùng góp phần, chúc lành cho họ và kết thúc bằng “Amen”.", ja: "その感謝に一緒に関わった人を一人思い浮かべて祝福し、「アーメン」。"
          }
        }
      ],
      lonely: [
        {
          title: { ko: "곁을 느끼기", en: "Feel the company", zh: "感受身旁的陪伴", vi: "Cảm nhận sự đồng hành", ja: "そばを感じる" },
          text: {
            ko: "한 손을 가슴에 얹고 숨을 천천히 쉬어요. 이 자리에 혼자 있는 것이 아니에요.",
            en: "Rest one hand on your heart and breathe slowly. You are not alone in this place.", zh: "把一只手放在胸口，慢慢呼吸。在这个地方，你不是一个人。", vi: "Đặt một tay lên ngực và thở chậm. Bạn không một mình ở nơi này.", ja: "片手を胸に当てて、ゆっくり呼吸します。この場所に一人でいるのではありません。"
          }
        },
        {
          title: { ko: "비어 있는 마음", en: "The empty feeling", zh: "空空的心", vi: "Tấm lòng trống", ja: "空っぽの心" },
          text: {
            ko: "빈 느낌을 억지로 채우지 않아요. 외로움은 사랑할 곳이 있다는 신호예요.",
            en: "You do not have to fill the emptiness by force. Loneliness is a sign that your heart has love to give.", zh: "不必硬去填满空的感觉。孤单是心里还有爱要送出去的信号。", vi: "Bạn không cần lấp đầy khoảng trống bằng sức. Cô đơn là dấu hiệu lòng còn thương yêu để trao.", ja: "空しさを無理に埋めなくて大丈夫。さびしさは、愛を注ぐ先があるという合図です。"
          }
        },
        {
          title: { ko: "짧은 기도", en: "A short prayer", zh: "短暂的祈祷", vi: "Lời nguyện ngắn", ja: "短い祈り" },
          text: {
            ko: "“주님, 제 곁에 계신 것을 알게 해 주세요. 이 시간을 함께해 주세요.”",
            en: "“Lord, let me know you are beside me. Stay with me now.”", zh: "「主啊，请让我知道你就在我身边。请陪我这一段时间。」", vi: "“Lạy Chúa, xin cho con biết Chúa ở bên con. Xin ở cùng con lúc này.”", ja: "「主よ、そばにいてくださることを知らせてください。この時間をともにしてください。」"
          }
        },
        {
          title: { ko: "한 사람 떠올리기", en: "One person", zh: "想起一个人", vi: "Nhớ một người", ja: "一人を思い浮かべる" },
          text: {
            ko: "떠오르는 한 사람을 위해 짧게 기도하고, “주님은 마음이 꺾인 이들에게 가까이 계시고”(시편 34,19)로 마무리해요.",
            en: "Pray briefly for one person who comes to mind, and close with “The Lord is close to the brokenhearted” (Psalm 34:18).", zh: "为浮现的一个人简短祈祷，并以「上主亲近心灵破碎的人」（圣咏 34:19）收尾。", vi: "Cầu nguyện ngắn cho một người đang hiện lên, và kết thúc bằng “Chúa gần gũi những tấm lòng tan vỡ” (Thánh Vịnh 34,19).", ja: "浮かんだ一人のために短く祈り、「主は打ち砕かれた心に近くいらっしゃい」（詩編 34:19）で締めくくりましょう。"
          }
        }
      ],
      joyful: [
        {
          title: { ko: "기쁨에 머물기", en: "Stay with the joy", zh: "停留在喜乐里", vi: "Ở lại với niềm vui", ja: "喜びにとどまる" },
          text: {
            ko: "오늘 웃음이 났던 순간을 하나 떠올리며 숨을 천천히 쉬어요.",
            en: "Remember one moment today when you smiled, and breathe slowly.", zh: "想起今天笑出来的一个瞬间，慢慢呼吸。", vi: "Nhớ một khoảnh khắc hôm nay bạn đã mỉm cười, và thở chậm.", ja: "今日笑った瞬間を一つ思い浮かべ、ゆっくり呼吸しましょう。"
          }
        },
        {
          title: { ko: "기쁨의 출처", en: "Where it came from", zh: "喜乐的来源", vi: "Niềm vui đến từ đâu", ja: "喜びの出どころ" },
          text: {
            ko: "이 기쁨이 어디서 왔는지 잠깐 생각해 봐요. 혼자 만든 것이 아닐 수도 있어요.",
            en: "Wonder for a moment where this joy came from. You may not have made it alone.", zh: "想一想这份喜乐从哪里来。也许不全是你一个人做成的。", vi: "Nghĩ một chút xem niềm vui này đến từ đâu. Có thể không chỉ do bạn một mình tạo nên.", ja: "この喜びがどこから来たのか、少し考えてみましょう。一人で作ったものではないかもしれません。"
          }
        },
        {
          title: { ko: "짧은 기도", en: "A short prayer", zh: "短暂的祈祷", vi: "Lời nguyện ngắn", ja: "短い祈り" },
          text: {
            ko: "“주님, 이 기쁨을 주셔서 감사합니다. 이 마음을 오래 간직하게 도와주세요.”",
            en: "“Lord, thank you for this joy. Help me keep it.”", zh: "「主啊，谢谢你赐下这份喜乐。请帮我长久珍藏这份心。」", vi: "“Lạy Chúa, con tạ ơn Chúa vì niềm vui này. Xin giúp con giữ mãi tấm lòng này.”", ja: "「主よ、この喜びをありがとうございます。この心を長く抱いていられるよう助けてください。」"
          }
        },
        {
          title: { ko: "나눔으로 마무리", en: "Close by sharing", zh: "以分享收尾", vi: "Kết thúc bằng chia sẻ", ja: "分かち合って締める" },
          text: {
            ko: "그 기쁨을 나눌 한 사람을 떠올리며 축복하고 ‘아멘’.",
            en: "Think of one person to share it with, bless them, and close with “Amen.”", zh: "想起一位可以分享这份喜乐的人，为他祝福，说「阿门」。", vi: "Nghĩ đến một người để chia sẻ niềm vui này, chúc lành cho họ và kết thúc bằng “Amen”.", ja: "この喜びを分かち合える人を一人思い浮かべて祝福し、「アーメン」。"
          }
        }
      ]
    }
  };

  /* -------------------------------------------------- 1-minute breathing */
  /* The mind-care mode's minute: no scripture and no prayer, only the body,
     the breath and one kind sentence to oneself. Same sixty seconds and the
     same four-step rhythm as the prayer, so the sheet feels like the app. */
  var MINDFUL_MINUTE = {
    seconds: 60,
    steps: [
      {
        title: { ko: "자리 잡기", en: "Settle in", zh: "安顿下来", vi: "Ổn định chỗ ngồi", ja: "居場所をつくる" },
        text: {
          ko: "의자에 편하게 앉아 발바닥을 바닥에 두고, 어깨의 힘을 천천히 빼 보세요. 지금 여기에 있는 것만으로 충분해요.",
          en: "Sit comfortably, rest your feet on the floor, and let your shoulders drop. Being here is already enough.", zh: "舒服地坐在椅子上，脚掌放在地面，慢慢松开肩膀的力。只是在这里，就已经足够。", vi: "Ngồi thoải mái, đặt bàn chân trên sàn, và thả lỏng vai. Ở đây thôi đã là đủ.", ja: "椅子に楽に座り、足の裏を床に置き、肩の力をゆっくり抜いてみましょう。今ここにいるだけで十分です。"
        }
      },
      {
        title: { ko: "숨 알아차리기", en: "Notice the breath", zh: "觉察呼吸", vi: "Nhận biết hơi thở", ja: "呼吸に気づく" },
        text: {
          ko: "코로 천천히 들이쉬고, 조금 길게 내쉬어요. 숨이 들어오고 나가는 감각에만 마음을 두어 보세요.",
          en: "Breathe in slowly through your nose, and out a little longer. Keep your attention on the breath coming and going.", zh: "用鼻子慢慢吸气，稍微长长地呼出。只把心安放在气息进出的感觉上。", vi: "Hít vào chậm bằng mũi, thở ra dài hơn một chút. Chỉ để tâm vào cảm giác hơi thở vào ra.", ja: "鼻からゆっくり吸い、少し長く吐きます。息が入って出ていく感覚だけに心を置いてみましょう。"
        }
      },
      {
        title: { ko: "몸의 감각", en: "Feel the body", zh: "身体的感觉", vi: "Cảm giác cơ thể", ja: "体の感覚" },
        text: {
          ko: "손바닥과 발바닥에서 느껴지는 온기를 알아차려요. 생각이 흘러가면, 다시 숨으로 돌아오면 됩니다.",
          en: "Notice the warmth in your palms and the soles of your feet. When thoughts drift, just come back to the breath.", zh: "觉察手掌和脚底传来的温度。念头飘走了，再回到呼吸就好。", vi: "Nhận ra hơi ấm nơi lòng bàn tay và bàn chân. Khi ý nghĩ trôi đi, chỉ cần quay lại với hơi thở.", ja: "手のひらと足の裏から感じる温もりに気づきます。考えが流れていったら、また呼吸に戻ればいいのです。"
        }
      },
      {
        title: { ko: "한마디 건네기", en: "One kind word", zh: "说一句话", vi: "Nói một lời", ja: "ひとことかける" },
        text: {
          ko: "지금 내 마음에 ‘잘하고 있어요’라고 한마디 건네고, 천천히 눈을 떠 보세요.",
          en: "Say to yourself, “you are doing fine,” and open your eyes slowly.", zh: "对此刻的自己说一句「你做得很好」，然后慢慢睁开眼睛。", vi: "Nói với mình: “Bạn đang làm tốt,” rồi từ từ mở mắt.", ja: "今の自分に「よくやっていますよ」とひとことかけて、ゆっくり目を開けてみましょう。"
        }
      }
    ]
  };

  /* ------------------------------------------------------ meditation mode */
  /* Four things to rest on, and the 4-2-6 rhythm the breathing guide follows:
     the dot climbs a side, crosses the top, and comes back down — up on the
     in-breath, level on the hold, down on the out-breath. Twelve seconds a
     breath, so the count is the same whether the reader is on a Korean phone
     or an English one. */
  var MEDITATION = {
    cycle: { inhale: 4, hold: 2, exhale: 6 },
    durations: [3, 5, 10],
    defaultDuration: 3,
    topics: [
      { key: "breath", label: "med.topic.breath", guide: "med.guide.breath" },
      { key: "mindful", label: "med.topic.mindful", guide: "med.guide.mindful" },
      { key: "body", label: "med.topic.body", guide: "med.guide.body" },
      { key: "gratitude", label: "med.topic.gratitude", guide: "med.guide.gratitude" }
    ]
  };

  /* -------------------------------------------------------- Heart challenges
     Three lengths of the same daily promise. Joining costs nothing, so there is
     no stake and no payment: the only number that matters is the completion
     bonus, paid in the app's own Soul Point. It is fixed here so the card, the
     claim and the SP wallet can never disagree about it — one week of daily
     check-ins finishes at +100 SP, two weeks at +250, one month at +600. */
  var CHALLENGES = [
    {
      id: "week", days: 7, emoji: "🌱", sp: 100,
      name: { ko: "1주 작은 마음 챌린지", en: "1-Week Small Heart", zh: "1周小小心灵挑战", vi: "Thử thách tâm hồn nhỏ 1 tuần", ja: "1週間の小さな心チャレンジ" },
      desc: { ko: "일주일 동안 하루 한 번, 작은 루틴 하나.",
        en: "One small routine a day for a week.", zh: "一周里，每天一次，一个小小的习惯。", vi: "Một thói quen nhỏ mỗi ngày, trong một tuần.", ja: "一週間、一日一回、小さな習慣を一つ。" }
    },
    {
      id: "fortnight", days: 14, emoji: "🌿", sp: 250,
      name: { ko: "2주 깊은 호흡 챌린지", en: "2-Week Deep Breath", zh: "2周深呼吸挑战", vi: "Thử thách hơi thở sâu 2 tuần", ja: "2週間の深い呼吸チャレンジ" },
      desc: { ko: "보름 동안 호흡을 깊게, 하루를 천천히.",
        en: "Two weeks of deeper breath and slower days.", zh: "半个月里，呼吸更深，日子更慢。", vi: "Nửa tháng thở sâu hơn, ngày chậm hơn.", ja: "半月のあいだ、呼吸を深く、一日をゆっくり。" }
    },
    {
      id: "month", days: 30, emoji: "🌳", sp: 600,
      name: { ko: "한 달 라이프 케어 챌린지", en: "One-Month Life Care", zh: "一个月生活照护挑战", vi: "Thử thách chăm sóc đời sống một tháng", ja: "1か月のライフケアチャレンジ" },
      desc: { ko: "한 달 동안 삶의 리듬을 함께 돌봐요.",
        en: "A whole month of caring for the rhythm of your life.", zh: "一个月里，一起照护生活的节奏。", vi: "Cả một tháng cùng chăm sóc nhịp sống của bạn.", ja: "一か月間、暮らしのリズムを一緒にケアします。" }
    }
  ];

  /* ------------------------------------------------------ Gem pins & cards
     Three tiers of the same promise: finish a free challenge and the pin you
     wear moves up one stone. GP comes with the week, Ruby with the fortnight,
     Diamond with the month; each one also hands over one theme card of the
     reader's choosing. `code` is the prefix of a card's serial (#GP-001), and
     `sp` is the completion bonus the challenge itself already pays — printed
     here too so the pin card and the challenge card can never disagree. */
  var GEM_PINS = [
    {
      key: "gp", code: "GP", challenge: "week", days: 7, sp: 100,
      name: { ko: "GP (골드 핀)", en: "GP (Gold Pin)", zh: "GP（金徽章）", vi: "GP (Huy hiệu Vàng)", ja: "GP（ゴールドピン）" },
      short: { ko: "골드", en: "Gold", zh: "金", vi: "Vàng", ja: "ゴールド" }
    },
    {
      key: "ruby", code: "RUBY", challenge: "fortnight", days: 14, sp: 250,
      name: { ko: "루비 핀", en: "Ruby Pin", zh: "红宝石徽章", vi: "Huy hiệu Hồng ngọc", ja: "ルビーピン" },
      short: { ko: "루비", en: "Ruby", zh: "红宝石", vi: "Hồng ngọc", ja: "ルビー" }
    },
    {
      key: "diamond", code: "DIA", challenge: "month", days: 30, sp: 600,
      name: { ko: "다이아 핀", en: "Diamond Pin", zh: "钻石徽章", vi: "Huy hiệu Kim cương", ja: "ダイヤモンドピン" },
      short: { ko: "다이아", en: "Diamond", zh: "钻石", vi: "Kim cương", ja: "ダイヤ" }
    }
  ];

  /* The themes a gem pin opens — eight of them (2026-12-14). Both modes read
     the same set: the Catholic card carries a verse already verified in VERSES
     plus one line of meditation, while the mind-care card carries an original
     warm line and a breathing line. `boosterAct` is the act a held card tops up (+5 SP, once a
     day, see app.js); `booster` is the sentence printed on the card. */
  var THEME_CARDS = [
    {
      key: "peace", verse: "peace", boosterAct: "practice",
      img: "assets/cards/peace.jpg",
      name: { ko: "평안", en: "Peace", zh: "平安", vi: "Bình an", ja: "平和" },
      subtitle: { ko: "숨을 고르는 마음", en: "A heart that breathes", zh: "让呼吸平定的心", vi: "Một trái tim biết thở", ja: "息を整える心" },
      meditation: {
        ko: "오늘의 염려를 잠시 내려놓아요. 숨을 쉬는 이 순간에도 평화는 이미 가까이 있어요.",
        en: "Set today's worries down for a moment. Even in this one breath, peace is already near.",
        zh: "把今天的忧虑暂时放下。就在这一口呼吸里，平安已经靠近。",
        vi: "Hãy tạm đặt những lo lắng hôm nay xuống. Ngay trong hơi thở này, bình an đã ở rất gần.",
        ja: "今日の思い煩いを、しばらく置いてみましょう。この一呼吸の中にも、平和はもう近くにあります。"
      },
      mindLine: {
        ko: "지금 이 호흡 한 번이면 충분해요. 마음의 소란은 잠시 쉬어 갈 수 있어요.",
        en: "One breath, right now, is enough. The noise in your mind can rest a while.",
        zh: "此刻这一次呼吸就够了。心里的喧闹可以暂时休息。",
        vi: "Chỉ một hơi thở ngay lúc này là đủ. Sự ồn ào trong tâm trí có thể nghỉ một lát.",
        ja: "いまのこの一呼吸で十分です。心のざわめきは、少し休んでいい。"
      },
      breath: {
        ko: "들이쉬며 4초 · 멈추며 2초 · 내쉬며 6초",
        en: "In 4 · hold 2 · out 6",
        zh: "吸气 4 秒 · 停留 2 秒 · 呼气 6 秒",
        vi: "Hít 4 giây · giữ 2 giây · thở ra 6 giây",
        ja: "吸う4秒・止める2秒・吐く6秒"
      },
      booster: {
        ko: "기도·명상·호흡을 마치면 +5 SP",
        en: "Finish a prayer, sit or breath: +5 SP",
        zh: "完成祈祷、冥想或呼吸 +5 SP",
        vi: "Hoàn thành cầu nguyện, thiền hoặc thở: +5 SP",
        ja: "祈り・瞑想・呼吸を終えると +5 SP"
      }
    },
    {
      key: "gratitude", verse: "thanks", boosterAct: "journal",
      img: "assets/cards/gratitude.jpg",
      name: { ko: "감사", en: "Gratitude", zh: "感恩", vi: "Biết ơn", ja: "感謝" },
      subtitle: { ko: "받은 것을 세는 마음", en: "A heart that counts gifts", zh: "细数所获的心", vi: "Một trái tim biết đếm ơn", ja: "いただいたものを数える心" },
      meditation: {
        ko: "오늘 주어진 작은 것들을 하나씩 세어 봐요. 감사는 없는 것을 채우는 대신, 있는 것을 보게 해요.",
        en: "Count the small things today gave you, one by one. Gratitude doesn't fill what is missing — it lets you see what is here.",
        zh: "把今天得到的小事一一数一数。感恩不是填补缺少的，而是让你看见已有的。",
        vi: "Hãy đếm từng điều nhỏ bé hôm nay mang đến. Biết ơn không lấp đầy điều thiếu, mà giúp bạn thấy điều đang có.",
        ja: "今日与えられた小さなものを、ひとつずつ数えてみましょう。感謝は足りないものを埋めるのではなく、あるものを見せてくれます。"
      },
      mindLine: {
        ko: "오늘 하루에도 내게 남은 다정한 것들이 있어요. 그중 하나만 떠올려 봐요.",
        en: "Even today, something kind was left with you. Think of just one.",
        zh: "今天也留下了温柔的片刻。只想其中的一个就好。",
        vi: "Ngay hôm nay cũng có điều dịu dàng còn lại bên bạn. Chỉ cần nhớ một điều thôi.",
        ja: "今日にも、やさしいものが残っています。そのうちのひとつだけ思い出してみましょう。"
      },
      breath: {
        ko: "들이쉬며 '받았습니다' · 내쉬며 '감사합니다'",
        en: "In: “I received.” Out: “Thank you.”",
        zh: "吸气时说「我领受了」· 呼气时说「谢谢」",
        vi: "Hít vào: “Con đã nhận.” Thở ra: “Con biết ơn.”",
        ja: "吸って「いただきました」・吐いて「ありがとうございます」"
      },
      booster: {
        ko: "감사 기록을 남기면 +5 SP",
        en: "Write a gratitude note: +5 SP",
        zh: "写下感恩记录 +5 SP",
        vi: "Ghi lại lòng biết ơn: +5 SP",
        ja: "感謝の記録を残すと +5 SP"
      }
    },
    {
      key: "comfort", verse: "lonely", boosterAct: "word",
      img: "assets/cards/comfort.jpg",
      name: { ko: "위로", en: "Comfort", zh: "安慰", vi: "An ủi", ja: "慰め" },
      subtitle: { ko: "상한 마음을 안는 마음", en: "A heart that holds the wounded", zh: "拥抱受伤的心", vi: "Một trái tim ôm lấy nỗi đau", ja: "傷ついた心を抱く心" },
      meditation: {
        ko: "지금 힘든 마음 그대로도 괜찮아요. 상한 마음 곁에 주님은 더 가까이 계세요.",
        en: "It's all right to feel exactly what you feel now. The Lord is closest to the brokenhearted.",
        zh: "此刻的心情原样就好。上主最亲近心灵破碎的人。",
        vi: "Cứ để lòng mình như hiện tại cũng được. Chúa ở gần nhất bên những tâm hồn tan vỡ.",
        ja: "いまの苦しい気持ちのままで大丈夫。砕かれた心のそばに、主はもっとも近くおられます。"
      },
      mindLine: {
        ko: "잘하고 있어요. 오늘은 스스로에게 조금 더 다정해도 괜찮은 날이에요.",
        en: "You're doing well. Today is a day you may be a little kinder to yourself.",
        zh: "你已经做得很好。今天也可以对自己再温柔一点。",
        vi: "Bạn đang làm tốt rồi. Hôm nay, hãy dịu dàng với chính mình hơn một chút.",
        ja: "よくやっています。今日は自分にもう少しやさしくていい日です。"
      },
      breath: {
        ko: "내쉬는 숨마다 어깨의 힘을 조금씩 내려놓아요",
        en: "With each exhale, let your shoulders drop a little",
        zh: "每一次呼气，让肩膀的力量松开一点",
        vi: "Mỗi lần thở ra, hãy buông lỏng vai một chút",
        ja: "吐くたびに、肩の力を少しずつゆるめましょう"
      },
      booster: {
        ko: "오늘의 말씀·한 줄을 읽으면 +5 SP",
        en: "Read today's word or line: +5 SP",
        zh: "读今日圣言或一句话 +5 SP",
        vi: "Đọc lời hôm nay hoặc một câu: +5 SP",
        ja: "今日のみことば・一行を読むと +5 SP"
      }
    },
    {
      key: "hope", verse: "hope", boosterAct: "attend",
      img: "assets/cards/hope.jpg",
      name: { ko: "희망", en: "Hope", zh: "希望", vi: "Hy vọng", ja: "希望" },
      subtitle: { ko: "내일을 기다리는 마음", en: "A heart that waits for tomorrow", zh: "等待明天的心", vi: "Một trái tim chờ ngày mai", ja: "明日を待つ心" },
      meditation: {
        ko: "지금의 수고가 헛되지 않아요. 때가 되면 반드시 거둘 날이 와요.",
        en: "What you do now is not wasted. When the time comes, you will surely reap.",
        zh: "现在的辛劳不会白费。时候到了，必有收获的一天。",
        vi: "Công sức bây giờ không uổng đâu. Đến mùa, chắc chắn sẽ có ngày gặt hái.",
        ja: "いまの労苦はむだになりません。時が来れば、必ず刈り取る日が来ます。"
      },
      mindLine: {
        ko: "오늘 심은 작은 씨앗 하나가 내일의 나를 조금 다르게 만들어요.",
        en: "One small seed planted today changes tomorrow's you a little.",
        zh: "今天种下的一颗小种子，会让明天的你有些不同。",
        vi: "Một hạt nhỏ gieo hôm nay sẽ khiến bạn của ngày mai khác đi một chút.",
        ja: "今日まいた小さな種ひとつが、明日のあなたを少し変えます。"
      },
      breath: {
        ko: "천천히 마시고, 길게 내쉬어요 — 심장이 쉬어 가도록",
        en: "Breathe in slowly, out long — let your heart rest",
        zh: "慢慢吸气，长长呼气——让心休息一下",
        vi: "Hít chậm, thở ra dài — để trái tim được nghỉ",
        ja: "ゆっくり吸って、長く吐く——心が休めるように"
      },
      booster: {
        ko: "매일 출석하면 +5 SP",
        en: "Daily check-in: +5 SP",
        zh: "每日签到 +5 SP",
        vi: "Điểm danh mỗi ngày: +5 SP",
        ja: "毎日の出席で +5 SP"
      }
    },
    {
      key: "courage", verse: "courage", boosterAct: "challenge",
      img: "assets/cards/courage.jpg",
      name: { ko: "용기", en: "Courage", zh: "勇气", vi: "Can đảm", ja: "勇気" },
      subtitle: { ko: "한 걸음 내딛는 마음", en: "A heart that takes one step", zh: "迈出一步的心", vi: "Một trái tim bước tới", ja: "一歩を踏み出す心" },
      meditation: {
        ko: "두려움은 사라지지 않아도 괜찮아요. 두려운 마음으로도 한 걸음은 내딛을 수 있어요.",
        en: "Fear doesn't have to disappear. You can still take one step while you feel it.",
        zh: "害怕不必消失。即使心里害怕，也能迈出一步。",
        vi: "Không cần nỗi sợ phải biến mất. Vẫn có thể bước một bước dù đang sợ.",
        ja: "恐れが消えなくても大丈夫。怖いままでも、一歩は踏み出せます。"
      },
      mindLine: {
        ko: "한 걸음만 떼어 봐요. 여기까지 온 내가 오늘의 증거예요.",
        en: "Just one step. That you came this far is proof enough for today.",
        zh: "只迈一步就好。走到这里的你，就是今天的证明。",
        vi: "Chỉ một bước thôi. Việc bạn đã đến đây là bằng chứng của hôm nay.",
        ja: "一歩だけでいい。ここまで来たことが、今日の証です。"
      },
      breath: {
        ko: "들이쉬며 '나는 할 수 있어요' · 내쉬며 '한 걸음이면 충분해요'",
        en: "In: “I can.” Out: “One step is enough.”",
        zh: "吸气时说「我可以」· 呼气时说「一步就够」",
        vi: "Hít vào: “Con có thể.” Thở ra: “Một bước là đủ.”",
        ja: "吸って「できる」・吐いて「一歩で十分」"
      },
      booster: {
        ko: "챌린지 하루 인증 시 +5 SP",
        en: "Each challenge check-in: +5 SP",
        zh: "挑战每日打卡 +5 SP",
        vi: "Điểm danh thử thách mỗi ngày: +5 SP",
        ja: "チャレンジの毎日チェックインで +5 SP"
      }
    },
    /* 기쁨 · 사랑 · 인내 (2026-12-14): the reader asked the cards to hold more
       of a person's states than five, so the shelf carries eight — the five it
       had and these three, each with its own painting, verse and warm line. */
    {
      key: "joy", verse: "joy", boosterAct: "attend",
      img: "assets/cards/joy.jpg",
      name: { ko: "기쁨", en: "Joy", zh: "喜乐", vi: "Vui mừng", ja: "喜び" },
      subtitle: { ko: "웃음이 피어나는 마음", en: "A heart in bloom", zh: "绽放笑容的心", vi: "Một trái tim nở nụ cười", ja: "笑みが花ひらく心" },
      meditation: {
        ko: "오늘의 작은 기쁨을 하나 찾아봐요. 기쁨은 크지 않아도 마음에 오래 남아요.",
        en: "Find one small joy today. It doesn't have to be big to stay with you for a long time.",
        zh: "今天找一件小小的喜乐吧。喜乐不必很大，也能在心里留很久。",
        vi: "Hãy tìm một niềm vui nhỏ hôm nay. Niềm vui không cần lớn cũng ở lại rất lâu.",
        ja: "今日の小さな喜びをひとつ見つけてみましょう。大きくなくても、長く心に残ります。"
      },
      mindLine: {
        ko: "오늘 웃음이 났던 순간을 하나 떠올려 봐요. 그 작은 빛이 하루를 데워 줘요.",
        en: "Think of one moment today that made you smile. That small light warms the whole day.",
        zh: "想一想今天让你笑的一刻。那点小小的光，会暖一整天。",
        vi: "Hãy nhớ một khoảnh khắc hôm nay khiến bạn mỉm cười. Chút sáng nhỏ ấy sưởi ấm cả ngày.",
        ja: "今日、笑った瞬間をひとつ思い出してみましょう。その小さな光が一日をあたためます。"
      },
      breath: {
        ko: "들이쉬며 '기쁨을' · 내쉬며 '나누어요'",
        en: "In: “Joy.” Out: “I share it.”",
        zh: "吸气时说「喜乐」· 呼气时说「分享」",
        vi: "Hít vào: “Niềm vui.” Thở ra: “Con chia sẻ.”",
        ja: "吸って「喜び」・吐いて「分かち合う」"
      },
      booster: {
        ko: "매일 출석하면 +5 SP",
        en: "Show up each day: +5 SP",
        zh: "每天出席 +5 SP",
        vi: "Điểm danh mỗi ngày: +5 SP",
        ja: "毎日出席すると +5 SP"
      }
    },
    {
      key: "love", verse: "love", boosterAct: "journal",
      img: "assets/cards/love.jpg",
      name: { ko: "사랑", en: "Love", zh: "爱", vi: "Yêu thương", ja: "愛" },
      subtitle: { ko: "마음을 건네는 마음", en: "A heart that hands itself over", zh: "把心交出去的心", vi: "Một trái tim trao đi", ja: "心を手わたす心" },
      meditation: {
        ko: "오늘 마음이 머무는 곳을 하나 적어 봐요. 사랑은 적어 두면 더 또렷해져요.",
        en: "Write down one place your heart rested today. Love grows clearer when you name it.",
        zh: "写下今天心停留的一处。爱写下来，会更清楚。",
        vi: "Hãy viết ra một nơi lòng bạn dừng lại hôm nay. Tình yêu rõ hơn khi được gọi tên.",
        ja: "今日、心がとどまった場所をひとつ書いてみましょう。愛は書きとめると、もっとはっきりします。"
      },
      mindLine: {
        ko: "고마운 사람 하나를 떠올려 봐요. 그 마음이 내 안에서도 자라고 있어요.",
        en: "Think of one person you're grateful for. That love is growing in you too.",
        zh: "想一个你感谢的人。那份爱也在你心里生长。",
        vi: "Hãy nghĩ đến một người bạn biết ơn. Tình yêu ấy cũng đang lớn lên trong bạn.",
        ja: "ありがとうを伝えたい人をひとり思い出しましょう。その愛は、あなたの中でも育っています。"
      },
      breath: {
        ko: "들이쉬며 '사랑받고 있어요' · 내쉬며 '사랑하고 있어요'",
        en: "In: “I am loved.” Out: “I love.”",
        zh: "吸气时说「我被爱着」· 呼气时说「我在爱着」",
        vi: "Hít vào: “Con được yêu.” Thở ra: “Con yêu thương.”",
        ja: "吸って「愛されています」・吐いて「愛しています」"
      },
      booster: {
        ko: "감사 기록을 남기면 +5 SP",
        en: "Write a gratitude note: +5 SP",
        zh: "写下感恩记录 +5 SP",
        vi: "Viết một lời biết ơn: +5 SP",
        ja: "感謝の記録を残すと +5 SP"
      }
    },
    {
      key: "patience", verse: "patience", boosterAct: "practice",
      img: "assets/cards/patience.jpg",
      name: { ko: "인내", en: "Patience", zh: "忍耐", vi: "Kiên nhẫn", ja: "忍耐" },
      subtitle: { ko: "기다림을 견디는 마음", en: "A heart that waits well", zh: "守候等待的心", vi: "Một trái tim biết chờ", ja: "待つことを耐える心" },
      meditation: {
        ko: "아직 오지 않은 것을 재촉하지 않아요. 기다리는 동안에도 마음은 자라고 있어요.",
        en: "Don't hurry what hasn't come yet. Your heart is growing while you wait.",
        zh: "不必催促还没到来的事。等待的时候，心也在生长。",
        vi: "Đừng thúc giục điều chưa đến. Trong lúc chờ, lòng bạn vẫn đang lớn lên.",
        ja: "まだ来ないものを急がせなくて大丈夫。待つあいだにも、心は育っています。"
      },
      mindLine: {
        ko: "오늘은 여기까지 해도 충분해요. 천천히 가는 것도 가는 거예요.",
        en: "Getting this far today is enough. Going slowly is still going.",
        zh: "今天做到这里就够了。慢慢走，也是在走。",
        vi: "Hôm nay đi được đến đây là đủ. Đi chậm vẫn là đi.",
        ja: "今日はここまでで十分です。ゆっくり行くのも、行くことです。"
      },
      breath: {
        ko: "들이쉬며 4초 · 멈추며 2초 · 내쉬며 6초를 세 번",
        en: "In 4 · hold 2 · out 6, three times",
        zh: "吸气 4 秒 · 停留 2 秒 · 呼气 6 秒，重复三次",
        vi: "Hít 4 giây · giữ 2 giây · thở ra 6 giây, ba lần",
        ja: "吸う4秒・止める2秒・吐く6秒を三回"
      },
      booster: {
        ko: "기도·명상·호흡을 마치면 +5 SP",
        en: "Finish a prayer, sit or breath: +5 SP",
        zh: "完成祈祷、冥想或呼吸 +5 SP",
        vi: "Hoàn thành cầu nguyện, thiền hoặc thở: +5 SP",
        ja: "祈り・瞑想・呼吸を終えると +5 SP"
      }
    }
  ];

  /* The four steps for a given heart; the generic set when none is chosen. */
  function minuteStepsFor(moodKey) {
    var set = moodKey ? MINUTE_PRAYER.byMood[moodKey] : null;
    return set && set.length ? set : MINUTE_PRAYER.steps;
  }

  /* ------------------------------------------------- Daily attendance beads
     Ten beads make a decade, five decades make a string: one bead a day turns
     the rosary's own arithmetic into a check-in that never asks more than a
     minute. A catholic milestone carries a verse already verified in VERSES,
     so the blessing and its reference cannot drift between the five languages;
     the mind mode, which keeps no faith language, carries a line of its own. */
  var ATTENDANCE = {
    milestones: [10, 20, 30, 40, 50],
    verse: { 10: "trust", 20: "courage", 30: "hope", 40: "rest", 50: "blessing" },
    quotes: {
      10: {
        ko: "열 번의 작은 숨이 모였어요. 오늘의 마음이 조금 더 가벼워지기를.",
        en: "Ten small breaths have gathered. May today's heart sit a little lighter.",
        zh: "十次小小的呼吸已经聚在一起。愿今天的心轻一些。",
        vi: "Mười hơi thở nhỏ đã sum lại. Mong lòng hôm nay nhẹ đi một chút.",
        ja: "小さな呼吸が十回集まりました。今日の心が少し軽くなりますように。"
      },
      20: {
        ko: "스무 번, 자신에게 돌아왔어요. 그 반복이 이미 당신의 힘이에요.",
        en: "Twenty times you came back to yourself. That repetition is already your strength.",
        zh: "二十次，你回到了自己身边。这份重复本身就是你的力量。",
        vi: "Hai mươi lần bạn trở về với chính mình. Sự lặp lại ấy đã là sức mạnh của bạn.",
        ja: "二十回、自分に戻ってきました。その繰り返しが、もうあなたの力です。"
      },
      30: {
        ko: "서른 번의 하루. 잠깐 멈추고 스스로를 다정하게 불러 주세요.",
        en: "Thirty days of showing up. Pause a moment and call yourself kindly.",
        zh: "三十天的日子。停一下，温柔地叫一声自己。",
        vi: "Ba mươi ngày có mặt. Dừng lại một chút và gọi mình thật dịu dàng.",
        ja: "三十日の積み重ね。少し立ち止まって、自分にやさしく声をかけてください。"
      },
      40: {
        ko: "마흔 번의 호흡. 이제는 습관이 아니라 당신의 결이 되었어요.",
        en: "Forty breaths. What began as a habit has become part of your grain.",
        zh: "四十次呼吸。如今它不再是习惯，而成了你的纹理。",
        vi: "Bốn mươi hơi thở. Giờ đây nó không còn là thói quen mà thành nếp của bạn.",
        ja: "四十回の呼吸。もう習慣ではなく、あなたの質になりました。"
      },
      50: {
        ko: "쉰 번의 빛방울이 한 꾸러미가 되었어요. 이 마음을 오래 안고 가요.",
        en: "Fifty drops of light, gathered into one handful. Carry this heart a long way.",
        zh: "五十滴心光聚成了一捧。请把这份心带得更远。",
        vi: "Năm mươi giọt sáng đã thành một vốc. Hãy mang tấm lòng này đi thật lâu.",
        ja: "五十雫の光がひとつかみになりました。この心を長く抱いていきましょう。"
      }
    }
  };

  /* -------------------------------------------------- the six linked apps
     함께 만드는 선순환 (2026-12-14): the apps the Pi tab links to, with the
     sign-up month's open count deciding which one receives the month's 5%.
     `id` is what localStorage counts, `name` is what the button says (a proper
     name in every language, so only 디부타데스 and 마망 are written in Korean
     letters), and `url` is exactly the address 혀니 님 gave.
     Pets (2026-12-15) is 수민 님's app and the sixth cell: six names in a
     two-column grid fill three rows, so the card leaves no empty corner. */
  var SHARE_APPS = [
    { id: "dropbydrop", name: { ko: "Drop by Drop", en: "Drop by Drop", zh: "Drop by Drop", vi: "Drop by Drop", ja: "Drop by Drop" }, url: "https://dropbydropwsh3438.pinet.com/" },
    { id: "voupi", name: { ko: "VouPi", en: "VouPi", zh: "VouPi", vi: "VouPi", ja: "VouPi" }, url: "https://voupi-main.vercel.app/" },
    { id: "dibutades", name: { ko: "디부타데스", en: "Dibutades", zh: "Dibutades", vi: "Dibutades", ja: "ディブタデス" }, url: "https://ecosystem.pinet.com/apps/6aa94dd44fc636e1c6d24c26" },
    { id: "bnpi", name: { ko: "BNPi", en: "BNPi", zh: "BNPi", vi: "BNPi", ja: "BNPi" }, url: "https://bnpi.ch/" },
    { id: "maman", name: { ko: "마망", en: "Maman", zh: "Maman", vi: "Maman", ja: "ママン" }, url: "https://pi-app-server.vercel.app/" },
    { id: "pets", name: { ko: "Pets", en: "Pets", zh: "Pets", vi: "Pets", ja: "ペッツ" }, url: "https://pets5569.pinet.com/" }
  ];

  var DATA = {
    ui: UI,
    moods: MOODS,
    moodMessagesFor: moodMessagesFor,
    prayers: PRAYERS,
    mysteries: MYSTERIES,
    mysteryByWeekday: MYSTERY_BY_WEEKDAY,
    mysteryForDay: mysteryForDay,
    verses: VERSES,
    coachThemes: COACH_THEMES,
    coachThemeOrder: ["tired", "anxious", "guilt", "lonely", "family", "grateful", "lost", "sad"],
    minute: MINUTE_PRAYER,
    minuteStepsFor: minuteStepsFor,
    mindfulMinute: MINDFUL_MINUTE,
    mindLines: MIND_LINES,
    meditation: MEDITATION,
    challenges: CHALLENGES,
    gemPins: GEM_PINS,
    themeCards: THEME_CARDS,
    shareApps: SHARE_APPS,
    boosterSp: 5,
    attendance: ATTENDANCE,
    langs: ["ko", "en", "zh", "vi", "ja"],
    // How each language names itself in the header menu, and the tag the
    // compact button wears. Native names never get translated.
    langNames: { ko: "한국어", en: "English", zh: "中文", vi: "Tiếng Việt", ja: "日本語" },
    langTags: { ko: "KR", en: "EN", zh: "中文", vi: "VI", ja: "JP" },
    defaults: { lang: "ko", mystery: "joyful", piAmount: 1 }
  };

  root.SS_DATA = DATA;
  if (typeof module !== "undefined" && module.exports) module.exports = DATA;
})(typeof window !== "undefined" ? window : globalThis);
