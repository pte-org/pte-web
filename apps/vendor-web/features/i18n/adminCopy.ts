"use client";

import { useMemo } from "react";
import { useLocale, type Locale } from "@pte/ui";

/**
 * Feature copy in vendor-web predates the shared locale provider and is kept
 * in feature constants so that API/domain code does not depend on UI locale.
 * This dictionary is the single adapter between those constants and the
 * shared VI/EN switch. API values (codes, enum keys, names and identifiers)
 * are deliberately not passed through this helper.
 */
const ADMIN_VI: Record<string, string> = {
  "No preview available": "Chưa có bản xem trước",
  "No AI review data available": "Chưa có dữ liệu rà soát AI",
  "Question list": "Danh sách câu hỏi",
  "Loading...": "Đang tải...",
  "Forgot your password?": "Quên mật khẩu?",
  "Enter your username and the email on that account and we will send you a link to choose a new password. Platform accounts use their email as the username.":
    "Nhập tên đăng nhập và email của tài khoản đó, chúng tôi sẽ gửi liên kết để bạn chọn mật khẩu mới. Tài khoản nền tảng dùng email làm tên đăng nhập.",
  "Enter your username.": "Vui lòng nhập tên đăng nhập.",
  "Send reset link": "Gửi liên kết đặt lại",
  "Sending...": "Đang gửi...",
  "Enter your email address.": "Vui lòng nhập địa chỉ email.",
  "Check your inbox": "Hãy kiểm tra hộp thư",
  "If that username and email belong to the same account, a reset link is on its way. The link works once and expires in 30 minutes.":
    "Nếu tên đăng nhập và email này thuộc cùng một tài khoản, liên kết đặt lại đang được gửi đi. Liên kết chỉ dùng được một lần và hết hạn sau 30 phút.",
  "Choose a new password": "Chọn mật khẩu mới",
  "Set a new password": "Đặt mật khẩu mới",
  "The password cannot start or end with a space.":
    "Mật khẩu không được bắt đầu hoặc kết thúc bằng dấu cách.",
  "This is your first sign-in. Choose a new password to continue.":
    "Đây là lần đăng nhập đầu tiên. Hãy đặt mật khẩu mới để tiếp tục.",
  "Save and continue": "Lưu và tiếp tục",
  "Password could not be changed. Try again.": "Không đổi được mật khẩu. Vui lòng thử lại.",
  "Pick a password you have not used here before. The link works once.":
    "Hãy chọn mật khẩu bạn chưa dùng ở đây trước đây. Liên kết chỉ dùng được một lần.",
  "Enter both password fields.": "Vui lòng nhập cả hai ô mật khẩu.",
  "This link cannot be used": "Không thể dùng liên kết này",
  "The reset link is missing, invalid or has expired. Request a new one to continue.":
    "Liên kết đặt lại bị thiếu, không hợp lệ hoặc đã hết hạn. Hãy yêu cầu liên kết mới để tiếp tục.",
  "The password could not be reset. Request a new link and try again.":
    "Không thể đặt lại mật khẩu. Hãy yêu cầu liên kết mới rồi thử lại.",
  "Back to sign in": "Quay lại đăng nhập",
  "Password updated. Sign in with your new password.":
    "Đã cập nhật mật khẩu. Hãy đăng nhập bằng mật khẩu mới.",
  "Password changed. You are now signed in.": "Đã đổi mật khẩu. Bạn đã được đăng nhập.",
  "Request a new link": "Yêu cầu liên kết mới",
  "Checking your link": "Đang kiểm tra liên kết",
  "One moment while we make sure it can still be used.":
    "Vui lòng đợi trong giây lát để chúng tôi kiểm tra liên kết còn dùng được không.",
  "Welcome Back": "Chào mừng trở lại",
  "Admin portal": "Cổng quản trị",
  "Organization portal": "Cổng tổ chức",
  "Legal and support": "Pháp lý và hỗ trợ",
  Terms: "Điều khoản",
  Privacy: "Bảo mật",
  "Contact support": "Liên hệ hỗ trợ",
  "Please enter your institutional credentials to continue.":
    "Vui lòng nhập thông tin đăng nhập của tổ chức để tiếp tục.",
  "Ready to Manage?": "Sẵn sàng quản lý?",
  "Sign in to access your institutional dashboard, manage exams, and track your results.":
    "Đăng nhập để truy cập bảng điều khiển tổ chức, quản lý kỳ thi và theo dõi kết quả.",
  Username: "Tên đăng nhập",
  Organization: "Tổ chức",
  Password: "Mật khẩu",
  "Enter your password": "Nhập mật khẩu của bạn",
  "Forgot password?": "Quên mật khẩu?",
  Login: "Đăng nhập",
  "Signing in...": "Đang đăng nhập...",
  "Show password": "Hiện mật khẩu",
  "Hide password": "Ẩn mật khẩu",
  "Please enter username and password.": "Vui lòng nhập tên đăng nhập và mật khẩu.",
  "Please enter your username.": "Vui lòng nhập tên đăng nhập.",
  "Username or admin@institution.edu": "Tên đăng nhập hoặc admin@institution.edu",
  "Please enter your password.": "Vui lòng nhập mật khẩu.",
  "Username or password is incorrect.": "Tên đăng nhập hoặc mật khẩu không đúng.",
  "Login failed. Please try again.": "Đăng nhập thất bại. Vui lòng thử lại.",
  "Unable to connect to the server. Check your connection and try again.":
    "Không thể kết nối máy chủ. Kiểm tra kết nối và thử lại.",
  "Sign-in is temporarily unavailable. Please try again later.":
    "Chức năng đăng nhập tạm thời không khả dụng. Vui lòng thử lại sau.",
  "Too many sign-in attempts. Please wait a moment and try again.":
    "Đăng nhập quá nhiều lần. Vui lòng đợi một lát rồi thử lại.",
  "Change your password": "Đổi mật khẩu",
  "Your temporary password must be replaced before you can open a workspace.":
    "Bạn phải thay mật khẩu tạm thời trước khi mở workspace.",
  "Current password": "Mật khẩu hiện tại",
  "New password": "Mật khẩu mới",
  "Confirm new password": "Xác nhận mật khẩu mới",
  "Enter all password fields.": "Nhập đầy đủ các trường mật khẩu.",
  "The new passwords do not match.": "Mật khẩu mới không khớp.",
  "Use at least 8 characters for the new password.": "Mật khẩu mới phải có ít nhất 8 ký tự.",
  "The password is too long. Use at most 72 bytes: about 72 plain characters, fewer with accents or emoji.":
    "Mật khẩu quá dài. Tối đa 72 byte: khoảng 72 ký tự thường, ít hơn nếu có dấu hoặc emoji.",
  "Change password": "Đổi mật khẩu",
  "Changing password...": "Đang đổi mật khẩu...",
  "Password could not be changed. Check the current password and try again.":
    "Không thể đổi mật khẩu. Hãy kiểm tra mật khẩu hiện tại và thử lại.",

  "Good morning, Administrator": "Chào buổi sáng, Quản trị viên",
  "Add Tenant": "Thêm tổ chức",
  "System Notice": "Thông báo hệ thống",
  "The system is operating normally. The next scheduled maintenance window is Sunday, 00:00 - 04:00 (GMT+7).":
    "Hệ thống đang hoạt động bình thường. Khung bảo trì tiếp theo là Chủ nhật, 00:00 - 04:00 (GMT+7).",
  "Recently Updated Tenants": "Tổ chức cập nhật gần đây",
  "View all ->": "Xem tất cả ->",
  "Total Tenants": "Tổng số tổ chức",
  "Active Learners": "Học viên đang hoạt động",
  "Tenants Expiring Soon": "Tổ chức sắp hết hạn",
  "Renewal required": "Cần gia hạn",
  "Tenant Distribution": "Phân bổ tổ chức",
  Mapped: "Đã gắn vị trí",
  "New tenants will appear on the map after a province or city is selected in the tenant creation form.":
    "Tổ chức mới sẽ xuất hiện trên bản đồ sau khi chọn tỉnh hoặc thành phố trong biểu mẫu tạo tổ chức.",
  "Vietnam map showing tenant locations": "Bản đồ Việt Nam hiển thị vị trí tổ chức",
  tenant: "tổ chức",
  "Tenant Details": "Chi tiết tổ chức",
  "Tenant Name": "Tên tổ chức",
  Slug: "Slug",
  "Login Email": "Email đăng nhập",
  Plan: "Gói",
  Status: "Trạng thái",
  "Seats Used/Total": "Số chỗ đã dùng/Tổng số",
  "Activated On": "Ngày kích hoạt",
  "Expires On": "Ngày hết hạn",
  Location: "Địa điểm",
  Close: "Đóng",
  Actions: "Thao tác",

  "Platform settings": "Cài đặt nền tảng",
  "System parameters": "Tham số hệ thống",
  "Commercial and approvals": "Thương mại và phê duyệt",
  "AI features": "Tính năng AI",
  "Turn each AI capability on or off and limit how often practice answers are scored.":
    "Bật hoặc tắt từng tính năng AI và giới hạn tần suất chấm bài luyện tập.",
  "Exams": "Kỳ thi",
  "Rules applied while students take an exam.": "Quy tắc áp dụng khi học viên làm bài thi.",
  "Policies used for new tenant applications and orders.":
    "Chính sách áp dụng cho đơn đăng ký tổ chức và đơn hàng mới.",
  "Manage business policies used by new tenant applications.":
    "Quản lý chính sách nghiệp vụ áp dụng cho các đơn đăng ký tổ chức mới.",
  "Loading settings...": "Đang tải cài đặt...",
  "Saving changes...": "Đang lưu thay đổi...",
  "Reset to defaults": "Khôi phục mặc định",
  "Configure the default policies and operating parameters across the platform.":
    "Cấu hình các chính sách và tham số vận hành mặc định áp dụng trên toàn hệ thống.",
  "New values apply only to applications approved and notifications sent after you save.":
    "Giá trị mới chỉ áp dụng cho đơn đăng ký được duyệt và thông báo hồ sơ được gửi sau khi bạn lưu.",
  "≈ {days} days": "≈ {days} ngày",
  "≈ {value} days": "≈ {value} ngày",
  "≈ {value} hours": "≈ {value} giờ",
  "≈ {value} minutes": "≈ {value} phút",
  "You have {count} unsaved changes": "Bạn có {count} thay đổi chưa lưu",
  "Reset to default values?": "Khôi phục về giá trị mặc định?",
  "Every parameter will be filled with its default value. Nothing is saved until you press Save changes.": "Mọi tham số sẽ được điền lại bằng giá trị mặc định. Chưa có gì được lưu cho đến khi bạn bấm Lưu thay đổi.",
  "Fill defaults": "Điền mặc định",
  "Keep editing": "Tiếp tục chỉnh sửa",
  "Turn off AI features?": "Tắt tính năng AI?",
  "Saving will switch off the following. It takes effect for everyone on the platform right away.": "Khi lưu, các mục sau sẽ bị tắt và có hiệu lực ngay với toàn bộ nền tảng.",
  "Turn off and save": "Tắt và lưu",
  "Exam attempts cannot be scored by AI until it is turned back on.": "Các bài thi sẽ không được AI chấm cho đến khi bật lại.",
  "Students' practice answers cannot be scored until it is turned back on.": "Bài luyện tập của học viên sẽ không được chấm cho đến khi bật lại.",
  "No editable platform settings are available.":
    "Hiện chưa có cài đặt nền tảng nào có thể chỉnh sửa.",
  "Unsaved changes": "Có thay đổi chưa lưu",
  "All changes are saved": "Tất cả thay đổi đã được lưu",
  "Settings could not be loaded or saved.": "Không thể tải hoặc lưu cài đặt.",
  "Platform settings saved.": "Đã lưu cài đặt nền tảng.",
  "Free student limit": "Hạn mức học viên miễn phí",
  "The number of learner seats granted when a tenant application is approved.":
    "Số chỗ học viên được cấp khi đơn đăng ký tổ chức được duyệt.",
  "Tenant application response time": "Thời gian phản hồi hồ sơ tổ chức",
  "The response time promised to applicants in the application email.":
    "Thời gian phản hồi được cam kết với người đăng ký trong email hồ sơ.",
  students: "học viên",
  hours: "giờ",
  "Pending order expiry": "Hết hạn đơn hàng chờ thanh toán",
  "A pending order expires after this time.": "Đơn hàng chờ thanh toán sẽ hết hạn sau khoảng thời gian này.",
  "Exam answer grace period": "Thời gian gia hạn nộp đáp án",
  "How long after an exam ends late answers are still accepted.": "Thời gian sau khi kỳ thi kết thúc mà đáp án nộp muộn vẫn được nhận.",
  "AI question generation": "Sinh đề bằng AI",
  "Turn AI question generation on or off; when off, new jobs are refused.": "Bật hoặc tắt sinh đề bằng AI; khi tắt, yêu cầu sinh đề mới bị từ chối.",
  "AI exam scoring": "Chấm thi bằng AI",
  "Turn AI exam scoring on or off; when off, scoring fails and can be retried later.": "Bật hoặc tắt chấm thi bằng AI; khi tắt, lượt chấm sẽ lỗi và có thể chấm lại sau.",
  "AI practice scoring": "Chấm luyện tập bằng AI",
  "Turn AI practice scoring on or off; when off, scoring fails and can be retried later.": "Bật hoặc tắt chấm bài luyện tập bằng AI; khi tắt, lượt chấm sẽ lỗi và có thể chấm lại sau.",
  "AI chat": "Trò chuyện AI",
  "Turn AI chat on or off; when off, requests get a paused message.": "Bật hoặc tắt trò chuyện AI; khi tắt, người dùng nhận thông báo tạm ngưng.",
  "AI picture generation": "Sinh ảnh bằng AI",
  "Let question generation draw pictures with the picture model; when off, questions use a drawn chart instead.": "Cho phép sinh đề vẽ ảnh bằng model sinh ảnh; khi tắt, câu hỏi dùng biểu đồ vẽ sẵn thay thế.",
  "AI picture attempts": "Số lần vẽ ảnh AI",
  "Times a Describe Image picture is painted before giving up; a paint failure or an image review refusal each uses one.": "Số lần vẽ một ảnh Describe Image trước khi bỏ cuộc; mỗi lần vẽ lỗi hoặc bị AI duyệt ảnh từ chối tính một lần.",
  "Chart when a picture fails": "Chuyển biểu đồ khi vẽ ảnh lỗi",
  "When a picture fails every attempt, make the question as a chart at once; when off, you are asked first.": "Khi ảnh lỗi hết số lần vẽ, tự làm câu hỏi thành biểu đồ; khi tắt, hệ thống hỏi bạn trước.",
  "attempts": "lần",
  "Most write-and-review rounds for one generated question": "Số vòng viết – duyệt tối đa cho một câu sinh đề",
  "One round is the AI writing the question and reviewing it. The first round is the first write; each later round is a rewrite when the review asks for changes. For example, 8 rounds = 1 first write + 7 rewrites.": "Một vòng gồm AI viết câu hỏi và duyệt lại. Vòng đầu là lần viết đầu tiên; mỗi vòng sau là một lần viết lại khi bản duyệt yêu cầu sửa. Ví dụ 8 vòng = 1 lần viết đầu + 7 lần viết lại.",
  "calls": "lượt",
  "rounds": "vòng",
  "Practice scoring rate limit": "Giới hạn tốc độ chấm luyện tập",
  "The most practice scoring requests allowed per minute.": "Số yêu cầu chấm bài luyện tập tối đa mỗi phút.",
  "Practice scoring retries": "Số lần chấm lại bài luyện tập",
  "How many times a failed practice scoring attempt is retried.": "Số lần tự chấm lại khi chấm bài luyện tập bị lỗi.",
  "requests/minute": "yêu cầu/phút",
  "retries": "lần",
  "minutes": "phút",
  "seconds": "giây",
  "Tenant applications": "Đơn đăng ký tổ chức",
  "Filter applications by status": "Lọc đơn đăng ký theo trạng thái",
  "All statuses": "Tất cả trạng thái",
  "All sources": "Tất cả nguồn",
  Source: "Nguồn",
  "AI generated": "AI tạo",
  Manual: "Thủ công",
  Pending: "Đang chờ",
  Approved: "Đã duyệt",
  Rejected: "Bị từ chối",
  Contact: "Liên hệ",
  Type: "Loại",
  "Tax code": "Mã số thuế",
  "Applications could not be loaded. Try again shortly.":
    "Không thể tải danh sách đơn đăng ký. Vui lòng thử lại sau.",
  Retry: "Thử lại",
  "Recipient organization": "Tổ chức nhận gói",
  "Package to grant": "Gói được cấp",
  "Contract information": "Thông tin hợp đồng",
  "Check the organization and package details against the contract before granting.":
    "Đối chiếu thông tin tổ chức và gói với hợp đồng trước khi cấp gói.",
  "Could not load organizations. Please try again.":
    "Không thể tải danh sách tổ chức. Vui lòng thử lại.",
  "Total applications": "Tổng số đơn đăng ký",
  "Needs review": "Cần xem xét",
  "No applications found": "Không tìm thấy đơn đăng ký",
  "Try another status filter.": "Hãy thử bộ lọc trạng thái khác.",
  "Loading application...": "Đang tải đơn đăng ký...",
  "This application was not found or is no longer available.":
    "Không tìm thấy đơn đăng ký hoặc đơn không còn khả dụng.",
  "The application could not be updated. Please try again.":
    "Không thể cập nhật đơn đăng ký. Vui lòng thử lại.",
  "Application details": "Chi tiết đơn đăng ký",
  "Review decision": "Quyết định xét duyệt",
  "Current status": "Trạng thái hiện tại",
  "Rejection reason": "Lý do từ chối",
  "Explain what must be corrected": "Giải thích nội dung cần chỉnh sửa",
  "Approving...": "Đang duyệt...",
  "Approve application": "Duyệt đơn đăng ký",
  "Rejecting...": "Đang từ chối...",
  "Reject application": "Từ chối đơn đăng ký",
  "Reject this application?": "Từ chối đơn đăng ký này?",
  "The applicant receives this reason by email. Explain what must be corrected.":
    "Người nộp đơn sẽ nhận lý do này qua email. Hãy nêu rõ nội dung cần chỉnh sửa.",
  "Submitted at": "Thời điểm nộp đơn",
  "Organization information": "Thông tin tổ chức",
  Representative: "Thông tin người đại diện",
  "Application status": "Trạng thái hồ sơ",
  "Look up": "Tra cứu",
  "Time left to respond": "Thời hạn phản hồi còn lại",
  "Overdue by": "Đã quá hạn",
  "Language center": "Trung tâm ngoại ngữ",
  Other: "Khác",
  "Organization type": "Loại tổ chức",
  "Requested tenant code": "Mã tổ chức yêu cầu",
  "Work email": "Email công việc",
  "Phone number": "Số điện thoại",
  "Reviewed by": "Người xét duyệt",
  "Reviewed at": "Thời điểm xét duyệt",
  "Provisioning upon approval": "Dự kiến kích hoạt khi phê duyệt",
  "Resources and credentials prepared for this tenant.":
    "Tài nguyên và thông tin quản trị sẽ được khởi tạo cho tổ chức này.",
  "Initial plan": "Gói dịch vụ ban đầu",
  "Starter (Free tier)": "Gói Starter (Miễn phí)",
  "50 students": "50 học viên",
  "Host admin account": "Tài khoản Quản trị viên (Host Admin)",
  "Credentials delivery": "Phương thức bàn giao",
  "Secure email with temporary password": "Email bảo mật kèm mật khẩu tạm thời",
  "Tenant access URL": "Địa chỉ truy cập dự kiến",
  "Approving provisions the tenant workspace, grants the student quota, and dispatches the activation email immediately.":
    "Khi duyệt, hệ thống sẽ tự động kích hoạt tổ chức, cấp hạn mức học viên và gửi email bàn giao ngay lập tức.",
  "Verification & review checks": "Kiểm tra thẩm định hồ sơ",
  "Verify that the tax code matches the legal entity on the national registry.":
    "Đối chiếu mã số thuế với Cổng thông tin doanh nghiệp quốc gia để xác minh pháp nhân.",
  "Requested code is formatted properly and available across active tenants.":
    "Mã tổ chức hợp lệ, dùng làm tiền tố định danh học viên và tên miền riêng.",
  "Credentials and onboarding communications will be delivered to the work email.":
    "Thông tin tài khoản và thông báo hệ thống sẽ được gửi đến email công việc của người đại diện.",
  "Approve dossier": "Duyệt hồ sơ",
  "Processing progress (SLA)": "Tiến độ xử lý (SLA)",
  "Remaining:": "Còn lại:",
  "Application received": "Đã tiếp nhận đơn",
  "Awaiting admin review": "Chờ Admin phê duyệt",
  "Application approved": "Đã phê duyệt",
  "Application rejected": "Đã từ chối",
  "Verification & review": "Kiểm tra thẩm định",
  "Valid tenant identifier format": "Mã tổ chức hợp lệ",
  "Look up the tax code to cross-check it": "Tra cứu mã số thuế để đối chiếu",

  "Plan catalog": "Danh mục gói",
  "+ Add plan": "+ Thêm gói",
  "Total plans": "Tổng số gói",
  "Active plans": "Gói đang hoạt động",
  "Draft plans": "Gói bản nháp",
  "Edit plan": "Chỉnh sửa gói",
  "Create plan": "Tạo gói",
  General: "Thông tin chung",
  "Pricing & limits": "Giá và giới hạn",
  "Plan name": "Tên gói",
  "Plan type": "Loại gói",
  "Exam package": "Gói kỳ thi",
  "Student capacity": "Sức chứa học viên",
  Description: "Mô tả",
  Price: "Giá",
  Currency: "Đơn vị tiền tệ",
  "Duration (days)": "Thời hạn (ngày)",
  "Students per session": "Số học viên mỗi lượt",
  "Extra student slots": "Số chỗ học viên bổ sung",
  "Maximum 2,000 students.": "Tối đa 2.000 học viên.",
  "Catalog plans use VND. Legacy values are not converted automatically.":
    "Các gói trong danh mục sử dụng VND. Giá trị cũ không được tự động quy đổi.",
  "Save changes": "Lưu thay đổi",
  "Create draft": "Tạo bản nháp",
  Cancel: "Hủy",
  "Filter plans by type": "Lọc gói theo loại",
  All: "Tất cả",
  "Capacity add-ons": "Gói bổ sung sức chứa",
  Term: "Thời hạn",
  Capacity: "Sức chứa",
  Permanent: "Vĩnh viễn",
  Edit: "Chỉnh sửa",
  Activate: "Kích hoạt",
  Archive: "Lưu trữ",
  "Delete draft": "Xóa bản nháp",
  "Delete this draft?": "Xóa bản nháp này?",
  "No plans found": "Không tìm thấy gói nào",
  "Loading plans...": "Đang tải danh sách gói...",
  "Plans could not be loaded or saved.": "Không thể tải hoặc lưu danh sách gói.",
  "Plan updated.": "Đã cập nhật gói.",
  "Plan draft created.": "Đã tạo bản nháp gói.",
  "Plan activated.": "Đã kích hoạt gói.",
  "Plan archived.": "Đã lưu trữ gói.",

  "License codes": "Mã bản quyền",
  "Activation codes": "Mã kích hoạt",
  "License Code": "Mã kịch hoạt",
  "Host email": "Email Host",
  "The first host account is created for this email and its password is sent there.":
    "Tài khoản Host đầu tiên được tạo theo email này và mật khẩu được gửi tới đó.",
  "The student limit starts at the free limit in Platform settings. Grant packages after the tenant is created.":
    "Hạn mức học viên lấy theo mức miễn phí trong Platform settings. Cấp gói sau khi tạo tổ chức.",
  "Host account": "Tài khoản Host",
  "The host password has been emailed to this address.": "Mật khẩu Host đã được gửi tới email này.",
  "Grant package now": "Cấp gói ngay",
  "Grant packages to organizations under contract and review issued codes.":
    "Cấp gói cho tổ chức theo hợp đồng và theo dõi các mã đã phát hành.",
  "Grant package": "Cấp gói",
  Contract: "Hợp đồng",
  "Package period": "Thời hạn gói",
  "Find organization": "Tìm tổ chức",
  Confirm: "Xác nhận",
  Details: "Thông tin",
  Preview: "Xem trước",
  "Organization code, tax code or contact email": "Mã tổ chức, mã số thuế hoặc email liên hệ",
  "Type at least 2 characters to search.": "Nhập ít nhất 2 ký tự để tìm.",
  "No organization matches this search.": "Không tìm thấy tổ chức phù hợp.",
  "Only active organizations can receive a package.":
    "Chỉ tổ chức đang hoạt động mới được cấp gói.",
  "Searching...": "Đang tìm...",
  Select: "Chọn",
  "Organization name": "Tên tổ chức",
  "Organization code": "Mã tổ chức",
  "Facility type": "Loại cơ sở",
  "Current hosts": "Host hiện tại",
  "No host account yet": "Chưa có tài khoản Host",
  "Check the tax code against the paper contract before continuing.":
    "Đối chiếu mã số thuế với hợp đồng giấy trước khi tiếp tục.",
  "Select an active plan": "Chọn gói đang bán",
  "Start date": "Ngày bắt đầu",
  "Pre-filled to continue the current package of this plan. Change it only to match the contract.":
    "Tự điền để nối tiếp gói hiện tại cùng loại. Chỉ sửa khi hợp đồng ghi ngày khác.",
  "Contract number": "Số hợp đồng",
  "Enter the contract number.": "Vui lòng nhập số hợp đồng.",
  "Select a plan.": "Vui lòng chọn gói.",
  Runs: "Thời gian chạy",
  "Max students per exam": "Số học viên tối đa mỗi kỳ thi",
  "Student seats added": "Số chỗ học viên được cộng",
  Continues: "Nối tiếp gói",
  "Student capacity is permanent and cannot be revoked after it is granted.":
    "Chỗ học viên được cộng vĩnh viễn và không thu hồi được sau khi cấp.",
  "Package granted.": "Đã cấp gói.",
  "The package could not be granted.": "Không cấp được gói.",
  Back: "Quay lại",
  Continue: "Tiếp tục",
  "Granting package...": "Đang cấp gói...",
  Main: "Cơ sở chính",
  "Test center": "Trung tâm thi",
  "Review and manage codes issued by the platform.":
    "Theo dõi và quản lý các mã được phát hành bởi nền tảng.",
  "Create code": "Tạo mã",
  "Lookup code": "Tra cứu mã",
  "Create activation code": "Tạo mã kích hoạt",
  "Code created": "Đã tạo mã",
  "The code was created securely. Reveal it only when you are ready to share it.":
    "Mã đã được tạo an toàn. Chỉ hiển thị mã khi bạn sẵn sàng chia sẻ.",
  "Issued on": "Ngày phát hành",
  "Code expires": "Hạn sử dụng mã",
  "Redeemed on": "Ngày kích hoạt",
  "Not redeemed": "Chưa sử dụng",
  "No expiry": "Không thời hạn",
  "Issue a code": "Phát hành mã",
  "Lookup activation code": "Tra cứu mã kích hoạt",
  "Code expiry": "Thời hạn mã",
  "Select active exam package": "Chọn gói kỳ thi đang hoạt động",
  "Refresh plans": "Làm mới danh sách gói",
  "Recover issuance result": "Khôi phục kết quả phát hành",
  "Start a new issuance": "Bắt đầu phát hành mới",
  "Start another issuance?": "Bắt đầu một lần phát hành khác?",
  "Issue code": "Phát hành mã",
  "License inventory": "Kho mã bản quyền",
  "Masked code": "Mã đã ẩn",
  Recipient: "Bên nhận",
  "Public ID": "ID công khai",
  Issued: "Đã phát hành",
  Expires: "Hết hạn",
  Revoke: "Thu hồi",
  "Loading codes...": "Đang tải mã...",
  "No license codes found": "Không tìm thấy mã bản quyền",
  "No codes match these filters.": "Không có mã phù hợp với bộ lọc.",
  Reset: "Đặt lại",
  Previous: "Trước",
  Next: "Sau",
  "Find a code safely": "Tra cứu mã an toàn",
  "License code": "Mã bản quyền",
  "Activation code": "Mã kích hoạt",
  Lookup: "Tra cứu",
  "Lookup result": "Kết quả tra cứu",
  "No matching code was found.": "Không tìm thấy mã phù hợp.",
  Reveal: "Hiển thị mã",
  "Reveal license code": "Hiển thị mã bản quyền",
  "Copy code": "Sao chép mã",
  "Code copied.": "Đã sao chép mã.",
  "Revoke license code?": "Thu hồi mã bản quyền?",
  "Revoke code": "Thu hồi mã",
  Subscription: "Gói đăng ký",
  "Code only": "Chỉ mã",
  "Exam subscription": "Gói đăng ký kỳ thi",
  "Scheduled sessions cancelled": "Số lượt đã lên lịch bị hủy",
  "Open sessions preserved": "Giữ nguyên lượt đang mở",
  "Closed sessions preserved": "Giữ nguyên lượt đã đóng",
  "Refresh preview": "Làm mới xem trước",
  "No scheduled sessions": "Không có lượt đã lên lịch",
  "Revoked by platform administrator": "Được thu hồi bởi quản trị viên nền tảng",

  "Task Type Catalog": "Danh mục dạng bài",
  "Create task type": "Tạo dạng bài",
  "Submit for approval": "Gửi duyệt",
  "Approve and activate": "Duyệt và kích hoạt",
  "Edit task type": "Chỉnh sửa dạng bài",
  "Task type created.": "Đã tạo dạng bài.",
  "Task type updated.": "Đã cập nhật dạng bài.",
  "Task type removed from the active catalog.": "Đã xóa dạng bài khỏi danh mục đang hoạt động.",
  "Task type is back in use.": "Dạng bài đã được dùng lại.",
  "Could not reactivate this task type.": "Không kích hoạt lại được dạng bài này.",
  "Could not load the task type catalog. Please refresh.":
    "Không thể tải danh mục dạng bài. Vui lòng làm mới.",
  "Task type": "Dạng bài",
  Section: "Phần thi",
  Requirements: "Yêu cầu",
  Scored: "Tính điểm",
  "Task type actions": "Thao tác dạng bài",
  "Drag to reorder": "Kéo để sắp xếp",
  "Edit details": "Chỉnh chi tiết",
  "Task type details": "Chi tiết dạng bài",
  "Question pool": "Nhóm câu hỏi",
  Pool: "Nhóm",
  Official: "Chính thức",
  Practice: "Luyện tập",
  "Exam questions can be drawn into exams; practice questions are only used for practice. This cannot be changed later.":
    "Câu hỏi chính thức có thể được rút vào bài thi; câu hỏi luyện tập chỉ dùng để luyện tập. Không thể đổi sau khi tạo.",
  "Repeat Sentence needs the sentence the student must repeat in the reference answer.":
    "Repeat Sentence cần câu thí sinh phải nhắc lại, điền vào đáp án tham khảo.",
  "Choose file": "Chọn tệp",
  "Replace file": "Đổi tệp",
  "No file chosen": "Chưa chọn tệp",
  "Uploading…": "Đang tải lên…",
  Done: "Xong",
  "Skill weights": "Trọng số kỹ năng",
  questions: "câu",
  Questions: "Số câu",
  "Time (s)": "Thời gian (giây)",
  Prep: "Chuẩn bị",
  Response: "Trả lời",
  "No task types in this section yet.": "Chưa có dạng bài nào trong phần này.",
  "Search task types, keys, or sections": "Tìm dạng bài, mã hoặc phần thi",
  "Search task types": "Tìm dạng bài",
  "Filter task types by section": "Lọc dạng bài theo phần thi",
  "Filter task types by status": "Lọc dạng bài theo trạng thái",
  "Filter task types by scoring": "Lọc dạng bài theo tính điểm",
  "All sections": "Tất cả phần thi",
  "All scoring modes": "Tất cả chế độ tính điểm",
  Yes: "Có",
  No: "Không",
  "No task types are currently in the catalog.": "Hiện chưa có dạng bài trong danh mục.",
  "Loading task type catalog...": "Đang tải danh mục dạng bài...",
  "Prompt text": "Nội dung đề bài",
  Audio: "Âm thanh",
  Image: "Hình ảnh",
  Options: "Các lựa chọn",
  "Correct answer": "Đáp án đúng",
  "Word count": "Số từ",
  "Single correct": "Một đáp án đúng",
  "Ordered options": "Thứ tự lựa chọn",
  "Task type key": "Mã dạng bài",
  "Display name": "Tên hiển thị",
  "Short name": "Tên viết tắt",
  "Student instruction": "Hướng dẫn cho thí sinh",
  "Shown to students above every question of this task type.":
    "Hiển thị cho thí sinh phía trên mọi câu hỏi thuộc dạng bài này.",
  "Plain text. You can edit it even after the task type is locked.":
    "Văn bản thuần. Vẫn sửa được kể cả khi dạng bài đã bị khóa.",
  "Enter the instruction students will see.": "Nhập hướng dẫn mà thí sinh sẽ thấy.",
  "Display order": "Thứ tự hiển thị",
  "Available for new questions": "Cho phép dùng cho câu hỏi mới",
  "Screen key": "Mã màn hình",
  "Contract version": "Phiên bản contract",
  "Select a released screen": "Chọn màn hình đã phát hành",
  "Select a contract version": "Chọn phiên bản contract",

  "Platform users": "Người dùng nền tảng",
  "Manage platform managers and academic staff accounts.":
    "Quản lý tài khoản quản lý nền tảng và nhân sự học thuật.",
  "Create platform user": "Tạo người dùng nền tảng",
  "Update platform user": "Cập nhật người dùng nền tảng",
  Email: "Email",
  "Email and username cannot be changed in this flow.":
    "Không thể thay đổi email và tên đăng nhập trong luồng này.",
  "Full name": "Họ và tên",
  "A temporary password will be generated and sent to the user's email.":
    "Mật khẩu tạm thời sẽ được tự động tạo và gửi đến email của người dùng.",
  Phone: "Số điện thoại",
  "Date of birth": "Ngày sinh",
  "Search by name or email": "Tìm theo họ tên hoặc email",
  Role: "Vai trò",
  "Filter by role": "Lọc theo vai trò",
  "Filter by status": "Lọc theo trạng thái",
  "All roles": "Tất cả vai trò",
  "Show archived": "Hiển thị đã lưu trữ",
  "Protected account": "Tài khoản được bảo vệ",
  "No actions available": "Không thể thao tác",
  "Can't act on your own account": "Không thể thao tác với chính bạn",
  "Can't act on a platform administrator": "Không thể thao tác với quản trị viên nền tảng",
  "Platform user created.": "Đã tạo người dùng nền tảng.",
  "Platform user suspended.": "Đã tạm ngưng người dùng nền tảng.",
  "Platform user reactivated.": "Đã kích hoạt lại người dùng nền tảng.",
  "Platform user profile updated.": "Đã cập nhật hồ sơ người dùng nền tảng.",
  "A temporary password was generated and sent by email.":
    "Đã tạo mật khẩu tạm thời và gửi qua email.",
  "Platform user archived.": "Đã lưu trữ người dùng nền tảng.",
  "Platform user restored.": "Đã khôi phục người dùng nền tảng.",
  "Loading platform users...": "Đang tải người dùng nền tảng...",
  "No platform users found.": "Không tìm thấy người dùng nền tảng.",
  "Unable to load platform users.": "Không thể tải người dùng nền tảng.",
  Suspend: "Tạm ngưng",
  Reactivate: "Kích hoạt lại",
  "Update profile": "Cập nhật hồ sơ",
  "View activity history": "Xem lịch sử thao tác",
  "Reset password": "Đặt lại mật khẩu",
  Restore: "Khôi phục",
  "Reset platform user password": "Đặt lại mật khẩu người dùng nền tảng",
  "A new temporary password will be generated and sent to this user's email. Continue?":
    "Một mật khẩu tạm thời mới sẽ được tạo và gửi tới email của người dùng. Tiếp tục?",
  "Archive this platform user? They will lose access, but the account can be restored later.":
    "Lưu trữ người dùng nền tảng này? Tài khoản sẽ mất quyền truy cập nhưng có thể khôi phục sau.",
  "Restore this platform user and allow them to sign in again?":
    "Khôi phục người dùng nền tảng này và cho phép đăng nhập lại?",
  "Reactivate this platform user and allow them to sign in again?":
    "Kích hoạt lại người dùng nền tảng này và cho phép đăng nhập lại?",
  "Your account and platform administrators are read-only here.":
    "Tài khoản của bạn và quản trị viên nền tảng chỉ được xem tại đây.",
  "Archived accounts cannot sign in and are hidden unless this filter is enabled.":
    "Tài khoản đã lưu trữ không thể đăng nhập và bị ẩn nếu chưa bật bộ lọc này.",
  "Platform manager": "Quản lý nền tảng",
  "Academic manager": "Quản lý học thuật",
  "Academic staff": "Nhân sự học thuật",
  Active: "Đang hoạt động",
  Suspended: "Đã tạm ngưng",
  "Expiring soon": "Sắp hết hạn",
  Expired: "Đã hết hạn",
  Inactive: "Không hoạt động",
  "Students per session for this exam package.":
    "Số lượng học viên tối đa cho gói kỳ thi này.",
  "Starter (500 users)": "Starter (500 người dùng)",
  "Professional (1000 users)": "Professional (1.000 người dùng)",
  "Professional (1,000 users)": "Professional (1.000 người dùng)",
  "Enterprise (Unlimited)": "Enterprise (Không giới hạn)",
  "Starter (500 người dùng)": "Starter (500 người dùng)",
  "Professional (1.000 người dùng)": "Professional (1.000 người dùng)",
  "Enterprise (Không giới hạn)": "Enterprise (Không giới hạn)",

  "Question Bank": "Ngân hàng câu hỏi",
  "Add question": "Thêm câu hỏi",
  "Enter a code or question content...": "Nhập mã hoặc nội dung câu hỏi...",
  "Total questions": "Tổng số câu hỏi",
  Listening: "Nghe",
  Reading: "Đọc",
  Writing: "Viết",
  Speaking: "Nói",
  Draft: "Bản nháp",
  Publish: "Phát hành",
  "View details": "Xem chi tiết",
  "No questions found": "Không tìm thấy câu hỏi",
  "Clear filters": "Xóa bộ lọc",
  "Question information": "Thông tin câu hỏi",
  Identity: "Định danh",
  Classification: "Phân loại",
  "Question code": "Mã câu hỏi",
  Visibility: "Hiển thị",
  Revision: "Phiên bản chỉnh sửa",
  Prompt: "Đề bài",
  "Prompt media": "Tệp phương tiện của đề bài",
  Answers: "Đáp án",
  "Answer key": "Đáp án chuẩn",
  "New question": "Câu hỏi mới",
  "Create PTE Question": "Tạo câu hỏi PTE",
  "Minimum word count": "Số từ tối thiểu",
  "Maximum word count": "Số từ tối đa",
  "Add option": "Thêm lựa chọn",
  Remove: "Xóa",
  "Save Draft": "Lưu bản nháp",
  "Create Draft": "Tạo bản nháp",
  "Edit Question Revision": "Chỉnh sửa phiên bản câu hỏi",
  "Loading task types...": "Đang tải danh sách dạng bài...",
  Title: "Tiêu đề",
  "Audio prompt": "Âm thanh đề bài",
  "Image prompt": "Hình ảnh đề bài",
  "Question prompt preview": "Xem trước đề bài",
  "Reference answer": "Đáp án tham khảo",
  "Audio transcript": "Lời thoại audio",
  "Enter the question prompt…": "Nhập nội dung đề bài…",
  "Enter a hint or a sample answer…": "Nhập gợi ý hoặc đáp án mẫu…",
  "Enter what the audio says…": "Nhập lời thoại của audio…",
  "Answer hints": "Gợi ý trả lời",
  "Shown to students in practice on request. Explain how to approach the item; never give the answer.":
    "Học viên luyện tập xem khi bấm gợi ý. Hướng dẫn cách làm, không đưa đáp án.",
  "Answer hint (Vietnamese)": "Gợi ý trả lời (Tiếng Việt)",
  "Answer hint (English)": "Gợi ý trả lời (Tiếng Anh)",
  "Correct answer text": "Nội dung đáp án đúng",
  "Question created as a draft.": "Đã tạo câu hỏi ở trạng thái bản nháp.",
  "Question draft saved.": "Đã lưu bản nháp câu hỏi.",
  "The pool can be changed only while the question is a draft.":
    "Chỉ đổi được nhóm câu hỏi khi câu hỏi còn là bản nháp.",
  "The pool is locked once a question is submitted. Open a new draft revision to change it.":
    "Nhóm câu hỏi bị khóa sau khi gửi duyệt. Hãy tạo bản nháp chỉnh sửa mới để đổi.",
  "Move this question to Practice?": "Chuyển câu hỏi này sang Practice?",
  "Practice questions show answers and feedback to learners. Once published, this question will leave the Official pool and can no longer be drawn into exams.":
    "Câu hỏi Practice hiển thị đáp án và phản hồi cho học viên. Sau khi phát hành, câu hỏi sẽ rời nhóm Official và không thể được chọn vào đề thi nữa.",
  "This question has already been published. If it was used in a real exam, moving it to Practice may leak exam content.":
    "Câu hỏi này đã từng được phát hành. Nếu đã dùng trong kỳ thi thật, chuyển sang Practice có thể làm lộ đề thi.",
  "Move this question to Official?": "Chuyển câu hỏi này sang Official?",
  "Once published, this question can be drawn into exams and will leave the Practice pool. Make sure it has been reviewed to exam standard.":
    "Sau khi phát hành, câu hỏi có thể được chọn vào đề thi và sẽ rời nhóm Practice. Hãy chắc chắn câu hỏi đã được kiểm duyệt đạt chuẩn đề thi.",
  "Change pool": "Đổi nhóm",
  "Skill weights must total exactly 100. Current totals:":
    "Tổng trọng số mỗi kỹ năng phải đúng bằng 100. Tổng hiện tại:",
  "Keep current pool": "Giữ nhóm hiện tại",
  "Media upload failed. Please try again.": "Tải tệp phương tiện thất bại. Vui lòng thử lại.",
  "Task type configuration is unavailable. Please refresh and try again.":
    "Không có cấu hình dạng bài. Vui lòng làm mới và thử lại.",
  "Title is required.": "Tiêu đề là bắt buộc.",
  "Prompt text is required for this task.": "Dạng bài này yêu cầu nội dung đề bài.",
  "An audio prompt is required for this task.": "Dạng bài này yêu cầu âm thanh đề bài.",
  "An image prompt is required for this task.": "Dạng bài này yêu cầu hình ảnh đề bài.",
  "Minimum and maximum word counts are required for this task.":
    "Dạng bài này yêu cầu số từ tối thiểu và tối đa.",
  "A correct answer is required for this task.": "Dạng bài này yêu cầu đáp án đúng.",
  "Every option must contain text.": "Mỗi lựa chọn phải có nội dung.",
  "Select at least one correct option.": "Hãy chọn ít nhất một lựa chọn đúng.",
  "Single-choice tasks require exactly one correct option.":
    "Dạng bài một đáp án yêu cầu chính xác một lựa chọn đúng.",
  "A question used in exams needs a CEFR level. Pick one before saving.":
    "Câu dùng cho đề thi cần có trình độ CEFR. Hãy chọn trình độ trước khi lưu.",
  "Could not load task types. Please refresh.": "Không thể tải dạng bài. Vui lòng làm mới.",
  "Could not save the question. Check the required fields and try again.":
    "Không thể lưu câu hỏi. Hãy kiểm tra các trường bắt buộc và thử lại.",
  "Could not load this question.": "Không thể tải câu hỏi.",
  "Could not create a draft revision for this question.":
    "Không thể tạo phiên bản nháp cho câu hỏi này.",
  "This question is waiting for admin approval and cannot be edited yet.":
    "Câu hỏi đang chờ quản trị viên duyệt nên chưa thể chỉnh sửa.",
  "Archived questions cannot be edited.": "Câu hỏi đã lưu trữ không thể chỉnh sửa.",
  "Could not update this question's status. Please try again.":
    "Không thể cập nhật trạng thái câu hỏi. Vui lòng thử lại.",
  "Cloudinary upload failed": "Tải lên Cloudinary thất bại",

  "Exam Templates": "Ma trận đề thi",
  "Clone to new draft": "Tạo bản nháp mới",
  "Create template": "Tạo ma trận",
  Delete: "Xóa",
  "Create exam template": "Tạo ma trận đề thi",
  Code: "Mã",
  Name: "Tên",
  "Template policy": "Chính sách ma trận",
  "Template information": "Thông tin ma trận",
  "Created by": "Người tạo",
  "Time frame": "Khung thời gian",
  "CEFR mix": "Tỉ lệ CEFR",
  "Not set": "Chưa đặt",
  "The minutes each part of the test may take, and the most the whole test may take. Exams built from this template are planned to fit.":
    "Số phút mỗi phần của bài thi được dùng và tổng tối đa của cả bài. Đề tạo từ ma trận này được lập kế hoạch để nằm trong khung.",
  "Speaking & Writing": "Nói & Viết",
  "Minimum (min)": "Tối thiểu (phút)",
  "Maximum (min)": "Tối đa (phút)",
  "Test ceiling (min)": "Trần cả bài (phút)",
  "Restore Pearson window": "Khôi phục khung Pearson",
  "Enter a positive number of minutes in every field.": "Nhập số phút dương ở mọi ô.",
  "The minimum of this part must not exceed its maximum.":
    "Tối thiểu của phần này không được vượt tối đa.",
  "The ceiling must cover the three minimums together.":
    "Trần cả bài phải đủ cho tổng ba mức tối thiểu.",
  "Time frame saved": "Đã lưu khung thời gian",
  "Template saved": "Đã lưu ma trận đề",
  "Could not save the time frame.": "Không thể lưu khung thời gian.",
  "The share of questions of each CEFR level that exams built from this template aim for. The percentages must add up to 100.":
    "Tỉ lệ câu hỏi theo từng mức CEFR mà đề tạo từ ma trận này hướng tới. Tổng các phần trăm phải bằng 100.",
  Total: "Tổng",
  "Use whole numbers from 0 to 100 that add up to 100.":
    "Dùng số nguyên từ 0 đến 100 và cộng lại bằng 100.",
  "CEFR mix saved": "Đã lưu tỉ lệ CEFR",
  "Could not save the CEFR mix.": "Không thể lưu tỉ lệ CEFR.",
  "Planned duration": "Thời lượng dự kiến",
  "Part time": "Theo phần thi",
  Time: "Thời gian",
  "Exam duration": "Thời lượng bài thi",
  "Set the minutes of Reading and Listening here; every question of the part, Summarize Spoken Text included, shares that time. Speaking & Writing follows the time of each task type.":
    "Nhập số phút của Đọc và Nghe tại đây; mọi câu trong phần, kể cả Summarize Spoken Text, dùng chung thời lượng đó. Nói & Viết tính theo thời gian của từng dạng câu.",
  Window: "Khung",
  "Can fit": "Đạt được",
  "Cannot fit": "Không đạt được",
  "No time frame set": "Chưa đặt khung thời gian",
  "Test ceiling": "Trần cả bài",
  min: "phút",
  "CEFR level": "Mức CEFR",
  "Not classified": "Chưa phân loại",
  "Required for an exam question.":
    "Bắt buộc với câu hỏi dùng cho đề thi.",
  CEFR: "CEFR",
  Created: "Ngày tạo",
  Unknown: "Không rõ",
  "Template actions": "Thao tác ma trận",
  "Table view": "Chế độ xem bảng",
  "Questions & timing": "Số câu & thời gian",
  Weights: "Trọng số",
  "Leave without saving?": "Rời đi mà không lưu?",
  "You have unsaved changes to this template. If you leave now, they will be lost.":
    "Bạn có thay đổi chưa lưu trong ma trận này. Nếu rời đi bây giờ, các thay đổi sẽ bị mất.",
  "Stay on this page": "Ở lại trang này",
  "This question has changes that are not saved. If you leave now, they will be lost.":
    "Câu hỏi có thay đổi chưa lưu. Nếu rời đi bây giờ, các thay đổi sẽ bị mất.",
  "Leave without saving": "Rời đi, không lưu",
  Save: "Lưu",
  "Standard PTE": "PTE tiêu chuẩn",
  "Custom task set": "Bộ dạng bài tùy chỉnh",
  "Custom templates may use selected task types without requiring the complete standard PTE catalog.":
    "Ma trận tùy chỉnh có thể dùng các dạng bài đã chọn mà không cần toàn bộ danh mục PTE tiêu chuẩn.",
  "Could not create this exam template.": "Không thể tạo ma trận đề thi này.",
  "Could not delete this exam template.": "Không thể xóa ma trận đề thi này.",
  "Delete this exam template?": "Xóa ma trận đề thi này?",
  "This DRAFT exam template will be permanently deleted. This cannot be undone.":
    "Ma trận đề thi ở trạng thái BẢN NHÁP này sẽ bị xóa vĩnh viễn. Thao tác này không thể hoàn tác.",
  "Delete this DRAFT exam template? This cannot be undone.":
    "Xóa ma trận đề thi BẢN NHÁP này? Thao tác không thể hoàn tác.",
  "Back to list": "Quay lại danh sách",
  View: "Xem",
  "Add task type": "Thêm dạng bài",
  "Select section first": "Chọn phần thi trước",
  "Select a task type": "Chọn dạng bài",
  DRAFT: "BẢN NHÁP",
  "No active task types are available in this section.":
    "Không có dạng bài đang hoạt động trong phần thi này.",
  "No active task types are available in the platform catalog. Ask a platform administrator to enable the standard catalog before editing this template.":
    "Không có dạng bài đang hoạt động trong danh mục nền tảng. Hãy nhờ quản trị viên bật danh mục tiêu chuẩn trước khi chỉnh sửa ma trận này.",
  "All active task types in this section are already in the template. Choose another section or remove one before adding it again.":
    "Tất cả dạng bài đang hoạt động trong phần thi này đã có trong ma trận. Hãy chọn phần thi khác hoặc xóa một dạng bài trước khi thêm lại.",
  "The available task types in this section are not compatible with the current app runtime. Ask the platform team to release support before using them.":
    "Các dạng bài khả dụng trong phần thi này không tương thích với runtime hiện tại. Hãy nhờ đội nền tảng phát hành hỗ trợ trước khi sử dụng.",
  "Could not load the active task type catalog. Please refresh before editing.":
    "Không thể tải danh mục dạng bài đang hoạt động. Vui lòng làm mới trước khi chỉnh sửa.",
  "This template cannot be activated until every selected task type has a supported active runtime profile. Review the task type catalog and try again.":
    "Không thể kích hoạt ma trận cho đến khi mọi dạng bài đã chọn có runtime profile đang hoạt động và được hỗ trợ. Hãy kiểm tra danh mục dạng bài rồi thử lại.",
  "This template cannot be activated until the question bank contains enough approved questions for every selected task type.":
    "Không thể kích hoạt ma trận cho đến khi ngân hàng câu hỏi có đủ câu hỏi đã duyệt cho mọi dạng bài đã chọn.",
  "The readiness check could not be completed. Refresh before activating this template.":
    "Không thể hoàn tất kiểm tra khả năng sẵn sàng. Vui lòng làm mới trước khi kích hoạt ma trận.",
  "Submit for review": "Gửi xét duyệt",
  Approve: "Duyệt",
  "Return for changes": "Yêu cầu chỉnh sửa",
  "Return template for changes": "Trả ma trận để chỉnh sửa",
  "Reason for returning": "Lý do yêu cầu chỉnh sửa",
  "Explain what the author should update.": "Giải thích nội dung tác giả cần cập nhật.",
  "Add a short reason before returning this template.":
    "Hãy thêm lý do ngắn trước khi trả ma trận để chỉnh sửa.",
  "Template submitted for platform admin review.":
    "Đã gửi ma trận để quản trị viên nền tảng xét duyệt.",
  "Template approved and returned to draft for activation.":
    "Ma trận đã được duyệt và chuyển về bản nháp để kích hoạt.",
  "Template returned to the author with your feedback.":
    "Ma trận đã được trả lại cho tác giả kèm phản hồi của bạn.",
  "Review feedback": "Phản hồi xét duyệt",
  "Activate this template?": "Kích hoạt ma trận này?",
  "The current ACTIVE template will be retired immediately. Every new exam published from now on uses this template's weights and timing — exams already published keep the template they were published with.":
    "Ma trận ĐANG HOẠT ĐỘNG hiện tại sẽ bị ngừng sử dụng ngay lập tức. Mọi kỳ thi phát hành sau thời điểm này sẽ dùng trọng số và thời lượng của ma trận này; các kỳ thi đã phát hành vẫn giữ ma trận cũ.",
  "This template is no longer editable — it stopped being a DRAFT (e.g. someone else activated a newer version). Reload the list to see the current state.":
    "Ma trận này không còn chỉnh sửa được vì không còn ở trạng thái BẢN NHÁP (ví dụ một người khác đã kích hoạt phiên bản mới hơn). Hãy làm mới danh sách để xem trạng thái hiện tại.",
  "Another admin changed this template's family at the same moment. Reload and try again.":
    "Một quản trị viên khác vừa thay đổi nhóm ma trận này. Hãy làm mới và thử lại.",
  "Could not load exam templates. Please refresh.": "Không thể tải ma trận đề thi. Vui lòng làm mới.",
  "Could not clone this template. Please try again.":
    "Không thể nhân bản ma trận này. Vui lòng thử lại.",
  "This exam template could not be found. Refresh the list and try again.":
    "Không tìm thấy ma trận đề thi. Hãy làm mới danh sách và thử lại.",
  "This template version is locked. Clone it to create a new editable version.":
    "Phiên bản ma trận này đã bị khóa. Hãy nhân bản để tạo phiên bản mới có thể chỉnh sửa.",
  "Another platform user changed this template. Refresh the page and review your changes again.":
    "Một người dùng nền tảng khác đã thay đổi ma trận này. Hãy làm mới trang và kiểm tra lại thay đổi.",
  "This template is already awaiting platform admin review.":
    "Ma trận này đang chờ quản trị viên nền tảng xét duyệt.",
  "This template is not ready yet. Review the selected task types, counts, timing, and skill weights.":
    "Ma trận chưa sẵn sàng. Hãy kiểm tra dạng bài, số lượng, thời lượng và trọng số kỹ năng đã chọn.",
  "Could not save: each skill's weight column (Speaking, Writing, Reading, Listening) must total exactly 100. Adjust the weights and save again.":
    "Không lưu được: tổng trọng số của mỗi kỹ năng (Nói, Viết, Đọc, Nghe) phải đúng bằng 100. Hãy chỉnh lại trọng số rồi lưu lại.",
  "One selected task type has no runtime profile. Ask the platform team to enable it before activating this template.":
    "Một dạng bài đã chọn chưa có runtime profile. Hãy nhờ đội nền tảng bật profile trước khi kích hoạt ma trận.",
  "One selected task type is retired for new templates. Choose an active standard task type.":
    "Một dạng bài đã chọn đã ngừng dùng cho ma trận mới. Hãy chọn dạng bài tiêu chuẩn đang hoạt động.",
  "One selected task type uses a runtime profile that the platform no longer supports. Ask the platform team to release support.":
    "Một dạng bài đã chọn dùng runtime profile không còn được nền tảng hỗ trợ. Hãy nhờ đội nền tảng phát hành hỗ trợ.",
  "This template is missing runtime information for one task type. Save it again or ask the platform team to repair the template.":
    "Ma trận đang thiếu thông tin runtime cho một dạng bài. Hãy lưu lại hoặc nhờ đội nền tảng sửa ma trận.",
  "One task type has an invalid runtime configuration. Ask the platform team to repair the catalog before activating this template.":
    "Một dạng bài có cấu hình runtime không hợp lệ. Hãy nhờ đội nền tảng sửa danh mục trước khi kích hoạt ma trận.",
  "One task type has an incompatible scoring configuration. Ask the platform team to publish a compatible template.":
    "Một dạng bài có cấu hình tính điểm không tương thích. Hãy nhờ đội nền tảng phát hành ma trận tương thích.",
  "This template contains a task type the platform no longer recognizes. Refresh the catalog before continuing.":
    "Ma trận chứa dạng bài mà nền tảng không còn nhận diện. Hãy làm mới danh mục trước khi tiếp tục.",
  "You do not have permission to perform this template action.":
    "Bạn không có quyền thực hiện thao tác này với ma trận.",
  Min: "Tối thiểu",
  "Prep (s)": "Chuẩn bị (giây)",
  "Response (s)": "Trả lời (giây)",
  "Overall %": "Tổng thể %",
  "Speaking %": "Nói %",
  "Writing %": "Viết %",
  "Reading %": "Đọc %",
  "Listening %": "Nghe %",
  "Pending approval": "Đang chờ duyệt",
  Retired: "Đã ngừng sử dụng",
  Version: "Phiên bản",
  Items: "Số dạng bài",
  Policy: "Chính sách",

  Tenants: "Tổ chức",
  "Search by tenant name, code, or tax code": "Tìm theo tên, mã hoặc mã số thuế tổ chức",
  "Grant quota": "Cấp hạn mức",
  "View quota history": "Xem lịch sử hạn mức",
  "No tenants yet": "Chưa có tổ chức",
  "Start by adding the first partner or school to set up a managed learning environment.":
    "Hãy bắt đầu bằng cách thêm đối tác hoặc trường học đầu tiên để thiết lập môi trường học tập được quản lý.",
  "Tenant suspended.": "Đã tạm ngưng tổ chức.",
  "Tenant reactivated.": "Đã kích hoạt lại tổ chức.",
  "Tenant created.": "Đã tạo tổ chức.",
  "Tenant Code": "Mã tổ chức",
  "Organization Type": "Loại tổ chức",
  "Student Limit": "Giới hạn học viên",
  "All plans": "Tất cả gói",
  "All organization types": "Tất cả loại tổ chức",
  School: "Trường học",
  University: "Đại học",
  "Training Center": "Trung tâm đào tạo",
  Corporate: "Doanh nghiệp",
  "System Health": "Tình trạng hệ thống",
  "API Error Rate": "Tỷ lệ lỗi API",
  "AI Queue Depth": "Độ dài hàng đợi AI",
  exams: "kỳ thi",
  "Delivery Errors": "Lỗi phân phối",
  errors: "lỗi",
  "Server Status": "Trạng thái máy chủ",
  "All systems operational.": "Tất cả hệ thống đang hoạt động bình thường.",
  "View Logs": "Xem nhật ký",
  "Confirm Suspension": "Xác nhận tạm ngưng",
  "This action blocks new tenant activity. Attempts already in progress can still submit and read published reports.":
    "Thao tác này chặn hoạt động mới của tổ chức. Các lượt thi đang diễn ra vẫn có thể nộp bài và đọc báo cáo đã công bố.",
  "To confirm, enter the exact tenant name:": "Để xác nhận, hãy nhập chính xác tên tổ chức:",
  "Tenant name": "Tên tổ chức",
  "Suspension duration (days)": "Thời hạn tạm ngưng (ngày)",
  "Leave blank to use the platform default. Enter 0 for an indefinite suspension.":
    "Để trống để dùng mặc định của nền tảng. Nhập 0 để tạm ngưng vô thời hạn.",
  "Enter a whole number of days (0 or more).": "Nhập số ngày nguyên từ 0 trở lên.",
  "Before you suspend": "Trước khi tạm ngưng",
  "Calculating active subscription impact…": "Đang tính ảnh hưởng đến gói đăng ký đang hoạt động…",
  "No active subscriptions are affected by this suspension.":
    "Không có gói đăng ký đang hoạt động nào bị ảnh hưởng bởi lần tạm ngưng này.",
  "The subscription impact could not be calculated. Try again before suspending.":
    "Không thể tính ảnh hưởng đến gói đăng ký. Hãy thử lại trước khi tạm ngưng.",
  "Subscriptions that may expire before reactivation:":
    "Các gói đăng ký có thể hết hạn trước khi kích hoạt lại:",
  "Enter tenant name to confirm": "Nhập tên tổ chức để xác nhận",
  "General Information": "Thông tin chung",
  "e.g. fpt-university": "Ví dụ: fpt-university",
  "3–32 lowercase letters, numbers, or hyphens. This code cannot change later.":
    "Từ 3–32 ký tự chữ thường, số hoặc dấu gạch ngang. Mã này không thể thay đổi sau đó.",
  "Enter school or organization name...": "Nhập tên trường học hoặc tổ chức...",
  "Select a type": "Chọn loại",
  "Enter the organization's tax code": "Nhập mã số thuế của tổ chức",
  "Required for organization verification.": "Bắt buộc để xác minh tổ chức.",
  "Select a plan": "Chọn gói",
  "e.g. 500": "Ví dụ: 500",
  "Create Tenant": "Tạo tổ chức",
  "Total tenants": "Tổng số tổ chức",
  "Active tenants": "Tổ chức đang hoạt động",
  "Suspended tenants": "Tổ chức đã tạm ngưng",
  "Tenant Created Successfully": "Tạo tổ chức thành công",
  "The new tenant has been added to the platform.": "Tổ chức mới đã được thêm vào nền tảng.",
  "Tenant information": "Thông tin tổ chức",
  "Plan & capacity": "Gói và sức chứa",
  "Tenant ID": "ID tổ chức",
  "Tenant code": "Mã tổ chức",
  "Student limit": "Giới hạn học viên",
  "White-Label Branding": "Thương hiệu white-label",
  "Logo URL": "URL logo",
  "Paste a link to an already-hosted image. File upload isn't available yet.":
    "Dán liên kết đến hình ảnh đã được lưu trữ. Tải tệp lên chưa khả dụng.",
  "Primary Color": "Màu chính",
  "Enter a 6-digit hex color like #1A2B3C.": "Nhập mã màu hex 6 ký tự, ví dụ #1A2B3C.",
  "Save Branding": "Lưu thương hiệu",
  "Branding saved.": "Đã lưu thương hiệu.",
  "Organization not provisioned": "Tổ chức chưa được khởi tạo",
  "A default organization is created automatically with the tenant.":
    "Một đơn vị mặc định sẽ được tự động tạo cùng tổ chức.",
  "Facility Type": "Loại cơ sở",
  Address: "Địa chỉ",
  "Main Campus": "Cơ sở chính",
  Branch: "Chi nhánh",
  "Test Center": "Trung tâm khảo thí",
  "Tenant admin account": "Tài khoản quản trị tổ chức",
  "No login account yet": "Chưa có tài khoản đăng nhập",
  "Create the Host's first login so they can sign in.":
    "Tạo tài khoản đăng nhập đầu tiên cho Host để họ có thể đăng nhập.",
  "Verifying the tenant's Host account...": "Đang xác minh tài khoản Host của tổ chức...",
  "The Host account could not be verified. Retry before changing credentials.":
    "Không thể xác minh tài khoản Host. Hãy thử lại trước khi thay đổi thông tin đăng nhập.",
  "More than one HOST_ADMIN account is linked to this tenant. Verify the target manually before creating or resetting an account.":
    "Có nhiều hơn một tài khoản HOST_ADMIN được liên kết với tổ chức này. Hãy xác minh thủ công tài khoản đích trước khi tạo hoặc đặt lại tài khoản.",
  "Create Login": "Tạo tài khoản đăng nhập",
  "Reset Password": "Đặt lại mật khẩu",
  Account: "Tài khoản",
  "Technical details": "Thông tin kỹ thuật",
  Security: "Bảo mật",
  "User ID": "ID người dùng",
  Roles: "Vai trò",
  "First-login password change": "Đổi mật khẩu lần đầu đăng nhập",
  Required: "Bắt buộc",
  "Not required": "Không bắt buộc",
  "Must change": "Bắt buộc đổi",
  Completed: "Đã hoàn tất",
  "Not updated": "Chưa cập nhật",
  "Password reset. Relay it to the Host directly — it won't be shown again.":
    "Đã đặt lại mật khẩu. Hãy gửi trực tiếp cho Host vì mật khẩu sẽ không hiển thị lại.",
  "The reset result could not be confirmed. Verify the target account manually before trying again.":
    "Không thể xác nhận kết quả đặt lại. Hãy xác minh thủ công tài khoản đích trước khi thử lại.",
  "A username and a temporary password are generated and emailed to this address. The Host must change the password at first sign-in.":
    "Tên đăng nhập và mật khẩu tạm được tạo tự động và gửi tới email này. Host phải đổi mật khẩu ở lần đăng nhập đầu tiên.",
  "At least 8 characters. Relay it to the Host directly.":
    "Ít nhất 8 ký tự. Hãy gửi trực tiếp cho Host.",
  "Full Name": "Họ và tên",
  "Enter the Host's name...": "Nhập tên Host...",
  "This email is already in use. Please use another email.":
    "Email này đã được sử dụng. Vui lòng dùng email khác.",
  "New Password": "Mật khẩu mới",
  "Resetting...": "Đang đặt lại...",
  "Target account": "Tài khoản đích",
  "Target name": "Tên tài khoản đích",
  "Target roles": "Vai trò tài khoản đích",
  "I confirm this is the account I intend to reset.": "Tôi xác nhận đây là tài khoản cần đặt lại.",
  "Confirm the tenant, username, and role before resetting the password.":
    "Hãy xác nhận tổ chức, tên đăng nhập và vai trò trước khi đặt lại mật khẩu.",

  Licenses: "Bản quyền",
  "No licenses found": "Không tìm thấy bản quyền",
  "Grant Quota": "Cấp hạn mức",
  "Quota granted successfully.": "Cấp hạn mức thành công.",
  "Added on top of the current student limit.": "Được cộng thêm vào giới hạn học viên hiện tại.",
  "This tenant's quota was just changed by someone else. Please review the current value and try again.":
    "Hạn mức của tổ chức vừa được người khác thay đổi. Hãy kiểm tra giá trị hiện tại và thử lại.",
  "No quota transactions yet.": "Chưa có giao dịch hạn mức.",

  "Export report": "Xuất báo cáo",
  Renew: "Gia hạn",
  "View History": "Xem lịch sử",
  "Export PDF": "Xuất PDF",
  "Total licenses": "Tổng số bản quyền",
  "Total student seats": "Tổng số chỗ học viên",
  Package: "Gói",
  "Select a package": "Chọn gói",
  "Additional Seats": "Số chỗ bổ sung",
  Note: "Ghi chú",
  "Optional reason for this grant...": "Lý do cấp hạn mức (không bắt buộc)...",
  "Quota History": "Lịch sử hạn mức",
  Date: "Ngày",
  Action: "Thao tác",
  Amount: "Số lượng",
  Granted: "Đã cấp",
  Deducted: "Đã trừ",
  Revoked: "Đã thu hồi",
  "All actions": "Tất cả thao tác",

  "Granting...": "Đang cấp hạn mức...",
  Impact: "Tác động",
  "Preview valid until": "Xem trước có hiệu lực đến",
  "Creating...": "Đang tạo...",
  "Saving...": "Đang lưu...",
  "Date range": "Khoảng thời gian",
  Hanoi: "Hà Nội",
  "Hai Phong": "Hải Phòng",
  "Da Nang": "Đà Nẵng",
  "Khanh Hoa": "Khánh Hòa",
  "Lam Dong": "Lâm Đồng",
  "Ho Chi Minh City": "Thành phố Hồ Chí Minh",
  "Can Tho": "Cần Thơ",
  "All facility types": "Tất cả loại cơ sở",
  "No organizations found": "Không tìm thấy tổ chức",
  "This field is required.": "Trường này là bắt buộc.",
  "Use 3–32 lowercase letters, numbers, or hyphens.":
    "Sử dụng 3–32 ký tự chữ thường, số hoặc dấu gạch ngang.",
  "Enter a whole number of at least 1.": "Nhập số nguyên ít nhất bằng 1.",
  "This tenant code already exists. Please use another code.":
    "Mã tổ chức này đã tồn tại. Vui lòng dùng mã khác.",
  "This tenant name already exists. Please use another name.":
    "Tên tổ chức này đã tồn tại. Vui lòng dùng tên khác.",
  "This tax code is already used by another tenant. Please check and try again.":
    "Mã số thuế này đã được tổ chức khác sử dụng. Hãy kiểm tra và thử lại.",
  "The tenant code or name already exists. Please check the information and try again.":
    "Mã hoặc tên tổ chức đã tồn tại. Hãy kiểm tra thông tin và thử lại.",
  "The tenant name already exists. Please check the information and try again.":
    "Tên tổ chức đã tồn tại. Hãy kiểm tra thông tin và thử lại.",
  "Enter a valid email address.": "Nhập địa chỉ email hợp lệ.",
  "Enter at least 8 characters.": "Nhập ít nhất 8 ký tự.",
  "No score template items": "Chưa có mục nào trong ma trận đề thi",
  Notifications: "Thông báo",
  "Notification filter": "Bộ lọc thông báo",
  "Notification category": "Danh mục thông báo",
  "All notifications": "Tất cả thông báo",
  "Unread only": "Chỉ chưa đọc",
  "Mark all read": "Đánh dấu tất cả đã đọc",
  "System notice": "Thông báo hệ thống",
  Maintenance: "Bảo trì",
  Session: "Phiên thi",
  Application: "Đơn đăng ký",
  Billing: "Thanh toán",
  Support: "Hỗ trợ",
  "Edit announcement draft": "Chỉnh sửa bản nháp thông báo",
  "New announcement": "Thông báo mới",
  Message: "Nội dung",
  "Affected from": "Bắt đầu ảnh hưởng",
  "Affected until": "Kết thúc ảnh hưởng",
  "Announcement details": "Chi tiết thông báo",
  "Delivery result": "Kết quả phát hành",
  Sent: "Đã gửi",
  Waiting: "Đang chờ",
  Failed: "Thất bại",
  Skipped: "Bị bỏ qua",
  Read: "Đã đọc",
  "Eligible organizations": "Tổ chức đủ điều kiện",
  "General information": "Thông tin chung",
  "Retry failed deliveries": "Gửi lại các lần giao thất bại",
  "The end must be after the start.": "Thời điểm kết thúc phải sau thời điểm bắt đầu.",
  "Choose a time.": "Hãy chọn giờ.",
  "Choose a date.": "Hãy chọn ngày.",
  Informational: "Thông tin",
  Important: "Quan trọng",
  "Announcement draft saved.": "Đã lưu bản nháp thông báo.",
  "Announcement published.": "Đã phát hành thông báo.",
  "Draft deleted.": "Đã xóa bản nháp.",
  "Draft changed elsewhere": "Bản nháp đã thay đổi ở nơi khác",
  "Reload the latest draft before editing or publishing it.":
    "Hãy tải lại bản nháp mới nhất trước khi chỉnh sửa hoặc phát hành.",
  "Reload list": "Tải lại danh sách",
  Importance: "Mức độ quan trọng",
  Recipients: "Người nhận",
  delivered: "đã nhận",
  "Not published": "Chưa phát hành",
  Updated: "Cập nhật",
  "No announcement drafts": "Không có bản nháp thông báo",
  "Create a draft when the platform needs to communicate a global notice.":
    "Tạo bản nháp khi nền tảng cần gửi thông báo chung.",
  "Delivery retry queued.": "Đã xếp hàng yêu cầu thử lại phân phối.",
  "Publish announcement?": "Phát hành thông báo?",
  "This publishes immutable content to the eligible host audience immediately.":
    "Nội dung không thể thay đổi sẽ được phát hành ngay cho nhóm Host đủ điều kiện.",
  "This draft will be removed and cannot be restored.":
    "Bản nháp sẽ bị xóa và không thể khôi phục.",
  "Published announcement": "Thông báo đã phát hành",
  "Draft version": "Phiên bản bản nháp",
  "This announcement is no longer available.": "Thông báo này không còn khả dụng.",
  "Eligible tenants": "Tổ chức đủ điều kiện",
  "Delivered / audience": "Đã gửi / đối tượng",
  "Reload the latest server version before trying again.":
    "Hãy tải lại phiên bản mới nhất từ máy chủ trước khi thử lại.",
  Reload: "Tải lại",

  "Support Tickets": "Yêu cầu hỗ trợ",
  "Review and manage support requests from tenants.":
    "Xem xét và quản lý yêu cầu hỗ trợ từ các tổ chức.",
  "No support tickets": "Không có yêu cầu hỗ trợ",
  "Failed to load support tickets.": "Không thể tải yêu cầu hỗ trợ.",
  "No tickets match the current filters.": "Không có yêu cầu phù hợp với bộ lọc hiện tại.",
  "All categories": "Tất cả danh mục",
  "All tenants": "Tất cả tổ chức",
  Tenant: "Tổ chức",
  Category: "Danh mục",
  Submitted: "Đã gửi",
  Open: "Đang mở",
  "In Progress": "Đang xử lý",
  Resolved: "Đã xử lý",
  "Closed by host": "Host đã đóng",
  Bug: "Lỗi",
  "Content Complaint": "Khiếu nại nội dung",
  "General Feedback": "Phản hồi chung",
  "Start handling": "Bắt đầu xử lý",
  Resolve: "Xử lý",
  "Ticket Details": "Chi tiết yêu cầu",
  "Ticket information": "Thông tin yêu cầu",
  "Request details": "Nội dung yêu cầu",
  "Reply to the organization": "Phản hồi tới tổ chức",
  "Related entity type": "Loại đối tượng liên quan",
  "Reported question": "Câu hỏi bị báo lỗi",
  "Open in question bank": "Mở trong ngân hàng câu hỏi",
  "This question no longer exists.": "Câu hỏi này không còn tồn tại.",
  "Last updated": "Cập nhật lần cuối",
  System: "Hệ thống",
  "No replies yet": "Chưa có phản hồi nào",
  "Send the first reply to update the organization on the result.":
    "Gửi phản hồi đầu tiên để cập nhật kết quả xử lý cho tổ chức.",
  "Write a reply to the organization…": "Nhập phản hồi gửi tới tổ chức…",
  "Send reply": "Gửi phản hồi",
  "Reply sent.": "Đã gửi phản hồi.",
  "Visible to the organization": "Hiển thị với tổ chức",
  "Sent at": "Gửi lúc",
  Admin: "Quản trị viên",
  "Request ID": "Mã yêu cầu",
  "Submitted by": "Người gửi",
  "Status updated.": "Đã cập nhật trạng thái.",
  "We couldn't update the status. Please try again.": "Không thể cập nhật trạng thái. Vui lòng thử lại.",
  "We couldn't send the reply. Please try again.": "Không thể gửi phản hồi. Vui lòng thử lại.",

  // Shared status, identity, and fallback copy used by the remaining admin screens.
  "Loading applications...": "Đang tải danh sách đơn đăng ký...",
  "Application approved. Verify the Host account manually; credentials delivery is not confirmed here.":
    "Đã duyệt đơn đăng ký. Hãy xác minh tài khoản Host thủ công; hệ thống chưa xác nhận việc gửi thông tin đăng nhập.",
  "Application details could not be loaded.": "Không thể tải chi tiết đơn đăng ký.",
  "You do not have permission to view this application.": "Bạn không có quyền xem đơn đăng ký này.",
  "The result is uncertain. Refresh the application before trying the action again.":
    "Kết quả chưa chắc chắn. Hãy tải lại đơn đăng ký trước khi thử lại thao tác.",
  "The action result is uncertain and the latest application state could not be loaded. Do not retry yet.":
    "Kết quả thao tác chưa chắc chắn và không thể tải trạng thái đơn mới nhất. Chưa nên thử lại.",
  Archived: "Đã lưu trữ",
  Redeemed: "Đã sử dụng",
  Published: "Đã phát hành",
  Public: "Công khai",
  Private: "Riêng tư",
  "All policies": "Tất cả chính sách",
  "No exam templates found": "Không tìm thấy ma trận đề thi",
  "Back to Tenants": "Quay lại danh sách tổ chức",
  "Tenant details could not be loaded. Retry before changing access.":
    "Không thể tải chi tiết tổ chức. Hãy thử lại trước khi thay đổi quyền truy cập.",
  "← Back to tickets": "← Quay lại danh sách yêu cầu",
  "Loading ticket…": "Đang tải yêu cầu hỗ trợ…",
  "Ticket not found.": "Không tìm thấy yêu cầu hỗ trợ.",
  "Please complete all required fields.": "Vui lòng hoàn thành tất cả trường bắt buộc.",
  "Suspend this platform user? They will no longer be able to sign in.":
    "Tạm ngưng người dùng nền tảng này? Người dùng sẽ không thể đăng nhập nữa.",
  "e.g. 100": "Ví dụ: 100",
  "Platform administrator": "Quản trị viên nền tảng",
  "Platform admin": "Quản trị viên nền tảng",
  "Academic staff (legacy)": "Nhân sự học thuật (cũ)",
  "Host admin": "Quản trị viên Host",
  Proctor: "Giám thị",
  Examiner: "Giám khảo",
  Student: "Học viên",
  Max: "Tối đa",
  "Select a section first": "Trước tiên hãy chọn một khu vực",

  // Commercialization and licensing validation/recovery states.
  "Plan name must be at most 255 characters.": "Tên gói không được dài quá 255 ký tự.",
  "Description must be at most 255 characters.": "Mô tả không được dài quá 255 ký tự.",
  "Enter a non-negative price with at most 17 integer digits and 2 decimals.":
    "Nhập giá không âm, tối đa 17 chữ số phần nguyên và 2 chữ số thập phân.",
  "This plan changed while you were editing": "Gói này đã thay đổi trong lúc bạn chỉnh sửa",
  "Your form still contains the values you entered. Review the latest server values before deciding what to do.":
    "Biểu mẫu vẫn giữ các giá trị bạn đã nhập. Hãy xem lại dữ liệu mới nhất trên máy chủ trước khi quyết định.",
  "Latest server values": "Dữ liệu mới nhất trên máy chủ",
  "Reload server values": "Tải lại dữ liệu máy chủ",
  "Keep my changes": "Giữ thay đổi của tôi",
  "This draft will be removed from the catalog. Audit history is retained, but it cannot be restored from this UI.":
    "Bản nháp này sẽ bị xóa khỏi danh mục. Lịch sử audit vẫn được giữ lại nhưng không thể khôi phục từ giao diện này.",
  "Plan draft deleted.": "Đã xóa bản nháp gói.",
  "This draft has usage history and cannot be deleted.":
    "Bản nháp này đã có lịch sử sử dụng nên không thể xóa.",
  "Archive is blocked while issued codes remain redeemable. Revoke them or wait for expiry.":
    "Không thể lưu trữ khi mã đã cấp vẫn còn có thể sử dụng. Hãy thu hồi mã hoặc chờ mã hết hạn.",
  "Reload to check which cleanup actions are available.":
    "Tải lại để kiểm tra các thao tác dọn dẹp khả dụng.",
  "Archive this plan?": "Lưu trữ gói này?",
  "This plan will no longer be available for new purchases. Existing subscriptions and audit history are retained. Retirement cannot be undone from this UI.":
    "Gói này sẽ không còn khả dụng cho giao dịch mua mới. Các gói đăng ký hiện tại và lịch sử audit vẫn được giữ lại. Không thể hoàn tác việc lưu trữ từ giao diện này.",
  "Archive plan": "Lưu trữ gói",
  "The previous request may already have created a license code. Refresh the list before retrying.":
    "Yêu cầu trước đó có thể đã tạo mã bản quyền. Hãy tải lại danh sách trước khi thử lại.",
  "The issuance result has not been confirmed. Refresh the list before retrying.":
    "Chưa xác nhận được kết quả cấp mã. Hãy tải lại danh sách trước khi thử lại.",
  "This request was rejected before a license code was created.":
    "Yêu cầu này đã bị từ chối trước khi mã bản quyền được tạo.",
  "Confirming the issuance result…": "Đang xác nhận kết quả cấp mã…",
  "Clear this rejected request": "Xóa yêu cầu bị từ chối này",
  "Enter a valid future date and time.": "Nhập ngày giờ hợp lệ trong tương lai.",
  "Showing the last successful page...": "Đang hiển thị trang tải thành công gần nhất...",
  "Plans could not be loaded...": "Không thể tải danh sách gói...",
  "The bearer is shown locally...": "Mã cấp quyền chỉ được hiển thị cục bộ...",
  "The code could not be revealed...": "Không thể hiển thị mã...",
  "Code revealed locally...": "Mã đã được hiển thị cục bộ...",
  "Review the live subscription impact...":
    "Đang kiểm tra ảnh hưởng đến gói đăng ký đang hoạt động...",
  "Loading the current impact...": "Đang tải ảnh hưởng hiện tại...",
  "The revoke preview could not be loaded...": "Không thể tải bản xem trước thu hồi...",
  "This preview expired...": "Bản xem trước này đã hết hạn...",
  "Give a short audit reason...": "Nhập lý do audit ngắn...",
  "I understand...": "Tôi hiểu...",
  "The scope changed...": "Phạm vi đã thay đổi...",
  "Expired codes cannot be revoked.": "Không thể thu hồi mã đã hết hạn.",
  "License codes could not be loaded or saved.": "Không thể tải hoặc lưu mã bản quyền.",
  "Clear this rejected request so you can correct the plan or expiry.":
    "Xóa yêu cầu bị từ chối này để bạn có thể sửa gói hoặc thời hạn.",
  "Code revealed locally. It is not retained in the page cache.":
    "Mã đã được hiển thị cục bộ. Mã không được giữ trong bộ nhớ đệm của trang.",
  "Give a short audit reason. This reason is retained with the code.":
    "Nhập lý do audit ngắn. Lý do này sẽ được lưu cùng mã.",
  "I understand all currently scheduled sessions in this scope will be cancelled.":
    "Tôi hiểu tất cả phiên thi đã lên lịch trong phạm vi này sẽ bị hủy.",
  "I understand open and closed sessions will be preserved.":
    "Tôi hiểu các phiên đang mở và đã đóng sẽ được giữ lại.",
  "I understand the linked exam subscription will be cancelled.":
    "Tôi hiểu gói đăng ký kỳ thi liên kết sẽ bị hủy.",
  "Plans could not be loaded. Issuance is temporarily unavailable.":
    "Không thể tải danh sách gói. Tính năng cấp mã tạm thời không khả dụng.",
  "Review the live subscription impact before confirming. The action cannot be undone.":
    "Hãy xem lại ảnh hưởng đến gói đăng ký đang hoạt động trước khi xác nhận. Không thể hoàn tác thao tác này.",
  "Showing the last successful page while a refresh is pending.":
    "Đang hiển thị trang tải thành công gần nhất trong khi chờ tải lại.",
  "The bearer is shown locally for up to 60 seconds. Copy is available only after an explicit click.":
    "Mã cấp quyền chỉ hiển thị cục bộ tối đa 60 giây. Chỉ có thể sao chép sau khi chủ động nhấn nút.",
  "The code could not be revealed. Refresh and try again.":
    "Không thể hiển thị mã. Hãy tải lại và thử lại.",
  "The issuance result has not been confirmed. Recover this request before starting another issuance.":
    "Chưa xác nhận được kết quả cấp mã. Hãy khôi phục yêu cầu này trước khi bắt đầu cấp mã khác.",
  "The previous request may already have created a license. Recover its result first. Starting another request can create a second license.":
    "Yêu cầu trước đó có thể đã tạo mã bản quyền. Hãy khôi phục kết quả trước. Bắt đầu yêu cầu khác có thể tạo mã thứ hai.",
  "The revoke preview could not be loaded. Refresh and try again.":
    "Không thể tải bản xem trước thu hồi. Hãy tải lại và thử lại.",
  "The scope changed while you were confirming. Review the refreshed preview and acknowledge it again.":
    "Phạm vi đã thay đổi trong lúc bạn xác nhận. Hãy xem lại bản xem trước mới và xác nhận lại.",
  "This preview expired. A fresh preview is required.":
    "Bản xem trước này đã hết hạn. Cần tạo bản xem trước mới.",
  "This request was rejected. Start a new issuance to correct the input.":
    "Yêu cầu này đã bị từ chối. Hãy bắt đầu lần cấp mã mới để sửa dữ liệu nhập.",

  "Could not load the question bank. Please try again.":
    "Không thể tải ngân hàng câu hỏi. Vui lòng thử lại.",
  "Updating question bank...": "Đang cập nhật ngân hàng câu hỏi...",
  "Could not add this task type. Check the key, display name, and selected screen.":
    "Không thể thêm dạng bài này. Hãy kiểm tra khóa, tên hiển thị và màn hình đã chọn.",
  "Could not remove this task type. Please try again.":
    "Không thể xóa dạng bài này. Vui lòng thử lại.",
  "Could not update the task type workflow. Please try again.":
    "Không thể cập nhật quy trình dạng bài. Vui lòng thử lại.",
  "Could not update this task type. Please try again.":
    "Không thể cập nhật dạng bài này. Vui lòng thử lại.",
  "Choose a standard PTE task type with the section supplied by the platform.":
    "Hãy chọn dạng bài PTE tiêu chuẩn với khu vực do nền tảng cung cấp.",
  "Enter a display name between 1 and 128 characters.": "Nhập tên hiển thị từ 1 đến 128 ký tự.",
  "Enter a unique task type key and choose a released screen contract. The platform derives runtime behavior from that contract.":
    "Nhập khóa dạng bài duy nhất và chọn hợp đồng màn hình đã phát hành. Nền tảng sẽ suy ra hành vi chạy từ hợp đồng đó.",
  "Remove this task type from the active catalog? Existing questions remain available, but new questions and templates cannot use it.":
    "Xóa dạng bài này khỏi danh mục đang hoạt động? Câu hỏi hiện tại vẫn khả dụng nhưng câu hỏi và ma trận mới không thể dùng dạng bài này.",
  "Task type approved and activated.": "Dạng bài đã được duyệt và kích hoạt.",
  "Task type submitted for academic review.": "Đã gửi dạng bài để nhân sự học thuật duyệt.",
  "That task type is already in the catalog. Refresh the page to see the current entry.":
    "Dạng bài đó đã có trong danh mục. Hãy tải lại trang để xem mục hiện tại.",
  "The selected released screen contract supplies authoring, interaction, and scoring behavior.":
    "Hợp đồng màn hình đã phát hành được chọn cung cấp hành vi biên soạn, tương tác và chấm điểm.",
  "This display name is already used. Choose a different name.":
    "Tên hiển thị này đã được sử dụng. Hãy chọn tên khác.",
  "This task type has not been enabled for the current platform runtime yet.":
    "Dạng bài này chưa được bật cho môi trường chạy hiện tại của nền tảng.",
  "This task type is no longer available. Refresh the catalog and try again.":
    "Dạng bài này không còn khả dụng. Hãy tải lại danh mục và thử lại.",
  "This task type is temporarily unavailable for new authoring or templates.":
    "Dạng bài này tạm thời không khả dụng cho việc biên soạn hoặc tạo ma trận mới.",
  "This task type is used by a published template. Its screen, contract, and section are locked; only display metadata can be changed.":
    "Dạng bài này đang được ma trận đã phát hành sử dụng. Màn hình, hợp đồng và khu vực đã bị khóa; chỉ có thể thay đổi siêu dữ liệu hiển thị.",
  "This task type key is already used. Choose a different key.":
    "Khóa dạng bài này đã được sử dụng. Hãy chọn khóa khác.",
  "This task type uses a runtime profile that the platform no longer supports. Contact the platform administrator.":
    "Dạng bài này dùng cấu hình chạy không còn được nền tảng hỗ trợ. Hãy liên hệ quản trị viên nền tảng.",
  "Use 2–64 characters: start with A–Z, then use only A–Z, 0–9, or underscore.":
    "Dùng 2–64 ký tự: bắt đầu bằng A–Z, sau đó chỉ dùng A–Z, 0–9 hoặc dấu gạch dưới.",
  "You can update the display metadata and runtime binding while this task type has not been used by a published template.":
    "Bạn có thể cập nhật siêu dữ liệu hiển thị và liên kết chạy khi dạng bài này chưa được ma trận đã phát hành sử dụng.",
  "Delete draft?": "Xóa bản nháp?",
  "Edit draft": "Chỉnh sửa bản nháp",
  "Publish now": "Phát hành ngay",
  "Save draft": "Lưu bản nháp",
  "This notification is no longer available.": "Thông báo này không còn khả dụng.",
  "System Error": "Lỗi hệ thống",
  "Something went wrong. Please reload the page.": "Đã xảy ra lỗi. Vui lòng tải lại trang.",
  "Something went wrong": "Đã xảy ra lỗi",
  "We could not load this page. Please try again.": "Không thể tải trang này. Vui lòng thử lại.",
  "Try again": "Thử lại",

  // Question bank and task type workflow copy.
  "Could not load this question. Please try again.": "Không thể tải câu hỏi này. Vui lòng thử lại.",
  "This question could not be found.": "Không tìm thấy câu hỏi này.",
  "Play audio prompt": "Phát âm thanh câu hỏi",
  "Question image prompt": "Hình ảnh câu hỏi",
  "Edit question": "Chỉnh sửa câu hỏi",
  "Question Code": "Mã câu hỏi",
  Skill: "Kỹ năng",
  Content: "Nội dung",
  "All skills": "Tất cả kỹ năng",
  First: "Đầu tiên",
  Last: "Cuối cùng",
  "This draft will be removed from authoring. Audit history and media are retained, but it cannot be restored from this UI.":
    "Bản nháp này sẽ bị xóa khỏi khu vực biên soạn. Lịch sử audit và tệp phương tiện vẫn được giữ lại nhưng không thể khôi phục từ giao diện này.",
  "Question draft deleted.": "Đã xóa bản nháp câu hỏi.",
  "This draft cannot be deleted because it has publication history or its history is unknown.":
    "Không thể xóa bản nháp này vì nó có lịch sử phát hành hoặc chưa xác định được lịch sử.",
  "Archive this question?": "Lưu trữ câu hỏi này?",
  "This question will be excluded from new exam generation. Existing exam snapshots and publication history are retained.":
    "Câu hỏi này sẽ không được dùng để tạo kỳ thi mới. Ảnh chụp kỳ thi hiện tại và lịch sử phát hành vẫn được giữ lại.",
  "Archive question": "Lưu trữ câu hỏi",
  Unarchive: "Bỏ lưu trữ",
  Reject: "Từ chối",
  "No questions match your search or filters. Try adjusting them.":
    "Không có câu hỏi phù hợp với tìm kiếm hoặc bộ lọc. Hãy thử điều chỉnh lại.",
  "The question bank is empty. Add your first question to get started.":
    "Ngân hàng câu hỏi đang trống. Hãy thêm câu hỏi đầu tiên để bắt đầu.",
  "Please revise this question.": "Vui lòng chỉnh sửa lại câu hỏi này.",
  "Reject this question?": "Từ chối câu hỏi này?",
  "It will go back to Draft so the author can revise it.":
    "Câu hỏi sẽ trở về trạng thái bản nháp để tác giả chỉnh sửa.",
  "Reason for rejection": "Lý do từ chối",
  "Explain what needs to change...": "Giải thích nội dung cần thay đổi...",
  "A reason is required so the author knows what to fix.":
    "Cần nhập lý do để tác giả biết nội dung cần sửa.",
  "Reject question": "Từ chối câu hỏi",
  "Question submitted for approval.": "Đã gửi câu hỏi để duyệt.",
  "Question approved and published.": "Câu hỏi đã được duyệt và phát hành.",
  "Question rejected and sent back to draft.": "Câu hỏi đã bị từ chối và chuyển về bản nháp.",
  "Question archived.": "Đã lưu trữ câu hỏi.",
  "Question unarchived.": "Đã bỏ lưu trữ câu hỏi.",
  "Back to the question bank": "Về ngân hàng câu hỏi",
  "Back to the Content Hub": "Về Trung tâm nội dung",
  "AI question batch": "Lô sinh đề bằng AI",
  "← Back to Question Bank": "← Quay lại ngân hàng câu hỏi",
  "This question has no text prompt.": "Câu hỏi này không có đề bài dạng văn bản.",
  "Loading media preview...": "Đang tải bản xem trước tệp phương tiện...",
  "The media preview could not be loaded. The media reference is still saved.":
    "Không thể tải bản xem trước tệp phương tiện. Tham chiếu tệp vẫn được lưu.",
  "No audio or image is attached to this question.":
    "Câu hỏi này không có âm thanh hoặc hình ảnh đính kèm.",
  "· contributes to scoring": "· tham gia chấm điểm",
  "· not scored": "· không chấm điểm",
  "Authoring requirements": "Yêu cầu biên soạn",
  "Search by tenant, plan, or license identifier": "Tìm theo tổ chức, gói hoặc mã bản quyền",
  "Search licenses by tenant, plan, or license identifier":
    "Tìm bản quyền theo tổ chức, gói hoặc mã bản quyền",
  "Search by tenant, plan, or status": "Tìm theo tổ chức, gói hoặc trạng thái",
  "Search licenses by tenant, plan, or status": "Tìm bản quyền theo tổ chức, gói hoặc trạng thái",
  "Search by plan name, description, type, or status":
    "Tìm theo tên gói, mô tả, loại hoặc trạng thái",
  "Search plans by name, description, type, or status":
    "Tìm gói theo tên, mô tả, loại hoặc trạng thái",
  "Search by activation code or tenant ID": "Tìm theo mã kích hoạt hoặc ID tổ chức",
  "Search license codes by activation code or tenant ID": "Tìm mã kích hoạt hoặc ID tổ chức",
  "Activation code created.": "Đã tạo mã kích hoạt.",
  "Activation code issuance confirmed.": "Đã xác nhận phát hành mã kích hoạt.",
  "Activation code revoked.": "Đã thu hồi mã kích hoạt.",
  "Search by organization, code, email, phone, or tax code":
    "Tìm theo tổ chức, mã, email, điện thoại hoặc mã số thuế",
  "Search applications by organization, code, email, phone, or tax code":
    "Tìm đơn đăng ký theo tổ chức, mã, email, điện thoại hoặc mã số thuế",
  "Search by announcement title or body": "Tìm theo tiêu đề hoặc nội dung thông báo",
  "Search announcements by title or body": "Tìm thông báo theo tiêu đề hoặc nội dung",
  "Search by ticket ID, description, category, or status":
    "Tìm theo mã yêu cầu, nội dung, danh mục hoặc trạng thái",
  "Search support tickets by ticket ID, description, category, or status":
    "Tìm yêu cầu hỗ trợ theo mã, nội dung, danh mục hoặc trạng thái",
  "Search by ticket, description, requester, or tenant":
    "Tìm theo ticket, nội dung, người gửi hoặc tổ chức",
  "Search support tickets by ticket, description, requester, or tenant":
    "Tìm yêu cầu hỗ trợ theo ticket, nội dung, người gửi hoặc tổ chức",
  "Search by organization name or address": "Tìm theo tên hoặc địa chỉ tổ chức",
  "Search organizations by name or address": "Tìm tổ chức theo tên hoặc địa chỉ",
  "Search tenants by name, code, or tax code": "Tìm tổ chức theo tên, mã hoặc mã số thuế",
  "Search by tenant name": "Tìm theo tên tổ chức",
  "Search recent tenants by name": "Tìm tổ chức gần đây theo tên",
  "Search by template name or version": "Tìm theo tên hoặc phiên bản ma trận",
  "Search score templates by name or version": "Tìm ma trận đề thi theo tên hoặc phiên bản",
  "Search by question content": "Tìm theo nội dung câu hỏi",
  "Search questions by content": "Tìm câu hỏi theo nội dung",
  "Question bank": "Ngân hàng câu hỏi",
  "Approval workflow": "Quy trình duyệt",
  "Compose question": "Soạn câu hỏi",
  "Could not load the question board.": "Không thể tải bảng câu hỏi.",
  "Question saved as a draft": "Đã lưu câu hỏi thành bản nháp",
  "Add this task type to the template to see its timing.":
    "Thêm dạng bài này vào ma trận để xem thời gian.",
  "Only an academic manager can approve": "Chỉ quản lý học thuật mới duyệt được",
  "Updated {time}": "Cập nhật {time}",
  "{count} questions are waiting for your review": "Có {count} câu hỏi đang chờ bạn duyệt",
  "Open the board": "Mở bảng duyệt",
  "Task types to add": "Dạng bài có thể thêm",
  "Drag one into the table, or press +. Drag a row back here to remove it.":
    "Kéo một dạng bài vào bảng, hoặc bấm +. Kéo một dòng về đây để bỏ nó.",
  "Every task type is already in the template.": "Mọi dạng bài đã có trong ma trận.",
  "Drag a task type from the left into this table.": "Kéo một dạng bài từ bên trái vào bảng này.",
  "Template version": "Phiên bản ma trận",
  "Write the missing questions": "Soạn câu còn thiếu",
  "Activate on the template page": "Kích hoạt ở trang ma trận đề thi",
  "Switch to the draft": "Chuyển sang bản nháp",
  "This version is in effect and locked. Make changes in the draft.":
    "Phiên bản này đang áp dụng và đã khóa. Hãy thay đổi trong bản nháp.",
  "Content Hub views": "Các góc nhìn của Trung tâm nội dung",
  "Choose templates": "Chọn ma trận",
  "Search by name, code or version": "Tìm theo tên, mã hoặc phiên bản",
  "Pick the template to look at: the active one or a draft.":
    "Chọn ma trận để xem: ma trận đang hoạt động hoặc một bản nháp.",
  "task types": "dạng bài",
  "No template matches.": "Không có ma trận nào khớp.",
  "Board of": "Bảng của",
  "Task types": "Dạng bài",
  "Exam templates": "Ma trận đề thi",
  "Search by name or code": "Tìm theo tên hoặc mã",
  "Could not load the board.": "Không tải được bảng.",
  "{count} task types": "{count} dạng bài",
  "Approved, but it could not be activated:": "Đã duyệt nhưng chưa kích hoạt được:",
  "Drag to the next step": "Kéo sang bước kế tiếp",
  "Show {count} more": "Hiện thêm {count}",
  "About {count} exams without a repeated question": "Đủ cho khoảng {count} đề không trùng câu",
  "No repeated questions between exams": "Không trùng câu giữa các đề",
  "Tick to see how many exams the approved questions can fill without any question appearing twice.":
    "Đánh dấu để xem kho câu hỏi đã duyệt đủ cho bao nhiêu đề mà không câu nào xuất hiện hai lần.",
  "≈ {count} exams": "≈ {count} đề",
  "Not enough for even one exam": "Chưa đủ cho một đề",
  "To do: questions to write": "Việc cần làm: câu hỏi cần soạn",
  "{count} more needed": "cần thêm {count}",
  "Write more": "Soạn thêm",
  "Search questions in this task type": "Tìm câu hỏi của dạng bài này",
  "Showing the first 200. Narrow the board with the filters.":
    "Đang hiện 200 câu đầu. Hãy thu hẹp bằng bộ lọc.",
  "Coverage map": "Bản đồ độ phủ",
  "Drag a card to the next column to move a question through review.":
    "Kéo thẻ sang cột kế tiếp để chuyển câu hỏi qua các bước duyệt.",
  "Search questions": "Tìm câu hỏi",
  "All task types": "Tất cả dạng bài",
  "All CEFR levels": "Tất cả CEFR",
  "Nothing here": "Chưa có gì",
  "A question moves one step at a time: draft, awaiting approval, approved.":
    "Câu hỏi chỉ đi từng bước: bản nháp, chờ duyệt, đã duyệt.",
  "Only an academic manager can approve a question.":
    "Chỉ quản lý học thuật mới duyệt được câu hỏi.",
  "Only the author submits a draft, and nobody but the platform admin approves their own question.":
    "Chỉ tác giả mới gửi duyệt được bản nháp, và chỉ quản trị viên nền tảng mới được tự duyệt câu hỏi của mình.",
  "Question updated": "Đã cập nhật câu hỏi",
  "Fill in the form; the preview shows what the student will see.":
    "Điền thông tin câu hỏi bên trái; khung xem trước bên phải cập nhật trực tiếp theo giao diện học viên.",
  "Student view": "Màn hình học sinh",
  "Start typing to see the question.": "Hãy bắt đầu nhập để xem câu hỏi.",
  "Preparation: {seconds}s": "Chuẩn bị: {seconds}s",
  "Response: {seconds}s": "Trả lời: {seconds}s",
  "Where this task type stands in the template, and its questions":
    "Tình trạng của dạng bài này trong ma trận đề thi và các câu hỏi của nó",
  "Working template": "Ma trận đang làm việc",
  "No platform template yet": "Chưa có ma trận đề thi nền tảng",
  "Create a draft from the exam template page to start.":
    "Hãy tạo bản nháp từ trang ma trận đề thi để bắt đầu.",
  "This version is locked. Create a new draft to change it.":
    "Phiên bản này đã khóa. Hãy tạo bản nháp mới để chỉnh sửa.",
  "Create a new draft": "Tạo bản nháp mới",
  "Could not create a draft from this template.": "Không thể tạo bản nháp từ ma trận này.",
  "{ready} of {total} task types are ready": "{ready}/{total} dạng bài đã sẵn sàng",
  "The template is ready to activate": "Ma trận đề thi đã sẵn sàng để kích hoạt",
  "{count} approved questions are still missing": "Còn thiếu {count} câu hỏi đã duyệt",
  "{count} task types are not in the template yet": "{count} dạng bài chưa có trong ma trận",
  "Every task type has enough approved questions.": "Mọi dạng bài đều đủ câu hỏi đã duyệt.",
  "Open the template page": "Mở trang ma trận đề thi",
  "Enough approved questions": "Đủ câu hỏi đã duyệt",
  "A few short": "Thiếu một ít",
  "Many missing": "Thiếu nhiều",
  "Not in the template": "Chưa có trong ma trận",
  "not in template": "ngoài ma trận",
  "Could not load the studio data.": "Không thể tải dữ liệu Trung tâm nội dung.",
  "Template, questions and catalog entry of this task type":
    "Ma trận đề thi, câu hỏi và mục danh mục của dạng bài này",
  Template: "Ma trận đề thi",
  "Task type sections": "Các mục của dạng bài",
  "In the template": "Có trong ma trận",
  "Part of this template version": "Thuộc phiên bản ma trận này",
  "This task type is not in the template yet. Add it on the template page.":
    "Dạng bài này chưa có trong ma trận. Hãy thêm nó ở trang ma trận đề thi.",
  "Add to the template": "Thêm vào ma trận",
  "Remove from the template": "Bỏ khỏi ma trận",
  "This task type carries skill weight. Rebalance the weights on the template page before removing it.":
    "Dạng bài này đang góp trọng số kỹ năng. Hãy chia lại trọng số ở trang ma trận đề thi trước khi bỏ.",
  "Questions per exam": "Số câu mỗi đề",
  "Minimum {count}": "Tối thiểu {count}",
  "Preparation time": "Thời gian chuẩn bị",
  "Response time": "Thời gian trả lời",
  "Enough approved questions: {available} available.": "Đủ câu hỏi đã duyệt: có {available} câu.",
  "Only {available} approved questions, {missing} more needed. Open the Questions tab.":
    "Chỉ có {available} câu đã duyệt, cần thêm {missing} câu. Hãy mở tab Câu hỏi.",
  "Could not save the template.": "Không thể lưu ma trận đề thi.",
  "This template must be submitted and approved before it can be activated. Use Submit for review in the actions menu.":
    "Ma trận cần được gửi duyệt và duyệt trước khi kích hoạt. Hãy chọn Gửi xét duyệt trong menu thao tác.",
  "{approved} approved, {pending} not yet": "{approved} đã duyệt, {pending} chưa duyệt",
  "Compose a question": "Soạn câu hỏi mới",
  "No questions yet for this task type.": "Dạng bài này chưa có câu hỏi nào.",
  "Could not load the questions.": "Không thể tải câu hỏi.",
  Submit: "Gửi duyệt",
  "Could not update the question.": "Không thể cập nhật câu hỏi.",
  "Awaiting approval": "Chờ duyệt",
  Scoring: "Cách chấm",
  "Not scored": "Không chấm điểm",
  "No instruction written yet.": "Chưa có hướng dẫn nào.",
  "Open the task type catalog": "Mở danh mục dạng bài",
  "Changes are saved as you make them.": "Thay đổi được lưu ngay khi bạn thao tác.",
  Fewer: "Giảm",
  More: "Tăng",
};

