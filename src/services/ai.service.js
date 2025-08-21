import 'dotenv/config';


function safeJsonFromText(text) {
  try {
    return JSON.parse(text);
  } catch (_) {
    const match = text.match(/(\{[\s\S]*\}|\[[\s\S]*\])/);
    if (!match) return null;
    try {
      return JSON.parse(match[1]);
    } catch {
      return null;
    }
  }
}


async function callLLM({ system, prompt }) {
  const prov = (process.env.AI_PROVIDER || 'openai').toLowerCase();
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) return null;

  if (prov === 'openai') {
    const base = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
    const model = process.env.AI_MODEL || 'gpt-4o-mini';

    const resp = await fetch(`${base}/chat/completions`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model,
        temperature: 0.2,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: prompt }
        ]
      })
    });

    if (!resp.ok) {
      return null;
    }
    const data = await resp.json();
    const content = data?.choices?.[0]?.message?.content?.trim();
    if (!content) return null;

    const parsed = safeJsonFromText(content);
    if (!parsed || !Array.isArray(parsed.steps)) return null;

    return parsed; 
  }

  return null;
}


export function ruleBasedBreakdown(task, { granularity = 'medium', language = 'ar', maxSubtasks = 7 } = {}) {
  const title = task.title || '';
  const desc  = task.description || '';
  const est   = Math.max(15, task.estimateMinutes || 30);

  const nByGranularity = granularity === 'coarse' ? 3 : granularity === 'fine' ? 8 : 5;
  const stepsCount = Math.min(maxSubtasks, nByGranularity);

  const rawBits = (desc || title)
    .split(/[\.\n؛;،,]/)
    .map(s => s.trim())
    .filter(Boolean)
    .slice(0, stepsCount + 2);

  const baseSteps = rawBits.length >= 2 ? rawBits : [
    (language === 'ar' ? 'توضيح المتطلبات' : 'Clarify requirements'),
    (language === 'ar' ? 'تفكيك المهمة وتخطيطها' : 'Break down and plan'),
    (language === 'ar' ? 'العمل على الجزء الأساسي' : 'Implement core'),
    (language === 'ar' ? 'اختبار أساسي وحالات حافة' : 'Basic testing & edge cases'),
    (language === 'ar' ? 'مراجعة وتنظيف' : 'Review & cleanup'),
    (language === 'ar' ? 'تحضير لتسليم/نشر' : 'Prepare for delivery')
  ];

  const perStep = Math.max(10, Math.round(est / Math.min(baseSteps.length, stepsCount)));
  const picked  = baseSteps.slice(0, stepsCount);

  const steps = picked.map((t, i) => ({
    title: t,
    estimateMinutes: perStep,
    notes: (language === 'ar'
      ? `خطوة ${i+1}: اجعلها قابلة للإنجاز خلال جلسة واحدة.`
      : `Step ${i+1}: Make it achievable in one session.`)
  }));

  const rationale = (language === 'ar'
    ? 'التقسيم مبني على قواعد بسيطة (متطلبات → تنفيذ → اختبار → مراجعة) مع توزيع وقت متساوٍ.'
    : 'Rule-based split (requirements → implementation → testing → review) with even time.');

  return { steps, rationale };
}

export async function breakdownTask(task, options) {
  const system = `You split software/productivity tasks into small, actionable subtasks with time estimates.
Respond ONLY in JSON: {"steps":[{"title":"","estimateMinutes":0,"notes":""},...], "rationale": ""}`;
  const prompt = `Task Title: ${task.title}
Description: ${task.description || 'N/A'}
Estimate (minutes): ${task.estimateMinutes || 30}
Constraints:
- Max ${options?.maxSubtasks ?? 7} subtasks
- Granularity: ${options?.granularity ?? 'medium'}
- Language: ${options?.language ?? 'ar'}
- Each subtask has "title", "estimateMinutes", "notes"`;

  const llm = await callLLM({ system, prompt });

  if (llm && Array.isArray(llm.steps)) {
    return { taskId: task._id, steps: llm.steps, rationale: llm.rationale || 'LLM', source: 'llm' };
  }

  const rb = ruleBasedBreakdown(task, options);
  return { taskId: task._id, steps: rb.steps, rationale: rb.rationale, source: 'rules' };
}
