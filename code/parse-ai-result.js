// 1. Get the text that Gemini returned
const text = $input.first().json.content.parts[0].text;

// 2. Remove ```json fences, if the AI added them
const clean = text.replace(/```json|```/g, '').trim();

// 3. Convert the text into a real JSON object
const lead = JSON.parse(clean);

// 4. Add phone and company from the Webhook node
const original = $('Webhook').first().json.body;

// 5. Return one clean item with all fields
return [{ json: { ...lead, phone: original.phone, company: original.company } }];