const translatePattern = (value: string): string | undefined => {
  let match = value.match(/^(\d+) days$/);
  if (match) return `${match[1]} ngày`;
  match = value.match(/^(\d+) \/ session$/);
  if (match) return `${match[1]} / lượt`;
  match = value.match(/^\+(\d+) students$/);
  if (match) return `+${match[1]} học viên`;
  match = value.match(/^Version (\d+)$/);
  if (match) return `Phiên bản ${match[1]}`;
  match = value.match(/^Showing 0 of (\d+) tenants$/);
  if (match) return `Đang hiển thị 0 trên ${match[1]} tổ chức`;
  match = value.match(/^Showing 1-(\d+) of (\d+) tenants$/);
  if (match) return `Đang hiển thị 1-${match[1]} trên ${match[2]} tổ chức`;
  match = value.match(/^(\d+) ticket(?:s)?$/);
  if (match) return `${match[1]} yêu cầu hỗ trợ`;
  match = value.match(/^Requested code (.+)$/);
  if (match) return `Mã được yêu cầu: ${match[1]}`;
  match = value.match(/^Media ID: (.+)$/);
  if (match) return `ID tệp phương tiện: ${match[1]}`;
  match = value.match(/^(\d+) seconds$/);
  if (match) return `${match[1]} giây`;
  match = value.match(/^Setting (.+) saved\.$/);
  if (match) return `Đã lưu cài đặt ${match[1]}.`;
  match = value.match(/^(\d+) questions$/);
  if (match) return `${match[1]} câu hỏi`;
  match = value.match(/^(\d+) codes$/);
  if (match) return `${match[1]} mã`;
  match = value.match(/^Uploaded media: (.+)$/);
  if (match) return `Đã tải tệp phương tiện: ${match[1]}`;
  match = value.match(/^Correct option (\d+)$/);
  if (match) return `Lựa chọn đúng ${match[1]}`;
  match = value.match(/^Option (\d+)$/);
  if (match) return `Lựa chọn ${match[1]}`;
  match = value.match(
    /^(\d+) active subscription\(s\) may lose up to (\d+) day\(s\) (\d+) hour\(s\) (\d+) minute\(s\) (\d+) second\(s\) during this suspension\.$/,
  );
  if (match)
    return `${match[1]} gói đăng ký đang hoạt động có thể mất tối đa ${match[2]} ngày ${match[3]} giờ ${match[4]} phút ${match[5]} giây trong lần tạm ngưng này.`;
  match = value.match(
    /^(\d+) active subscription\(s\) may lose up to (\d+) day\(s\) (\d+) hour\(s\) (\d+) minute\(s\) (\d+) second\(s\) remaining\. This suspension has no automatic end date\.$/,
  );
  if (match)
    return `${match[1]} gói đăng ký đang hoạt động có thể mất tối đa ${match[2]} ngày ${match[3]} giờ ${match[4]} phút ${match[5]} giây còn lại. Lần tạm ngưng này không có ngày kết thúc tự động.`;
  match = value.match(/^(\d+) active subscription\(s\) remain outside this expiry list\.$/);
  if (match)
    return `Còn ${match[1]} gói đăng ký đang hoạt động không nằm trong danh sách hết hạn này.`;
  match = value.match(/^(\d+) more impacted subscription\(s\) are not shown\.$/);
  if (match) return `Còn ${match[1]} gói đăng ký bị ảnh hưởng không được hiển thị.`;
  match = value.match(
    /^(.+) · (\d+) day\(s\) (\d+) hour\(s\) (\d+) minute\(s\) (\d+) second\(s\) remaining · expires (.+)$/,
  );
  if (match)
    return `${match[1]} · còn ${match[2]} ngày ${match[3]} giờ ${match[4]} phút ${match[5]} giây · hết hạn ${match[6]}`;
  return undefined;
};

