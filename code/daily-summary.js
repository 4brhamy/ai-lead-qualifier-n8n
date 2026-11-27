// Daily Lead Summary - "Build summary" Code node
// Input: all rows from the Leads sheet. Output: one item with a Telegram message.

// 1. Today's date in the business time zone
const today = $now.setZone('Africa/Addis_Ababa').toFormat('yyyy-MM-dd');

// 2. Keep only the rows that arrived today
const rows = $input.all().map(i => i.json)
  .filter(r => String(r.received_at || '').startsWith(today));

// 3. Split into hot (7+) and warm (below 7)
const hot = rows.filter(r => Number(r.score) >= 7);
const warm = rows.filter(r => Number(r.score) < 7);

// 4. Build the message
const line = r => `• ${r.name}${r.company ? ' (' + r.company + ')' : ''} – score ${r.score}`;
let text = `📊 Daily lead summary – ${today}\n\nTotal leads: ${rows.length}\n🔥 Hot: ${hot.length}\n🙂 Warm: ${warm.length}`;
if (hot.length) text += `\n\nHot leads:\n${hot.map(line).join('\n')}`;
if (warm.length) text += `\n\nWarm leads:\n${warm.map(line).join('\n')}`;
if (!rows.length) text += `\n\nNo new leads today.`;

// 5. Return one item
return [{ json: { text } }];
