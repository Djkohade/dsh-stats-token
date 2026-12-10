/* Client half of the token-stats bundle.
 *
 * Contributes a right-sidebar tab (opened by an icon-style header button) that
 * fetches per-day token usage from the Host `/token-stats` route and renders a
 * summary (today / yesterday / this month / all time), a bar chart of daily
 * totals, a selectable day-by-day table, and a per-model breakdown.
 */

window.__ModuleLoader__.load({
  id: 'dsh-stats-token',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'tokenStats'
    const TAB_ID = 'dsh-stats-token'
    const TAB_KIND = 'token-stats'
    const ROUTE = 'token-stats'
    const CACHE_MS = 5000
    const CHART_DAYS = 30 // how many most-recent days the chart shows

    // Localization dictionaries. English is the default/fallback.
    const DICTS = {
      en: {
        titleCount: 'Stats Token ({days} d., {sessions} s.)',
        modeDay: 'Day', modeRange: 'Range',
        datePlaceholder: '', startLabel: 'From', endLabel: 'To',
        reset: 'Reset', allDays: 'All days', refresh: 'Refresh', retry: 'Retry',
        periodRange: 'Range {from} — {to} ({total})',
        noDataFor: 'No token data for {date}.', noDataYet: 'No data yet.',
        hourChart: 'Hourly chart', dayChart: 'Daily chart',
        colDate: 'Date', colInput: 'In', colOutput: 'Out', colTotal: 'Total', colMessages: 'Messages',
        selected: 'Selected {date}: in {input}, out {output}, total {total}',
        emptyIntro: 'No token data yet. It will appear after messages are exchanged in chats.',
        daysSessions: '{days} d., {sessions} s.',
        pending: 'Loading…', nothing: 'No data.',
        summaryToday: 'Today', summaryYesterday: 'Yesterday', summaryMonth: 'This month', summaryAll: 'All time',
        summaryInput: 'Input (total)', summaryOutput: 'Output (total)',
        periodIn: 'Input (range)', periodOut: 'Output (range)', periodDays: 'Days in range',
        failed: 'Failed to load: {err}',
        perModel: 'By models',
      },
      ru: {
        titleCount: 'Stats Token ({days} дн., {sessions} сес.)',
        modeDay: 'День', modeRange: 'Период',
        startLabel: 'С', endLabel: 'По',
        reset: 'Сбросить', allDays: 'Все дни', refresh: 'Обновить', retry: 'Повторить',
        periodRange: 'Период {from} — {to} ({total})',
        noDataFor: 'За {date} нет данных о токенах.', noDataYet: 'Пока нет данных.',
        hourChart: 'График по часам', dayChart: 'График по дням',
        colDate: 'Дата', colInput: 'Вход', colOutput: 'Выход', colTotal: 'Итого', colMessages: 'Сообщения',
        selected: 'Выбран {date}: вход {input}, выход {output}, итого {total}',
        emptyIntro: 'Пока нет данных о токенах. Они появятся после обмена сообщениями в чатах.',
        daysSessions: '{days} дн., {sessions} сес.',
        pending: 'Загрузка…', nothing: 'Пока нет данных.',
        summaryToday: 'Сегодня', summaryYesterday: 'Вчера', summaryMonth: 'За месяц', summaryAll: 'Всё время',
        summaryInput: 'Вход (всего)', summaryOutput: 'Выход (всего)',
        periodIn: 'За период (вход)', periodOut: 'За период (выход)', periodDays: 'Дней в периоде',
        failed: 'Не удалось загрузить: {err}',
        perModel: 'По моделям',
      },
      de: {
        titleCount: 'Stats Token ({days} T., {sessions} S.)',
        modeDay: 'Tag', modeRange: 'Zeitraum',
        startLabel: 'Von', endLabel: 'Bis',
        reset: 'Zurücksetzen', allDays: 'Alle Tage', refresh: 'Aktualisieren', retry: 'Erneut',
        periodRange: 'Zeitraum {from} — {to} ({total})',
        noDataFor: 'Keine Daten für {date}.', noDataYet: 'Noch keine Daten.',
        hourChart: 'Stündlich', dayChart: 'Täglich',
        colDate: 'Datum', colInput: 'Eingabe', colOutput: 'Ausgabe', colTotal: 'Gesamt', colMessages: 'Nachrichten',
        selected: 'Ausgewählt {date}: ein {input}, aus {output}, gesamt {total}',
        emptyIntro: 'Noch keine Token-Daten. Sie erscheinen nach Nachrichten in Chats.',
        daysSessions: '{days} T., {sessions} S.',
        pending: 'Laden…', nothing: 'Keine Daten.',
        summaryToday: 'Heute', summaryYesterday: 'Gestern', summaryMonth: 'Diesen Monat', summaryAll: 'Gesamtzeit',
        summaryInput: 'Eingabe (gesamt)', summaryOutput: 'Ausgabe (gesamt)',
        perModel: 'Nach Modellen',
      },
      es: {
        titleCount: 'Stats Token ({days} d., {sessions} ses.)',
        modeDay: 'Día', modeRange: 'Rango',
        startLabel: 'Desde', endLabel: 'Hasta',
        reset: 'Restablecer', allDays: 'Todos los días', refresh: 'Actualizar', retry: 'Reintentar',
        periodRange: 'Rango {from} — {to} ({total})',
        noDataFor: 'Sin datos para {date}.', noDataYet: 'Aún sin datos.',
        hourChart: 'Gráfico por horas', dayChart: 'Gráfico por días',
        colDate: 'Fecha', colInput: 'Entrada', colOutput: 'Salida', colTotal: 'Total', colMessages: 'Mensajes',
        selected: 'Seleccionado {date}: entrada {input}, salida {output}, total {total}',
        emptyIntro: 'Aún no hay datos de tokens. Aparecerán tras mensajes en los chats.',
        daysSessions: '{days} d., {sessions} ses.',
        pending: 'Cargando…', nothing: 'Sin datos.',
        summaryToday: 'Hoy', summaryYesterday: 'Ayer', summaryMonth: 'Este mes', summaryAll: 'Todo el tiempo',
        summaryInput: 'Entrada (total)', summaryOutput: 'Salida (total)',
        perModel: 'Por modelos',
      },
      fr: {
        titleCount: 'Stats Token ({days} j., {sessions} sess.)',
        modeDay: 'Jour', modeRange: 'Période',
        startLabel: 'Du', endLabel: 'Au',
        reset: 'Réinitialiser', allDays: 'Tous les jours', refresh: 'Actualiser', retry: 'Réessayer',
        periodRange: 'Période {from} — {to} ({total})',
        noDataFor: 'Aucune donnée pour {date}.', noDataYet: 'Pas encore de données.',
        hourChart: 'Graphique horaire', dayChart: 'Graphique quotidien',
        colDate: 'Date', colInput: 'Entrée', colOutput: 'Sortie', colTotal: 'Total', colMessages: 'Messages',
        selected: 'Sélectionné {date}: entrée {input}, sortie {output}, total {total}',
        emptyIntro: 'Pas encore de données de jetons. Elles apparaîtront après des messages dans les chats.',
        daysSessions: '{days} j., {sessions} sess.',
        pending: 'Chargement…', nothing: 'Pas de données.',
        summaryToday: "Aujourd'hui", summaryYesterday: 'Hier', summaryMonth: 'Ce mois', summaryAll: 'Tout le temps',
        summaryInput: 'Entrée (total)', summaryOutput: 'Sortie (total)',
        perModel: 'Par modèles',
      },
      pt: {
        titleCount: 'Stats Token ({days} d., {sessions} sess.)',
        modeDay: 'Dia', modeRange: 'Período',
        startLabel: 'De', endLabel: 'Até',
        reset: 'Redefinir', allDays: 'Todos os dias', refresh: 'Atualizar', retry: 'Tentar novamente',
        periodRange: 'Período {from} — {to} ({total})',
        noDataFor: 'Sem dados para {date}.', noDataYet: 'Ainda sem dados.',
        hourChart: 'Gráfico por horas', dayChart: 'Gráfico por dias',
        colDate: 'Data', colInput: 'Entrada', colOutput: 'Saída', colTotal: 'Total', colMessages: 'Mensagens',
        selected: 'Selecionado {date}: entrada {input}, saída {output}, total {total}',
        emptyIntro: 'Ainda não há dados de tokens. Aparecerão após mensagens nos chats.',
        daysSessions: '{days} d., {sessions} sess.',
        pending: 'Carregando…', nothing: 'Sem dados.',
        summaryToday: 'Hoje', summaryYesterday: 'Ontem', summaryMonth: 'Este mês', summaryAll: 'Todo o tempo',
        summaryInput: 'Entrada (total)', summaryOutput: 'Saída (total)',
        perModel: 'Por modelos',
      },
      ja: {
        titleCount: 'Stats Token（{days}日、{sessions}セッション）',
        modeDay: '日', modeRange: '期間',
        startLabel: '開始', endLabel: '終了',
        reset: 'リセット', allDays: 'すべての日', refresh: '更新', retry: '再試行',
        periodRange: '期間 {from} — {to}（{total}）',
        noDataFor: '{date} のデータはありません。', noDataYet: 'データはまだありません。',
        hourChart: '時間別グラフ', dayChart: '日別グラフ',
        colDate: '日付', colInput: '入力', colOutput: '出力', colTotal: '合計', colMessages: 'メッセージ',
        selected: '選択 {date}: 入力 {input}、出力 {output}、合計 {total}',
        emptyIntro: 'トークンデータはまだありません。チャットでメッセージをやり取りすると表示されます。',
        daysSessions: '{days}日、{sessions}セッション',
        pending: '読み込み中…', nothing: 'データなし',
        summaryToday: '今日', summaryYesterday: '昨日', summaryMonth: '今月', summaryAll: '全期間',
        summaryInput: '入力（合計）', summaryOutput: '出力（合計）',
        perModel: 'モデル別',
      },
      zh: {
        titleCount: 'Stats Token（{days} 天、{sessions} 个会话）',
        modeDay: '天', modeRange: '区间',
        startLabel: '开始', endLabel: '结束',
        reset: '重置', allDays: '全部天数', refresh: '刷新', retry: '重试',
        periodRange: '区间 {from} — {to}（{total}）',
        noDataFor: '{date} 暂无数据。', noDataYet: '暂无数据。',
        hourChart: '按小时图表', dayChart: '按天图表',
        colDate: '日期', colInput: '输入', colOutput: '输出', colTotal: '总计', colMessages: '消息',
        selected: '已选 {date}: 输入 {input}、输出 {output}、总计 {total}',
        emptyIntro: '尚无令牌数据。聊天中交换消息后会出现。',
        daysSessions: '{days} 天、{sessions} 个会话',
        pending: '加载中…', nothing: '暂无数据',
        summaryToday: '今天', summaryYesterday: '昨天', summaryMonth: '本月', summaryAll: '全部时间',
        summaryInput: '输入（总计）', summaryOutput: '输出（总计）',
        perModel: '按模型',
      },
    }

    const fetchStats = async () => {
      const res = await fetch(ROUTE, { headers: { accept: 'application/json' } })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return res.json()
    }

    /* ---- local date helpers (host timezone) ---- */
    const pad = (n) => String(n).padStart(2, '0')
    const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
    const monthKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
    const shortDay = (key) => { const p = key.split('-'); return `${p[2]}.${p[1]}` }
    const fmtNum = (n) => (n == null ? '0' : n.toLocaleString('ru-RU'))
    const fmtCompact = (n) => {
      if (n == null) return '0'
      if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M'
      if (n >= 1e3) return (n / 1e3).toFixed(0) + 'K'
      return String(Math.round(n))
    }

    const now = () => new Date()
    const totalsBetween = (days, pred) => days.reduce((acc, d) => {
      if (pred(d.date)) {
        acc.input += d.input
        acc.output += d.output
        acc.total += d.total
        acc.messages += d.messages
      }
      return acc
    }, { input: 0, output: 0, total: 0, messages: 0 })

    /* ================= styles (theme tokens only) ================= */
    const css = `
      .ts-root { display: flex; flex-direction: column; height: 100%; min-height: 0; padding: 12px 14px 20px; font-size: 13px; line-height: 1.4; color: var(--dsw-alias-foreground, inherit); box-sizing: border-box; }
      .ts-root * { box-sizing: border-box; }
      .ts-title { font-size: 15px; font-weight: 600; margin: 0 0 4px; flex: 0 0 auto; }
      .ts-subtitle { font-size: 11px; opacity: .6; margin: 0 0 10px; flex: 0 0 auto; }
      .ts-scroll { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding-right: 4px; }
      .ts-sum { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 10px; }
      .ts-card { background: var(--dsw-alias-surface, rgba(128,128,128,0.08)); border: 1px solid var(--dsw-alias-border, rgba(128,128,128,0.2)); border-radius: 8px; padding: 8px 10px; min-width: 0; }
      .ts-card .k { font-size: 11px; opacity: .7; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .ts-card .v { font-size: 15px; font-weight: 600; margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .ts-label { font-size: 11px; font-weight: 600; opacity: .75; text-transform: uppercase; letter-spacing: .02em; margin: 0; padding: 12px 0 6px; border-top: 1px solid var(--dsw-alias-border, rgba(128,128,128,0.12)); }
      .ts-calb { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
      .ts-calb input[type="date"], .ts-calb select {
        background: var(--dsw-alias-surface, rgba(128,128,128,0.08));
        border: 1px solid var(--dsw-alias-border, rgba(128,128,128,0.25));
        color: inherit; border-radius: 6px; padding: 4px 6px; font-size: 12px;
      }
      .ts-chart-wrap { background: var(--dsw-alias-surface, rgba(128,128,128,0.06)); border: 1px solid var(--dsw-alias-border, rgba(128,128,128,0.2)); border-radius: 8px; padding: 8px 6px 4px; }
      .ts-chart-wrap svg { display: block; width: 100%; height: auto; }
      .ts-toolbar { display: flex; align-items: center; gap: 6px; margin: 12px 0 8px; }
      .ts-btn { background: var(--dsw-alias-surface, rgba(128,128,128,0.1)); border: 1px solid var(--dsw-alias-border, rgba(128,128,128,0.25)); color: inherit; border-radius: 6px; padding: 3px 8px; font-size: 12px; cursor: pointer; }
      .ts-btn:active { opacity: .7; }
      .ts-btn:disabled { opacity: .5; cursor: default; }
      .ts-note { margin-top: 6px; font-size: 12px; opacity: .75; }
      .ts-table { width: 100%; border-collapse: collapse; font-size: 12px; }
      .ts-table th, .ts-table td { text-align: center; padding: 5px 6px; border-bottom: 1px solid var(--dsw-alias-border, rgba(128,128,128,0.15)); }
      .ts-table th { font-size: 11px; opacity: .7; }
      .ts-row:hover { background: var(--dsw-alias-surface-hover, rgba(128,128,128,0.08)); cursor: pointer; }
      .ts-selected, .ts-row.ts-selected:hover { background: var(--dsw-alias-accent, rgba(70,130,180,0.22)) !important; }
      .ts-empty { opacity: .6; font-style: italic; padding: 6px 0; }
      .ts-models { margin-top: 4px; font-size: 12px; }
      .ts-models h4 { margin: 4px 0 6px; font-size: 11px; opacity: .8; font-weight: 600; }
      .ts-selected-note { display: block; margin: 8px 0 2px; padding: 8px 10px; font-size: 12px; border: 1px solid var(--dsw-alias-border, rgba(128,128,128,0.2)); border-radius: 8px; background: var(--dsw-alias-surface, rgba(128,128,128,0.08)); }
      .ts-toolbar { display: flex; align-items: center; gap: 8px; margin: 12px 0 8px; }
      .ts-toolbar .ts-btn { flex: 4 1 0%; white-space: nowrap; text-align: center; }
      .ts-toolbar .ts-btn:nth-child(2) { flex: 1 1 0%; }
      .ts-legend { display: flex; gap: 12px; font-size: 11px; opacity: .8; margin-top: 4px; flex-wrap: wrap; }
      .ts-legend .sw { display: inline-block; width: 9px; height: 9px; border-radius: 2px; margin-right: 4px; vertical-align: -1px; }
      .ts-fresh { animation: ts-fade .45s ease; }
      @keyframes ts-fade { from { opacity: .3; transform: translateY(3px); } to { opacity: 1; transform: none; } }
      .ts-chart-wrap { animation: ts-fade .5s ease; }
      .ts-chart-wrap rect { transform-origin: bottom; animation: ts-grow .55s ease; }
      @keyframes ts-grow { from { transform: scaleY(0); } to { transform: scaleY(1); } }
      .ts-modgen { padding: 10px 0 2px; }
      .ts-model-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 15px; }
      .ts-model-card { background: var(--dsw-alias-surface, rgba(128,128,128,0.08)); border: 1px solid var(--dsw-alias-border, rgba(128,128,128,0.2)); border-radius: 8px; padding: 8px 10px; min-width: 0; display: flex; flex-direction: column; gap: 4px; }
      .ts-model-card .mn { font-size: 12px; opacity: .8; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .ts-model-card .mv { font-size: 15px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .ts-model-card .me { font-size: 10px; opacity: .55; white-space: nowrap; }
      .ts-mode-toggle { display: inline-flex; align-items: center; gap: 6px; background: transparent; border: none; color: inherit; cursor: pointer; font-size: 12px; padding: 2px 4px; border-radius: 6px; }
      .ts-mode-toggle:hover { background: var(--dsw-alias-surface-hover, rgba(128,128,128,0.1)); }
      .ts-dark .ts-calb input, .ts-dark .ts-calb select { color-scheme: dark; }
      .ts-loader { margin: 8px 0; }
      .ts-loader-center { display: flex; align-items: center; justify-content: center; height: 100%; min-height: 240px; }
    `

    function SummaryCard({ label, value }) {
      return h('div', { className: 'ts-card' },
        h('div', { className: 'k' }, label),
        h('div', { className: 'v' }, value))
    }

    function ModelCard({ mt }) {
      return h('div', { className: 'ts-model-card' },
        h('div', { className: 'mn', title: mt.model }, mt.model),
        h('div', { className: 'mv' }, fmtNum(mt.total)),
        h('div', { className: 'me' }, `вход ${fmtCompact(mt.input)} · выход ${fmtCompact(mt.output)}`),
      )
    }

    // Inline loading spinner (loads.svg copied verbatim) shown while the panel fetches data.
    const LOADER_SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid" width="60" height="60" style="shape-rendering:auto;display:block;background:rgba(255,255,255,0)" xmlns:xlink="http://www.w3.org/1999/xlink"><g><path fill="none" stroke="#e90c59" stroke-width="8" stroke-dasharray="42.76482137044271 42.76482137044271" d="M24.3 30C11.4 30 5 43.3 5 50s6.4 20 19.3 20c19.3 0 32.1-40 51.4-40 C88.6 30 95 43.3 95 50s-6.4 20-19.3 20C56.4 70 43.6 30 24.3 30z" stroke-linecap="round" style="transform:scale(0.8);transform-origin:50px 50px"><animate attributeName="stroke-dashoffset" repeatCount="indefinite" dur="0.9090909090909091s" keyTimes="0;1" values="0;256.58892822265625"></animate></path></g></svg>'

    function Loader({ center }) {
      return h('div', {
        className: 'ts-loader' + (center ? ' ts-loader-center' : ''),
        dangerouslySetInnerHTML: { __html: LOADER_SVG },
      })
    }

    // Toggle icon to switch between "pick a single date" and "pick a range".
    const RangeIcon = () => h('svg', {
      viewBox: '0 0 24 24', width: 16, height: 16, fill: 'none',
      stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', 'aria-hidden': true,
    },
      h('rect', { x: 3, y: 5, width: 18, height: 16, rx: 2 }),
      h('path', { d: 'M3 10h18' }),
      h('path', { d: 'M8 3v4M16 3v4' }),
    )
    const SingleDayIcon = () => h('svg', {
      viewBox: '0 0 24 24', width: 16, height: 16, fill: 'none',
      stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', 'aria-hidden': true,
    },
      h('circle', { cx: 12, cy: 12, r: 8 }),
      h('path', { d: 'M12 8v4l3 2' }),
    )

    /* ================= simple daily bar chart ================= */
    function DailyChart({ days, selected, onSelect }) {
      if (!days || days.length === 0) return null
      const recent = days.slice(-CHART_DAYS)
      const max = Math.max(1, ...recent.map((d) => d.total))
      const W = 320
      const H = 130
      const px = (d) => (max === 0 ? 0 : (d.total / max) * (H - 26))
      const bw = 12
      const gap = 18
      const totalW = recent.length * gap
      const viewW = Math.max(W, totalW + 6)

      return h('div', null,
        h('div', { className: 'ts-chart-wrap' },
          h('svg', { viewBox: `0 0 ${viewW} ${H}`, preserveAspectRatio: 'xMidYMin meet' },
            recent.map((d, i) => {
              const x = 4 + i * gap
              const bh = Math.max(2, px(d))
              const y = H - 26 - bh
              const isSel = d.date === selected
              return h('g',
                { key: d.date },
                h('rect', {
                  x, y, width: bw - 2, height: bh, rx: 2,
                  fill: isSel ? 'var(--dsw-alias-accent, #4a9fd8)' : 'var(--dsw-alias-chart, #247bbf)',
                  opacity: isSel ? 1 : 0.75,
                  style: { cursor: 'pointer' },
                  onClick: () => onSelect(d.date === selected ? null : d.date),
                }, h('title', null, `${d.date}: ${fmtNum(d.total)}`)),
                h('text', {
                  x: x + (bw - 2) / 2, y: H - 6, textAnchor: 'middle',
                  fontSize: 8, fill: 'currentColor', opacity: 0.6,
                }, i % 3 === 0 ? shortDay(d.date) : ''),
              )
            }),
          ),
        ),
      )
    }

    /* ================= hourly bar chart (for a selected day) ================= */
    function HourlyChart({ hours }) {
      if (!hours || hours.length === 0) return null
      const byHour = new Map(hours.map((hr) => [hr.hour, hr.total]))
      // Render every hour of the day (0..23), filling gaps with zero so the
      // profile of the whole day is uniform and readable.
      const buckets = Array.from({ length: 24 }, (_, hour) => ({
        hour,
        total: byHour.get(hour) || 0,
      }))
      const max = Math.max(1, ...buckets.map((hr) => hr.total))
      const H = 130
      const AXIS_Y = 110            // baseline where bars sit
      const LABEL_Y = 126           // hour labels below the axis
      const px = (hr) => (max === 0 ? 0 : (hr.total / max) * (AXIS_Y - 8))
      const bw = 10
      const slot = 12               // bw + gap, one slot per hour
      const viewW = Math.max(320, 24 * slot + 8)
      const barCenter = (hour) => 4 + hour * slot + bw / 2
      return h('div', null,
        h('div', { className: 'ts-chart-wrap' },
          h('svg', { viewBox: `0 0 ${viewW} ${H}`, preserveAspectRatio: 'xMidYMin meet' },
            // subtle vertical grid at every 4-hour slot and the axis line
            [0, 4, 8, 12, 16, 20, 24].map((hour) =>
              h('line', {
                key: 'g' + hour,
                x1: barCenter(hour), y1: 4, x2: barCenter(hour), y2: AXIS_Y,
                stroke: 'currentColor', strokeWidth: 0.5, opacity: 0.08,
              }),
            ),
            h('line', { x1: 2, y1: AXIS_Y, x2: viewW - 2, y2: AXIS_Y, stroke: 'currentColor', strokeWidth: 0.5, opacity: 0.12 }),
            buckets.map((hr) => {
              const center = barCenter(hr.hour)
              const bh = hr.total > 0 ? Math.max(3, px(hr)) : 2
              const y = AXIS_Y - bh
              const active = hr.total > 0
              return h('g', { key: hr.hour },
                h('rect', {
                  x: center - bw / 2, y, width: bw, height: bh, rx: 1.5,
                  fill: active ? 'var(--dsw-alias-chart, #247bbf)' : 'currentColor',
                  opacity: active ? 0.85 : 0.09,
                  style: { cursor: 'default' },
                }, h('title', null, `${String(hr.hour).padStart(2, '0')}:00 — ${fmtNum(hr.total)}`)),
                hr.hour % 4 === 0 ? h('text', {
                  x: center, y: LABEL_Y, textAnchor: 'middle',
                  fontSize: 8, fill: 'currentColor', opacity: 0.55,
                }, `${hr.hour}:00`) : null,
              )
            }),
            h('text', { x: 2, y: 10, textAnchor: 'start', fontSize: 8, fill: 'currentColor', opacity: 0.5 }, `${fmtCompact(max)}`),
          ),
        ),
      )
    }

    function TokenStatsTab({ ctx, t }) {
      const [data, setData] = React.useState(null)
      const [error, setError] = React.useState(null)
      const [selected, setSelected] = React.useState(null)
      const [range, setRange] = React.useState(null)
      const [mode, setMode] = React.useState('day')
      const [loading, setLoading] = React.useState(true)
      const [busy, setBusy] = React.useState(false)
      const [lastRefresh, setLastRefresh] = React.useState(0)

      const load = React.useCallback(async (auto) => {
        if (busy) return
        if (auto && Date.now() - lastRefresh < CACHE_MS) return
        setBusy(true)
        if (auto) setLoading(data === null)
        try {
          const d = await fetchStats()
          setData(d)
          setError(null)
          setLastRefresh(Date.now())
        } catch (err) {
          setError(err.message || 'Ошибка загрузки')
        } finally {
          setBusy(false)
          setLoading(false)
        }
      }, [busy, lastRefresh, data])

      React.useEffect(() => {
        load(true)
        // Only load once on mount; while the tab stays open data does not change on its own.
        return () => {}
      }, [])

      const days = (data && data.days) || []
      const todayKey = dayKey(now())
      const yesterday = new Date(Date.now() - 86400000)

      const tToday = totalsBetween(days, (d) => d === todayKey)
      const y = totalsBetween(days, (d) => d === dayKey(yesterday))
      const m = totalsBetween(days, (d) => d.slice(0, 7) === monthKey(now()))
      const all = totalsBetween(days, () => true)

      const rows = [...days].reverse()
      const filteredDays = range
        ? days.filter((d) => d.date >= range.from && d.date <= range.to)
        : selected
          ? days.filter((d) => d.date === selected)
          : days
      const shown = [...filteredDays].reverse()
      const selectedRow = selected ? days.find((r) => r.date === selected) : null
      const period = totalsBetween(filteredDays, () => true)

      const themeSnap = (ctx && ctx.get && ctx.get('theme') && typeof ctx.get('theme').getTheme === 'function')
        ? ctx.get('theme').getTheme()
        : null
      const themeId = themeSnap && themeSnap.id ? themeSnap.id : ''
      const isDark = themeId === 'dark'
        || (themeId === 'system' && typeof window !== 'undefined' && window.matchMedia
          && window.matchMedia('(prefers-color-scheme: dark)').matches)

      return h('div', { className: 'ts-root' + (isDark ? ' ts-dark' : '') },
        h('div', { className: 'ts-title' }, data ? t('titleCount', { days: data.days.length, sessions: data.sessionCount }) : 'Stats Token'),
        h('div', { className: 'ts-scroll' },

        loading && data === null
          ? h(Loader, { center: true })
          : [
        h('div', { key: data ? lastRefresh : 0, className: 'ts-fresh' },
          range && h('div', { className: 'ts-sum' },
            h(SummaryCard, { label: t('periodRange', { from: range.from, to: range.to, total: fmtNum(period.total) }), value: loading ? '…' : fmtNum(period.total) }),
            h(SummaryCard, { label: t('periodIn'), value: loading ? '…' : fmtNum(period.input) }),
            h(SummaryCard, { label: t('periodOut'), value: loading ? '…' : fmtNum(period.output) }),
            h(SummaryCard, { label: t('periodDays'), value: loading ? '…' : String(shown.length) }),
          ),
          h('div', { className: 'ts-sum' },
            h(SummaryCard, { label: t('summaryToday'), value: loading ? '…' : fmtNum(tToday.total) }),
            h(SummaryCard, { label: t('summaryYesterday'), value: loading ? '…' : fmtNum(y.total) }),
            h(SummaryCard, { label: t('summaryMonth'), value: loading ? '…' : fmtNum(m.total) }),
            h(SummaryCard, { label: t('summaryAll'), value: loading ? '…' : fmtNum(all.total) }),
          ),
          h('div', { className: 'ts-sum' },
            h(SummaryCard, { label: t('summaryInput'), value: loading ? '…' : fmtNum(days.reduce((a, d) => a + d.input, 0)) }),
            h(SummaryCard, { label: t('summaryOutput'), value: loading ? '…' : fmtNum(days.reduce((a, d) => a + d.output, 0)) }),
          ),
        ),

        h('div', { className: 'ts-calb' },
          h('button', {
            className: 'ts-mode-toggle',
            title: mode === 'day' ? 'Переключить на выбор промежутка (период)' : 'Переключить на выбор конкретного дня',
            onClick: () => {
              if (mode === 'day') { setMode('range'); setSelected(null) }
              else { setMode('day'); setRange(null) }
            },
          },
            h(mode === 'day' ? RangeIcon : SingleDayIcon),
            h('span', null, mode === 'day' ? t('modeDay') : t('modeRange')),
          ),
          mode === 'day'
            ? h('input', {
                type: 'date', value: selected || '', max: todayKey,
                title: 'Выбрать день из календаря',
                onChange: (e) => { setSelected(e.target.value || null); setRange(null) },
              })
            : h('span', null, 'С'),
          mode === 'range' ? h('input', {
            type: 'date', value: (range && range.from) || '', max: (range && range.to) || todayKey,
            title: 'Начало периода',
            onChange: (e) => {
              const from = e.target.value || (range && range.from)
              setRange(from && range && range.to ? { from, to: range.to } : (from ? { from, to: from } : null))
            },
          }) : null,
          mode === 'range' ? h('span', null, 'По') : null,
          mode === 'range' ? h('input', {
            type: 'date', value: (range && range.to) || '', max: todayKey,
            title: 'Конец периода',
            onChange: (e) => {
              const to = e.target.value || (range && range.to)
              setRange(to && range && range.from ? { from: range.from, to } : (to ? { from: to, to } : null))
            },
          }) : null,
          h('button', { className: 'ts-btn', disabled: busy, onClick: () => { setRange(null); setSelected(null) } }, t('reset')),
        ),
        range ? h('div', { className: 'ts-note' }, t('periodRange', { from: range.from, to: range.to, total: period.total > 0 ? fmtNum(period.total) : t('nothing') })) : null,
        selected && !selectedRow ? h('div', { className: 'ts-note' }, t('noDataFor', { date: selected })) : null,

        (selected && !range)
          ? (selectedRow && selectedRow.hours && selectedRow.hours.length
              ? h('div', null,
                  h('div', { className: 'ts-label' }, t('hourChart')),
                  h(HourlyChart, { hours: selectedRow.hours }))
              : null)
          : h('div', null,
              h('div', { className: 'ts-label' }, t('dayChart')),
              loading && !error
                ? h(Loader)
                : !loading && !error && filteredDays.length > 0
                  ? h(DailyChart, { days: filteredDays, selected, onSelect: setSelected })
                  : h('div', { className: 'ts-empty' }, t('nothing')),
            ),

        h('div', { className: 'ts-toolbar' },
          h('button', { className: 'ts-btn', disabled: busy, onClick: () => { setSelected(null); setRange(null); load(true) } }, t('allDays')),
          h('button', { className: 'ts-btn', disabled: busy, onClick: () => load(true) }, busy ? '…' : t('refresh')),
        ),
        error ? h('div', { className: 'ts-note', style: { color: 'var(--dsw-alias-danger, #e5534b)' } },
          t('failed', { err: error }),
          h('button', { className: 'ts-btn', style: { marginLeft: 8 }, onClick: () => { setError(null); load(true) } }, t('retry'))) : null,

        (!range && !selected) && loading && !error
          ? h(Loader)
          : (!range && !selected) && !loading && !error && days.length === 0
            ? h('div', { className: 'ts-empty' }, t('emptyIntro'))
            : (!range && !selected) && h('table', { className: 'ts-table' },
                h('thead', null, h('tr', null,
                  h('th', null, t('colDate')),
                  h('th', null, t('colInput')),
                  h('th', null, t('colOutput')),
                  h('th', null, t('colTotal')),
                  h('th', null, t('colMessages')),
                )),
                h('tbody', null, shown.map((r) =>
                  h('tr', {
                    key: r.date,
                    className: 'ts-row' + (r.date === selected ? ' ts-selected' : ''),
                    onClick: () => setSelected(r.date === selected ? null : r.date),
                  },
                    h('td', null, r.date),
                    h('td', null, fmtNum(r.input)),
                    h('td', null, fmtNum(r.output)),
                    h('td', null, fmtNum(r.total)),
                    h('td', null, r.messages),
                  ),
                )),
              ),

        selected && selectedRow ? h('div', { className: 'ts-selected-note' },
          t('selected', { date: selectedRow.date, input: fmtNum(selectedRow.input), output: fmtNum(selectedRow.output), total: fmtNum(selectedRow.total) })) : null,

        (() => {
          const models = selected && selectedRow
            ? (selectedRow.models && selectedRow.models.length ? selectedRow.models : null)
            : (data && data.models && data.models.length ? data.models : null)
          if (!models) return null
          // Only models that actually consumed tokens (more than 10) are shown,
          // and every qualifying model is listed (no "and N more" truncation).
          const shownModels = models.filter((mt) => mt.total > 10)
          if (!shownModels.length) return null
          return h('div', { className: 'ts-models', key: (selected || 'all') + ':' + (selectedRow ? selectedRow.total : data.models.length) },
            h('div', { className: 'ts-model-grid' },
              shownModels.map((mt) => h(ModelCard, { key: mt.model, mt })),
            ),
          )
        })(),
        ],
        ),
      )
    }

    // Header icon button that opens the token-stats tab in the right sidebar.
    const BarIcon = () => h('svg', {
      viewBox: '0 0 24 24', width: 18, height: 18, fill: 'none',
      stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round',
      'aria-hidden': true,
    },
      h('rect', { x: 4, y: 13, width: 4, height: 7, rx: 1, fill: 'currentColor', stroke: 'none' }),
      h('rect', { x: 10, y: 9, width: 4, height: 11, rx: 1, fill: 'currentColor', stroke: 'none' }),
      h('rect', { x: 16, y: 4, width: 4, height: 16, rx: 1, fill: 'currentColor', stroke: 'none' }),
    )

    function TokenStatsButton({ ctx }) {
      return h('button', {
        title: 'Stats Token',
        'aria-label': 'Stats Token',
        onClick: () => {
          const sr = ctx.get && ctx.get('sidebarRight')
          if (sr && typeof sr.openTab === 'function') sr.openTab(TAB_KIND)
        },
        style: {
          background: 'transparent', border: 'none', cursor: 'pointer', color: 'inherit',
          width: 28, height: 28, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          borderRadius: 6, padding: 0,
        },
      }, h(BarIcon))
    }

    return {
      inject: ['slots', 'locale', 'sidebarRightTabs', 'sidebarRight'],
      apply(ctx) {
        const locale = ctx.get('locale')
        if (locale && typeof locale.register === 'function') locale.register(NS, DICTS)
        const t = (locale && typeof locale.bind === 'function')
          ? locale.bind(NS)
          : ((k, p) => { let s = DICTS.en[k] != null ? DICTS.en[k] : k; if (p) for (const key of Object.keys(p)) s = s.replace(new RegExp('\\{' + key + '\\}', 'g'), String(p[key])); return s })

        ctx.effect(() => {
          const sr = ctx.get('sidebarRightTabs')
          if (sr && typeof sr.register === 'function') {
            return sr.register({
              id: TAB_ID,
              kind: TAB_KIND,
              title: () => 'Stats Token',
            })
          }
          return () => {}
        }, 'token-stats: tab type')

        // Page body.
        ctx.slots.inject('sidebar.right.pane.tab', () =>
          ctx.slots.register({
            name: 'sidebar.right.pane.tab',
            key: TAB_ID,
            locale: NS,
          }, function TokenStatsPane(props) {
            // Insert plugin styles into the document (removed on unmount).
            React.useEffect(() => {
              const el = document.createElement('style')
              el.id = 'ts-styles'
              el.textContent = css
              document.head.appendChild(el)
              return () => { if (el.parentNode) el.parentNode.removeChild(el) }
            }, [])
            return h(TokenStatsTab, { ctx, t })
          }))

        // Header button to open the tab (works in any session).
        ctx.slots.inject('conversation.session.header.utilities', () =>
          ctx.slots.register({
            name: 'conversation.session.header.utilities',
            id: 'token-stats.open', order: 50, locale: NS,
          }, function HeaderButtonPlaceholder(props) {
            return h(TokenStatsButton, { ctx })
          }))
      },
    }
  },
})