export function translateAdminText(value: string, locale: Locale): string {
  if (locale !== "vi") return value;
  return SCORE_TEMPLATE_FEEDBACK_VI[value] ?? ADMIN_VI[value] ?? translatePattern(value) ?? value;
}

const SCORE_TEMPLATE_FEEDBACK_VI: Record<string, string> = {
  "Could not save this exam template. Your changes are preserved. Please try again.":
    "Không thể lưu ma trận đề thi. Dữ liệu bạn nhập vẫn được giữ nguyên. Vui lòng thử lại.",
  "Enter a template name.": "Vui lòng nhập tên ma trận đề thi.",
  "Cannot activate yet": "Chưa thể kích hoạt",
  "Question availability is checked against the last saved template. Save your changes to check again.":
    "Số câu hỏi được kiểm tra theo ma trận đã lưu gần nhất. Hãy lưu thay đổi để kiểm tra lại.",
  "Checking question availability...": "Đang kiểm tra số câu hỏi...",
  "Add at least one task type.": "Hãy thêm ít nhất một dạng bài.",
  "Unavailable task types or runtime profiles": "Dạng bài hoặc cấu hình thực thi chưa sẵn sàng",
  "Repeated task types: keep one configuration per task type":
    "Dạng bài bị lặp: giữ một cấu hình cho mỗi dạng bài",
  "Insufficient approved questions": "Chưa đủ câu hỏi đã duyệt",
  "Question availability has not been confirmed. Save and check again.":
    "Chưa xác nhận được số câu hỏi. Hãy lưu và kiểm tra lại.",
  "{count} task type(s) do not have enough approved questions yet. Activation stays blocked until the Available / needed column is complete.":
    "{count} dạng bài chưa đủ câu hỏi đã duyệt. Chưa kích hoạt được cho đến khi cột “Có / cần” đủ.",
  "Enough approved questions for this task type.": "Đủ câu hỏi đã duyệt cho dạng bài này.",
  "Not enough approved questions for this task type: {available} available, {required} needed.":
    "Chưa đủ câu hỏi đã duyệt cho dạng bài này: có {available}, cần {required}.",
  "Available / needed": "Có / cần",
  Required: "Cần có",
  Available: "Hiện có",
  "Select all drafts on this page": "Chọn mọi bản nháp trên trang này",
  "Select this draft": "Chọn bản nháp này",
  "{count} drafts selected": "Đã chọn {count} bản nháp",
  "Delete selected drafts": "Xóa các bản nháp đã chọn",
  "Delete this draft?": "Xóa bản nháp này?",
  "The draft is deleted for good. This cannot be undone.":
    "Bản nháp sẽ bị xóa vĩnh viễn và không thể khôi phục.",
  "Draft deleted": "Đã xóa bản nháp",
  "Move to draft": "Đưa về bản nháp",
  "Moved back to draft": "Đã đưa về bản nháp",
  "Rejected: {reason}": "Bị từ chối: {reason}",
  "A reviewer sent this question back": "Câu hỏi đã bị người duyệt trả về",
  "Fix it, then submit it for approval again.": "Hãy sửa lại rồi gửi duyệt lần nữa.",
  "Delete the selected drafts?": "Xóa các bản nháp đã chọn?",
  "{count} draft questions, including drafts written by AI, are deleted for good. Only drafts can be deleted; submitted and approved questions are kept.":
    "{count} câu hỏi nháp, kể cả bản nháp do AI viết, sẽ bị xóa vĩnh viễn. Chỉ xóa được bản nháp; câu đã gửi duyệt hoặc đã duyệt được giữ lại.",
  "Delete drafts": "Xóa bản nháp",
  "{deleted} deleted, {failed} could not be deleted.":
    "Đã xóa {deleted}, {failed} câu không xóa được.",
  "Submit selected": "Gửi duyệt đã chọn",
  "Submit all": "Gửi duyệt tất cả",
  "Submit every draft for approval?": "Gửi duyệt mọi bản nháp?",
  "All {count} drafts go for approval. A draft that misses required content stays a draft and is counted below.":
    "Cả {count} bản nháp sẽ được gửi duyệt. Bản nháp còn thiếu nội dung bắt buộc sẽ được giữ lại và báo số lượng.",
  "{done} submitted for approval.": "Đã gửi duyệt {done} câu.",
  "{skipped} stayed drafts (missing content or not yours to submit).":
    "{skipped} câu vẫn là bản nháp (thiếu nội dung hoặc không đủ quyền gửi).",
  "{remaining} more drafts are waiting: submit again.": "Còn {remaining} bản nháp nữa, hãy gửi thêm lần nữa.",
  "Could not submit the drafts.": "Không gửi duyệt được.",
  "Approve all": "Duyệt tất cả",
  "Approve every waiting question?": "Duyệt mọi câu đang chờ duyệt?",
  "All {count} questions waiting for approval are approved and can be drawn into exams. Incomplete ones stay waiting, and so do your own unless you are a platform admin.":
    "Cả {count} câu đang chờ sẽ được duyệt và có thể được rút vào đề thi. Câu còn thiếu nội dung được giữ lại chờ duyệt; câu do chính bạn soạn cũng vậy, trừ khi bạn là quản trị viên nền tảng.",
  "{done} approved.": "Đã duyệt {done} câu.",
  "{skipped} still waiting (missing content, or your own question if you are not a platform admin).":
    "{skipped} câu vẫn chờ duyệt (còn thiếu nội dung, hoặc là câu do chính bạn soạn nếu bạn không phải quản trị viên nền tảng).",
  "{remaining} more are waiting: approve again.": "Còn {remaining} câu nữa đang chờ, hãy duyệt thêm lần nữa.",
  "Could not approve the questions.": "Không duyệt được.",
};

type LocalizableFunction = (...args: never[]) => unknown;

function localizeValue(value: unknown, locale: Locale): unknown {
  if (typeof value === "string") return translateAdminText(value, locale);
  if (typeof value === "function") {
    return (...args: never[]) => localizeValue((value as LocalizableFunction)(...args), locale);
  }
  if (Array.isArray(value)) return value.map((item) => localizeValue(item, locale));
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, localizeValue(item, locale)]),
    );
  }
  return value;
}

export function useAdminCopy<T>(copy: T): T {
  const { locale } = useLocale();
  return useMemo(() => localizeValue(copy, locale) as T, [copy, locale]);
}
