# AI Lead Qualifier (n8n + Gemini)

An n8n automation that reads every new lead, scores it with AI, and makes sure the best leads get a fast reply.

![Cover](docs/screenshots/00_cover.png)

**Demo video:** [docs/demo.mp4](docs/demo.mp4) (56 seconds)

## The problem

- Leads arrive at any time of day.
- Nobody replies fast, so good leads go cold.
- The owner wastes time on spam and weak leads.

## What it does

1. A website form sends the lead to an n8n **Webhook**.
2. **Google Gemini** reads the lead and returns JSON: service type, budget, urgency, a **score from 1 to 10**, a reason and a suggested reply.
3. A **Code** node parses the AI output into clean fields.
4. An **If** node routes the lead:
   - **Hot (score 7+):** instant **Telegram** alert to the owner → personal AI-written reply by **Gmail** → row in **Google Sheets**.
   - **Warm (score 2–6):** template email by Gmail → row in Google Sheets.
   - **Spam (score 1):** stopped by a **Filter**. No email, no row.
5. **Daily Lead Summary:** every day at 6 PM, a scheduled workflow reads the sheet and sends today's hot and warm leads to Telegram.
6. **Error Alerts:** if any step fails, an Error Trigger workflow sends the failed node and error message to Telegram.

![Workflow](docs/screenshots/01_canvas.png)

## Results from testing

| Test lead | Score | Path | Result |
|---|---|---|---|
| Dental clinic, $4,000 budget, February launch | 8 | Hot | Telegram alert, personal reply, sheet row |
| Bakery, no budget, "next year" | 2 | Warm | Template email, sheet row |
| SEO sales pitch | 1 | Spam | Stopped by the Filter |

| Hot-lead alert | Daily summary |
|---|---|
| ![Alert](docs/screenshots/18_telegram_alert.png) | ![Summary](docs/screenshots/19_telegram_summary.png) |

![Sheet](docs/screenshots/17_sheet.png)

## Repository contents

| Path | What it is |
|---|---|
| `workflows/` | The three n8n workflows as JSON (import into n8n) |
| `prompts/gemini-system-prompt.md` | The scoring prompt and rules |
| `code/parse-ai-result.js` | Code node that turns the AI text into JSON |
| `code/daily-summary.js` | Code node that builds the daily Telegram message |
| `templates/telegram-hot-lead-alert.txt` | Telegram alert text with n8n expressions |
| `sample-leads/` | Test leads: hot, warm and spam |
| `docs/` | Screenshots and the demo video |

## How to run it

1. In n8n, go to **Workflows → Import from file** and import the three files in `workflows/`.
2. Create credentials: **Google Gemini**, **Telegram** (bot token from @BotFather), **Gmail** and **Google Sheets** (OAuth).
3. Replace the placeholders:
   - `YOUR_TELEGRAM_CHAT_ID` in the Telegram nodes
   - `YOUR_GOOGLE_SHEET_ID` in the Google Sheets nodes
4. Create a Google Sheet with these columns:
   `received_at, name, email, phone, company, service_type, budget_usd, urgency, score, status, reason`
   Set **Cell Format** to "Let n8n format" in the Sheets nodes, so phone numbers that start with "+" are not read as formulas.
5. In the main workflow, open **Settings** and set **Error Workflow** to *Error Alerts* and the time zone you want.
6. Publish **Error Alerts** and **Daily Lead Summary**, then the main workflow.
7. Send a test lead:

```bash
curl -X POST "https://YOUR-N8N-URL/webhook-test/new-lead" \
  -H "Content-Type: application/json" \
  -d @sample-leads/hot-lead.json
```

Test with your own email address. Gmail "+" addresses (for example `you+test@gmail.com`) arrive in your normal inbox.

## Before production

- Add **Header Auth** to the Webhook node, so only your form can send leads.
- Tune the scoring rules in the prompt for your business.
- Replace Telegram with Slack, WhatsApp or SMS if your team prefers it. Replace Google Sheets with HubSpot, Airtable or another CRM.

## Built with

n8n · Google Gemini · JavaScript · Telegram Bot API · Gmail API · Google Sheets API

## Author

**Abrham Yilma** – AI Automation & E-commerce Engineer
[LinkedIn](https://www.linkedin.com/in/abrham-yilma) · [GitHub](https://github.com/4brhamy)

I build AI automations, AI agents and online stores for businesses. Contact me to build a system like this for your business.
