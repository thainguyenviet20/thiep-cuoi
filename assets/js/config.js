/*
 * ============================================================
 *  NỘI DUNG THIỆP – chỉ cần sửa file này.
 *  Đám cưới Việt Thái & Thu Hà, mẫu "Chiều Nâu Điện Ảnh".
 *  Nhạc vẫn là của bản mẫu, chờ thay.
 *
 *  Có 5 bản thiệp trong cùng một trang (xem "guestCodes" và "versions" ở cuối file):
 *    - Khách có link riêng (lấy ở cột "Link mời riêng" tab Nhà trai hoặc Nhà gái của bảng tính), ví dụ ...?k=TAB3D.
 *      Chữ đầu của mã chọn bản: T = nhà trai, trưa Chủ nhật 03/01; G = nhà gái, tối Thứ bảy 02/01.
 *      Thiệp tự hiện tên khách và bảng xác nhận một chạm ngay sau màn mở đầu.
 *    - Thiệp phụ huynh tối Thứ bảy 02/01 ở nhà trai: thêm ?ban=PH7 vào cuối link.
 *    - Thiệp phụ huynh trưa Chủ nhật 03/01 ở nhà trai: thêm ?ban=PHCN vào cuối link.
 *      Hai bản phụ huynh không có tên khách: khách tự gõ tên, chọn số người, về tab Phụ huynh mời.
 *    - Link không thêm gì: bản nhà trai trưa Chủ nhật, lời mời "Quý Khách", xác nhận bằng form đầy đủ.
 *    - Đồng nghiệp công ty và Bạn cấp 2: thêm ?ban=BB. Như link không thêm gì nhưng mở ra xem được ngay,
 *      không bắt xác nhận trước; form chỉ cho chọn hai nhóm này.
 *  Cần có link web app (rsvp.endpoint) thì link riêng và xác nhận mới chạy.
 * ============================================================
 *
 *  - Xuống dòng trong một đoạn: dùng "\n".
 *  - Thứ trong tuần, lịch tháng, đếm ngược, ngày âm lịch và chuỗi ngày ở
 *    màn chính đều TỰ TÍNH từ ngày giờ, không cần gõ.
 *  - Ảnh cưới nằm trong assets/photos/ (đã cắt đúng khung và nén nhẹ).
 *    Đổi ảnh: chép ảnh mới vào đó rồi sửa đường dẫn bên dưới.
 */
