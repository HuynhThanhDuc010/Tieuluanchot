// Curated external practice catalog. Link to source; do not reproduce problem statements.
// Difficulty = editorial suggestion by Mastering DSA, NOT the platform rating.
// Verified source paths: November 19, 2026.
export const PRACTICE_PLATFORMS = [
  {
    "id": "leetcode",
    "name": "LeetCode",
    "url": "https://leetcode.com/problemset/",
    "description": "Phù hợp luyện pattern DSA và phỏng vấn kỹ thuật.",
    "short": "LC"
  },
  {
    "id": "vnoj",
    "name": "VNOJ (VNOI)",
    "url": "https://oj.vnoi.info/problems/",
    "description": "Đề tiếng Việt, luyện thuật toán và các kỳ thi trong nước.",
    "short": "VN"
  },
  {
    "id": "codeforces",
    "name": "Codeforces",
    "url": "https://codeforces.com/problemset",
    "description": "Luyện tư duy giải nhanh, implementation và contest.",
    "short": "CF"
  },
  {
    "id": "atcoder",
    "name": "AtCoder",
    "url": "https://atcoder.jp/contests/",
    "description": "Bài từ beginner đến dynamic programming, lập luận chặt chẽ.",
    "short": "AT"
  },
  {
    "id": "cses",
    "name": "CSES",
    "url": "https://cses.fi/problemset/",
    "description": "Bộ đề phân nhóm rõ ràng để xây dựng kỹ năng nền tảng.",
    "short": "CS"
  }
];
export const EXTERNAL_PROBLEMS = [
  {
    "id": "lc-two-sum",
    "platform": "leetcode",
    "title": "Two Sum",
    "topic": "Array / Hash Map",
    "topicIds": ["arrays", "mapset", "two-pointers", "big-o"],
    "difficulty": "Easy",
    "level": 1,
    "url": "https://leetcode.com/problems/two-sum/",
    "goal": "Tìm hai phần tử có tổng bằng target.",
    "hint": "So sánh cách duyệt O(n²) với tra cứu Hash Map."
  },
  {
    "id": "lc-valid-parentheses",
    "platform": "leetcode",
    "title": "Valid Parentheses",
    "topic": "Stack",
    "topicIds": ["stack"],
    "difficulty": "Easy",
    "level": 1,
    "url": "https://leetcode.com/problems/valid-parentheses/",
    "goal": "Kiểm tra chuỗi ngoặc cân bằng.",
    "hint": "Dùng stack để lưu ngoặc mở chưa được ghép."
  },
  {
    "id": "lc-binary-search",
    "platform": "leetcode",
    "title": "Binary Search",
    "topic": "Binary Search",
    "topicIds": ["binary-search", "big-o", "contest-strategy"],
    "difficulty": "Easy",
    "level": 2,
    "url": "https://leetcode.com/problems/binary-search/",
    "goal": "Tìm phần tử trong mảng đã sắp xếp.",
    "hint": "Xác định bất biến của đoạn tìm kiếm [left, right]."
  },
  {
    "id": "lc-merge-lists",
    "platform": "leetcode",
    "title": "Merge Two Sorted Lists",
    "topic": "Linked List",
    "topicIds": [],
    "difficulty": "Easy",
    "level": 1,
    "url": "https://leetcode.com/problems/merge-two-sorted-lists/",
    "goal": "Trộn hai linked list tăng dần.",
    "hint": "Dùng con trỏ giả (dummy node) để nối danh sách."
  },
  {
    "id": "lc-longest-substring",
    "platform": "leetcode",
    "title": "Longest Substring Without Repeating Characters",
    "topic": "Sliding Window",
    "topicIds": ["strings", "two-pointers"],
    "difficulty": "Medium",
    "level": 2,
    "url": "https://leetcode.com/problems/longest-substring-without-repeating-characters/",
    "goal": "Tìm đoạn con không chứa ký tự trùng lặp.",
    "hint": "Duy trì cửa sổ hợp lệ và cập nhật vị trí gần nhất."
  },
  {
    "id": "lc-max-subarray",
    "platform": "leetcode",
    "title": "Maximum Subarray",
    "topic": "Dynamic Programming",
    "topicIds": ["dp"],
    "difficulty": "Medium",
    "level": 3,
    "url": "https://leetcode.com/problems/maximum-subarray/",
    "goal": "Tìm tổng lớn nhất của đoạn con liên tiếp.",
    "hint": "Theo dõi tổng tốt nhất kết thúc tại vị trí hiện tại."
  },
  {
    "id": "lc-islands",
    "platform": "leetcode",
    "title": "Number of Islands",
    "topic": "Graph / BFS / DFS",
    "topicIds": ["queue", "bfs", "dfs"],
    "difficulty": "Medium",
    "level": 3,
    "url": "https://leetcode.com/problems/number-of-islands/",
    "goal": "Đếm thành phần liên thông trên lưới.",
    "hint": "Dùng BFS/DFS đánh dấu tất cả ô trong một đảo."
  },
  {
    "id": "cf-watermelon",
    "platform": "codeforces",
    "title": "4A – Watermelon",
    "topic": "Math / Implementation",
    "topicIds": ["variables", "conditions", "contest-strategy"],
    "difficulty": "Easy",
    "level": 0,
    "url": "https://codeforces.com/problemset/problem/4/A",
    "goal": "Kiểm tra điều kiện chia số thành hai phần.",
    "hint": "Chú ý các trường hợp biên nhỏ nhất."
  },
  {
    "id": "cf-long-words",
    "platform": "codeforces",
    "title": "71A – Way Too Long Words",
    "topic": "String",
    "topicIds": ["strings", "loops"],
    "difficulty": "Easy",
    "level": 0,
    "url": "https://codeforces.com/problemset/problem/71/A",
    "goal": "Xử lý chuỗi và định dạng theo quy tắc.",
    "hint": "Tính đúng độ dài chuỗi trước khi thay thế."
  },
  {
    "id": "cf-next-round",
    "platform": "codeforces",
    "title": "158A – Next Round",
    "topic": "Array / Implementation",
    "topicIds": ["conditions", "arrays", "greedy"],
    "difficulty": "Easy",
    "level": 1,
    "url": "https://codeforces.com/problemset/problem/158/A",
    "goal": "Đếm phần tử đáp ứng điều kiện ngưỡng.",
    "hint": "Phân biệt điểm bằng 0 với điểm đủ điều kiện."
  },
  {
    "id": "cf-theatre",
    "platform": "codeforces",
    "title": "1A – Theatre Square",
    "topic": "Math / Implementation",
    "topicIds": [],
    "difficulty": "Easy",
    "level": 1,
    "url": "https://codeforces.com/problemset/problem/1/A",
    "goal": "Tính số ô phủ một hình chữ nhật.",
    "hint": "Dùng ceil-div nguyên để tránh sai số và tràn số."
  },
  {
    "id": "at-product",
    "platform": "atcoder",
    "title": "ABC086A – Product",
    "topic": "Math / Implementation",
    "topicIds": ["variables", "conditions"],
    "difficulty": "Easy",
    "level": 0,
    "url": "https://atcoder.jp/contests/abs/tasks/abc086_a",
    "goal": "Phân biệt tích chẵn/lẻ.",
    "hint": "Chỉ cần xét tính chẵn lẻ của từng thừa số."
  },
  {
    "id": "at-marbles",
    "platform": "atcoder",
    "title": "ABC081A – Placing Marbles",
    "topic": "String",
    "topicIds": ["strings", "loops"],
    "difficulty": "Easy",
    "level": 0,
    "url": "https://atcoder.jp/contests/abs/tasks/abc081_a",
    "goal": "Đếm ký tự thỏa điều kiện.",
    "hint": "Có thể xử lý trực tiếp dạng chuỗi."
  },
  {
    "id": "at-coins",
    "platform": "atcoder",
    "title": "ABC087B – Coins",
    "topic": "Brute Force",
    "topicIds": ["loops", "conditions"],
    "difficulty": "Easy",
    "level": 1,
    "url": "https://atcoder.jp/contests/abs/tasks/abc087_b",
    "goal": "Đếm số cách chọn đồng xu.",
    "hint": "Duyệt các khả năng, chỉ tăng bộ đếm nếu tổng hợp lệ."
  },
  {
    "id": "at-mochi",
    "platform": "atcoder",
    "title": "ABC085B – Kagami Mochi",
    "topic": "Set / Sorting",
    "topicIds": ["mapset", "sorting"],
    "difficulty": "Easy",
    "level": 1,
    "url": "https://atcoder.jp/contests/abs/tasks/abc085_b",
    "goal": "Đếm số giá trị phân biệt.",
    "hint": "Set là cách trực tiếp; cũng có thể sort rồi đếm."
  },
  {
    "id": "at-frog1",
    "platform": "atcoder",
    "title": "DP A – Frog 1",
    "topic": "Dynamic Programming",
    "topicIds": ["dp"],
    "difficulty": "Medium",
    "level": 3,
    "url": "https://atcoder.jp/contests/dp/tasks/dp_a",
    "goal": "Tối thiểu chi phí nhảy giữa các vị trí.",
    "hint": "Viết dp[i] từ một hoặc hai trạng thái trước."
  },
  {
    "id": "at-frog2",
    "platform": "atcoder",
    "title": "DP B – Frog 2",
    "topic": "Dynamic Programming",
    "topicIds": ["dp", "advanced-dp"],
    "difficulty": "Medium",
    "level": 3,
    "url": "https://atcoder.jp/contests/dp/tasks/dp_b",
    "goal": "Mở rộng chuyển trạng thái DP.",
    "hint": "Thử tất cả bước nhảy được phép và lấy min."
  },
  {
    "id": "vn-liq",
    "platform": "vnoj",
    "title": "Dãy con tăng dài nhất – bản dễ",
    "topic": "Dynamic Programming",
    "topicIds": ["dp", "contest-strategy"],
    "difficulty": "Medium",
    "level": 3,
    "url": "https://oj.vnoi.info/problem/liq",
    "goal": "LIS phiên bản nhập môn.",
    "hint": "Bắt đầu với DP O(n²) và hiểu dp[i]."
  },
  {
    "id": "vn-lis",
    "platform": "vnoj",
    "title": "Dãy con tăng dài nhất – bản khó",
    "topic": "Dynamic Programming",
    "topicIds": ["dp", "advanced-dp"],
    "difficulty": "Hard",
    "level": 4,
    "url": "https://oj.vnoi.info/problem/lis",
    "goal": "LIS với yêu cầu tối ưu hơn.",
    "hint": "Nghiên cứu binary search trên dãy đuôi tối ưu."
  },
  {
    "id": "vn-vsteps",
    "platform": "vnoj",
    "title": "VM 08 – Bậc thang",
    "topic": "Dynamic Programming",
    "topicIds": ["dp"],
    "difficulty": "Medium",
    "level": 3,
    "url": "https://oj.vnoi.info/problem/vsteps",
    "goal": "Đếm đường đi khi có bậc thang bị hỏng.",
    "hint": "Xử lý bậc không thể đứng như trạng thái có 0 cách."
  },
  {
    "id": "vn-vmunch",
    "platform": "vnoj",
    "title": "Gặm cỏ",
    "topic": "Graph / BFS / DFS",
    "topicIds": ["queue", "bfs", "dfs", "contest-strategy"],
    "difficulty": "Medium",
    "level": 3,
    "url": "https://oj.vnoi.info/problem/vmunch",
    "goal": "Tìm đường đi hợp lệ trên lưới.",
    "hint": "Mỗi ô có thể coi là một đỉnh với tối đa bốn cạnh."
  },
  {
    "id": "vn-nksgame",
    "platform": "vnoj",
    "title": "VOI 08 – Trò chơi với dãy số",
    "topic": "Binary Search",
    "topicIds": ["binary-search"],
    "difficulty": "Hard",
    "level": 4,
    "url": "https://oj.vnoi.info/problem/nksgame",
    "goal": "Tối ưu biểu thức liên quan hai dãy số.",
    "hint": "Cân nhắc sort và tìm láng giềng gần nhất của một mục tiêu."
  },
  {
    "id": "cs-weird",
    "platform": "cses",
    "title": "Weird Algorithm",
    "topic": "Math / Implementation",
    "topicIds": ["variables", "loops", "conditions", "contest-strategy"],
    "difficulty": "Easy",
    "level": 0,
    "url": "https://cses.fi/problemset/task/1068",
    "goal": "Mô phỏng chuỗi số theo quy tắc.",
    "hint": "Dùng kiểu số đủ lớn cho giá trị trung gian."
  },
  {
    "id": "cs-missing",
    "platform": "cses",
    "title": "Missing Number",
    "topic": "Array / Math",
    "topicIds": ["arrays", "mapset"],
    "difficulty": "Easy",
    "level": 0,
    "url": "https://cses.fi/problemset/task/1083",
    "goal": "Tìm giá trị bị thiếu trong dãy.",
    "hint": "So sánh tổng 1..n với tổng các phần tử nhận được."
  },
  {
    "id": "cs-increasing",
    "platform": "cses",
    "title": "Increasing Array",
    "topic": "Greedy",
    "topicIds": ["arrays", "greedy", "sorting"],
    "difficulty": "Easy",
    "level": 2,
    "url": "https://cses.fi/problemset/task/1094",
    "goal": "Tính số lần tăng cần để dãy không giảm.",
    "hint": "Duyệt từ trái, chỉ sửa phần tử khi nhỏ hơn trước đó."
  },
  {
    "id": "cs-dice",
    "platform": "cses",
    "title": "Dice Combinations",
    "topic": "Dynamic Programming",
    "topicIds": ["loops", "dp", "advanced-dp"],
    "difficulty": "Medium",
    "level": 3,
    "url": "https://cses.fi/problemset/task/1633",
    "goal": "Đếm số cách tạo tổng bằng các lần gieo xúc xắc.",
    "hint": "Sử dụng dp[t] là số cách đạt tổng t."
  }
];
export const EXTERNAL_TOPIC_COUNT = new Set(EXTERNAL_PROBLEMS.map(p => p.topic)).size;
