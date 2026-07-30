const roleConfigs = {
  worker: {
    label: "服务人员",
    basic: [
      { name: "name", label: "姓名", type: "text", placeholder: "请输入演示姓名", required: true, maxLength: 20 },
      { name: "phone", label: "联系电话", type: "tel", placeholder: "例如 13800000000", required: true, pattern: /^1\d{10}$/, error: "请输入 11 位演示手机号" },
      { name: "idNumber", label: "证件号码", type: "text", placeholder: "仅用于格式校验演示", required: true, pattern: /(^\d{15}$)|(^\d{17}[\dXx]$)/, error: "请输入 15 或 18 位演示证件号" },
      { name: "category", label: "服务类别", type: "select", required: true, options: ["家政服务", "照护服务", "维修服务", "其他"] },
      { name: "experience", label: "从业年限", type: "number", placeholder: "0 - 40", required: true, min: 0, max: 40 },
      { name: "city", label: "常驻城市", type: "text", placeholder: "例如 杭州", required: true, maxLength: 30 },
      { name: "introduction", label: "个人介绍", type: "textarea", placeholder: "简要说明服务经验与擅长方向", required: true, maxLength: 180, full: true }
    ],
    uploads: [
      { name: "avatar", label: "个人头像", required: true },
      { name: "idFront", label: "证件正面", required: true },
      { name: "idBack", label: "证件反面", required: true },
      { name: "certificate", label: "技能证书", required: false }
    ]
  },
  employer: {
    label: "雇主",
    basic: [
      { name: "company", label: "单位或家庭称呼", type: "text", placeholder: "请输入虚构称呼", required: true, maxLength: 40 },
      { name: "contact", label: "联系人", type: "text", placeholder: "请输入演示姓名", required: true, maxLength: 20 },
      { name: "phone", label: "联系电话", type: "tel", placeholder: "例如 13800000000", required: true, pattern: /^1\d{10}$/, error: "请输入 11 位演示手机号" },
      { name: "teamSize", label: "服务人数", type: "number", placeholder: "1 - 500", required: true, min: 1, max: 500 },
      { name: "serviceNeed", label: "服务需求", type: "select", required: true, options: ["日常家政", "长期照护", "设备维修", "综合服务"] },
      { name: "city", label: "服务城市", type: "text", placeholder: "例如 杭州", required: true, maxLength: 30 },
      { name: "schedule", label: "期望服务时间", type: "text", placeholder: "例如 工作日 09:00 - 18:00", required: true, maxLength: 40 },
      { name: "description", label: "需求说明", type: "textarea", placeholder: "说明服务场景、频次和注意事项", required: true, maxLength: 180, full: true }
    ],
    uploads: [
      { name: "credential", label: "主体证明", required: true },
      { name: "authorization", label: "授权材料", required: false }
    ]
  }
};

const state = {
  role: "worker",
  step: 1,
  fields: {},
  files: {},
  submitting: false
};

const form = document.querySelector("#authForm");
const formFields = document.querySelector("#formFields");
const reviewPanel = document.querySelector("#reviewPanel");
const nextButton = document.querySelector("#nextButton");
const backButton = document.querySelector("#backButton");
const formMessage = document.querySelector("#formMessage");
const draftStatus = document.querySelector("#draftStatus");

function storageKey() {
  return `verify-flow-draft-${state.role}`;
}

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function loadDraft() {
  try {
    state.fields = JSON.parse(localStorage.getItem(storageKey())) || {};
  } catch {
    state.fields = {};
  }
}

function saveDraft() {
  localStorage.setItem(storageKey(), JSON.stringify(state.fields));
  draftStatus.innerHTML = '<i data-lucide="cloud"></i>草稿已保存';
  lucide.createIcons();
}

