(function () {
  'use strict';

  const lang = (document.documentElement.lang || 'zh-CN').toLowerCase();
  const isEn = lang.startsWith('en');

  const $ = (sel) => document.querySelector(sel);

  const el = {
    lengthRange: $('#lengthRange'),
    lengthInput: $('#lengthInput'),
    lengthVal: $('#lengthVal'),
    lengthHint: $('#lengthHint'),

    useUpper: $('#useUpper'),
    useLower: $('#useLower'),
    useDigits: $('#useDigits'),
    useSymbols: $('#useSymbols'),
    symbolsInput: $('#symbolsInput'),
    charsetHint: $('#charsetHint'),

    advancedDetails: $('#advancedDetails'),
    avoidSimilar: $('#avoidSimilar'),
    avoidEasySymbols: $('#avoidEasySymbols'),
    excludeInput: $('#excludeInput'),

    countRange: $('#countRange'),
    countInput: $('#countInput'),
    countVal: $('#countVal'),

    generateBtn: $('#generateBtn'),
    copyAllBtn: $('#copyAllBtn'),
    downloadBtn: $('#downloadBtn'),
    formError: $('#formError'),

    entropyEl: $('#entropy-el'),
    resultsMeta: $('#resultsMeta'),
    resultsList: $('#resultsList'),

    sendEmailInput: $('#sendEmailInput'),
    sendEmailBtn: $('#sendEmailBtn'),

    historyEnabled: $('#historyEnabled'),
    clearHistoryBtn: $('#clearHistoryBtn'),
    historyBlock: $('#historyBlock'),
    historyList: $('#historyList'),

    newsletterForm: $('#newsletterForm'),
    subscribeEmail: $('#subscribeEmail'),
    subscribeBtn: $('#subscribeBtn'),
    subscribeStatus: $('#subscribeStatus'),

    toast: $('#toast'),
  };

  const DEFAULT_SYMBOLS = '!@#$%^&*()-_=+[]{};:,.?/';
  const HISTORY_KEY = 'passforge:history:v1';
  const HISTORY_LIMIT = 20;
  const SUBSCRIBE_MAILTO_TO = 'updates@passforge.dev';
  const MAILTO_URL_MAX_LEN = 1900;

  function isValidEmail(email) {
    const v = (email || '').trim();
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  }

  function openMailDraft(to, subject, body) {
    // mailto URL 受浏览器长度限制：超长时直接返回 false，让调用方走复制回退
    const url = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    if (url.length > MAILTO_URL_MAX_LEN) return false;
    window.location.href = url;
    return true;
  }

  const STR = isEn
    ? {
        charsetAtLeastOne: 'Select at least 1 character type',
        charsetSelected: (n) => `Selected ${n} character types`,

        formErrorEmptyTypes: (keys) =>
          `These character types are empty: ${keys.join(' / ')}. Please deselect some options or update exclude/symbol settings.`,
        formErrorLength: (length, needAtLeast) =>
          `Length must be >= the number of selected character types (current: ${length}, need at least ${needAtLeast}).`,

        entropyEstimate: (poolSize, length, bits) =>
          `Entropy estimate: ${poolSize} pool × ${length} = ${bits.toFixed(1)} bits`,

        resultsMeta: (count, length) => `Generated ${count} passwords (length ${length})`,
        candidateLabel: (idx) => `Candidate #${idx}`,

        hideBtn: 'Hide',
        showBtn: 'Show',
        copyBtn: 'Copy',
        copyCandidateOk: (idx) => `Copied #${idx}`,
        copyFailManual: 'Copy failed. Please copy manually',

        historyEmpty: 'No history yet. Enable history and generate again.',
        historyMeta: (when, count) => `Generated at ${when} (${count} items)`,
        historyCopyThis: 'Copy this batch',
        historyCopyOk: 'Copied this batch',
        historyCopyFail: 'Copy failed',

        historyCleared: 'History cleared',
        historyClearFail: 'Failed to clear history',

        invalidConfigToast: 'Current configuration cannot generate: check length/character types/exclude options',

        showErrorAtLeastOne: 'At least 1 character type must be selected',
        showErrorLength: (length, needAtLeast) =>
          `Length must be >= the number of selected character types (current: ${length}, need at least ${needAtLeast}).`,
        showErrorEmptyType: (key) => `Character type "${key}" is empty. Please adjust exclude/avoid settings.`,

        generateSuccess: 'Generated successfully',
        copyAllOk: 'Copied all',
        copyAllFail: 'Copy failed. Please copy manually',

        downloadToast: 'Downloaded .txt',

        subscribeInvalidEmail: 'Please enter a valid email address',
        subscribeOpened: 'Opened your email draft to subscribe. Please confirm there.',
        subscribeOpenFail: 'Could not open the email draft. Please try again',

        sendNoPasswords: 'Generate passwords first',
        sendInvalidEmail: 'Please enter a valid email address',
        sendOpened: 'Opened your email draft with the generated passwords',
        sendTooLongCopied: 'Email draft is too long. Passwords were copied instead.',
      }
    : {
        charsetAtLeastOne: '至少选择 1 类',
        charsetSelected: (n) => `已选 ${n} 类字符`,

        formErrorEmptyTypes: (keys) =>
          `这些字符类型已为空：${keys.join(' / ')}。请取消部分选项或修改排除/符号集合。`,
        formErrorLength: (length, needAtLeast) =>
          `长度需 >= 选中字符类型数量（当前 ${length}，需要至少 ${needAtLeast}）。`,

        entropyEstimate: (poolSize, length, bits) => `熵估算：${poolSize}池 × ${length} = ${bits.toFixed(1)} bits`,

        resultsMeta: (count, length) => `已生成 ${count} 个（长度 ${length}）`,
        candidateLabel: (idx) => `候选 #${idx}`,

        hideBtn: '隐藏',
        showBtn: '显示',
        copyBtn: '复制',
        copyCandidateOk: (idx) => `已复制 #${idx}`,
        copyFailManual: '复制失败，请手动复制',

        historyEmpty: '暂无历史记录。开启保存后再生成。',
        historyMeta: (when, count) => `生成于 ${when}（${count} 个）`,
        historyCopyThis: '复制本次',
        historyCopyOk: '已复制本次历史密码',
        historyCopyFail: '复制失败',

        historyCleared: '历史已清空',
        historyClearFail: '清空历史失败',

        invalidConfigToast: '当前配置不可生成：检查长度/字符类型/排除项',

        showErrorAtLeastOne: '至少选择 1 类字符',
        showErrorLength: (length, needAtLeast) =>
          `长度需 >= 选中字符类型数量（当前 ${length}，需要至少 ${needAtLeast}）。`,
        showErrorEmptyType: (key) => `字符类型 ${key} 为空，请调整排除/避混设置。`,

        generateSuccess: '生成成功',
        copyAllOk: '已复制全部',
        copyAllFail: '复制失败，请手动复制',

        downloadToast: '已下载 txt',

        subscribeInvalidEmail: '请输入有效的邮箱地址',
        subscribeOpened: '已打开订阅邮件草稿，请在你的邮箱里确认',
        subscribeOpenFail: '无法打开邮件草稿，请重试',

        sendNoPasswords: '请先生成密码',
        sendInvalidEmail: '请输入有效的邮箱地址',
        sendOpened: '已打开带有生成密码的邮件草稿',
        sendTooLongCopied: '邮件草稿过长，已先复制密码到剪贴板',
      };

  // 生成时强制覆盖每个“选中的字符类型至少 1 个”。
  // 如果用户长度 < 类型数，则禁用生成（因为否则覆盖无法保证）。
  function getSelectedCategoryKeys() {
    const keys = [];
    if (el.useUpper.checked) keys.push('upper');
    if (el.useLower.checked) keys.push('lower');
    if (el.useDigits.checked) keys.push('digits');
    if (el.useSymbols.checked) keys.push('symbols');
    return keys;
  }

  function uniqueCharsFromString(s) {
    // 去除空白字符，按“字符”粒度去重
    const chars = (s || '').match(/[^\s]/g);
    if (!chars) return new Set();
    return new Set(chars);
  }

  function buildAvoidSet(avoidSimilar, avoidEasySymbols) {
    // 这里是“易混字符/符号”的简化实现：通过过滤掉一部分字符来降低混淆概率。
    // 不追求覆盖所有变体，但足够对大多数常见规则有效。
    const avoid = new Set();

    if (avoidSimilar) {
      // 0/O/o
      avoid.add('0');
      avoid.add('O');
      avoid.add('o');
      // 1/l/I
      avoid.add('1');
      avoid.add('l');
      avoid.add('I');
      // 5/S/s
      avoid.add('5');
      avoid.add('S');
      avoid.add('s');
      // 8/B
      avoid.add('8');
      avoid.add('B');
      // 2/Z/z
      avoid.add('2');
      avoid.add('Z');
      avoid.add('z');
    }

    if (avoidEasySymbols) {
      // 常见易混符号：括号、横杠、下划线、斜杠等
      const symbols = ['/', '\\', '{', '}', '[', ']', '(', ')', '-', '_'];
      for (const ch of symbols) avoid.add(ch);
    }

    return avoid;
  }

  function getBaseCharsetByKey() {
    // 基础字符集合（不含排除/避混）
    return {
      upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
      lower: 'abcdefghijklmnopqrstuvwxyz'.split(''),
      digits: '0123456789'.split(''),
      symbols: (el.symbolsInput.value || '').split(''),
    };
  }

  function applyFiltersToCharset(chars, avoidSet, excludeSet) {
    const res = [];
    for (const ch of chars) {
      if (avoidSet.has(ch)) continue;
      if (excludeSet.has(ch)) continue;
      res.push(ch);
    }
    return res;
  }

  function cryptoRandomInt(maxExclusive) {
    // 均匀分布的随机整数（拒绝采样避免 modulo bias）
    // maxExclusive 必须是正整数
    if (maxExclusive <= 0) throw new Error('maxExclusive must be > 0');
    const maxUint32 = 0x100000000; // 2^32
    const limit = Math.floor(maxUint32 / maxExclusive) * maxExclusive;
    const buf = new Uint32Array(1);
    let x = 0;
    do {
      crypto.getRandomValues(buf);
      x = buf[0];
    } while (x >= limit);
    return x % maxExclusive;
  }

  function cryptoShuffle(arr) {
    // Fisher-Yates + cryptoRandomInt
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = cryptoRandomInt(i + 1);
      const tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function estimateEntropyBits(length, poolSize) {
    if (poolSize <= 1) return 0;
    // 近似：len * log2(poolSize)
    return length * (Math.log2(poolSize));
  }

  function validateFormAndUpdateUI() {
    const length = Number(el.lengthRange.value);
    const count = Number(el.countRange.value);
    const selectedKeys = getSelectedCategoryKeys();

    el.lengthVal.textContent = String(length);
    el.countVal.textContent = String(count);

    if (selectedKeys.length === 0) {
      el.charsetHint.textContent = STR.charsetAtLeastOne;
      el.charsetHint.style.color = '#ffb4b4';
      el.formError.hidden = true;
      el.generateBtn.disabled = true;
      el.copyAllBtn.disabled = true;
      el.downloadBtn.disabled = true;
      return;
    }

    el.charsetHint.textContent = STR.charsetSelected(selectedKeys.length);
    el.charsetHint.style.color = '';

    const avoidSet = buildAvoidSet(el.avoidSimilar.checked, el.avoidEasySymbols.checked);
    const excludeSet = uniqueCharsFromString(el.excludeInput.value);
    const base = getBaseCharsetByKey();

    const filtered = {};
    for (const key of selectedKeys) {
      const chars = base[key] || [];
      filtered[key] = applyFiltersToCharset(chars, avoidSet, excludeSet);
    }

    const emptyKeys = selectedKeys.filter((k) => filtered[k].length === 0);
    if (emptyKeys.length > 0) {
      el.formError.hidden = false;
      el.formError.textContent = STR.formErrorEmptyTypes(emptyKeys);
      el.generateBtn.disabled = true;
      el.copyAllBtn.disabled = true;
      el.downloadBtn.disabled = true;
    } else if (length < selectedKeys.length) {
      el.formError.hidden = false;
      el.formError.textContent = STR.formErrorLength(length, selectedKeys.length);
      el.generateBtn.disabled = true;
      el.copyAllBtn.disabled = true;
      el.downloadBtn.disabled = true;
    } else {
      el.formError.hidden = true;
      el.generateBtn.disabled = false;
      // results 面板禁用状态在 generate 成功后更新
    }

    // 熵估算：使用过滤后的字符池大小（但不保证覆盖细节的精确熵）
    const poolSize = selectedKeys.reduce((sum, k) => sum + filtered[k].length, 0);
    const bits = estimateEntropyBits(length, poolSize);
    el.entropyEl.textContent = STR.entropyEstimate(poolSize, length, bits);
  }

  function buildGeneratorState() {
    const length = Number(el.lengthRange.value);
    const count = Number(el.countRange.value);
    const selectedKeys = getSelectedCategoryKeys();

    const avoidSet = buildAvoidSet(el.avoidSimilar.checked, el.avoidEasySymbols.checked);
    const excludeSet = uniqueCharsFromString(el.excludeInput.value);
    const base = getBaseCharsetByKey();

    const filteredByKey = {};
    for (const key of selectedKeys) {
      filteredByKey[key] = applyFiltersToCharset(base[key] || [], avoidSet, excludeSet);
    }

    return {
      length,
      count,
      selectedKeys,
      filteredByKey,
    };
  }

  function generateOnePassword(state) {
    const { length, selectedKeys, filteredByKey } = state;
    // 保证每个选中的字符类型至少 1 个
    const chars = [];

    for (const key of selectedKeys) {
      const pool = filteredByKey[key];
      const ch = pool[cryptoRandomInt(pool.length)];
      chars.push(ch);
    }

    // 剩余位置从“全部字符池”中抽样
    const allPool = [];
    for (const key of selectedKeys) allPool.push(...filteredByKey[key]);
    while (chars.length < length) {
      chars.push(allPool[cryptoRandomInt(allPool.length)]);
    }

    // 打乱顺序
    return cryptoShuffle(chars).join('');
  }

  function maskPassword(pw) {
    // 简单遮罩：显示前后 2 位，其余用 *
    if (!pw) return '';
    const n = pw.length;
    if (n <= 4) return '*'.repeat(n);
    return pw.slice(0, 2) + '*'.repeat(n - 4) + pw.slice(n - 2);
  }

  function formatPasswordsForEmail(passwords) {
    // 每行一个密码，兼容邮件正文纯文本
    return (passwords || [])
      .map((pw, idx) => `${idx + 1}. ${pw}`)
      .join('\n');
  }

  function buildPasswordEmailBody(passwords) {
    const ts = new Date().toLocaleString();
    const header = isEn
      ? `PassForge password batch\nGenerated: ${ts}\n\nPasswords:\n`
      : `PassForge 密码批次\n生成时间：${ts}\n\n密码如下：\n`;
    return header + formatPasswordsForEmail(passwords);
  }

  function setSubscribeStatus(msg) {
    if (!el.subscribeStatus) return;
    el.subscribeStatus.textContent = msg || '';
  }

  async function tryCopyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      // fallback
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', 'true');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        ta.style.top = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return ok;
      } catch {
        return false;
      }
    }
  }

  function setToast(msg, tone) {
    el.toast.textContent = msg;
    el.toast.hidden = false;
    el.toast.style.borderColor = tone === 'danger' ? 'rgba(255,107,107,.55)' : 'rgba(255,255,255,.14)';
    clearTimeout(setToast._t);
    setToast._t = setTimeout(() => {
      el.toast.hidden = true;
    }, 2200);
  }

  function downloadText(filename, text) {
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  let currentPasswords = [];
  let currentShowMode = true; // true: 明文显示

  function renderResults(passwords) {
    currentPasswords = passwords.slice();
    const length = currentPasswords[0] ? currentPasswords[0].length : 0;
    el.resultsMeta.textContent = STR.resultsMeta(currentPasswords.length, length);

    el.resultsList.innerHTML = '';
    el.copyAllBtn.disabled = currentPasswords.length === 0;
    el.downloadBtn.disabled = currentPasswords.length === 0;
    if (el.sendEmailBtn && el.sendEmailInput) {
      const to = (el.sendEmailInput.value || '').trim();
      el.sendEmailBtn.disabled = !(currentPasswords.length > 0 && isValidEmail(to));
    }

    for (let i = 0; i < currentPasswords.length; i++) {
      const pw = currentPasswords[i];

      const item = document.createElement('div');
      item.className = 'result-item';

      const left = document.createElement('div');
      left.className = 'result-left';

      const label = document.createElement('div');
      label.className = 'result-label';
      label.textContent = STR.candidateLabel(i + 1);

      const pass = document.createElement('div');
      pass.className = 'result-pass';
      pass.textContent = currentShowMode ? pw : maskPassword(pw);
      pass.dataset.real = pw;

      left.appendChild(label);
      left.appendChild(pass);

      const actions = document.createElement('div');
      actions.className = 'result-actions';

      const toggleBtn = document.createElement('button');
      toggleBtn.className = 'ghost-btn toggle-btn';
      toggleBtn.type = 'button';
      toggleBtn.textContent = currentShowMode ? STR.hideBtn : STR.showBtn;
      toggleBtn.addEventListener('click', () => {
        currentShowMode = !currentShowMode;
        // 全部切换
        const blocks = el.resultsList.querySelectorAll('.result-pass');
        blocks.forEach((b) => {
          const real = b.dataset.real || '';
          b.textContent = currentShowMode ? real : maskPassword(real);
        });
        const toggleBtns = el.resultsList.querySelectorAll('.toggle-btn');
        toggleBtns.forEach((btn) => {
          btn.textContent = currentShowMode ? STR.hideBtn : STR.showBtn;
        });
      });

      const copyBtn = document.createElement('button');
      copyBtn.className = 'ghost-btn';
      copyBtn.type = 'button';
      copyBtn.textContent = STR.copyBtn;
      copyBtn.addEventListener('click', async () => {
        const ok = await tryCopyText(pw);
        setToast(ok ? STR.copyCandidateOk(i + 1) : STR.copyFailManual, ok ? null : 'danger');
      });

      actions.appendChild(copyBtn);
      actions.appendChild(toggleBtn);

      item.appendChild(left);
      item.appendChild(actions);

      el.resultsList.appendChild(item);
    }
  }

  function getHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed;
    } catch {
      return [];
    }
  }

  function setHistory(items) {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(items));
  }

  function updateHistoryUI() {
    const enabled = el.historyEnabled.checked;
    el.historyBlock.hidden = !enabled;
    el.clearHistoryBtn.disabled = !enabled;

    const items = getHistory();
    if (!enabled) {
      el.historyList.innerHTML = '';
      return;
    }

    el.historyList.innerHTML = '';
    if (items.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'hint';
      empty.textContent = STR.historyEmpty;
      el.historyList.appendChild(empty);
      return;
    }

    // 只展示最近的 8 条
    const recent = items.slice(0, 8);
    for (const it of recent) {
      const row = document.createElement('div');
      row.className = 'history-row';

      const left = document.createElement('div');
      left.style.minWidth = '0';

      const top = document.createElement('div');
      top.className = 'result-pass';
      top.style.fontSize = '13px';
      top.style.wordBreak = 'break-all';
      top.textContent = it.passwords && it.passwords[0] ? it.passwords[0] : '(empty)';

      const meta = document.createElement('div');
      meta.className = 'meta';
      const t = new Date(it.createdAt || Date.now());
      meta.textContent = STR.historyMeta(t.toLocaleString(), it.count || 0);

      left.appendChild(top);
      left.appendChild(meta);

      const right = document.createElement('div');
      right.className = 'result-actions';

      const copyBtn = document.createElement('button');
      copyBtn.className = 'ghost-btn';
      copyBtn.type = 'button';
      copyBtn.textContent = STR.historyCopyThis;
      copyBtn.addEventListener('click', async () => {
        const text = (it.passwords || []).join('\n');
        const ok = await tryCopyText(text);
        setToast(ok ? STR.historyCopyOk : STR.historyCopyFail, ok ? null : 'danger');
      });

      right.appendChild(copyBtn);
      row.appendChild(left);
      row.appendChild(right);

      el.historyList.appendChild(row);
    }
  }

  function pushHistoryIfEnabled(passwords, state) {
    if (!el.historyEnabled.checked) return;
    const items = getHistory();
    const createdAt = Date.now();
    const record = {
      createdAt,
      length: state.length,
      count: state.count,
      selected: state.selectedKeys,
      avoidSimilar: el.avoidSimilar.checked,
      avoidEasySymbols: el.avoidEasySymbols.checked,
      exclude: el.excludeInput.value || '',
      symbols: (el.useSymbols.checked ? (el.symbolsInput.value || '') : ''),
      passwords,
    };
    items.unshift(record);
    const trimmed = items.slice(0, HISTORY_LIMIT);
    setHistory(trimmed);
  }

  function clearHistory() {
    try {
      localStorage.removeItem(HISTORY_KEY);
      updateHistoryUI();
      setToast(STR.historyCleared);
    } catch {
      setToast(STR.historyClearFail, 'danger');
    }
  }

  function showError(msg) {
    el.formError.hidden = false;
    el.formError.textContent = msg;
  }

  function onSubscribe(e) {
    if (e) e.preventDefault();
    const email = el.subscribeEmail ? (el.subscribeEmail.value || '').trim() : '';
    if (!isValidEmail(email)) {
      setSubscribeStatus(STR.subscribeInvalidEmail);
      setToast(STR.subscribeInvalidEmail, 'danger');
      return;
    }

    const ts = new Date().toLocaleString();
    const subject = isEn ? 'PassForge newsletter subscription' : 'PassForge 订阅请求';
    const body = isEn
      ? `Hi PassForge team,\n\nPlease subscribe this email:\n${email}\n\nRequested: ${ts}\n\nThanks!`
      : `你好 PassForge 团队：\n\n请订阅这个邮箱：\n${email}\n\n请求时间：${ts}\n\n谢谢！`;

    setSubscribeStatus('');

    const ok = openMailDraft(SUBSCRIBE_MAILTO_TO, subject, body);
    if (ok) {
      setSubscribeStatus(STR.subscribeOpened);
      setToast(STR.subscribeOpened);
    } else {
      setSubscribeStatus(STR.subscribeOpenFail);
      setToast(STR.subscribeOpenFail, 'danger');
    }
  }

  async function onSendEmail() {
    const to = el.sendEmailInput ? (el.sendEmailInput.value || '').trim() : '';
    if (currentPasswords.length === 0) {
      setToast(STR.sendNoPasswords, 'danger');
      return;
    }
    if (!isValidEmail(to)) {
      setToast(STR.sendInvalidEmail, 'danger');
      return;
    }

    const subject = isEn ? 'Your PassForge passwords' : '你的 PassForge 密码';
    const body = buildPasswordEmailBody(currentPasswords);

    // mailto URL 太长时回退到“复制全部”
    const ok = openMailDraft(to, subject, body);
    if (ok) {
      setToast(STR.sendOpened);
      return;
    }

    const copied = await tryCopyText(currentPasswords.join('\n'));
    setToast(copied ? STR.sendTooLongCopied : STR.copyAllFail, copied ? null : 'danger');
  }

  function onGenerate() {
    validateFormAndUpdateUI();
    if (el.generateBtn.disabled) {
      setToast(STR.invalidConfigToast, 'danger');
      return;
    }

    const state = buildGeneratorState();
    // 再做一次硬校验，避免 UI 频繁变动造成状态不一致
    const { length, selectedKeys, filteredByKey, count } = state;
    if (selectedKeys.length === 0) {
      showError(STR.showErrorAtLeastOne);
      return;
    }
    if (length < selectedKeys.length) {
      showError(STR.showErrorLength(length, selectedKeys.length));
      return;
    }
    for (const key of selectedKeys) {
      if (!filteredByKey[key] || filteredByKey[key].length === 0) {
        showError(STR.showErrorEmptyType(key));
        return;
      }
    }

    const passwords = [];
    for (let i = 0; i < count; i++) {
      passwords.push(generateOnePassword(state));
    }

    renderResults(passwords);
    pushHistoryIfEnabled(passwords, state);
    updateHistoryUI();
    setToast(STR.generateSuccess);
  }

  function onCopyAll() {
    const text = currentPasswords.join('\n');
    if (!text) return;
    tryCopyText(text).then((ok) => {
      setToast(ok ? STR.copyAllOk : STR.copyAllFail, ok ? null : 'danger');
    });
  }

  function onDownload() {
    if (!currentPasswords || currentPasswords.length === 0) return;
    const text = currentPasswords.join('\n');
    const ts = new Date();
    const filename = `passforge-${ts.getFullYear()}-${String(ts.getMonth() + 1).padStart(2, '0')}-${String(ts.getDate()).padStart(2, '0')}.txt`;
    downloadText(filename, text);
    setToast(STR.downloadToast);
  }

  function bindEvents() {
    const syncLength = (v) => {
      el.lengthRange.value = String(v);
      el.lengthInput.value = String(v);
      validateFormAndUpdateUI();
    };

    el.lengthRange.addEventListener('input', (e) => {
      syncLength(e.target.value);
    });
    el.lengthInput.addEventListener('input', (e) => {
      const v = Math.max(8, Math.min(64, Number(e.target.value || 0)));
      syncLength(v);
    });

    const syncCount = (v) => {
      el.countRange.value = String(v);
      el.countInput.value = String(v);
      validateFormAndUpdateUI();
    };
    el.countRange.addEventListener('input', (e) => syncCount(e.target.value));
    el.countInput.addEventListener('input', (e) => {
      const v = Math.max(1, Math.min(20, Number(e.target.value || 1)));
      syncCount(v);
    });

    const onAnyConfigChange = () => {
      validateFormAndUpdateUI();
    };

    for (const node of [
      el.useUpper,
      el.useLower,
      el.useDigits,
      el.useSymbols,
      el.symbolsInput,
      el.avoidSimilar,
      el.avoidEasySymbols,
      el.excludeInput,
      el.historyEnabled,
    ]) {
      node.addEventListener('input', onAnyConfigChange);
      node.addEventListener('change', onAnyConfigChange);
    }

    el.generateBtn.addEventListener('click', onGenerate);
    el.copyAllBtn.addEventListener('click', onCopyAll);
    el.downloadBtn.addEventListener('click', onDownload);
    el.clearHistoryBtn.addEventListener('click', clearHistory);

    // Newsletter subscription (static-site friendly: opens user's email draft)
    if (el.newsletterForm) {
      el.newsletterForm.addEventListener('submit', onSubscribe);
    }

    // Send current generated passwords to user's email (mailto draft)
    if (el.sendEmailBtn && el.sendEmailInput) {
      const syncSendBtn = () => {
        const hasPasswords = currentPasswords.length > 0;
        const to = (el.sendEmailInput.value || '').trim();
        const valid = isValidEmail(to);
        el.sendEmailBtn.disabled = !(hasPasswords && valid);
      };

      el.sendEmailInput.addEventListener('input', syncSendBtn);
      el.sendEmailBtn.addEventListener('click', onSendEmail);
      syncSendBtn();
    }

    // 打开时默认同步 UI
    el.symbolsInput.value = DEFAULT_SYMBOLS;

    // 历史 UI 初始化
    el.historyEnabled.addEventListener('change', () => {
      updateHistoryUI();
      validateFormAndUpdateUI();
    });
  }

  function init() {
    // 初始化输入
    el.symbolsInput.value = DEFAULT_SYMBOLS;
    el.lengthRange.value = '16';
    el.lengthInput.value = '16';
    el.countRange.value = '10';
    el.countInput.value = '10';
    el.countVal.textContent = '10';
    el.lengthVal.textContent = '16';

    const yearEl = $('#year');
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    bindEvents();
    validateFormAndUpdateUI();
    updateHistoryUI();
  }

  init();
})();

