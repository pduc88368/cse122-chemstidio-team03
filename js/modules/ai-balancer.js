// TASK-31. Hệ số và số nguyên tử luôn do bộ cân bằng TASK-15 xác định.
(() => {
  const $ = (id) => document.getElementById(id);
  const pretty = (s) => s.replace(/\d/g, (d) => "₀₁₂₃₄₅₆₇₈₉"[d]);
  const normalize = (s) =>
    s.trim().replace(/[₀-₉]/g, (c) => "₀₁₂₃₄₅₆₇₈₉".indexOf(c));
  const oxidation = new Map(
    Object.entries({
      H2O: { H: 1, O: -2 },
      H2O2: { H: 1, O: -1 },
      Fe2O3: { Fe: 3, O: -2 },
      FeO: { Fe: 2, O: -2 },
      CuO: { Cu: 2, O: -2 },
      MgO: { Mg: 2, O: -2 },
      Al2O3: { Al: 3, O: -2 },
      CaO: { Ca: 2, O: -2 },
      CO2: { C: 4, O: -2 },
      CO: { C: 2, O: -2 },
      CH4: { C: -4, H: 1 },
      NH3: { N: -3, H: 1 },
      HCl: { H: 1, Cl: -1 },
      NaCl: { Na: 1, Cl: -1 },
      NaOH: { Na: 1, O: -2, H: 1 },
      "Ca(OH)2": { Ca: 2, O: -2, H: 1 },
      CaCl2: { Ca: 2, Cl: -1 },
      CaCO3: { Ca: 2, C: 4, O: -2 },
      CuSO4: { Cu: 2, S: 6, O: -2 },
      ZnSO4: { Zn: 2, S: 6, O: -2 },
      FeSO4: { Fe: 2, S: 6, O: -2 },
    }),
  );
  function states(formula) {
    if (oxidation.has(formula)) return oxidation.get(formula);
    const symbols = ChemPeriodicTable.parseFormula(formula).order;
    return symbols.length === 1 ? { [symbols[0]]: 0 } : null;
  }
  const signed = (n) => (n > 0 ? "+" + n : String(n));
  function classify({ reactants, right }) {
    const products = right.split("+").map(normalize);
    const before = reactants.map(states),
      after = products.map(states);
    if ([...before, ...after].some((s) => !s)) return null;
    const changes = [];
    for (const [i, species] of before.entries()) {
      for (const [atom, start] of Object.entries(species)) {
        const values = (side) =>
          new Set(side.map((s) => s[atom]).filter((v) => v !== undefined));
        const end = values(after);
        if (values(before).size !== 1 || end.size !== 1) return null;
        const [finish] = end;
        if (start !== finish)
          changes.push({ formula: reactants[i], atom, start, finish });
      }
    }
    if (!changes.length)
      return {
        text: "Không phải phản ứng oxi hóa – khử. Số oxi hóa của từng nguyên tố không thay đổi, nên không có chất oxi hóa hoặc chất khử.",
        oxidants: [],
        reductants: [],
      };
    const oxidants = [],
      reductants = [];
    const lines = changes.map(({ formula, atom, start, finish }) => {
      const loss = finish > start;
      (loss ? reductants : oxidants).push(formula);
      return (
        pretty(formula) +
        " là chất " +
        (loss ? "khử" : "oxi hóa") +
        ". " +
        atom +
        " có số oxi hóa " +
        signed(start) +
        " → " +
        signed(finish) +
        ", mỗi nguyên tử " +
        (loss ? "nhường " : "nhận ") +
        Math.abs(finish - start) +
        " electron."
      );
    });
    if (!oxidants.length || !reductants.length) return null;
    return { text: lines.join("\n"), oxidants, reductants };
  }

  const format = {
    type: "object",
    required: ["kind", "oxidants", "reductants", "explanation"],
    properties: {
      kind: { type: "string", enum: ["redox", "unchanged", "uncertain"] },
      oxidants: { type: "array", items: { type: "string" } },
      reductants: { type: "array", items: { type: "string" } },
      explanation: { type: "string" },
    },
  };
  async function ask(data, model, signal) {
    const response = await fetch("http://127.0.0.1:11434/api/chat", {
      method: "POST",
      signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        stream: false,
        format,
        messages: [
          {
            role: "system",
            content:
              "Giải thích bài tập lý thuyết hóa học bằng tiếng Việt trong tối đa 5 câu. Nêu bảo toàn nguyên tử và số oxi hóa thay đổi, vai trò nhận hoặc nhường electron. Không thay hệ số, không mô tả thao tác thực nghiệm. oxidants là chất oxi hóa, reductants là chất khử. Chỉ dùng công thức từ reactants, giữ nguyên chỉ số dạng chữ số. Nếu không đổi số oxi hóa dùng unchanged và hai mảng rỗng. Nếu không chắc dùng uncertain.",
          },
          {
            role: "user",
            content: JSON.stringify({
              equation: data.result,
              reactants: data.reactants,
              atomCounts: data.atoms,
            }),
          },
        ],
      }),
    });
    if (!response.ok)
      throw Error("Ollama không trả được lời giải. Kiểm tra mô hình đã cài.");
    const reply = JSON.parse((await response.json()).message.content);
    const valid = (list) =>
      Array.isArray(list) && list.every((f) => data.reactants.includes(f));
    if (
      !reply ||
      !format.properties.kind.enum.includes(reply.kind) ||
      !valid(reply.oxidants) ||
      !valid(reply.reductants) ||
      typeof reply.explanation !== "string" ||
      !reply.explanation.trim() ||
      reply.explanation.length > 1200
    )
      throw Error(
        "Phản hồi AI thiếu thông tin hoặc chứa chất không có ở vế trái.",
      );
    return reply;
  }
  function interpret(reply, known) {
    const { kind, oxidants, reductants, explanation } = reply;
    const same = (a, b) =>
      a.every((x) => b.includes(x)) && b.every((x) => a.includes(x));
    const consistent =
      kind === "redox"
        ? oxidants.length && reductants.length
        : kind === "unchanged" && !oxidants.length && !reductants.length;
    if (
      !consistent ||
      (known &&
        (!same(known.oxidants, oxidants) ||
          !same(known.reductants, reductants)))
    ) {
      return {
        uncertain: true,
        text: known?.text || "",
        warning:
          "AI chưa chắc chắn hoặc mâu thuẫn với dữ liệu kiểm tra. " +
          (known
            ? "Bên dưới là nhận xét theo quy tắc."
            : "Hãy bổ sung phân tích trước khi lưu."),
        fallback: true,
      };
    }
    const roles =
      kind === "redox"
        ? "Chất oxi hóa: " +
          oxidants.map(pretty).join(", ") +
          ". Chất khử: " +
          reductants.map(pretty).join(", ") +
          "."
        : "Không có sự thay đổi số oxi hóa.";
    return { text: roles + "\n" + explanation.trim(), uncertain: !known };
  }

  window.ChemBalancerAssistant = ({ user, loadHistory }) => {
    let active = null,
      controller = null;
    const status = (s) => {
      $("analysis-status").textContent = s;
    };
    const area = $("explanation");
    function clear() {
      controller?.abort();
      controller = null;
      active = null;
      $("review").hidden = $("draft").hidden = $("retry-ai").hidden = true;
      $("explain").disabled = false;
      area.value = "";
      area.readOnly = true;
      for (const id of ["edit", "reject", "accept"]) $(id).disabled = false;
      $("edit").textContent = "Chỉnh sửa";
    }
    function source() {
      clear();
      $("privacy").hidden = $("model-field").hidden =
        $("source").value !== "ollama";
    }
    $("source").onchange = source;
    $("model").onkeydown = (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        $("explain").click();
      }
    };
    $("assistant")
      .closest("form")
      .addEventListener("reset", () => queueMicrotask(source));
    function validate() {
      if (
        $("source").value === "ollama" &&
        !/^[\w][\w./:-]{0,99}$/.test($("model").value.trim())
      )
        throw Error("Nhập tên mô hình Ollama đã cài trên máy.");
    }
    async function start(data) {
      clear();
      const ai = $("source").value === "ollama",
        model = ai ? $("model").value.trim() : "";
      const current = { data, model };
      active = current;
      $("review").hidden = false;
      $("origin").textContent = ai ? "Ollama · " + model : "Quy tắc hóa học";
      status("Đang phân tích phương trình…");
      $("explain").disabled = true;
      $("draft-title").focus();
      const abort = new AbortController();
      controller = abort;
      const timer = setTimeout(() => abort.abort(), 60000);
      try {
        const known = classify(data);
        const draft = ai
          ? interpret(await ask(data, model, abort.signal), known)
          : { text: known?.text || "", uncertain: !known };
        if (active !== current) return;
        if (draft.fallback)
          $("origin").textContent = known
            ? "Đối chiếu theo quy tắc"
            : "Cần tự bổ sung";
        const totals = data.atoms
          .map(([s, l, r]) => s + " (" + l + " = " + r + ")")
          .join(", ");
        current.conservation =
          "Hệ số nhân với toàn bộ công thức, không thay đổi chỉ số. Số nguyên tử ở hai vế bằng nhau: " +
          totals +
          ". Vì vậy khối lượng được bảo toàn trong hệ kín.";
        $("conservation").textContent = current.conservation;
        current.draft = draft;
        area.value = draft.text;
        $("draft").hidden = false;
        status(
          draft.warning ||
            (draft.uncertain
              ? "Chưa chắc chắn. Chưa đủ dữ liệu để đối chiếu số oxi hóa. Hãy kiểm tra hoặc tự bổ sung lời giải."
              : "Bản nháp · Kiểm tra nội dung trước khi chấp nhận."),
        );
        if (!area.value) edit();
      } catch (err) {
        if (active !== current) return;
        status(
          abort.signal.aborted
            ? "Đã quá 60 giây. Hãy thử lại."
            : err instanceof SyntaxError
              ? "Ollama trả về JSON không hợp lệ."
              : err instanceof TypeError
                ? "Không đọc được phản hồi. Kiểm tra Ollama và quyền kết nối từ localhost."
                : err.message,
        );
        $("retry-ai").hidden = false;
      } finally {
        clearTimeout(timer);
        if (active === current) {
          controller = null;
          $("explain").disabled = false;
        }
      }
    }
    function edit() {
      area.readOnly = false;
      area.focus();
      $("edit").textContent = "Khôi phục bản nháp";
    }
    $("edit").onclick = () => {
      if (area.readOnly) return edit();
      area.value = active.draft.text;
      area.readOnly = true;
      $("edit").textContent = "Chỉnh sửa";
    };
    $("retry-ai").onclick = () => $("explain").click();
    $("reject").onclick = () => {
      clear();
      $("notice").textContent = "Đã từ chối lời giải. Không lưu vào lịch sử.";
    };
    $("accept").onclick = async () => {
      const current = active,
        explanation = area.value.trim();
      if (!current?.draft || current.busy) return;
      if (!explanation) {
        status("Hãy nhập lời giải trước khi lưu.");
        edit();
        return;
      }
      const { left, right, result } = current.data;
      const review = {
        source: !current.draft.text
          ? "manual"
          : current.draft.fallback
            ? current.draft.text
              ? "rules"
              : "manual"
            : current.model
              ? "ollama"
              : "rules",
        model: current.model,
        uncertain: current.draft.uncertain,
        edited: explanation !== current.draft.text,
        conservation: current.conservation,
        explanation,
      };
      current.busy = true;
      area.readOnly = true;
      for (const id of ["edit", "reject", "accept"]) $(id).disabled = true;
      status("Đang lưu lời giải…");
      try {
        await api.post("balancerHistory", {
          studentId: user.id,
          left,
          right,
          result,
          createdAt: new Date().toISOString(),
          review,
        });
        loadHistory();
        if (active === current) {
          clear();
          $("notice").textContent = "Đã lưu lời giải đã duyệt vào lịch sử.";
        }
      } catch {
        if (active !== current) return;
        current.busy = false;
        for (const id of ["edit", "reject", "accept"]) $(id).disabled = false;
        $("edit").textContent = "Chỉnh sửa";
        status(
          "Chưa lưu được. Bản sửa vẫn còn, hãy kiểm tra kết nối và thử lưu lại.",
        );
      }
    };
    function historyItem(row, btn) {
      if (typeof row.review?.explanation !== "string") return btn;
      const item = document.createElement("div"),
        details = document.createElement("details"),
        summary = document.createElement("summary");
      summary.textContent =
        "Xem lời giải đã lưu" +
        (row.review.uncertain ? " · Cần kiểm chứng" : "") +
        (row.review.edited ? " · Đã chỉnh sửa" : "");
      details.append(summary);
      for (const text of [row.review.conservation, row.review.explanation]) {
        const p = document.createElement("p");
        p.textContent = text;
        details.append(p);
      }
      item.append(btn, details);
      return item;
    }
    return { clear, validate, start, historyItem };
  };
})();