function renderBasicFields() {
  const fields = roleConfigs[state.role].basic;
  formFields.innerHTML = fields.map((field) => {
    const current = escapeHtml(state.fields[field.name] ?? "");
    const required = field.required ? '<span class="required">*</span>' : "";
    const className = `field${field.full ? " full" : ""}`;
    let control = "";

    if (field.type === "select") {
      control = `<select id="${field.name}" name="${field.name}">
        <option value="">请选择</option>
        ${field.options.map((option) => `<option value="${option}"${current === option ? " selected" : ""}>${option}</option>`).join("")}
      </select>`;
    } else if (field.type === "textarea") {
      control = `<textarea id="${field.name}" name="${field.name}" maxlength="${field.maxLength}" placeholder="${field.placeholder}">${current}</textarea>`;
    } else {
      const limits = `${field.min !== undefined ? ` min="${field.min}"` : ""}${field.max !== undefined ? ` max="${field.max}"` : ""}${field.maxLength ? ` maxlength="${field.maxLength}"` : ""}`;
      control = `<input id="${field.name}" name="${field.name}" type="${field.type}" value="${current}" placeholder="${field.placeholder}"${limits}>`;
    }

    return `<div class="${className}">
      <label for="${field.name}">${field.label}${required}</label>
      ${control}
      <span class="field-error" data-error-for="${field.name}"></span>
    </div>`;
  }).join("");

  formFields.querySelectorAll("input, select, textarea").forEach((control) => {
    control.addEventListener("input", () => {
      state.fields[control.name] = control.value.trimStart();
      control.classList.remove("invalid");
      formFields.querySelector(`[data-error-for="${control.name}"]`).textContent = "";
      draftStatus.textContent = "正在保存...";
      window.clearTimeout(saveDraft.timer);
      saveDraft.timer = window.setTimeout(saveDraft, 350);
    });
  });
}

function renderUploads() {
  const uploadDefinitions = roleConfigs[state.role].uploads;
  formFields.innerHTML = '<div class="upload-grid"></div>';
  const uploadGrid = formFields.querySelector(".upload-grid");

  uploadDefinitions.forEach((definition) => {
    const fragment = document.querySelector("#uploadTemplate").content.cloneNode(true);
    const card = fragment.querySelector(".upload-card");
    const input = fragment.querySelector("input");
    const title = fragment.querySelector(".upload-copy strong");
    const status = fragment.querySelector(".upload-status");
    title.innerHTML = `${definition.label}${definition.required ? '<span class="required">*</span>' : ""}`;
    input.name = definition.name;
    card.dataset.uploadName = definition.name;

    if (state.files[definition.name]) {
      updateUploadCard(card, state.files[definition.name]);
    }

    input.addEventListener("change", async () => {
      const file = input.files[0];
      if (!file) return;
      status.textContent = "处理中...";
      try {
        const result = await compressImage(file);
        state.files[definition.name] = {
          name: file.name,
          originalSize: file.size,
          compressedSize: result.blob.size,
          preview: result.preview
        };
        updateUploadCard(card, state.files[definition.name]);
        card.classList.remove("invalid");
      } catch (error) {
        status.textContent = error.message;
      }
    });

    uploadGrid.appendChild(fragment);
  });
  lucide.createIcons();
}

function updateUploadCard(card, fileInfo) {
  const preview = card.querySelector(".upload-preview");
  const status = card.querySelector(".upload-status");
  preview.innerHTML = `<img src="${fileInfo.preview}" alt="本地文件预览">`;
  const savedPercent = Math.max(0, Math.round((1 - fileInfo.compressedSize / fileInfo.originalSize) * 100));
  status.textContent = savedPercent > 0 ? `已压缩 ${savedPercent}%` : "已就绪";
}

function compressImage(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("请选择图片"));
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      reject(new Error("文件需小于 8 MB"));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("读取失败"));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("图片解析失败"));
      image.onload = () => {
        const maxSide = 1280;
        const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          if (!blob) {
            reject(new Error("压缩失败"));
            return;
          }
          resolve({ blob, preview: canvas.toDataURL("image/jpeg", 0.82) });
        }, "image/jpeg", 0.82);
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function validateBasicFields() {
  let valid = true;
  roleConfigs[state.role].basic.forEach((field) => {
    const control = formFields.querySelector(`[name="${field.name}"]`);
    const value = control.value.trim();
    let message = "";

    if (field.required && !value) {
      message = "该项不能为空";
    } else if (value && field.pattern && !field.pattern.test(value)) {
      message = field.error;
    } else if (value && field.type === "number") {
      const numericValue = Number(value);
      if (numericValue < field.min || numericValue > field.max) {
        message = `请输入 ${field.min} - ${field.max} 之间的数值`;
      }
    }

    control.classList.toggle("invalid", Boolean(message));
    formFields.querySelector(`[data-error-for="${field.name}"]`).textContent = message;
    if (message) valid = false;
    state.fields[field.name] = value;
  });
  if (valid) saveDraft();
  return valid;
}

