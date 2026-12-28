(() => {
  const $ = (id) => document.getElementById(id);
  const account = window.ChemAuth?.getSession();
  const session = window.ChemSession || (account && {
    user: account,
    logout: () => { window.ChemAuth.clearSession(); location.assign("login.html"); },
  });
  const local = (host) => ["localhost", "127.0.0.1", "[::1]"].includes(host);
  const demo =
    !session &&
    local(location.hostname) &&
    local(
      new URL(window.CHEM_API_URL || location.origin, location.href).hostname,
    ) &&
    new URLSearchParams(location.search).get("demo") === "student";
  const user =
    session?.user ||
    (demo ? { id: 3, role: "student", status: "active" } : null);
  ChemLayout.mount({
    role: user?.role || "guest",
    onLogout:
      session?.logout ||
      (demo ? () => location.assign("courses.html") : undefined),
  });
  $("theme").onclick = () => {
    const dark = document.documentElement.dataset.theme !== "dark";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    $("theme").textContent = dark ? "Chế độ sáng" : "Chế độ tối";
  };
  if (user?.role !== "student" || user.status !== "active" || user.id == null)
    return;
  $("gate").hidden = true;
  $("tool").hidden = false;
  $("demo").hidden = !demo;

  const subs = "₀₁₂₃₄₅₆₇₈₉";
  function parseSide(value) {
    if (!value.trim()) throw Error("Hãy nhập đủ cả hai vế.");
    if (value.length > 160) throw Error("Mỗi vế tối đa 160 ký tự.");
    const parts = value.split("+");
    if (parts.length > 8) throw Error("Mỗi vế tối đa 8 chất.");
    return parts.map((part) => {
      const formula = part.trim().replace(/[₀-₉]/g, (c) => subs.indexOf(c));
      if (!formula) throw Error("Thiếu công thức bên cạnh dấu +.");
      if (/^\d/.test(formula)) throw Error("Bỏ hệ số đứng trước công thức.");
      if (
        !/^[A-Za-z0-9()[\]]+$/.test(formula) ||
        /(^|\D)0|\(\)|\[\]|\d{5}/.test(formula)
      )
        throw Error(
          "Kiểm tra công thức. Chỉ số phải từ 1 đến 9999. Chưa hỗ trợ ion hoặc hiđrat.",
        );
      const stack = [];
      for (const c of formula) {
        if ("([".includes(c)) stack.push(c);
        if (")]".includes(c) && stack.pop() !== (c === ")" ? "(" : "["))
          throw Error("Cặp dấu ngoặc không khớp.");
      }
      const { counts } = ChemPeriodicTable.parseFormula(formula);
      if (!Object.values(counts).every(Number.isSafeInteger))
        throw Error("Số nguyên tử quá lớn.");
      return { formula, counts };
    });
  }

  function gcd(a, b) {
    while (b) [a, b] = [b, a % b];
    return a < 0n ? -a : a;
  }
  function simplify(row) {
    const d = row.reduce(gcd, 0n) || 1n;
    return row.map((x) => x / d);
  }
  // Khử từng cột bằng phép nhân chéo số nguyên để tránh sai số làm tròn.
  function solve(matrix) {
    const n = matrix[0].length,
      rows = matrix.slice(),
      pivots = [];
    for (let j = 0; j < n; j++) {
      const k = pivots.length,
        i = rows.findIndex((r, index) => index >= k && r[j] !== 0n);
      if (i < 0) continue;
      [rows[k], rows[i]] = [rows[i], rows[k]];
      const pivot = rows[k];
      rows.forEach((row, index) => {
        if (index !== k && row[j])
          rows[index] = simplify(
            row.map((x, c) => x * pivot[j] - row[j] * pivot[c]),
          );
      });
      pivots.push(j);
    }
    if (pivots.length < n - 1)
      throw Error("Có nhiều tỉ lệ hệ số. Hãy tách thành từng phản ứng.");
    const impossible =
      "Không tìm được hệ số dương. Hãy kiểm tra các chất ở hai vế.";
    if (pivots.length === n) throw Error(impossible);
    // Chọn bội chung cho ẩn tự do rồi chia toàn bộ hệ số cho ƯCLN.
    const free = matrix[0].findIndex((_, j) => !pivots.includes(j));
    const scale = pivots.reduce((m, j, i) => {
      const d = rows[i][j];
      return (m * (d < 0n ? -d : d)) / gcd(m, d);
    }, 1n);
    const values = Array(n).fill(scale);
    pivots.forEach(
      (j, i) => (values[j] = (-rows[i][free] * scale) / rows[i][j]),
    );
    if (values.some((x) => x <= 0n)) throw Error(impossible);
    return { coeff: simplify(values), free };
  }
  const node = (tag, text) => {
    const e = document.createElement(tag);
    e.textContent = text;
    return e;
  };
  const pretty = (f) => f.replace(/\d/g, (d) => subs[d]);
  function balance(left, right) {
    const all = [...left, ...right],
      symbols = [...new Set(all.flatMap((x) => Object.keys(x.counts)))];
    const rows = symbols.map((s) => {
      const row = all.map(
        (x, j) => BigInt(x.counts[s] || 0) * (j < left.length ? 1n : -1n),
      );
      if (!row.some((x) => x > 0n) || !row.some((x) => x < 0n))
        throw Error("Nguyên tố " + s + " chỉ xuất hiện ở một vế.");
      return row;
    });
    const { coeff, free } = solve(rows),
      names = all.map((_, i) => String.fromCharCode(97 + i));
    const terms = (row) =>
      row
        .map((x, i) => (x > 0n ? (x === 1n ? "" : String(x)) + names[i] : ""))
        .filter(Boolean)
        .join(" + ");
    const sum = (row) =>
      row.reduce((t, x, i) => (x > 0n ? t + x * coeff[i] : t), 0n);
    $("answer").replaceChildren();
    all.forEach(({ formula }, i) => {
      if (i) $("answer").append(i === left.length ? " → " : " + ");
      if (coeff[i] > 1n) $("answer").append(node("strong", coeff[i]));
      $("answer").append(pretty(formula));
    });
    $("atoms").replaceChildren();
    const constraints = rows.map((row, i) => {
      const reverse = row.map((x) => -x),
        tr = node("tr");
      tr.append(
        node("th", symbols[i]),
        node("td", sum(row)),
        node("td", sum(reverse)),
      );
      $("atoms").append(tr);
      return symbols[i] + ": " + terms(row) + " = " + terms(reverse);
    });
    $("steps").replaceChildren(
      node(
        "li",
        "Đặt hệ số theo thứ tự từ trái sang phải: " +
          all.map((x, i) => names[i] + "·" + pretty(x.formula)).join(", ") +
          ".",
      ),
      node("li", "Bảo toàn từng nguyên tố: " + constraints.join("; ") + "."),
      node(
        "li",
        "Khử các ẩn theo " +
          names[free] +
          ": " +
          coeff
            .map((v, i) => {
              if (i === free) return null;
              const d = gcd(v, coeff[free]),
                num = v / d,
                den = coeff[free] / d;
              return (
                names[i] +
                " = " +
                (num === 1n ? "" : String(num)) +
                names[free] +
                (den === 1n ? "" : "/" + den)
              );
            })
            .filter(Boolean)
            .join(", ") +
          ".",
      ),
      node(
        "li",
        "Chọn " +
          names[free] +
          " = " +
          coeff[free] +
          " để có tỉ lệ nguyên dương nhỏ nhất: " +
          names.join(" : ") +
          " = " +
          coeff.join(" : ") +
          ".",
      ),
    );
    $("output").hidden = false;
    return $("answer").textContent;
  }

  const form = document.querySelector("#balancer form");
  const assistant = window.ChemBalancerAssistant({ user, loadHistory });
  let revision = 0,
    request = 0;
  function clearResult() {
    revision++;
    assistant.clear();
    $("output").hidden = true;
    $("notice").textContent = "";
    $("error").textContent = "";
    $("model").removeAttribute("aria-invalid");
    for (const id of ["left", "right"]) $(id).removeAttribute("aria-invalid");
  }
  form.onreset = form.oninput = clearResult;
  function fill(left, right) {
    clearResult();
    $("left").value = left;
    $("right").value = right;
    $("left").focus();
  }
  document
    .querySelectorAll("#balancer .samples button")
    .forEach(
      (btn) =>
        (btn.onclick = () => fill(...btn.textContent.trim().split(" → "))),
    );
  $("copy").onclick = async () => {
    const current = revision;
    let message = "Đã sao chép phương trình.";
    try {
      await navigator.clipboard.writeText($("answer").textContent);
    } catch {
      message = "Hãy chọn phương trình rồi sao chép thủ công.";
    }
    if (current === revision) $("notice").textContent = message;
  };
  async function loadHistory() {
    const current = ++request;
    $("status").textContent = "Đang tải lịch sử…";
    try {
      const data = await api.get(
        "balancerHistory?studentId=" + encodeURIComponent(user.id),
      );
      if (current !== request) return;
      const items = data
        .filter(
          (x) =>
            String(x.studentId) === String(user.id) &&
            [x.left, x.right, x.result, x.createdAt].every(
              (v) => typeof v === "string",
            ),
        )
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 5);
      $("recent").replaceChildren(
        ...items.map((x) => {
          const btn = node("button", x.result + "  ·  Dùng lại");
          btn.onclick = () => fill(x.left, x.right);
          return assistant.historyItem(x, btn);
        }),
      );
      $("status").textContent = items.length
        ? ""
        : "Chưa có phương trình nào. Nút Cân bằng tự lưu kết quả. Lời giải của trợ lý chỉ lưu sau khi bạn chấp nhận.";
    } catch {
      if (current === request)
        $("status").textContent =
          "Không tải được lịch sử. Kiểm tra kết nối rồi chọn Tải lại.";
    }
  }
  $("refresh").onclick = loadHistory;
  form.onsubmit = async (e) => {
    e.preventDefault();
    clearResult();
    const current = revision,
      left = $("left").value.trim(),
      right = $("right").value.trim();
    let field = null,
      result;
    const explain = e.submitter === $("explain");
    let reactants;
    try {
      if (explain) { field = $("model"); assistant.validate(); }
      field = $("left");
      const a = parseSide(left);
      reactants = a.map(x => x.formula);
      field = $("right");
      const b = parseSide(right);
      field = null;
      result = balance(a, b);
    } catch (err) {
      $("error").textContent = err.message;
      field?.setAttribute("aria-invalid", "true");
      field?.focus();
      return;
    }
    if (explain) {
      const atoms = Array.from($("atoms").rows, row =>
        Array.from(row.cells, cell => cell.textContent));
      return assistant.start({left, right, result, reactants, atoms});
    }
    $("notice").textContent = "Đang lưu…";
    try {
      await api.post("balancerHistory", {
        studentId: user.id,
        left,
        right,
        result,
        createdAt: new Date().toISOString(),
      });
      if (current === revision) $("notice").textContent = "Đã lưu vào lịch sử.";
      loadHistory();
    } catch {
      if (current === revision)
        $("notice").textContent =
          "Chưa lưu được. Kiểm tra kết nối rồi cân bằng lại.";
    }
  };
  loadHistory();
})();
