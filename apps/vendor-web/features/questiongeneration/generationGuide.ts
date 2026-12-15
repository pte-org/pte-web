/** Copy of the "how generation runs" guide on the live view; {rounds} and {calls} are the configured limits. */
export const GENERATION_GUIDE_COPY = {
  en: {
    BUTTON: "Guide",
    TITLE: "How AI generation runs",
    CLOSE: "Close",
    STEPS_TITLE: "The steps of one question",
    STEPS: [
      "Build prompt: your task prompt (Requirements and the sections you added) and the shared prompt are put together.",
      "Write: the AI writes the question.",
      "Check: the system checks the JSON shape, the task rules and duplicates of questions already in the bank.",
      "Review: a second AI judges the question against every review criterion and every Requirements line.",
      "Make media: audio or an image is made, and the image is checked.",
      "Exam screen and save: the question is placed on the exam screen and saved.",
    ],
    ROUNDS_TITLE: "When the AI writes again",
    ROUNDS_BODY:
      "A question is written in at most {rounds} rounds ({calls} AI calls per question). A new round starts when the review fails, the question duplicates one in the bank, the JSON is broken, the audio is the wrong length or the image is refused.",
    ROUNDS_LAST:
      "If the last round still fails the review, the question is saved anyway with the reviewer's notes, for a person to check.",
    ROUNDS_UNKNOWN: "The number of rounds is set by the AI call limit per question in AI admin.",
    MARKS_TITLE: "Marks on the criteria",
    MARKS: ["✓ met", "✕ failed: the question is written again", "⊘ could not be judged (an empty or meaningless line): ignored"],
    STOPS_TITLE: "Stopping",
    STOPS: [
      "Pause after each step: each question stops after checking, review and media, and waits for Continue.",
      "Pause (batch): everything stops at once. Continue goes on from the last finished step; a step cut short is done again.",
      "A question left waiting is cancelled after the paused-batch expiry.",
    ],
  },
  vi: {
    BUTTON: "Hướng dẫn",
    TITLE: "AI sinh đề chạy thế nào",
    CLOSE: "Đóng",
    STEPS_TITLE: "Các bước của một câu",
    STEPS: [
      "Ghép prompt: prompt dạng bài (Requirements và các phần bạn thêm) được ghép với prompt chung.",
      "Viết đề: AI viết câu hỏi.",
      "Kiểm tra: hệ thống kiểm tra định dạng JSON, luật của dạng bài và câu trùng trong ngân hàng.",
      "Review: một AI khác chấm câu hỏi theo từng tiêu chí duyệt và từng dòng Requirements.",
      "Tạo media: tạo audio hoặc ảnh, rồi kiểm tra ảnh.",
      "Ghép màn thi và lưu: câu hỏi được đặt lên màn thi rồi lưu.",
    ],
    ROUNDS_TITLE: "Khi nào AI viết lại",
    ROUNDS_BODY:
      "Mỗi câu được viết tối đa {rounds} vòng ({calls} lượt gọi AI mỗi câu). AI viết lại khi review trượt, câu trùng với câu đã có, JSON sai định dạng, audio sai độ dài hoặc ảnh bị từ chối.",
    ROUNDS_LAST:
      "Nếu vòng cuối vẫn trượt review, câu vẫn được lưu kèm ghi chú của AI duyệt để người duyệt xem lại.",
    ROUNDS_UNKNOWN: "Số vòng do giới hạn lượt gọi AI mỗi câu trong AI admin quyết định.",
    MARKS_TITLE: "Ký hiệu trên tiêu chí",
    MARKS: ["✓ đạt", "✕ trượt: câu hỏi sẽ được viết lại", "⊘ không chấm được (dòng trống hoặc vô nghĩa): bỏ qua"],
    STOPS_TITLE: "Dừng và tiếp tục",
    STOPS: [
      "Dừng sau mỗi bước: mỗi câu dừng sau Kiểm tra, Review và Tạo media, chờ bấm Tiếp tục.",
      "Tạm dừng (lô): dừng ngay toàn bộ. Tiếp tục thì làm từ bước đã xong; bước đang dở được làm lại.",
      "Câu chờ quá lâu sẽ tự hủy theo thời hạn của lô tạm dừng.",
    ],
  },
} as const;

export type GenerationGuideCopy = (typeof GENERATION_GUIDE_COPY)["en" | "vi"];
