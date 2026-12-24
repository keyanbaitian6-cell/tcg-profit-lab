/**
 * BOX管理: 売却の記録
 * - 保有リストの「売れた」から、売値・手数料・送料・日付を入れて利益を確定する
 * - 年ごと（1月〜12月）の売上・経費・利益の集計と、CSV出力
 * - 記録は保有リストと同じく、このブラウザの中だけに保存する（保存は呼び出し側が受け持つ）
 */
import {
  PORTFOLIO_CATEGORIES,
  SALE_CHANNELS,
  calculateSale,
  estimateSaleCosts,
  salesToCsv,
  summarizeSales,
} from './calculators.js';
import { escapeHtml, formatYen, scrollToEl } from './common.js';

/** 今日の日付（使っている端末の時刻で判定） */
export function todayIso(now = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/**
 * @param {object} deps
 * @param {() => {items: object[], sales: object[]}} deps.getState いまの保有リストと売却の記録
 * @param {(next: {items?: object[], sales?: object[]}, message: string) => void} deps.commit 保存して描き直す
 * @param {() => string} deps.newId
 * @param {(filename: string, csv: string) => void} deps.downloadCsv
 */
export function initSalesPanel({ getState, commit, newId, downloadCsv }) {
  const byId = (id) => document.getElementById(id);
  const el = {
    panel: byId('saleFormPanel'),
    title: byId('saleFormTitle'),
    form: byId('saleForm'),
    name: byId('saleName'),
    category: byId('saleCategory'),
    quantity: byId('saleQuantity'),
    quantityHint: byId('saleQuantityHint'),
    channel: byId('saleChannel'),
    price: byId('salePrice'),
    fee: byId('saleFee'),
    shipping: byId('saleShipping'),
    buyPrice: byId('saleBuyPrice'),
    date: byId('saleDate'),
    note: byId('saleNote'),
    preview: byId('salePreview'),
    cancelBtn: byId('saleCancelBtn'),
    addBtn: byId('saleAddBtn'),
    yearSelect: byId('saleYearSelect'),
    summary: byId('saleSummary'),
    revenue: byId('saleRevenue'),
    revenueMeta: byId('saleRevenueMeta'),
    costs: byId('saleCosts'),
    costsMeta: byId('saleCostsMeta'),
    profit: byId('saleProfit'),
    profitMeta: byId('saleProfitMeta'),
    list: byId('saleList'),
    exportBtn: byId('saleExportBtn'),
  };

  // 売ろうとしている保有アイテムのID。空なら、保有リストにないものの記録
  let holdingId = '';
  // 手数料と送料は、手で直すまで売った先と売値に合わせて計算し続ける
  let autoCosts = { fee: true, shipping: true };

  el.channel.innerHTML = SALE_CHANNELS.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('');
  el.category.innerHTML = Object.entries(PORTFOLIO_CATEGORIES)
    .map(([key, c]) => `<option value="${key}">${escapeHtml(c.label)}</option>`)
    .join('');

  function readForm() {
    return {
      soldOn: el.date.value,
      name: el.name.value.trim(),
      category: el.category.value,
      quantity: Number(el.quantity.value) || 1,
      channel: el.channel.value,
      sellPrice: Number(el.price.value) || 0,
      fee: Number(el.fee.value) || 0,
      shipping: Number(el.shipping.value) || 0,
      buyPrice: Number(el.buyPrice.value) || 0,
      note: el.note.value.trim(),
    };
  }

  function updateForm() {
    const estimate = estimateSaleCosts(readForm());
    if (autoCosts.fee) el.fee.value = String(estimate.fee);
    if (autoCosts.shipping) el.shipping.value = String(estimate.shipping);
    const sale = calculateSale(readForm());
    el.preview.innerHTML =
      sale.sellPrice > 0
        ? `手取り <strong>${formatYen(sale.net)}</strong> ／ 利益 <strong class="${sale.profit < 0 ? 'is-negative' : 'is-positive'}">${formatYen(sale.profit, { signed: true })}</strong>`
        : '売値を入れると、手取りと利益を計算します。';
  }

  function close() {
    el.panel.hidden = true;
    holdingId = '';
  }

  /** item があれば保有リストからの売却、なければ保有リストにないものの記録 */
  function open(item = null) {
    el.form.reset();
    holdingId = item ? item.id : '';
    autoCosts = { fee: true, shipping: true };
    el.title.textContent = item ? `「${item.name}」の売却を記録` : '売却だけを記録';
    el.name.value = item ? item.name : '';
    el.name.readOnly = Boolean(item);
    el.category.value = item && PORTFOLIO_CATEGORIES[item.category] ? item.category : 'box';
    el.quantity.value = '1';
    el.quantity.max = String(item ? item.quantity : 9999);
    el.quantityHint.textContent = item ? `保有 ${item.quantity}点` : '';
    el.channel.value = item && item.priceBasis === 'buyback' ? 'buyback' : 'mercari';
    el.price.value = item && item.currentPrice > 0 ? String(item.currentPrice) : '';
    el.buyPrice.value = item ? String(item.buyPrice) : '';
    el.date.value = todayIso();
    el.date.max = todayIso();
    updateForm();
    el.panel.hidden = false;
    scrollToEl(el.panel, 'start');
    (item ? el.price : el.name).focus({ preventScroll: true });
  }

  function submit(e) {
    e.preventDefault();
    const { items, sales } = getState();
    const holding = items.find((i) => i.id === holdingId);
    const { net, profit, quantity, name, soldOn, category, channel, sellPrice, fee, shipping, buyPrice, note } = calculateSale(readForm());
    if (!name || !soldOn) return;
    const sale = {
      id: newId(), soldOn, name, category, condition: holding?.condition || '', quantity, channel, sellPrice, fee, shipping, buyPrice, note,
    };
    const next = { sales: [sale, ...sales] };
    if (holding) {
      next.items = items
        .map((i) => (i.id === holding.id ? { ...i, quantity: i.quantity - quantity } : i))
        .filter((i) => i.quantity > 0);
    }
    close();
    el.yearSelect.value = '';
    commit(next, `「${name}」の売却を記録しました（手取り${formatYen(net)}・利益${formatYen(profit, { signed: true })}）。`);
  }

  /** 記録を取り消して、保有リストに数量を戻す */
  function restoreToHoldings(sale) {
    const { items, sales } = getState();
    const isSame = (i) =>
      i.name === sale.name && i.category === sale.category && i.buyPrice === sale.buyPrice && (!sale.condition || i.condition === sale.condition);
    const target = items.find(isSame);
    const nextItems = target
      ? items.map((i) => (i === target ? { ...i, quantity: i.quantity + sale.quantity } : i))
      : [
          {
            id: newId(),
            name: sale.name,
            category: sale.category,
            condition: sale.condition || (sale.category === 'box' ? 'シュリンク有' : '—'),
            quantity: sale.quantity,
            buyPrice: sale.buyPrice,
            currentPrice: sale.sellPrice,
            priceBasis: sale.channel === 'buyback' ? 'buyback' : 'flea',
            note: sale.note || '',
          },
          ...items,
        ];
    commit({ items: nextItems, sales: sales.filter((s) => s.id !== sale.id) }, `「${sale.name}」${sale.quantity}点を、保有リストに戻しました。`);
  }

  function saleCard(sale) {
    const unit = sale.quantity > 1 ? `${formatYen(sale.sellPrice)}×${sale.quantity}点` : formatYen(sale.sellPrice);
    const costs = sale.fee + sale.shipping;
    return `
      <div class="pf-item-card">
        <div>
          <div class="pf-item-name">${escapeHtml(sale.name)}</div>
          <div class="pf-item-tags">
            <span class="badge badge-muted">${escapeHtml(sale.channelName)}</span>
            <span class="kpi-meta">${escapeHtml(sale.soldOn.replaceAll('-', '/'))}${sale.condition ? ` ／ ${escapeHtml(sale.condition)}` : ''}${sale.note ? ` ／ ${escapeHtml(sale.note)}` : ''}</span>
          </div>
          <div class="kpi-meta">売値 ${unit}${costs > 0 ? ` − 手数料・送料 ${formatYen(costs)}` : ''} − 取得 ${formatYen(sale.costBasis)}</div>
        </div>
        <div class="pf-item-nums">
          <div class="pf-item-pnl ${sale.profit > 0 ? 'is-positive' : sale.profit < 0 ? 'is-negative' : ''}">${formatYen(sale.profit, { signed: true })}</div>
          <div class="kpi-meta">手取り ${formatYen(sale.net)}</div>
        </div>
        <div class="pf-item-actions">
          <button type="button" class="btn btn-secondary btn-sm" data-restore-sale="${escapeHtml(sale.id)}" aria-label="保有に戻す：${escapeHtml(sale.name)}">保有に戻す</button>
          <button type="button" class="btn btn-danger-outline btn-sm" data-delete-sale="${escapeHtml(sale.id)}" aria-label="${escapeHtml(sale.name)}の売却の記録を削除">削除</button>
        </div>
      </div>`;
  }

  function render() {
    const { sales } = getState();
    const { years } = summarizeSales(sales);
    // 選んでいた年の記録がなくなったら、全期間に戻す
    const year = years.includes(el.yearSelect.value) ? el.yearSelect.value : '';
    el.yearSelect.innerHTML =
      '<option value="">全期間</option>' + years.map((y) => `<option value="${y}">${y}年</option>`).join('');
    el.yearSelect.value = year;

    const summary = summarizeSales(sales, year);
    const hasSales = sales.length > 0;
    el.yearSelect.hidden = !hasSales;
    el.summary.hidden = !hasSales;
    el.exportBtn.hidden = !hasSales;
    el.revenue.textContent = formatYen(summary.revenue);
    el.revenueMeta.textContent = `${summary.rows.length}件・${summary.quantity.toLocaleString('ja-JP')}点`;
    el.costs.textContent = formatYen(summary.sellingCosts + summary.costBasis);
    el.costsMeta.textContent = `取得${formatYen(summary.costBasis)}＋手数料・送料${formatYen(summary.sellingCosts)}`;
    el.profit.textContent = formatYen(summary.profit, { signed: true });
    el.profit.className = `kpi-value num ${summary.profit > 0 ? 'is-positive' : summary.profit < 0 ? 'is-negative' : ''}`;
    el.profitMeta.textContent = '経費を引いた額';

    el.list.innerHTML = hasSales
      ? `<div class="portfolio-cards">${summary.rows.map(saleCard).join('')}</div>`
      : '<p class="empty-state">売れたら、保有リストの「売れた」を押してください。手数料と送料を引いた利益が、年ごとに残ります。</p>';
  }

  el.form.addEventListener('submit', submit);
  el.form.addEventListener('input', (e) => {
    if (e.target === el.fee) autoCosts.fee = false;
    if (e.target === el.shipping) autoCosts.shipping = false;
    if (e.target === el.channel) autoCosts = { fee: true, shipping: true };
    updateForm();
  });
  el.cancelBtn.addEventListener('click', close);
  el.addBtn.addEventListener('click', () => open());
  el.yearSelect.addEventListener('change', render);
  el.exportBtn.addEventListener('click', () => {
    const year = el.yearSelect.value;
    downloadCsv(`tcg-sales-${year || 'all'}.csv`, salesToCsv(getState().sales, year));
  });
  el.list.addEventListener('click', (e) => {
    const restoreId = e.target.closest('[data-restore-sale]')?.dataset.restoreSale;
    const deleteId = e.target.closest('[data-delete-sale]')?.dataset.deleteSale;
    const { sales } = getState();
    const sale = sales.find((s) => s.id === (restoreId || deleteId));
    if (!sale) return;
    if (restoreId) restoreToHoldings(sale);
    else commit({ sales: sales.filter((s) => s !== sale) }, `「${sale.name}」の売却の記録を削除しました。`);
  });

  return { open, close, render, isOpenFor: (id) => !el.panel.hidden && holdingId === id };
}
