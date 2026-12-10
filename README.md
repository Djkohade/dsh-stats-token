<img width="592" height="763" alt="image" src="https://github.com/user-attachments/assets/ce6be7a3-1d5b-4050-b1cf-e0b48af24a62" />


<img width="583" height="689" alt="image" src="https://github.com/user-attachments/assets/c2e7a55b-67a5-44d8-8f10-6ca7801c7482" />

# Stats Token

A sidebar panel showing token usage across all chats (every stored session and
the whole history):

- per day (today and yesterday),
- per current month,
- all time,
- broken down into input / output / total,
- daily chart and an hourly chart for a selected day,
- pick a specific day or a date range from the calendar,
- breakdown by model.

### How to open

Click the icon button (bar chart) in the session header: it opens the right
sidebar with the "Stats Token" tab.

### Data source

Usage is read from session logs (`assistant/message` events with a `usage` field
and a timestamp), so the statistics cover **all** chats and the whole history,
including closed sessions. The panel refreshes via the "Refresh" button.

---

### Deutsch

Ein Seitenpanel, das die Token-Nutzung über alle Chats zeigt (alle gespeicherten
Sitzungen und die gesamte Geschichte):

- pro Tag (heute und gestern),
- pro aktuellem Monat,
- gesamte Zeit,
- aufgeschlüsselt nach Eingabe / Ausgabe / Gesamt,
- Tagesdiagramm und stündliches Diagramm für einen ausgewählten Tag,
- einen bestimmten Tag oder einen Datumsbereich aus dem Kalender wählen,
- Aufschlüsselung nach Modell.

**Öffnen:** Klicken Sie auf die Icon-Schaltfläche (Balkendiagramm) in der
Sitzungskopfzeile: dadurch öffnet sich die rechte Seitenleiste mit dem
「Stats Token」-Tab.

**Datenquelle:** Nutzung wird aus den Sitzungsprotokollen gelesen
(`assistant/message`-Ereignisse mit einem `usage`-Feld und einem Zeitstempel),
daher deckt die Statistik **alle** Chats und die gesamte Geschichte ab,
einschließlich geschlossener Sitzungen. Die Tafel aktualisiert sich über die
«Aktualisieren»-Schaltfläche.

---

### Español

Un panel lateral que muestra el uso de tokens en todos los chats (todas las
sesiones guardadas y todo el historial):

- por día (hoy y ayer),
- por mes actual,
- todo el tiempo,
- desglosado por entrada / salida / total,
- gráfico diario y un gráfico por horas para un día seleccionado,
- elegir un día específico o un rango de fechas del calendario,
- desglose por modelo.

**Cómo abrir:** Haga clic en el botón de icono (gráfico de barras) en el
encabezado de la sesión: se abre el panel lateral derecho con la pestaña
«Stats Token».

**Fuente de datos:** El uso se lee de los registros de sesión (eventos
`assistant/message` con un campo `usage` y una marca de tiempo), por lo que las
estadísticas cubren **todos** los chats y todo el historial, incluidas las
sesiones cerradas. El panel se actualiza con el botón «Actualizar».

---

### Français

Un panneau latéral qui affiche l'utilisation des jetons dans tous les chats
(toutes les sessions enregistrées et tout l'historique) :

- par jour (aujourd'hui et hier),
- pour le mois en cours,
- sur toute la période (ou l'ensemble du temps),
- décomposé en entrée / sortie / total,
- graphique quotidien et graphique horaire pour un jour sélectionné,
- sélectionner un jour précis ou une plage de dates dans le calendrier,
- décomposition par modèle.

**Ouverture :** cliquez sur le bouton d'icône (histogramme) dans l'en-tête de la
session : il ouvre le panneau latéral droit avec l'onglet « Stats Token ».

**Source des données :** l'utilisation est lue dans les journaux de session
(événements `assistant/message` avec un champ `usage` et un horodatage), donc
les statistiques couvrent **tous** les chats et tout l'historique, y compris les
sessions fermées. Le panneau se rafraîchit via le bouton « Actualiser ».

---

### Português

Um painel lateral que mostra o uso de tokens em todos os chats (todas as seções
salvas e todo o histórico):

- por dia (hoje e ontem),
- por mês atual,
- todo o tempo,
- dividido em entrada / saída / total,
- gráfico diário e um gráfico por horas para um dia selecionado,
- escolher um dia específico ou um intervalo de datas no calendário,
- divisão por modelo.

**Como abrir:** clique no botão de ícone (gráfico de barras) no cabeçalho da
sessão: ele abre o painel lateral direito com a aba «Stats Token».

**Fonte de dados:** o uso é lido dos logs de sessão (eventos `assistant/message`
com um campo `usage` e um timestamp), então as estatísticas cobrem **todos** os
chats e todo o histórico, incluindo seções fechadas. O painel atualiza-se pelo
botão «Atualizar».

---

### 日本語

すべてのチャット（保存済みのセッションと履歴すべて）のトークン使用量を表示する
サイドバーパネル：

- 日別（今日と昨日）、
- 今月分、
- 全期間、
- 入力 / 出力 / 合計に分解、
- 日別グラフと、選択した日の時間別グラフ、
- カレンダーから特定の日または期間を選択、
- モデル別の内訳。

**開き方:** セッションヘッダーのアイコンボタン（棒グラフ）をクリックすると、
右サイドバーに「Stats Token」タブが開きます。

**データソース:** 使用量はセッションログ（`usage` フィールドとタイムスタンプを持つ
`assistant/message` イベント）から読み取られるため、統計は**すべて**のチャットと
履歴全体（閉じたセッションを含む）をカバーします。パネルは「更新」ボタンで更新されます。

---

### 中文

一个侧边栏面板，显示所有聊天（所有已保存会话和全部历史）的令牌用量：

- 按天（今天和昨天），
- 按本月，
- 全部时间，
- 按输入 / 输出 / 总计拆分，
- 每日图表以及所选日期的分时图表，
- 从日历中选择特定日期或日期范围，
- 按模型细分。

**打开方式：** 点击会话顶部的图标按钮（条形图），将打开右侧栏并显示
「Stats Token」选项卡。

**数据来源：** 用量从会话日志（带 `usage` 字段和时间戳的 `assistant/message`
事件）读取，因此统计覆盖**所有**聊天和全部历史，包括已关闭的会话。面板通过
「刷新」按钮更新。

---

### Русский

Панель в боковой панели, показывающая расход токенов по всем чатам (всем
сохранённым сессиям и истории):

- за сутки (сегодня и вчера),
- за текущий месяц,
- за всё время,
- с разделением «вход / выход / итого»,
- график по дням и график по часам для выбранного дня,
- выбор конкретного дня или периода (промежутка дат) из календаря,
- разбивка по моделям.

**Как открыть:** нажмите кнопку с иконкой (гистограмма) в шапке сессии:
откроется правая боковая панель с вкладкой «Stats Token».

**Источник данных:** данные читаются из журналов сессий (`assistant/message`
события с полем `usage` и временной меткой), поэтому статистика покрывает
**все** чаты и всю историю, включая закрытые сессии. Панель обновляется по
кнопке «Обновить».