function validateUploads() {
  let valid = true;
  roleConfigs[state.role].uploads.forEach((definition) => {
    const card = formFields.querySelector(`[data-upload-name="${definition.name}"]`);
    const missing = definition.required && !state.files[definition.name];
    card.classList.toggle("invalid", missing);
    if (missing) {
      card.querySelector(".upload-status").textContent = "请上传";
      valid = false;
    }
  });
  return valid;
}

function renderReview() {
  const config = roleConfigs[state.role];
  formFields.innerHTML = "";
  reviewPanel.hidden = false;
  const fieldRows = config.basic.map((field) => `
    <div class="review-item">
      <dt>${field.label}</dt>
      <dd>${escapeHtml(state.fields[field.name] || "未填写")}</dd>
    </div>`).join("");
  const fileBadges = config.uploads
    .filter((definition) => state.files[definition.name])
    .map((definition) => `<span class="file-badge">${definition.label} · 已处理</span>`)
    .join("");

  reviewPanel.innerHTML = `
    <section class="review-section">
      <h3>${config.label}基本信息</h3>
      <dl class="review-list">${fieldRows}</dl>
    </section>
    <section class="review-section">
      <h3>资质材料</h3>
      <div class="file-badges">${fileBadges || "无"}</div>
    </section>`;
}

function updateStep() {
  const titles = {
    1: ["步骤 1", "填写基本信息"],
    2: ["步骤 2", "上传资质材料"],
    3: ["步骤 3", "确认认证资料"]
  };
  document.querySelector("#stepEyebrow").textContent = titles[state.step][0];
  document.querySelector("#stepTitle").textContent = titles[state.step][1];
  document.querySelector("#progressText").textContent = `${state.step} / 3`;
  document.querySelector("#progressBar").style.width = `${state.step / 3 * 100}%`;
  backButton.disabled = state.step === 1 || state.submitting;
  nextButton.innerHTML = state.step === 3
    ? '<span>提交认证</span><i data-lucide="send"></i>'
    : '<span>下一步</span><i data-lucide="arrow-right"></i>';

  document.querySelectorAll("[data-step-indicator]").forEach((item) => {
    const itemStep = Number(item.dataset.stepIndicator);
    item.classList.toggle("active", itemStep === state.step);
    item.classList.toggle("complete", itemStep < state.step);
  });

  reviewPanel.hidden = true;
  formMessage.hidden = true;
  if (state.step === 1) renderBasicFields();
  if (state.step === 2) renderUploads();
  if (state.step === 3) renderReview();
  lucide.createIcons();
}

async function mockSubmit() {
  state.submitting = true;
  nextButton.disabled = true;
  backButton.disabled = true;
  nextButton.innerHTML = '<span>提交中...</span><i data-lucide="loader-circle"></i>';
  lucide.createIcons();

  const payload = new FormData();
  payload.append("role", state.role);
  payload.append("profile", JSON.stringify(state.fields));
  Object.entries(state.files).forEach(([key, value]) => payload.append(key, value.name));

  await new Promise((resolve) => window.setTimeout(resolve, 900));
  const failed = Math.random() < 0.12;
  state.submitting = false;
  nextButton.disabled = false;
  backButton.disabled = false;
  formMessage.hidden = false;

  if (failed) {
    formMessage.className = "form-message error";
    formMessage.textContent = "模拟提交失败，请检查网络后重试。表单数据已保留。";
  } else {
    formMessage.className = "form-message";
    formMessage.textContent = "演示提交成功。已生成 Mock 审核编号 VF-DEMO-2026。";
    localStorage.removeItem(storageKey());
  }
  updateSubmitButton();
}

function updateSubmitButton() {
  nextButton.innerHTML = '<span>提交认证</span><i data-lucide="send"></i>';
  lucide.createIcons();
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (state.submitting) return;
  if (state.step === 1 && !validateBasicFields()) return;
  if (state.step === 2 && !validateUploads()) return;
  if (state.step < 3) {
    state.step += 1;
    updateStep();
    return;
  }
  await mockSubmit();
});

backButton.addEventListener("click", () => {
  if (state.step > 1 && !state.submitting) {
    state.step -= 1;
    updateStep();
  }
});

document.querySelectorAll(".role-button").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.role === state.role) return;
    state.role = button.dataset.role;
    state.step = 1;
    state.files = {};
    loadDraft();
    document.querySelectorAll(".role-button").forEach((item) => item.classList.toggle("active", item === button));
    updateStep();
  });
});

loadDraft();
updateStep();

