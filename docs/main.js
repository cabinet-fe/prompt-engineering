/* 提示词工程门户 · 交互 */
(() => {
  "use strict";

  /* ---------- 跑马灯：克隆轨道内容实现无缝循环 ---------- */
  const tickerInner = document.querySelector(".ticker-inner");
  if (tickerInner) tickerInner.appendChild(tickerInner.firstElementChild.cloneNode(true));

  /* ---------- 场景选读：推荐做法 ---------- */
  const PICKS = {
    first: {
      cmd: "setup",
      desc: "保留仓库原有指令，整理项目入口、关键决定和文档更新条件。只有确实需要时才补充架构、规范或模块地图。其他工程技能可直接使用。"
    },
    vague: {
      cmd: "settle 订单筛选要支持哪些状态",
      desc: "先查项目里已有的状态定义，再讨论会改变交付的分歧。输出目标、边界、关键决定和可验证的结果，并存为任务状态，可续谈或用 rush 接着开发。"
    },
    rush: {
      cmd: "rush 让订单列表支持状态筛选",
      desc: "主会话定范围、做决定，多阶段需求按粗粒度里程碑自动连续推进。子代理使用全新上下文调查、实现和评审，里程碑或整体验收通过且归属明确时默认本地提交（不自动推送）。"
    },
    resume: {
      cmd: "rush order-filter",
      desc: "把 order-filter 换成此前返回的任务标识。在同一工作区的新会话中，先核对分支、原有改动、当前实现和测试结果，再接手剩余工作。"
    },
    small: {
      cmd: "把 UserCard 的头像换成懒加载",
      desc: "直接对话即可。按仓库收尾约定更新受影响的已有文档。需要减少主会话中的代码和日志时，单个功能也可以交给 rush。"
    },
    review: {
      cmd: "review main",
      desc: "独立子代理按指定比较范围检查行为、回归、规范和测试证据，报告问题与验证缺口。只读，不会自动生成提交。"
    },
    calibrate: {
      cmd: "setup 校准已有文档",
      desc: "可限定目录或提交，只修正已与项目事实不符的内容。也可以点名新增一份项目说明或为复杂子包建立代码地图。"
    }
  };
  const bindChoices = (attribute, render) => {
    const choices = [...document.querySelectorAll(`[data-${attribute}]`)];
    const select = (choice) => {
      for (const button of choices) {
        const active = button === choice;
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", String(active));
      }
      render(choice.dataset[attribute]);
    };
    choices.forEach((button) => button.addEventListener("click", () => select(button)));
    select(choices.find((button) => button.classList.contains("active")) || choices[0]);
  };
  bindChoices("pick", (key) => {
    const p = PICKS[key];
    document.getElementById("pick-cmd").textContent = p.cmd;
    document.getElementById("pick-desc").textContent = p.desc;
  });

  /* ---------- rush 角色分工 ---------- */
  const FLOWS = {
    main: {
      title: "主会话 · 明确目标与分工",
      cmd: "rush 让订单列表支持状态筛选",
      desc: "明确清空筛选与翻页的行为，确定接口和写入边界。按需委托调查，用简短结果安排下一批工作，只有主会话更新任务状态。"
    },
    explorer: {
      title: "探索 · 找到接口与共享入口",
      cmd: "定位订单查询和分页逻辑",
      desc: "只读调查现有接口、列表、测试与共享路由，交回关键路径和依赖。恢复任务时核实记录与代码是否一致。位置已知时可以省去这次调查。"
    },
    worker: {
      title: "实现 · 在指定范围内交付",
      cmd: "为订单列表接入 status 筛选",
      desc: "接口确定后，页面和接口可以由不同代理并行实现。共享路由由一人集成。每个代理回报改动路径、接口变化、局部验证和待解决的问题。"
    },
    reviewer: {
      title: "评审 · 独立核对需求",
      cmd: "检查翻页和清空筛选是否符合约定",
      desc: "独立读取指定范围的实际改动和测试证据，检查翻页是否丢失筛选、清空后能否恢复全部。把问题位置和触发条件交给主会话安排返工与复查。"
    },
    verifier: {
      title: "验证 · 检查最终工作区",
      cmd: "联调筛选、翻页、计数与清空操作",
      desc: "等待所有写入、集成和评审结束，再核对关键路径和回归。报告通过、失败和未验证的条件。修复后重新验收最终版本。"
    }
  };
  bindChoices("flow", (key) => {
    const f = FLOWS[key];
    document.getElementById("flow-title").textContent = f.title;
    document.getElementById("flow-cmd").textContent = f.cmd;
    document.getElementById("flow-desc").textContent = f.desc;
  });

  /* ---------- 技能筛选 ---------- */
  const filterChips = [...document.querySelectorAll(".filter-chip")];
  const skillCards = [...document.querySelectorAll(".skill-card")];
  filterChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      filterChips.forEach((c) => c.classList.toggle("active", c === chip));
      const f = chip.dataset.filter;
      skillCards.forEach((card) => card.classList.toggle("hide", !(f === "all" || card.dataset.cat === f)));
    });
  });

  /* ---------- 技能详情弹层 ---------- */
  const modal = document.getElementById("skill-modal");
  const modalSheet = modal.querySelector(".modal-sheet");
  const modalCat = document.getElementById("modal-cat");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");
  let lastFocus = null;

  const openModal = (card) => {
    lastFocus = card;
    modalTitle.textContent = card.querySelector(".skill-name").textContent;
    modalCat.textContent = card.querySelector(".skill-cat").textContent;
    modalSheet.style.setProperty("--cat", getComputedStyle(card).getPropertyValue("--cat"));
    modalBody.innerHTML = card.querySelector(".skill-detail").innerHTML;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    modal.querySelector(".modal-close").focus();
  };
  const closeModal = () => {
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocus) lastFocus.focus();
  };
  skillCards.forEach((card) => card.addEventListener("click", () => openModal(card)));
  modal.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeModal(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !modal.hidden) closeModal(); });

  /* ---------- 复制 + Toast ---------- */
  const toast = document.getElementById("toast");
  let toastTimer = 0;
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 1600);
  };
  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast("已复制到剪贴板！");
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); showToast("已复制到剪贴板！"); }
      catch { showToast("复制失败，请手动复制"); }
      ta.remove();
    }
  };
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      copyText(btn.dataset.copy);
    });
  });

  /* ---------- 导航当前区块 ---------- */
  const navLinks = [...document.querySelectorAll(".navbar-links a")];
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);
  const navIO = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
      }
    }
  }, { rootMargin: "-38% 0px -55% 0px" });
  sections.forEach((s) => navIO.observe(s));
})();