window.THIEP_CONFIG = {
  // Cô dâu, chú rể. "short" là tên gọi hiện ở màn chính, phần báo tin và câu đếm ngày.
  couple: {
    groom: { short: 'Việt Thái', role: 'Chú rể' },
    bride: { short: 'Thu Hà', role: 'Cô dâu' },
    // Chữ ở màn chính. Để null thì tự ghép: "{chú rể} ⋅ {cô dâu}".
    mainNames: null
  },

  // Ngày giờ chính (giờ Việt Nam). Dùng cho màn chính, lịch tháng, đếm ngược.
  wedding: { date: '2027-01-03', time: '10:00' },

  // Màn mở đầu điện ảnh 5 giây. image1: ảnh 0–2 giây, image2: ảnh 2–5 giây.
  opening: {
    enabled: true,
    image1: 'assets/photos/mo-dau-1.jpg',
    image2: 'assets/photos/mo-dau-2.jpg',
    // Điện thoại không cho phát nhạc khi khách chưa chạm màn hình. true: màn mở đầu dừng ở ảnh đầu với dòng tapText,
    // khách chạm một lần thì nhạc và hoạt hình cùng chạy (trình duyệt cho tự phát thì chạy luôn, không chờ).
    // false: hoạt hình tự chạy, nhạc lên ở lần chạm đầu tiên.
    tapToOpen: true,
    tapText: 'Chạm để mở thiệp'
  },

  // Màn chính
  main: {
    photo: 'assets/photos/man-chinh.jpg'
  },

  // Lời mời. Link riêng có mã (?k=...): tên khách lấy từ tab Nhà trai / Nhà gái. Link kiểu cũ ?khach=Anh%20Minh vẫn dùng được.
  invitation: {
    title: 'Trân trọng kính mời',
    defaultGuest: 'Quý Khách',
    // Mỗi phần tử là một đoạn; chuỗi rỗng '' là một dòng trống.
    paragraphs: [
      'Đến dự buổi tiệc chung vui cùng gia đình chúng tôi',
      'mừng lễ thành hôn.',
      '',
      'Rất hân hạnh được đón tiếp!'
    ]
  },

  // Thông tin các lễ. "lunar" để null thì tự tính, ví dụ "(Tức ngày 26 tháng 11 năm Bính Ngọ)".
  // "place": dòng địa điểm dưới tên lễ (bỏ trống được).
  ceremonies: {
    title: 'Thông tin lễ cưới',
    items: [
      { name: 'Tiệc cưới', place: 'Nhà Văn Hóa TDP Nội An', date: '2027-01-03', time: '10:00', lunar: null },
      { name: 'Lễ thành hôn', place: 'Tại tư gia nhà trai', date: '2027-01-03', time: '14:00', lunar: null }
    ]
  },

  // Trân trọng báo tin. leftSide: 'groom' = nhà trai bên trái, 'bride' = nhà gái bên trái.
  // address để null thì không hiện dòng địa chỉ.
  families: {
    title: 'Trân trọng báo tin',
    parentLabel: 'Ông Bà',
    leftSide: 'groom',
    groomSide: { father: 'Nguyễn Việt Thắng', mother: 'Đỗ Thị Mai Anh', address: null },
    brideSide: { father: 'Trịnh Văn Hải (cố phụ)', mother: 'Trần Thị Hằng', address: null },
    announcement: 'TRÂN TRỌNG BÁO TIN\nLỄ THÀNH HÔN CỦA CON CHÚNG TÔI.'
  },

  // Câu chuyện tình yêu
  story: {
    title: 'Từ gặp gỡ đến yêu thương',
    subtitle: 'Những khoảnh khắc làm nên chúng ta',
    cover: 'assets/photos/cau-chuyen.jpg',
    yearFrom: '2022',
    yearTo: '2027',
    openLabel: 'Xem câu chuyện',
    closeLabel: 'Thu gọn câu chuyện',
    // Mỗi năm một nhóm, các năm tự xen kẽ trái – phải.
    years: [
      { year: '2022', items: [{ date: '08.02.2022', title: 'The First Day', desc: 'Ngày đầu tiên của chúng mình.' }] },
      { year: '2026', items: [{ date: '25.10.2026', title: 'The Yes Day', desc: 'Ngày nói lời đồng ý.' }] },
      { year: '2027', items: [{ date: '03.01.2027', title: 'The Best Day', desc: 'Ngày chúng mình về chung một nhà.' }] }
    ]
  },

  // Lịch trình ngày cưới: mốc lẻ bên phải, mốc chẵn bên trái. Đây là buổi trưa Chủ nhật;
  // bản tối Thứ bảy (PH7, nhà gái) có lịch trình riêng trong versions ở cuối file.
  // Biểu tượng có sẵn trong assets/icons/lich-trinh/: don-khach, photo-booth, lam-le, cat-banh, khai-tiec, tien-khach.
  schedule: {
    show: true,
    title: 'Lịch trình ngày cưới',
    items: [
      { time: '10:00', title: 'Đón khách & Photo Booth', icon: 'assets/icons/lich-trinh/don-khach.svg' },
      { time: '10:15', title: 'Dùng tiệc', icon: 'assets/icons/lich-trinh/khai-tiec.svg' }
    ]
  },

  // Câu dưới bộ đếm ngược. (D-Day) = số ngày, (chú rể)/(cô dâu) = tên gọi.
  countdown: {
    before: 'Còn (D-Day) ngày nữa là đến lễ cưới của (chú rể), (cô dâu).',
    today: 'Hôm nay là ngày cưới của (chú rể) và (cô dâu).',
    after: 'Lễ cưới của (chú rể) và (cô dâu) đã diễn ra (D-Day) ngày trước.'
  },

  // Xác nhận tham dự. Câu trả lời về chung Google Sheet với Google Form (xem HUONG-DAN.md mục 6).
  rsvp: {
    title: 'Xác nhận tham dự',
    description: 'Quý khách có thể gửi thông tin tham dự\nđể cô dâu chú rể chuẩn bị chu đáo hơn.',
    buttonText: 'Xác nhận tham dự',
    // Chữ trên nút khi khách đã trả lời (dòng trên nút đổi thành câu trả lời của khách)
    changeText: 'Xem hoặc đổi câu trả lời',
    // Kiểu xác nhận: 'khach' = link riêng có mã (?k=...), 'phuHuynh' = thiệp phụ huynh (đặt trong versions)
    mode: 'khach',
    // Link chung không có mã: 'form' = form đầy đủ như cũ (chưa có web app thì mở Google Form), 'none' = ẩn phần xác nhận
    withoutCode: 'form',
    // Khách chưa trả lời thì tự hiện bảng xác nhận ngay sau màn mở đầu
    autoOpen: true,
    // Bắt buộc xác nhận xong mới xem tiếp thiệp: bảng tự hiện sau màn mở đầu, không có nút đóng cho tới khi gửi xong.
    // khach = link riêng có mã, phuHuynh = thiệp phụ huynh, form = link chung (form đầy đủ). Đặt false để khách đóng được.
    // Không chặn khách khi có trục trặc: link sai mã hoặc lỗi mạng thì bảng tự đóng; gửi thất bại thì nút đóng hiện lại.
    // Thiệp phụ huynh không bắt buộc và cũng không tự hiện bảng (autoOpen: false trong versions PH7, PHCN):
    // người lớn tuổi mở ra là xem được ngay, ai muốn xác nhận thì bấm nút Xác nhận tham dự trong thiệp.
    required: { khach: true, phuHuynh: false, form: true },
    // Dòng nhắc trên bảng khi bắt buộc (thiệp phụ huynh dùng parentScreen.requiredNote)
    requiredNote: 'Bạn xác nhận giúp chúng mình trước nhé, gửi xong là xem được toàn bộ thiệp.\nĐổi ý thì sửa lại lúc nào cũng được.',
    // Hỏi nhanh sau khi khách bấm Sẽ đến. Câu xe chỉ hỏi nhóm trong questions.nhom.carGroups.
    quick: { xe: true, donDau: true },
    // Chữ trên bảng xác nhận của link riêng. {so} = cột Số người mời trong bảng tính.
    screen: {
      greeting: 'Thân mời',
      people: 'Thiệp mời dành cho {so} người',
      // Câu chọn số người, hiện khi bấm Sẽ đến. Chọn sẵn theo cột Số người mời, khách đổi được (tối đa countMax,
      // hoặc nhiều hơn nếu Số người mời lớn hơn)
      countLabel: 'Bạn đi mấy người?',
      countHint: 'Tính cả bạn.',
      countMax: 6,
      intro: '',
      question: 'Bạn sẽ đến chung vui chứ?',
      yes: 'Sẽ đến',
      no: 'Không đến được',
      submit: 'Gửi xác nhận',
      loading: 'Đang mở thiệp của bạn...',
      loadError: 'Chưa tải được thông tin.\nBạn kiểm tra mạng rồi thử lại nhé.',
      notFound: 'Link mời này chưa đúng.\nBạn nhắn cô dâu chú rể gửi lại link giúp nhé.',
      // Dòng trạng thái ở phần Xác nhận tham dự trên trang. {so} = " (2 người)" khi khách chọn đi từ 2 người.
      statusYes: 'Bạn đã xác nhận sẽ đến{so}.\nHẹn gặp bạn ở tiệc cưới!',
      statusNo: 'Bạn đã báo không đến được.\nCảm ơn bạn đã cho chúng mình biết.'
    },
    // Chữ trên bảng xác nhận của thiệp phụ huynh (khách của bố mẹ, xưng Quý khách)
    parentScreen: {
      greeting: 'Trân trọng kính mời',
      intro: 'Quý khách xác nhận giúp gia đình để chúng tôi chuẩn bị chu đáo.',
      requiredNote: 'Kính mong Quý khách xác nhận trước, gửi xong là xem được toàn bộ thiệp.\nĐổi ý vẫn sửa lại được.',
      nameLabel: 'Tên Quý khách',
      nameHint: 'Ví dụ: Bác Hùng, Cô Lan, Gia đình chú Tư.',
      namePlaceholder: 'Tên Quý khách',
      question: 'Quý khách sẽ đến dự chứ?',
      yes: 'Sẽ đến',
      no: 'Không đến được',
      countLabel: 'Quý khách đi mấy người?',
      countHint: 'Tính cả Quý khách.',
      countMax: 6,
      submit: 'Gửi xác nhận',
      nameMissing: 'Quý khách chưa ghi tên.',
      missing: 'Quý khách chưa trả lời câu này.',
      thanksYes: 'Trân trọng cảm ơn {ten}!\nGia đình rất mong được đón tiếp.',
      thanksNo: 'Trân trọng cảm ơn {ten} đã báo cho gia đình.',
      editNote: 'Muốn đổi ý, Quý khách bấm Sửa câu trả lời rồi gửi lại.',
      statusYes: 'Quý khách đã xác nhận sẽ đến{so}.',
      statusNo: 'Quý khách đã báo không đến được.'
    },
    popupTitle: 'Xác nhận tham dự',
    popupSubtitle: 'Bạn điền giúp chúng mình chưa tới một phút nhé,\nđể chúng mình đặt cỗ và xe cho đủ.',
    submitText: 'Gửi xác nhận',
    moreTitle: 'Thêm chút thông tin',
    // {ten} được thay bằng tên khách vừa điền
    thanksYes: 'Cảm ơn {ten} nhé!\nHẹn gặp bạn ở tiệc cưới.',
    thanksNo: 'Cảm ơn {ten} đã báo cho chúng mình.\nHẹn gặp bạn dịp khác nhé!',
    // Link web app Apps Script, kết thúc bằng /exec (dán thêm vào ô B26 tab Cấu hình để dễ tìm lại).
    // Bắt buộc cho link riêng có mã và thiệp phụ huynh. Để trống: link riêng chỉ hiện "Quý Khách",
    // link chung mở Google Form, thiệp phụ huynh bấm gửi chỉ báo "chế độ xem mẫu thiệp".
    endpoint: 'https://script.google.com/macros/s/AKfycbwskzOWxrqIAdMCYlswLoekh9_X8XF3N1Giw9-RwF3D96bAKYai6XT9r6KQdL7TA_xX/exec',
    // Link Google Form (ô B24 tab Cấu hình của bảng tính). Có link thì dưới nút gửi hiện
    // "Hoặc điền bằng Google Form". Nếu endpoint để trống, nút Xác nhận tham dự mở thẳng Google Form.
    formUrl: 'https://forms.gle/q4F7ZPSMn8Q7hzsT7',

    // Câu hỏi. Giữ giống phần CAU_HINH trong apps-script/Code.gs để thiệp và Google Form hỏi cùng một kiểu.
    questions: {
      ten: {
        label: 'Tên của bạn',
        hint: 'Chỉ cần tên thường gọi, ví dụ: Tuấn, Lan Anh.',
        placeholder: 'Tên thường gọi'
      },
      nhom: {
        label: 'Mối thân tình',
        hint: 'Bạn quen chúng mình từ đâu?',
        // Phải giống hệt danh sách ở tab Cấu hình của bảng tính và CAU_HINH.nhom.luaChon
        options: ['Đồng nghiệp công ty', 'Anh em sân bãi', 'Bạn cấp 2', 'Bạn cấp 3', 'Bạn đại học', 'Ôi bạn ơi'],
        // Các nhóm được đi xe thuê. Câu hỏi xe vẫn hiện với mọi người, nhưng nhóm khác chỉ xem được, không chọn được.
        // Phải giống ô "Nhóm được hỏi đi xe thuê" ở tab Nội dung Form của bảng tính.
        carGroups: ['Đồng nghiệp công ty', 'Bạn đại học']
      },
      thamDu: {
        label: 'Bạn sẽ đến chung vui chứ?',
        yes: 'Có, mình sẽ đến',
        no: 'Tiếc quá, mình không đến được'
      },
      xeThue: {
        label: 'Bạn có đi xe thuê cùng mọi người không?',
        // Mô tả chung, hiện khi khách chưa chọn nhóm. Giữ giống ô "Mô tả xe" ở tab Nội dung Form của bảng tính.
        hint: 'Xe lăn bánh đúng 8:30 sáng Chủ nhật 03/01, bạn có mặt sớm vài phút nhé.\nĐồng nghiệp công ty: đón tại số 1 Đào Duy Anh, phường Đống Đa, Hà Nội.\nBạn đại học: đón tại Trường Đại học Hà Nội (HANU).\nNếu bạn dẫn theo người đi cùng, chúng mình giữ chỗ trên xe cho cả người đó.',
        // Điểm đón theo nhóm. Khách đã có nhóm (link riêng, hoặc đã chọn Mối thân tình) chỉ thấy điểm đón của mình.
        pickup: {
          'Đồng nghiệp công ty': 'số 1 Đào Duy Anh, phường Đống Đa, Hà Nội',
          'Bạn đại học': 'Trường Đại học Hà Nội (HANU)'
        },
        // {diem} được thay bằng điểm đón của nhóm
        pickupHint: 'Xe đón tại {diem}, lăn bánh đúng 8:30 sáng Chủ nhật 03/01. Bạn có mặt sớm vài phút nhé.\nNếu bạn dẫn theo người đi cùng, chúng mình giữ chỗ trên xe cho cả người đó.',
        yes: 'Có, mình đi xe cùng mọi người',
        no: 'Không, mình tự đi',
        // Dòng ghi chú dưới câu hỏi, luôn hiện. {nhom} được thay bằng các nhóm trong carGroups.
        groupNote: 'Xe chỉ dành cho {nhom}.',
        // Thêm vào sau ghi chú khi câu hỏi đang khoá
        lockedNote: 'Bạn không cần trả lời câu này.',
        pickGroupNote: 'Chọn Mối thân tình ở trên trước nhé.'
      },
      diKem: {
        label: 'Có tệp đính kèm không?',
        hint: 'Tức là bạn có dẫn theo ai không: người yêu, vợ hoặc chồng, con nhỏ…',
        // Lựa chọn thứ 1 = đi một mình, thứ 2 = thêm 1 người... Số lựa chọn phải bằng bên Code.gs
        options: ['Không, mình đi một mình', 'Có, thêm 1 người', 'Có, thêm 2 người', 'Có, thêm 3 người']
      },
      donDau: {
        label: 'Bạn có đi đón dâu cùng nhà trai không?',
        hint: 'Đoàn đón dâu xuất phát lúc 13:00 Chủ nhật 03/01, nhà gái chỉ cách khoảng 2 km. Bạn chỉ chọn Có khi chắc chắn đi được nhé, để chúng mình chuẩn bị đủ người và xe.',
        yes: 'Có, chắc chắn mình đi',
        no: 'Không, mình chỉ dự tiệc'
      }
    }
  },

  // Địa điểm.
  // mapQuery: chỗ ghim trên bản đồ nhỏ, dán toạ độ là chính xác nhất ('20.9215, 105.7052'). Bỏ trống thì tìm theo address.
  // googleMapUrl, appleMapUrl: link chia sẻ từ app Google Maps / Apple Maps, dùng cho 2 nút chỉ đường.
  //   Bỏ trống thì nút tìm theo mapQuery.
  location: {
    title: 'Địa điểm tổ chức',
    name: 'Nhà Văn Hóa TDP Nội An',
    address: 'Phường Chương Mỹ, TP. Hà Nội',
    mapQuery: '20.921529, 105.705265',
    googleMapUrl: 'https://maps.app.goo.gl/z9ETXW6Ay3G8vNjx5',
    appleMapUrl: 'https://maps.apple/p/I6AFmHZCUwnt~f',
    zoom: 16
  },

  // Thư viện ảnh (nên là số chẵn để lưới 2 cột không hở ô). Ảnh thư viện tải sau khi trang đã hiện xong.
  // Hiện theo thứ tự trong danh sách, 2 ảnh một hàng: xếp theo từng loạt, mỗi loạt số ảnh chẵn để không loạt nào lẻ ra nửa hàng.
  gallery: {
    title: 'Thư viện ảnh cưới',
    photos: [
      // Ngoại cảnh (10 ảnh)
      'assets/photos/thu-vien-01.jpg',
      'assets/photos/thu-vien-05.jpg',
      'assets/photos/thu-vien-03.jpg',
      'assets/photos/thu-vien-06.jpg',
      'assets/photos/thu-vien-02.jpg',
      'assets/photos/thu-vien-09.jpg',
      'assets/photos/thu-vien-04.jpg',
      'assets/photos/thu-vien-10.jpg',
      'assets/photos/thu-vien-21.jpg',
      'assets/photos/thu-vien-08.jpg',
      // Studio nền trắng (6 ảnh)
      'assets/photos/thu-vien-11.jpg',
      'assets/photos/thu-vien-13.jpg',
      'assets/photos/thu-vien-14.jpg',
      'assets/photos/thu-vien-15.jpg',
      'assets/photos/thu-vien-16.jpg',
      'assets/photos/thu-vien-12.jpg',
      // Studio nền xám đậm (6 ảnh)
      'assets/photos/thu-vien-17.jpg',
      'assets/photos/thu-vien-19.jpg',
      'assets/photos/thu-vien-18.jpg',
      'assets/photos/thu-vien-24.jpg',
      'assets/photos/thu-vien-07.jpg',
      'assets/photos/thu-vien-20.jpg',
      // Áo dài nền xanh (2 ảnh)
      'assets/photos/thu-vien-22.jpg',
      'assets/photos/thu-vien-23.jpg'
    ]
  },

  // Băng chữ giữa trang
  banner: { label: '03.01.2027', groom: 'Việt Thái', and: '&', bride: 'Thu Hà' },

  // Thông tin mừng cưới. Mỗi nhóm là một tab, mặc định mở tab đầu tiên. Bấm vào thẻ là chép ngân hàng và số tài khoản.
  // Nhà gái chưa có số tài khoản: có số thì thêm nhóm
  //   { label: 'Nhà gái', accounts: [{ name: 'TEN CHU TAI KHOAN', bank: 'Ngân hàng', number: 'Số tài khoản' }] }
  // vào groups, và sửa gift của bản nhà gái (versions.C ở cuối file).
  gift: {
    show: true,
    title: 'Thông tin mừng cưới',
    description: 'Với những vị không thể đến tham dự\nchúng tôi đã ghi rõ số tài khoản.\nKính mong quý vị rộng lòng thông cảm.',
    groups: [
      { label: 'Nhà trai', accounts: [{ name: 'NGUYEN VIET THAI', bank: 'Vietcombank', number: '1041307100' }] }
    ]
  },

  // Phần kết
  ending: {
    photo: 'assets/photos/anh-ket.jpg',
    message: 'Cảm ơn vì đã hiện diện trong ngày đặc biệt của chúng tôi.\nMỗi lời chúc và nụ cười của quý vị\nsẽ là kỷ niệm thật đẹp trên hành trình mới.'
  },

  // Nhạc nền: các bài trong "tracks" phát lần lượt, hết bài cuối thì quay lại bài đầu.
  // Mỗi bài: src là file trong assets/music/, start là giây bắt đầu (bỏ đoạn dạo đầu),
  // end là giây chuyển sang bài sau (0 là phát hết bài). Chỉ để một bài thì bài đó lặp lại.
  // Nhạc lấy từ bản GitHub Pages của thiệp: Cloudflare Pages không trả từng đoạn file (range request),
  // mà iPhone cần vậy mới phát được nhạc. Thiệp chạy ở Cloudflare, nhạc tải từ GitHub.
  music: {
    tracks: [
      { src: 'https://thainguyenviet20.github.io/thiep-cuoi/assets/music/i-think-they-call-this-love.m4a', start: 0, end: 0 },
      { src: 'https://thainguyenviet20.github.io/thiep-cuoi/assets/music/xung-doi-cuoi-thoi.m4a', start: 0, end: 0 },
      { src: 'https://thainguyenviet20.github.io/thiep-cuoi/assets/music/lo-thuong-nhau.m4a', start: 0, end: 0 }
    ],
    autoplay: true
  },

  // Tự cuộn: bắt đầu sau "delay" ms kể từ khi hết màn mở đầu, tốc độ px/giây.
  autoScroll: { enabled: true, delay: 2000, speed: 60 },

  // Hai chi tiết của nền tảng Zenlove có trên bản mẫu: dòng "ZenLove.Me" cuối trang và nhãn dọc "Built with Zenlove".
  // Đang ẩn. Đặt show: true để hiện lại.
  footer: { show: false, text: 'ZenLove.Me', href: 'https://zenlove.me' },
  builtWith: { show: false, text: 'Built with', linkText: 'Zenlove', href: 'https://zenlove.me' },

  // Link riêng có mã: chữ đầu của mã → bản thiệp trong versions ('' = phần chung ở trên).
  // Bảng tính tự thêm chữ đầu theo tab: khách tab Nhà trai có T (trưa Chủ nhật), tab Nhà gái có G (tối Thứ bảy).
  guestCodes: { T: '', G: 'C' },

  // Các bản thiệp khác. Chỉ ghi phần khác với phần chung ở trên (phần chung là bản nhà trai trưa Chủ nhật).
  versions: {
    // Thiệp phụ huynh, tiệc tối Thứ bảy ở nhà trai. Link: ...?ban=PH7
    PH7: {
      // Thiệp phụ huynh không hiện số tài khoản (phần Thông tin mừng cưới)
      gift: { show: false },
      wedding: { date: '2027-01-02', time: '16:00' },
      ceremonies: {
        items: [
          { name: 'Tiệc cưới', place: 'Nhà Văn Hóa TDP Nội An', date: '2027-01-02', time: '16:00', lunar: null },
          { name: 'Lễ thành hôn', place: 'Tại tư gia nhà trai', date: '2027-01-03', time: '14:00', lunar: null }
        ]
      },
      schedule: {
        items: [
          { time: '16:00', title: 'Đón khách', icon: 'assets/icons/lich-trinh/don-khach.svg' },
          { time: '16:15', title: 'Dùng tiệc', icon: 'assets/icons/lich-trinh/khai-tiec.svg' }
        ]
      },
      // buoi: 'T7' phải khớp BUOI_PHU_HUYNH trong apps-script/Code.gs
      rsvp: {
        mode: 'phuHuynh',
        buoi: 'T7',
        autoOpen: false,
        description: 'Kính mong Quý khách xác nhận tham dự\nđể gia đình chuẩn bị chu đáo hơn.'
      }
    },
    // Thiệp phụ huynh, tiệc trưa Chủ nhật ở nhà trai. Link: ...?ban=PHCN
    PHCN: {
      gift: { show: false },
      rsvp: {
        mode: 'phuHuynh',
        buoi: 'CN',
        autoOpen: false,
        description: 'Kính mong Quý khách xác nhận tham dự\nđể gia đình chuẩn bị chu đáo hơn.'
      }
    },
    // Đồng nghiệp công ty và Bạn cấp 2, tiệc trưa Chủ nhật nhà trai. Một link chung cho cả nhóm: ...?ban=BB
    // Mở ra xem được thiệp ngay, không bắt xác nhận trước và không tự hiện bảng. Nút Xác nhận tham dự trong thiệp
    // mở form đầy đủ như link không thêm gì, câu Mối thân tình chỉ có hai nhóm này. Câu trả lời về tab Nhà trai.
    BB: {
      rsvp: {
        required: { form: false },
        questions: {
          nhom: {
            options: ['Đồng nghiệp công ty', 'Bạn cấp 2'],
            // Trong hai nhóm này chỉ Đồng nghiệp công ty có xe thuê
            carGroups: ['Đồng nghiệp công ty']
          },
          xeThue: {
            hint: 'Xe lăn bánh đúng 8:30 sáng Chủ nhật 03/01, bạn có mặt sớm vài phút nhé.\nĐồng nghiệp công ty: đón tại số 1 Đào Duy Anh, phường Đống Đa, Hà Nội.\nNếu bạn dẫn theo người đi cùng, chúng mình giữ chỗ trên xe cho cả người đó.'
          }
        }
      }
    },
    // Nhà gái, tiệc tối Thứ bảy (lễ vu quy). Khách nhà gái dùng link riêng có mã bắt đầu bằng G.
    // Link ...?ban=C (không có mã) vẫn xem được thiệp nhưng không có phần xác nhận.
    C: {
      wedding: { date: '2027-01-02', time: '16:00' },
      invitation: {
        paragraphs: [
          'Đến dự buổi tiệc chung vui cùng gia đình chúng tôi',
          'mừng lễ vu quy.',
          '',
          'Rất hân hạnh được đón tiếp!'
        ]
      },
      ceremonies: {
        items: [
          { name: 'Tiệc cưới', place: 'Nhà Văn Hóa Xóm Đường', date: '2027-01-02', time: '16:00', lunar: null },
          { name: 'Lễ vu quy', place: 'Tại tư gia nhà gái', date: '2027-01-03', time: '13:00', lunar: null }
        ]
      },
      schedule: {
        items: [
          { time: '16:00', title: 'Đón khách', icon: 'assets/icons/lich-trinh/don-khach.svg' },
          { time: '16:15', title: 'Dùng tiệc', icon: 'assets/icons/lich-trinh/khai-tiec.svg' }
        ]
      },
      // Tạm ẩn mừng cưới vì chưa có số tài khoản nhà gái (khách nhà gái không thấy số của nhà trai).
      // Có số thì đổi thành: gift: { groups: [ { label: 'Nhà gái', accounts: [...] } ] }
      gift: { show: false },
      families: {
        leftSide: 'bride',
        announcement: 'TRÂN TRỌNG BÁO TIN\nLỄ VU QUY CỦA CON CHÚNG TÔI.'
      },
      location: {
        name: 'Nhà Văn Hóa Xóm Đường',
        address: 'Thôn Đại Phẩm, Phường Chương Mỹ, TP. Hà Nội',
        mapQuery: '20.903353, 105.697180',
        googleMapUrl: 'https://maps.app.goo.gl/Z4EghHpbTDmmcG8n9',
        // Chưa có link Apple Maps: để trống thì nút Apple Maps tìm theo toạ độ mapQuery
        appleMapUrl: ''
      },
      // Tối Thứ bảy không có xe thuê, đón dâu là việc của nhà trai sáng Chủ nhật: khách nhà gái chỉ chọn đến hay không.
      // Muốn hỏi xe thì đổi xe thành true, và đổi xe: true cho Nhà gái trong TAB_NHA ở đầu apps-script/Code.gs.
      rsvp: { withoutCode: 'none', quick: { xe: false, donDau: false } }
    }
  }
};
